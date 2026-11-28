// ASHA Saathi server: serves the PWA and /api/extract.
// Runs with ZERO secrets. If LLM_API_KEY is set, an OpenAI-compatible LLM is used for
// extraction; otherwise (or on any LLM failure) the built-in rule-based parser is used.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const Parser = require('./public/parser.js');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC = path.join(__dirname, 'public');
const LLM_API_KEY = process.env.LLM_API_KEY || '';
const LLM_BASE_URL = (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const LLM_MODEL = process.env.LLM_MODEL || 'gpt-4o-mini';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

const SCHEMA_KEYS = ['beneficiary_name', 'visit_type', 'pregnancy_month', 'bp_systolic', 'bp_diastolic', 'weight_kg', 'temperature_c',
  'fever_days', 'symptoms', 'medicines_given', 'medicines_needed', 'next_visit_date', 'notes'];
const ARRAY_KEYS = ['symptoms', 'medicines_given', 'medicines_needed'];

const SYSTEM_PROMPT = `You extract an ASHA health worker's spoken home-visit note into JSON.
Input may mix Telugu, Hindi and English, in Latin or native script. Medical words (BP, iron, TT, ORS) stay in English.
Return ONLY a JSON object with exactly these keys:
beneficiary_name (string|null), visit_type (one of "ANC","PNC","newborn","child","fever","other" or null),
pregnancy_month (number|null), bp_systolic (number|null), bp_diastolic (number|null), weight_kg (number|null),
temperature_c (number|null, convert Fahrenheit to Celsius), fever_days (number|null), symptoms (string[] in English),
medicines_given (string[]), medicines_needed (string[], e.g. medicines said to be finished/needed),
next_visit_date (ISO YYYY-MM-DD|null, resolve relative dates like "next Monday" against TODAY), notes (string|null).
Use null for anything not said. NEVER guess or invent values. Convert spoken numbers like "140 by 90" to digits.`;

const CORRECTION_PROMPT = `You update an existing visit record JSON using a spoken correction (Telugu/Hindi/English mix).
Change ONLY the fields the correction mentions; keep every other field exactly as it is. Return ONLY the full updated JSON object.`;

async function callLLM(system, user) {
  const res = await fetch(`${LLM_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${LLM_API_KEY}` },
    body: JSON.stringify({ model: LLM_MODEL, temperature: 0, response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error('LLM HTTP ' + res.status);
  const data = await res.json();
  const text = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  const obj = JSON.parse(text.replace(/^```(?:json)?|```$/g, '').trim());
  for (const k of SCHEMA_KEYS) if (!(k in obj)) obj[k] = ARRAY_KEYS.includes(k) ? [] : null;
  for (const k of ARRAY_KEYS) if (!Array.isArray(obj[k])) obj[k] = [];
  return obj;
}

async function llmWithRetry(system, user) {
  for (let i = 0; i < 2; i++) {
    try { return await callLLM(system, user); } catch (e) { if (i === 1) console.warn('LLM failed twice, using rule parser:', e.message); }
  }
  return null;
}

async function extract(body) {
  const transcript = String(body.transcript || '');
  const mode = body.mode || 'visit';
  const current = body.current || null;
  const beneficiaries = Array.isArray(body.beneficiaries) ? body.beneficiaries : [];
  const today = body.today;
  const opts = { beneficiaries, today };

  if (mode === 'correct' && current) {
    if (LLM_API_KEY) {
      const out = await llmWithRetry(CORRECTION_PROMPT, `CURRENT: ${JSON.stringify(current)}\nCORRECTION: ${transcript}\nTODAY: ${today}`);
      if (out) {
        const rec = Object.assign({}, current, out, { notes: current.notes });
        const changed = SCHEMA_KEYS.filter((k) => k !== 'notes' && JSON.stringify(rec[k]) !== JSON.stringify(current[k]));
        if (changed.includes('beneficiary_name')) {
          const bm = Parser.matchBeneficiary(rec.beneficiary_name || '', beneficiaries);
          rec.beneficiary_id = bm.matches.length === 1 ? bm.matches[0].id : null;
          if (bm.matches.length === 1) rec.beneficiary_name = bm.matches[0].name;
        }
        return { engine: 'llm', record: rec, changed };
      }
    }
    return Object.assign({ engine: 'rules' }, Parser.applyCorrection(current, transcript, opts));
  }

  const rules = Parser.parseVisit(transcript, opts);
  if (LLM_API_KEY) {
    const out = await llmWithRetry(SYSTEM_PROMPT,
      `TODAY: ${today}\nKNOWN BENEFICIARIES: ${beneficiaries.map((b) => b.name).join(', ')}\nNOTE: ${transcript}`);
    if (out) {
      out.notes = transcript;
      const bm = Parser.matchBeneficiary(out.beneficiary_name || transcript, beneficiaries);
      out.beneficiary_id = bm.matches.length === 1 ? bm.matches[0].id : null;
      if (bm.matches.length === 1) out.beneficiary_name = bm.matches[0].name;
      const cands = bm.matches.length > 1 ? bm.matches.map((b) => ({ id: b.id, name: b.name, household: b.household })) : rules.meta.name_candidates;
      return { engine: 'llm', record: out, meta: { name_candidates: cands } };
    }
  }
  return Object.assign({ engine: 'rules' }, rules);
}

function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'application/json', 'Cache-Control': 'no-cache' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/health') return send(res, 200, { ok: true, engine: LLM_API_KEY ? 'llm+rules' : 'rules' });
    if (url.pathname === '/api/extract' && req.method === 'POST') {
      let raw = '';
      for await (const chunk of req) { raw += chunk; if (raw.length > 200000) return send(res, 413, { error: 'too large' }); }
      let body;
      try { body = JSON.parse(raw || '{}'); } catch (e) { return send(res, 400, { error: 'invalid JSON' }); }
      return send(res, 200, await extract(body));
    }
    let file = path.normalize(path.join(PUBLIC, decodeURIComponent(url.pathname)));
    if (!file.startsWith(PUBLIC)) return send(res, 403, 'Forbidden', 'text/plain');
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) file = path.join(PUBLIC, 'index.html');
    send(res, 200, fs.readFileSync(file), TYPES[path.extname(file)] || 'application/octet-stream');
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'server error' });
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`ASHA Saathi on http://localhost:${PORT} (engine: ${LLM_API_KEY ? 'LLM + rule fallback' : 'rule-based, no keys needed'})`));
}
module.exports = { server, extract };
