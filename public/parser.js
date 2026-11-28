/* ASHA Saathi — rule-based multilingual visit parser (Telugu / Hindi / English / mixed).
 * Works fully offline, no API keys. Shared by browser and Node server. */
(function (root) {
  'use strict';

  // ---------- normalisation ----------
  const DIGIT_MAP = {};
  '౦౧౨౩౪౫౬౭౮౯'.split('').forEach((c, i) => (DIGIT_MAP[c] = String(i)));
  '०१२३४५६७८९'.split('').forEach((c, i) => (DIGIT_MAP[c] = String(i)));

  const NUM_WORDS = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
    seventy: 70, eighty: 80, ninety: 90, hundred: 100,
    ek: 1, teen: 3, chaar: 4, paanch: 5, panch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10,
    'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
    okati: 1, rendu: 2, moodu: 3, mudu: 3, nalugu: 4, aidu: 5, aaru: 6, edu: 7, yedu: 7, enimidi: 8, tommidi: 9, padi: 10,
    'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8, 'తొమ్మిది': 9, 'పది': 10,
  };

  function normalise(text) {
    let t = String(text || '');
    t = t.replace(/[౦-౯०-९]/g, (c) => DIGIT_MAP[c] || c);
    t = t.replace(/(\d),(\d{3})/g, '$1$2');
    t = t.replace(/[\p{L}\p{M}]+/gu, (w) => {
      const k = w.toLowerCase();
      return Object.prototype.hasOwnProperty.call(NUM_WORDS, k) ? String(NUM_WORDS[k]) : w;
    });
    // "one forty" -> 140, "hundred forty" -> 140, "forty five" -> 45
    t = t.replace(/\b100 (?:and )?(\d{1,2})\b/g, (m, a) => String(100 + Number(a)));
    t = t.replace(/\b1 ([2-9]0)\b/g, (m, a) => String(100 + Number(a)));
    t = t.replace(/\b([2-9]0) ([1-9])\b/g, (m, a, b) => String(Number(a) + Number(b)));
    t = t.replace(/\b1 (\d{2})\b/g, (m, a) => String(100 + Number(a)));
    return t;
  }

  const lower = (s) => String(s).toLowerCase();
  // Latin keywords match on word boundaries; native-script keywords match as substrings.
  function hasWord(text, w) {
    const tl = lower(text), wl = lower(w);
    if (/^[a-z0-9 /°.]+$/.test(wl)) {
      const re = new RegExp('(^|[^a-z])' + wl.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '($|[^a-z])');
      return re.test(tl);
    }
    return tl.includes(wl);
  }
  const anyOf = (text, words) => words.some((w) => hasWord(text, w));

  // ---------- vocab ----------
  const MONTH_WORDS = ['months', 'month', 'mahine', 'mahina', 'maheene', 'महीने', 'महीना', 'माह', 'nela', 'nelalu', 'నెలలు', 'నెలల', 'నెల', 'masam', 'మాసం'];
  const DAY_WORDS = ['days', 'day', 'din', 'दिन', 'dinon', 'rojulu', 'roju', 'రోజులు', 'రోజుల', 'రోజు', 'దినాలు'];
  const BY_WORDS = ['by', 'over', '/', 'upon', 'बाय', 'బై', 'bai', 'slash'];
  const KG_WORDS = ['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'किलो', 'కిలోలు', 'కిలో', 'kilolu'];
  const DEG_WORDS = ['degrees', 'degree', 'डिग्री', 'డిగ్రీలు', 'డిగ్రీ', '°'];

  const PREG_WORDS = ['pregnant', 'pregnancy', 'garbhini', 'garbhavati', 'गर्भवती', 'गर्भ', 'గర్భిణి', 'గర్భం', 'గర్భవతి', 'anc'];
  const NEWBORN_WORDS = ['newborn', 'new born', 'baby', 'shishu', 'शिशु', 'नवजात', 'పసిబిడ్డ', 'పాప', 'బాబు', 'బిడ్డ', 'papa', 'babu', 'bidda', 'infant'];
  const PNC_WORDS = ['delivery', 'delivered', 'postnatal', 'pnc', 'prasav', 'प्रसव', 'డెలివరీ', 'కాన్పు'];
  const FEVER_WORDS = ['fever', 'jwaram', 'jvaram', 'జ్వరం', 'bukhar', 'bukhaar', 'बुखार'];
  const CHILD_WORDS = ['child', 'kid', 'boy', 'girl', 'pillavadu', 'pilla', 'పిల్లవాడు', 'పిల్ల', 'बच्चा', 'बच्चे', 'ladka', 'ladki'];

  const SYMPTOMS = [
    { key: 'swelling', danger: false, words: ['swelling', 'swollen', 'vapu', 'వాపు', 'sujan', 'soojan', 'सूजन'] },
    { key: 'bleeding', danger: true, words: ['bleeding', 'blood', 'raktasravam', 'రక్తస్రావం', 'రక్తం', 'khoon', 'khun', 'खून', 'रक्तस्राव'] },
    { key: 'headache', danger: false, words: ['headache', 'head pain', 'talanoppi', 'తలనొప్పి', 'sir dard', 'sirdard', 'सिरदर्द', 'सिर दर्द'] },
    { key: 'blurred vision', danger: true, words: ['blurred', 'blurry', 'మసకగా', 'धुंधला'] },
    { key: 'convulsions', danger: true, words: ['convulsion', 'convulsions', 'fits', 'seizure', 'ఫిట్స్', 'మూర్ఛ', 'दौरा', 'दौरे', 'jhatke', 'झटके'] },
    { key: 'breathlessness', danger: true, words: ['breathless', 'breathing difficulty', 'difficulty breathing', 'saans', 'सांस', 'శ్వాస', 'aayasam', 'ఆయాసం'] },
    { key: 'not feeding', danger: true, words: ['not feeding', 'not drinking milk', 'paalu tagatledu', 'పాలు తాగట్లేదు', 'పాలు తాగడం లేదు', 'doodh nahi', 'दूध नहीं'] },
    { key: 'cough', danger: false, words: ['cough', 'daggu', 'దగ్గు', 'khansi', 'खांसी'] },
    { key: 'vomiting', danger: false, words: ['vomiting', 'vomit', 'vanti', 'వాంతి', 'వాంతులు', 'ulti', 'उल्टी'] },
    { key: 'diarrhoea', danger: false, words: ['diarrhoea', 'diarrhea', 'loose motion', 'loose motions', 'virechanalu', 'విరేచనాలు', 'dast', 'दस्त'] },
    { key: 'stomach pain', danger: false, words: ['stomach pain', 'abdominal pain', 'kadupu noppi', 'కడుపు నొప్పి', 'pet dard', 'पेट दर्द'] },
  ];

  const MEDICINES = [
    { key: 'iron (IFA) tablets', words: ['iron', 'ifa', 'ఐరన్', 'आयरन'] },
    { key: 'calcium tablets', words: ['calcium', 'కాల్షియం', 'कैल्शियम'] },
    { key: 'folic acid', words: ['folic', 'ఫోలిక్', 'फोलिक'] },
    { key: 'ORS', words: ['ors', 'ఓఆర్ఎస్'] },
    { key: 'zinc', words: ['zinc', 'జింక్', 'जिंक'] },
    { key: 'paracetamol', words: ['paracetamol', 'crocin', 'dolo', 'పారాసిటమాల్', 'पैरासिटामोल'] },
    { key: 'TT injection', words: ['tt', 'tetanus', 'td injection'] },
  ];
  const NEEDED_WORDS = ['finished', 'over', 'khatam', 'khatm', 'खत्म', 'ayipoyayi', 'ayipoyindi', 'అయిపోయాయి', 'అయిపోయింది', 'needed', 'need', 'kavali', 'కావాలి', 'chahiye', 'चाहिए', 'not available', 'no stock', 'లేవు'];

  const WEEKDAYS = [
    ['sunday', 'ravivar', 'रविवार', 'aadivaram', 'ఆదివారం'],
    ['monday', 'somvar', 'सोमवार', 'somavaram', 'సోమవారం'],
    ['tuesday', 'mangalvar', 'मंगलवार', 'mangalavaram', 'మంగళవారం'],
    ['wednesday', 'budhvar', 'बुधवार', 'budhavaram', 'బుధవారం'],
    ['thursday', 'guruvar', 'गुरुवार', 'guruvaram', 'గురువారం'],
    ['friday', 'shukravar', 'शुक्रवार', 'sukravaram', 'శుక్రవారం'],
    ['saturday', 'shanivar', 'शनिवार', 'shanivaram', 'శనివారం'],
  ];
  const TOMORROW = ['tomorrow', 'repu', 'రేపు', 'kal', 'कल'];
  const DAY_AFTER = ['day after tomorrow', 'ellundi', 'ఎల్లుండి', 'parson', 'परसों'];
  const NEXT_WEEK = ['next week', 'agle hafte', 'अगले हफ्ते', 'vachhe vaaram', 'వచ్చే వారం'];

  const YES_WORDS = ['correct', 'yes', 'right', 'ok', 'okay', 'save', 'haan', 'हाँ', 'हां', 'sahi', 'सही', 'theek', 'ठीक', 'sare', 'సరే', 'avunu', 'అవును', 'కరెక్ట్', 'సరైనది'];
  const SUMMARY_WORDS = ['summary', 'సారాంశం', 'సమ్మరీ', 'समरी', 'सारांश'];

  // ---------- helpers ----------
  const esc = (w) => w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  const wordsRe = (list) => list.map(esc).join('|');
  const num = (s) => { const n = parseFloat(s); return Number.isFinite(n) ? n : null; };

  function levenshtein(a, b) {
    a = lower(a); b = lower(b);
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }

  /** Fuzzy-match spoken text against saved beneficiaries (edit distance <= 2). */
  function matchBeneficiary(text, beneficiaries) {
    const tokens = String(text).match(/[\p{L}\p{M}]+/gu) || [];
    const found = new Map();
    let token = null;
    for (const b of beneficiaries || []) {
      for (const nm of [b.name, ...(b.aliases || [])]) {
        for (const tok of tokens) {
          if (tok.length < 3) continue;
          const d = levenshtein(tok, nm);
          if (d <= (nm.length <= 4 ? 1 : 2)) {
            if (!found.has(b.id) || d < found.get(b.id)) found.set(b.id, d);
            token = token || tok;
          }
        }
      }
    }
    if (!found.size) return { matches: [], token: null };
    const best = Math.min(...found.values());
    return { matches: (beneficiaries || []).filter((b) => found.get(b.id) === best), token };
  }

  const STOP = ['change', 'bp', 'the', 'she', 'her', 'patient', 'visit', 'today', 'name', 'baby', 'mother'];
  function guessName(raw) {
    const m = raw.match(/(?:name is|naam|नाम|peru|పేరు)\s*[:\-]?\s*([A-Za-zఀ-౿ऀ-ॿ]{3,})/i);
    if (m) return m[1];
    const first = raw.trim().match(/^([A-Za-zఀ-౿ऀ-ॿ]{3,})/);
    if (first && !STOP.includes(lower(first[1])) && !/^\d/.test(first[1])) return first[1];
    return null;
  }

  function nextWeekday(target, today) {
    const d = new Date(today);
    d.setDate(d.getDate() + (((target - d.getDay() + 7) % 7) || 7));
    return d;
  }
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- main parse ----------
  function parseVisit(transcript, opts) {
    opts = opts || {};
    const today = opts.today ? new Date(opts.today) : new Date();
    const raw = String(transcript || '');
    const t = normalise(raw);
    const rec = {
      beneficiary_name: null, beneficiary_id: null, visit_type: null, pregnancy_month: null,
      bp_systolic: null, bp_diastolic: null, weight_kg: null, temperature_c: null, fever_days: null,
      symptoms: [], medicines_given: [], medicines_needed: [], next_visit_date: null, notes: raw.trim() || null,
    };
    const meta = { name_candidates: [] };

    // name
    const bm = matchBeneficiary(t, opts.beneficiaries);
    if (bm.matches.length === 1) { rec.beneficiary_name = bm.matches[0].name; rec.beneficiary_id = bm.matches[0].id; }
    else if (bm.matches.length > 1) meta.name_candidates = bm.matches.map((b) => ({ id: b.id, name: b.name, household: b.household }));
    else { const g = guessName(raw); if (g) rec.beneficiary_name = cap(g); }

    // BP
    let m = t.match(new RegExp('(\\d{2,3})\\s*(?:' + wordsRe(BY_WORDS) + ')\\s*(\\d{2,3})', 'i'))
      || t.match(/(?:bp|బీపీ|बीपी|pressure)\D{0,12}(\d{2,3})\s+(\d{2,3})/i);
    if (m) { rec.bp_systolic = num(m[1]); rec.bp_diastolic = num(m[2]); }

    // pregnancy month
    m = t.match(new RegExp('(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:' + wordsRe(MONTH_WORDS) + ')', 'i'));
    if (m) rec.pregnancy_month = num(m[1]);

    // weight
    m = t.match(new RegExp('(\\d{1,3}(?:\\.\\d{1,2})?)\\s*(?:' + wordsRe(KG_WORDS) + ')', 'i'))
      || t.match(/(?:weight|baruvu|బరువు|वजन|vajan)\D{0,10}(\d{1,3}(?:\.\d{1,2})?)/i);
    if (m) rec.weight_kg = num(m[1]);
    m = t.match(/(\d{3,4})\s*(?:grams|gram|గ్రాములు|ग्राम)/i);
    if (m && rec.weight_kg == null) rec.weight_kg = num(m[1]) / 1000;

    // temperature (Fahrenheit auto-converted)
    m = t.match(new RegExp('(\\d{2,3}(?:\\.\\d)?)\\s*(?:' + wordsRe(DEG_WORDS) + ')', 'i'))
      || t.match(/(?:temperature|temp|ताप|టెంపరేచర్)\D{0,10}(\d{2,3}(?:\.\d)?)/i);
    if (m) {
      let v = num(m[1]);
      if (v > 45 && v < 115) v = Math.round(((v - 32) * 5) / 9 * 10) / 10;
      rec.temperature_c = v;
    }

    // fever + days
    const hasFever = anyOf(t, FEVER_WORDS);
    const dayRe = new RegExp('(\\d{1,2})\\s*(?:' + wordsRe(DAY_WORDS) + ')', 'gi');
    let dm;
    while ((dm = dayRe.exec(t)) && hasFever) {
      const before = lower(t.slice(Math.max(0, dm.index - 12), dm.index));
      const after = lower(t.slice(dm.index, dm.index + 30));
      if (/after|\bin\b/.test(before) || /baad|बाद|తర్వాత|tarvata/.test(after)) continue;
      rec.fever_days = num(dm[1]);
      break;
    }

    // symptoms
    if (hasFever) rec.symptoms.push('fever');
    for (const s of SYMPTOMS) if (anyOf(t, s.words)) rec.symptoms.push(s.key);

    // medicines — "finished / needed" in the same clause => needed
    const clauses = t.split(/[,.;।]|\band\b|\baur\b|और|\bmariyu\b|మరియు/i);
    for (const md of MEDICINES) {
      const clause = clauses.find((c) => anyOf(c, md.words));
      if (!clause) continue;
      (anyOf(clause, NEEDED_WORDS) ? rec.medicines_needed : rec.medicines_given).push(md.key);
    }

    // visit type
    if (anyOf(t, PNC_WORDS)) rec.visit_type = 'PNC';
    else if (rec.pregnancy_month != null || anyOf(t, PREG_WORDS)) rec.visit_type = 'ANC';
    else if (anyOf(t, NEWBORN_WORDS)) rec.visit_type = 'newborn';
    else if (hasFever) rec.visit_type = 'fever';
    else if (anyOf(t, CHILD_WORDS)) rec.visit_type = 'child';
    if (!rec.visit_type && rec.beneficiary_id) {
      const b = (opts.beneficiaries || []).find((x) => x.id === rec.beneficiary_id);
      if (b && b.default_visit_type) rec.visit_type = b.default_visit_type;
    }

    // next visit
    let next = null;
    m = t.match(/(\d{4}-\d{2}-\d{2})/);
    if (m) rec.next_visit_date = m[1];
    else {
      if (anyOf(t, DAY_AFTER)) { next = new Date(today); next.setDate(next.getDate() + 2); }
      else if (anyOf(t, NEXT_WEEK)) { next = new Date(today); next.setDate(next.getDate() + 7); }
      else if ((m = t.match(/(?:after|in)\s*(\d{1,2})\s*days?|(\d{1,2})\s*(?:din baad|दिन बाद|రోజుల తర్వాత|rojula tarvata)/i))) {
        next = new Date(today); next.setDate(next.getDate() + Number(m[1] || m[2]));
      } else {
        const wi = WEEKDAYS.findIndex((names) => anyOf(t, names));
        if (wi >= 0) next = nextWeekday(wi, today);
        else if (anyOf(t, TOMORROW)) { next = new Date(today); next.setDate(next.getDate() + 1); }
      }
      if (next) rec.next_visit_date = iso(next);
    }

    return { record: rec, meta };
  }

  /** Apply a spoken correction: only the fields mentioned change. */
  function applyCorrection(current, correction, opts) {
    opts = opts || {};
    const p = parseVisit(correction, Object.assign({}, opts, { beneficiaries: [] })).record;
    const out = JSON.parse(JSON.stringify(current));
    const changed = [];
    for (const k of ['pregnancy_month', 'bp_systolic', 'bp_diastolic', 'weight_kg', 'temperature_c', 'fever_days', 'next_visit_date']) {
      if (p[k] != null && p[k] !== out[k]) { out[k] = p[k]; changed.push(k); }
    }
    if (/visit type|type is|^\s*(anc|pnc|newborn|fever|child)\b/i.test(correction) && p.visit_type && p.visit_type !== out.visit_type) { out.visit_type = p.visit_type; changed.push('visit_type'); }
    const nm = correction.match(/(?:name is|naam|नाम|peru|పేరు)\s*[:\-]?\s*([A-Za-zఀ-౿ऀ-ॿ]{3,})/i)
      || correction.match(/^\s*([A-Za-zఀ-౿ऀ-ॿ]{3,})\s*,?\s+(?:not|nahi|kaadu|కాదు|नहीं)\b/i);
    if (nm) {
      const bm = matchBeneficiary(nm[1], opts.beneficiaries);
      if (bm.matches.length === 1) { out.beneficiary_name = bm.matches[0].name; out.beneficiary_id = bm.matches[0].id; }
      else { out.beneficiary_name = cap(nm[1]); out.beneficiary_id = null; }
      changed.push('beneficiary_name');
    }
    const removing = /\b(remove|delete|no)\b|nahi|ledu|లేదు|हटाओ/i.test(correction);
    for (const k of ['symptoms', 'medicines_given', 'medicines_needed']) {
      if (removing) {
        const before = out[k].length;
        out[k] = out[k].filter((x) => !(p[k] || []).includes(x) && !(p.symptoms || []).includes(x));
        if (out[k].length !== before) changed.push(k);
      } else {
        const add = (p[k] || []).filter((x) => !out[k].includes(x));
        if (add.length) { out[k] = out[k].concat(add); changed.push(k); }
      }
    }
    return { record: out, changed: [...new Set(changed)] };
  }

  // ---------- danger rules (plain code, never an LLM) ----------
  const DANGER_SYMPTOMS = SYMPTOMS.filter((s) => s.danger).map((s) => s.key);
  function dangerSigns(r) {
    const out = [];
    const preg = r.visit_type === 'ANC' || r.pregnancy_month != null;
    if (preg && ((r.bp_systolic != null && r.bp_systolic >= 140) || (r.bp_diastolic != null && r.bp_diastolic >= 90)))
      out.push({ code: 'high_bp_pregnancy', en: 'High BP in pregnancy', te: 'గర్భంలో అధిక బీపీ', hi: 'गर्भावस्था में हाई बीपी' });
    if (r.visit_type === 'newborn' && r.weight_kg != null && r.weight_kg < 2.5)
      out.push({ code: 'low_birth_weight', en: 'Low birth weight (under 2.5 kg)', te: 'తక్కువ బరువు (2.5 కిలోల లోపు)', hi: 'कम वजन (2.5 किलो से कम)' });
    if (r.fever_days != null && r.fever_days > 3)
      out.push({ code: 'long_fever', en: 'Fever for more than 3 days', te: '3 రోజులకు పైగా జ్వరం', hi: '3 दिन से ज़्यादा बुखार' });
    if (r.temperature_c != null && r.temperature_c >= 39)
      out.push({ code: 'high_temperature', en: 'Temperature 39°C or above', te: '39°C లేదా ఎక్కువ జ్వరం', hi: '39°C या ज़्यादा तापमान' });
    for (const s of r.symptoms || []) if (DANGER_SYMPTOMS.includes(s))
      out.push({ code: 'symptom_' + s, en: 'Danger symptom: ' + s, te: 'ప్రమాద లక్షణం: ' + s, hi: 'खतरे का लक्षण: ' + s });
    return out;
  }

  // ---------- misheard-value checks ----------
  function implausible(r) {
    const out = [];
    const chk = (k, lo, hi, label) => { if (r[k] != null && (r[k] < lo || r[k] > hi)) out.push({ field: k, value: r[k], label }); };
    chk('bp_systolic', 70, 220, 'BP'); chk('bp_diastolic', 40, 140, 'BP');
    chk('weight_kg', 0.5, 120, 'weight'); chk('temperature_c', 34, 43, 'temperature');
    chk('pregnancy_month', 1, 10, 'pregnancy month'); chk('fever_days', 0, 60, 'fever days');
    return out;
  }
  function missingRequired(r) {
    const out = [];
    if (!r.beneficiary_name) out.push('beneficiary_name');
    if (!r.visit_type) out.push('visit_type');
    return out;
  }

  const isYes = (s) => { const n = lower(s).trim(); return n.split(/\s+/).length <= 4 && anyOf(n, YES_WORDS); };
  const isSummary = (s) => anyOf(String(s || ''), SUMMARY_WORDS);

  const api = { normalise, parseVisit, applyCorrection, dangerSigns, implausible, missingRequired, matchBeneficiary, levenshtein, isYes, isSummary };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SaathiParser = api;
})(typeof window !== 'undefined' ? window : globalThis);
