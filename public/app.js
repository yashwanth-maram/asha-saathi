/* ASHA Saathi — voice-first home-visit recorder (client). */
(function () {
  'use strict';
  const P = window.SaathiParser;
  const $ = (id) => document.getElementById(id);
  const STORE_KEY = 'asha_saathi_v1';
  const LANG_KEY = 'asha_saathi_lang';
  const LOCALE = { te: 'te-IN', hi: 'hi-IN', en: 'en-IN' };
  const LANGS = ['en', 'te', 'hi'];

  // ---------------- i18n ----------------
  const T = {
    tagline: { en: 'Speak the visit, skip the register', te: 'మాట్లాడండి, రిజిస్టర్ రాయనక్కర్లేదు', hi: 'बोलिए, रजिस्टर लिखने की ज़रूरत नहीं' },
    type_instead: { en: '⌨️ Type instead', te: '⌨️ టైప్ చేయండి', hi: '⌨️ टाइप करें' },
    summary_btn: { en: "📋 Today's summary", te: '📋 ఈ రోజు సారాంశం', hi: '📋 आज का सारांश' },
    submit: { en: 'Submit', te: 'పంపండి', hi: 'भेजें' },
    try_examples: { en: 'Try an example (no mic needed)', te: 'ఉదాహరణ ప్రయత్నించండి (మైక్ అవసరం లేదు)', hi: 'उदाहरण आज़माएँ (माइक ज़रूरी नहीं)' },
    save: { en: '✓ Correct — Save', te: '✓ సరే — సేవ్', hi: '✓ सही — सेव' },
    fix: { en: '🎤 Change by voice', te: '🎤 మాటతో మార్చండి', hi: '🎤 बोलकर बदलें' },
    discard: { en: '✕ Discard', te: '✕ రద్దు', hi: '✕ रद्द करें' },
    fix_hint: { en: 'Say “correct” to save, or a correction like “change BP to 130 by 85”.', te: 'సేవ్ చేయడానికి “సరే” అనండి, లేదా “బీపీ 130 బై 85” వంటి సవరణ చెప్పండి.', hi: 'सेव करने के लिए “सही” बोलें, या “BP 130 बाय 85” जैसा सुधार बोलें।' },
    summary_title: { en: "Today's summary", te: 'ఈ రోజు సారాంశం', hi: 'आज का सारांश' },
    copy: { en: 'Copy', te: 'కాపీ', hi: 'कॉपी' },
    share: { en: 'Share on WhatsApp', te: 'WhatsApp లో పంపండి', hi: 'WhatsApp पर भेजें' },
    close: { en: 'Close', te: 'మూసివేయి', hi: 'बंद करें' },
    due_title: { en: 'Due visits', te: 'చేయాల్సిన సందర్శనలు', hi: 'बाकी विज़िट' },
    done_title: { en: 'Recorded today', te: 'ఈ రోజు నమోదైనవి', hi: 'आज दर्ज की गईं' },
    reset: { en: 'Reset demo data', te: 'డెమో డేటా రీసెట్', hi: 'डेमो डेटा रीसेट' },
    disclaimer: { en: 'ASHA Saathi records and reminds. It does not diagnose — the ASHA / ANM decides. Data stays on this phone.', te: 'ASHA సాథీ నమోదు చేస్తుంది, గుర్తు చేస్తుంది. రోగనిర్ధారణ చేయదు — ASHA / ANM నిర్ణయిస్తారు. డేటా ఈ ఫోన్‌లోనే ఉంటుంది.', hi: 'ASHA साथी दर्ज करता है और याद दिलाता है। यह निदान नहीं करता — ASHA / ANM तय करती हैं। डेटा इसी फ़ोन में रहता है।' },
    listening: { en: 'Listening… speak now', te: 'వింటున్నాను… ఇప్పుడు చెప్పండి', hi: 'सुन रहा हूँ… अब बोलिए' },
    listening_confirm: { en: 'Listening… say “correct” or a change', te: 'వింటున్నాను… “సరే” లేదా మార్పు చెప్పండి', hi: 'सुन रहा हूँ… “सही” या बदलाव बोलिए' },
    listening_answer: { en: 'Listening for your answer…', te: 'మీ జవాబు వింటున్నాను…', hi: 'आपका जवाब सुन रहा हूँ…' },
    thinking: { en: 'Understanding…', te: 'అర్థం చేసుకుంటున్నాను…', hi: 'समझ रहा हूँ…' },
    not_heard: { en: 'I could not hear clearly, please say it again.', te: 'స్పష్టంగా వినబడలేదు, దయచేసి మళ్ళీ చెప్పండి.', hi: 'साफ़ सुनाई नहीं दिया, कृपया फिर से बोलिए।' },
    type_offer: { en: 'Still not clear. You can type the note instead.', te: 'ఇంకా స్పష్టంగా లేదు. మీరు టైప్ కూడా చేయవచ్చు.', hi: 'अभी भी साफ़ नहीं। आप टाइप भी कर सकती हैं।' },
    no_speech_api: { en: 'Voice input is not supported in this browser — please use Chrome. You can type or try an example below.', te: 'ఈ బ్రౌజర్‌లో వాయిస్ పనిచేయదు — Chrome వాడండి. టైప్ చేయవచ్చు.', hi: 'इस ब्राउज़र में वॉइस नहीं चलती — Chrome इस्तेमाल करें। टाइप कर सकती हैं।' },
    mic_blocked: { en: 'Microphone permission is blocked. Allow the mic, or type below.', te: 'మైక్ అనుమతి లేదు. మైక్ అనుమతించండి లేదా టైప్ చేయండి.', hi: 'माइक की अनुमति नहीं है। माइक चालू करें या टाइप करें।' },
    is_correct: { en: 'Is this correct?', te: 'ఇది సరైనదేనా?', hi: 'क्या यह सही है?' },
    saved: { en: 'Saved', te: 'సేవ్ అయింది', hi: 'सेव हो गया' },
    discarded: { en: 'Discarded', te: 'రద్దు చేయబడింది', hi: 'रद्द किया गया' },
    which_one: { en: 'Which {name}? Please choose.', te: 'ఏ {name}? ఎంచుకోండి.', hi: 'कौन सी {name}? चुनिए।' },
    new_benef: { en: '{name} is not in your list. Add as new?', te: '{name} మీ జాబితాలో లేరు. కొత్తగా చేర్చాలా?', hi: '{name} आपकी सूची में नहीं हैं। नया जोड़ें?' },
    add_new: { en: '➕ Add {name}', te: '➕ {name} ను చేర్చండి', hi: '➕ {name} जोड़ें' },
    ask_name: { en: 'Whose visit is this? Please say the name.', te: 'ఇది ఎవరి సందర్శన? పేరు చెప్పండి.', hi: 'यह किसकी विज़िट है? नाम बताइए।' },
    ask_type: { en: 'What kind of visit was this?', te: 'ఇది ఏ రకమైన సందర్శన?', hi: 'यह किस तरह की विज़िट थी?' },
    did_you_say: { en: 'Did you say {label} {value}?', te: 'మీరు {label} {value} అన్నారా?', hi: 'क्या आपने {label} {value} कहा?' },
    yes: { en: '✓ Yes', te: '✓ అవును', hi: '✓ हाँ' },
    say_again: { en: '🎤 No, I will say it again', te: '🎤 కాదు, మళ్ళీ చెప్తాను', hi: '🎤 नहीं, फिर से बोलूँगी' },
    danger_say: { en: 'Danger sign: {reasons}. Please refer to PHC today.', te: 'ప్రమాద సంకేతం: {reasons}. ఈ రోజే PHC కి పంపండి.', hi: 'खतरे का संकेत: {reasons}। आज ही PHC भेजें।' },
    refer_today: { en: 'Refer to PHC today', te: 'ఈ రోజే PHC కి పంపండి', hi: 'आज ही PHC भेजें' },
    changed_to: { en: 'Changed. {what}. Is this correct?', te: 'మార్చాను. {what}. ఇది సరైనదేనా?', hi: 'बदल दिया। {what}। क्या यह सही है?' },
    nothing_changed: { en: 'I did not catch a change. Please say it again, for example “change BP to 130 by 85”.', te: 'మార్పు అర్థం కాలేదు. ఉదాహరణకు “బీపీ 130 బై 85” అని మళ్ళీ చెప్పండి.', hi: 'बदलाव समझ नहीं आया। जैसे “BP 130 बाय 85” फिर से बोलिए।' },
    no_visits: { en: 'No visits recorded yet today.', te: 'ఈ రోజు ఇంకా సందర్శనలు నమోదు కాలేదు.', hi: 'आज अभी कोई विज़िट दर्ज नहीं हुई।' },
    copied: { en: 'Copied', te: 'కాపీ అయింది', hi: 'कॉपी हो गया' },
    due_today: { en: 'today', te: 'ఈ రోజు', hi: 'आज' },
    due_tomorrow: { en: 'tomorrow', te: 'రేపు', hi: 'कल' },
    overdue: { en: 'overdue', te: 'ఆలస్యం', hi: 'देर' },
    reset_confirm: { en: 'Demo data reset', te: 'డెమో డేటా రీసెట్ అయింది', hi: 'डेमो डेटा रीसेट हुआ' },
  };
  const LABELS = {
    pregnancy_month: { en: 'Pregnancy month', te: 'గర్భ నెల', hi: 'गर्भ का महीना' },
    bp: { en: 'BP', te: 'బీపీ', hi: 'बीपी' },
    weight_kg: { en: 'Weight', te: 'బరువు', hi: 'वजन' },
    temperature_c: { en: 'Temperature', te: 'ఉష్ణోగ్రత', hi: 'तापमान' },
    fever_days: { en: 'Fever days', te: 'జ్వరం రోజులు', hi: 'बुखार के दिन' },
    symptoms: { en: 'Symptoms', te: 'లక్షణాలు', hi: 'लक्षण' },
    medicines_given: { en: 'Medicines given', te: 'ఇచ్చిన మందులు', hi: 'दी गई दवाएँ' },
    medicines_needed: { en: 'Medicines needed', te: 'కావాల్సిన మందులు', hi: 'ज़रूरी दवाएँ' },
    next_visit_date: { en: 'Next visit', te: 'తదుపరి సందర్శన', hi: 'अगली विज़िट' },
    beneficiary_name: { en: 'Name', te: 'పేరు', hi: 'नाम' },
    visit_type: { en: 'Visit type', te: 'సందర్శన రకం', hi: 'विज़िट प्रकार' },
    weight: { en: 'weight', te: 'బరువు', hi: 'वजन' },
    temperature: { en: 'temperature', te: 'ఉష్ణోగ్రత', hi: 'तापमान' },
    'pregnancy month': { en: 'pregnancy month', te: 'గర్భ నెల', hi: 'गर्भ का महीना' },
    'fever days': { en: 'fever days', te: 'జ్వరం రోజులు', hi: 'बुखार के दिन' },
  };
  const VISIT_TYPES = {
    ANC: { en: 'Pregnancy check (ANC)', te: 'గర్భిణి తనిఖీ (ANC)', hi: 'गर्भावस्था जाँच (ANC)' },
    PNC: { en: 'After delivery (PNC)', te: 'కాన్పు తర్వాత (PNC)', hi: 'प्रसव के बाद (PNC)' },
    newborn: { en: 'Newborn', te: 'పసిబిడ్డ', hi: 'नवजात' },
    child: { en: 'Child', te: 'పిల్లలు', hi: 'बच्चा' },
    fever: { en: 'Fever', te: 'జ్వరం', hi: 'बुखार' },
    other: { en: 'Other', te: 'ఇతర', hi: 'अन्य' },
  };
  const SYMPTOM_T = {
    fever: { te: 'జ్వరం', hi: 'बुखार' }, swelling: { te: 'వాపు', hi: 'सूजन' }, bleeding: { te: 'రక్తస్రావం', hi: 'खून बहना' },
    headache: { te: 'తలనొప్పి', hi: 'सिरदर्द' }, 'blurred vision': { te: 'చూపు మసక', hi: 'धुंधला दिखना' }, convulsions: { te: 'ఫిట్స్', hi: 'दौरे' },
    breathlessness: { te: 'ఆయాసం', hi: 'सांस फूलना' }, 'not feeding': { te: 'పాలు తాగడం లేదు', hi: 'दूध नहीं पी रहा' }, cough: { te: 'దగ్గు', hi: 'खांसी' },
    vomiting: { te: 'వాంతులు', hi: 'उल्टी' }, diarrhoea: { te: 'విరేచనాలు', hi: 'दस्त' }, 'stomach pain': { te: 'కడుపు నొప్పి', hi: 'पेट दर्द' },
  };

  let lang = 'te';
  try { lang = localStorage.getItem(LANG_KEY) || 'te'; } catch (e) { /* storage unavailable */ }
  const trIn = (l, key, vars) => {
    let s = (T[key] && (T[key][l] || T[key].en)) || key;
    for (const k in vars || {}) s = s.split('{' + k + '}').join(typeof vars[k] === 'object' ? (vars[k][l] || vars[k].en) : vars[k]);
    return s;
  };
  const tr = (key, vars) => trIn(lang, key, vars);
  const allLangs = (fn) => { const o = {}; LANGS.forEach((l) => (o[l] = fn(l))); return o; };
  const labelIn = (l, k) => (LABELS[k] ? LABELS[k][l] || LABELS[k].en : k);
  const label = (k) => labelIn(lang, k);
  const vtypeIn = (l, v) => (VISIT_TYPES[v] ? VISIT_TYPES[v][l] || VISIT_TYPES[v].en : v || '—');
  const vtype = (v) => vtypeIn(lang, v);
  const symIn = (l, s) => (l !== 'en' && SYMPTOM_T[s] && SYMPTOM_T[s][l]) || s;
  const localISO = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const todayISO = () => localISO(new Date());
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return localISO(d); };
  const fmtDateIn = (l, iso) => (iso ? new Date(iso + 'T00:00:00').toLocaleDateString(LOCALE[l], { weekday: 'long', day: 'numeric', month: 'short' }) : null);
  const fmtDate = (iso) => fmtDateIn(lang, iso);

  // ---------------- data ----------------
  function seed() {
    return {
      beneficiaries: [
        { id: 'b1', name: 'Lakshmi', aliases: ['Laxmi', 'Lakshmamma', 'లక్ష్మి', 'లక్ష్మీ', 'लक्ष्मी'], household: 'w/o Ramulu, House 12', default_visit_type: 'ANC', next_due: todayISO() },
        { id: 'b2', name: 'Sunitha', aliases: ['Sunita', 'సునీత', 'सुनीता'], household: 'w/o Venkatesh, House 7', default_visit_type: 'PNC', next_due: todayISO() },
        { id: 'b3', name: 'Renuka', aliases: ['రేణుక', 'रेणुका'], household: 'w/o Srinivas, House 21', default_visit_type: 'ANC', next_due: addDays(1) },
        { id: 'b4', name: 'Fatima', aliases: ['Fathima', 'ఫాతిమా', 'फातिमा'], household: "Salim's daughter, House 3", default_visit_type: 'child', next_due: addDays(1) },
        { id: 'b5', name: 'Kavitha', aliases: ['Kavita', 'కవిత', 'कविता'], household: "Raju's newborn, House 15", default_visit_type: 'newborn', next_due: todayISO() },
      ],
      visits: [],
    };
  }
  let db;
  try { db = JSON.parse(localStorage.getItem(STORE_KEY)) || seed(); } catch (e) { db = seed(); }
  function persist() { try { localStorage.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { /* keep in memory */ } }

  // ---------------- speech output ----------------
  let voices = [];
  const loadVoices = () => { voices = (window.speechSynthesis && speechSynthesis.getVoices()) || []; };
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const pickVoice = (l) => voices.find((v) => v.lang === LOCALE[l]) || voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(l));
  /** speak({en,te,hi}); if the device has no voice for the language, speaks the English text. */
  function speak(texts, onDone) {
    let called = false;
    const done = () => { if (!called) { called = true; if (onDone) setTimeout(onDone, 300); } };
    if (!window.speechSynthesis) return done();
    speechSynthesis.cancel();
    let l = lang, voice = pickVoice(lang);
    if (!voice && lang !== 'en') { l = 'en'; voice = pickVoice('en') || voices.find((v) => /^en/i.test(v.lang)); }
    const text = texts[l] || texts.en;
    const u = new SpeechSynthesisUtterance(text);
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : LOCALE[l];
    u.rate = 0.95;
    u.onend = done; u.onerror = done;
    setTimeout(done, Math.min(25000, 2000 + text.length * 85)); // some browsers never fire onend
    speechSynthesis.speak(u);
  }
  const say = (key, vars, onDone) => speak(allLangs((l) => trIn(l, key, vars)), onDone);

  // ---------------- speech input ----------------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false, failCount = 0, micBlocked = false;
  const setStatus = (s) => { $('status').textContent = s || ''; };
  function stopListening() { if (rec) { try { rec.stop(); } catch (e) { /* not running */ } } }
  /** Listen once; onResult(finalText, lowConfidence). */
  function listen(mode, onResult) {
    if (!SR) { setStatus(tr('no_speech_api')); $('typeForm').hidden = false; return; }
    if (micBlocked) { setStatus(tr('mic_blocked')); $('typeForm').hidden = false; return; }
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (rec) { rec.onend = null; stopListening(); }
    const r = new SR();
    rec = r;
    r.lang = LOCALE[lang];
    r.interimResults = true;
    r.continuous = true;
    let finalText = '', confs = [], silence = null, hardStop = null;
    const box = $('transcript');
    box.hidden = false; box.textContent = '';
    const resetSilence = () => { clearTimeout(silence); silence = setTimeout(() => { try { r.stop(); } catch (e) { /* */ } }, 2000); };
    r.onstart = () => {
      listening = true; $('mic').classList.add('listening');
      setStatus(tr(mode === 'confirm' ? 'listening_confirm' : mode === 'answer' ? 'listening_answer' : 'listening'));
      clearTimeout(silence); silence = setTimeout(() => { try { r.stop(); } catch (e) { /* */ } }, 7000); // wait longer for the first word
      hardStop = setTimeout(() => { try { r.stop(); } catch (e) { /* */ } }, 30000);
    };
    r.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) { finalText += (finalText ? ' ' : '') + res[0].transcript.trim(); if (res[0].confidence) confs.push(res[0].confidence); }
        else interim += res[0].transcript;
      }
      box.textContent = finalText + ' ';
      const s = document.createElement('span'); s.className = 'interim'; s.textContent = interim; box.append(s);
      resetSilence();
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { micBlocked = true; setStatus(tr('mic_blocked')); $('typeForm').hidden = false; }
    };
    r.onend = () => {
      clearTimeout(silence); clearTimeout(hardStop);
      listening = false; $('mic').classList.remove('listening');
      if (rec === r) rec = null;
      if (micBlocked) return;
      setStatus('');
      const avg = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : 1;
      onResult(finalText.trim(), avg < 0.35);
    };
    try { r.start(); } catch (e) { setStatus(tr('mic_blocked')); $('typeForm').hidden = false; }
  }

  // ---------------- API (falls back to the same parser offline) ----------------
  async function extract(transcript, mode, current) {
    const body = { transcript, mode, current, beneficiaries: db.beneficiaries, today: todayISO(), lang };
    try {
      const r = await fetch('api/extract', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      if (mode === 'correct') return Object.assign({ engine: 'rules (offline)' }, P.applyCorrection(current, transcript, { beneficiaries: db.beneficiaries }));
      return Object.assign({ engine: 'rules (offline)' }, P.parseVisit(transcript, { beneficiaries: db.beneficiaries }));
    }
  }

  // ---------------- main flow ----------------
  let draft = null; // { record, engine, changed: [], verified: Set }
  let pendingAnswer = null; // handler for a spoken/typed answer to the open question
  const wordCount = (s) => (s.trim().match(/\S+/g) || []).length;

  function onMic() {
    if (listening) { stopListening(); return; }
    if (pendingAnswer) { const h = pendingAnswer; listen('answer', (s) => h(s)); return; }
    if (draft && !$('review').hidden) { listen('confirm', handleConfirm); return; }
    listen('visit', handleVisit);
  }

  async function handleVisit(text, lowConf) {
    if (text && P.isSummary(text)) { showSummary(true); return; }
    if (!text || wordCount(text) < 3 || lowConf) {
      failCount++;
      if (failCount >= 2) { $('typeForm').hidden = false; setStatus(tr('type_offer')); say('type_offer'); }
      else { setStatus(tr('not_heard')); say('not_heard', {}, () => listen('visit', handleVisit)); }
      return;
    }
    failCount = 0;
    setStatus(tr('thinking'));
    const res = await extract(text, 'visit');
    setStatus('');
    draft = { record: res.record, engine: res.engine, changed: [], verified: new Set() };
    hideSummary();
    resolveDraft((res.meta && res.meta.name_candidates) || []);
  }

  /** Ask follow-up questions one at a time; when nothing is left, show the review card. */
  function resolveDraft(candidates) {
    const r = draft.record;
    if (candidates && candidates.length > 1) {
      return ask({ key: 'which_one', vars: { name: candidates[0].name } },
        candidates.map((c) => ({ label: c.name + ' — ' + (c.household || ''), value: c.id })),
        (val) => { setBenef(db.beneficiaries.find((x) => x.id === val)); resolveDraft([]); },
        () => null);
    }
    if (!r.beneficiary_name) {
      return ask({ key: 'ask_name' }, db.beneficiaries.map((b) => ({ label: b.name, value: b.id })),
        (val, spoken) => {
          if (val === '__typed_name__') { const w = spoken.trim().split(/\s+/)[0]; r.beneficiary_name = w.charAt(0).toUpperCase() + w.slice(1); }
          else setBenef(db.beneficiaries.find((x) => x.id === val));
          resolveDraft([]);
        },
        (spoken) => { const bm = P.matchBeneficiary(spoken, db.beneficiaries); return bm.matches.length === 1 ? bm.matches[0].id : '__typed_name__'; });
    }
    if (!r.beneficiary_id && !draft.verified.has('new_benef')) {
      const name = r.beneficiary_name;
      return ask({ key: 'new_benef', vars: { name } },
        [{ label: tr('add_new', { name }), value: '__new__' }].concat(db.beneficiaries.map((b) => ({ label: b.name, value: b.id }))),
        (val) => {
          if (val === '__new__') {
            const b = { id: 'b' + Date.now(), name, aliases: [], household: '', default_visit_type: r.visit_type || null, next_due: null };
            db.beneficiaries.push(b); persist(); setBenef(b);
          } else setBenef(db.beneficiaries.find((x) => x.id === val));
          draft.verified.add('new_benef'); resolveDraft([]);
        },
        (spoken) => (P.isYes(spoken) ? '__new__' : ((P.matchBeneficiary(spoken, db.beneficiaries).matches[0] || {}).id || null)));
    }
    if (!r.visit_type) {
      return ask({ key: 'ask_type' }, Object.keys(VISIT_TYPES).map((k) => ({ label: vtype(k), value: k })),
        (val) => { r.visit_type = val; resolveDraft([]); },
        (spoken) => P.parseVisit(spoken, {}).record.visit_type || null);
    }
    const bad = P.implausible(r).find((x) => !draft.verified.has(x.field));
    if (bad) {
      const isBP = bad.label === 'BP';
      const lblKey = isBP ? 'bp' : bad.label;
      const shown = isBP ? `${r.bp_systolic} / ${r.bp_diastolic}` : bad.value;
      const spokenVal = allLangs((l) => (isBP ? `${r.bp_systolic} ${{ en: 'by', te: 'బై', hi: 'बाय' }[l]} ${r.bp_diastolic}` : String(bad.value)));
      return ask({ key: 'did_you_say', vars: { label: allLangs((l) => labelIn(l, lblKey)), value: spokenVal }, display: tr('did_you_say', { label: label(lblKey), value: shown }) },
        [{ label: tr('yes'), value: 'yes' }, { label: tr('say_again'), value: 'again' }],
        (val, spoken) => {
          if (val === 'yes') { (isBP ? ['bp_systolic', 'bp_diastolic'] : [bad.field]).forEach((f) => draft.verified.add(f)); resolveDraft([]); }
          else if (spoken) correct(spoken, true);
          else { pendingAnswer = (s) => { pendingAnswer = null; if (s) correct(s, true); else resolveDraft([]); }; listen('answer', pendingAnswer); }
        },
        (spoken) => (P.isYes(spoken) ? 'yes' : 'again'));
    }
    hideQuestion();
    showReview(true);
  }

  function setBenef(b) {
    if (!b) return;
    draft.record.beneficiary_name = b.name;
    draft.record.beneficiary_id = b.id;
    if (!draft.record.visit_type && b.default_visit_type) draft.record.visit_type = b.default_visit_type;
  }

  /** Show a question with buttons, speak it, then listen for a spoken answer. */
  function ask(q, options, onChoose, fromSpeech) {
    $('review').hidden = true;
    $('question').hidden = false;
    $('questionText').textContent = q.display || tr(q.key, q.vars);
    const box = $('questionOptions'); box.innerHTML = '';
    let handled = false;
    const choose = (val, spoken) => { if (handled) return; handled = true; pendingAnswer = null; stopListening(); onChoose(val, spoken); };
    for (const o of options) {
      const b = document.createElement('button');
      b.textContent = o.label;
      b.onclick = () => choose(o.value);
      box.append(b);
    }
    let retries = 0;
    const handler = (spoken) => {
      if (handled) return;
      if (!spoken) return; // silence: wait for a tap or the mic button
      const v = fromSpeech(spoken);
      if (v) return choose(v, spoken);
      if (++retries <= 1) say('not_heard', {}, () => { if (!handled) listen('answer', handler); });
    };
    pendingAnswer = handler;
    speak(allLangs((l) => trIn(l, q.key, q.vars)), () => { if (!handled && pendingAnswer === handler) listen('answer', handler); });
  }
  function hideQuestion() { $('question').hidden = true; pendingAnswer = null; }

  // ---------------- review card ----------------
  function fieldRowsIn(l, r) {
    return [
      ['pregnancy_month', r.pregnancy_month, ['pregnancy_month']],
      ['bp', r.bp_systolic != null ? `${r.bp_systolic} / ${r.bp_diastolic != null ? r.bp_diastolic : '?'}` : null, ['bp_systolic', 'bp_diastolic']],
      ['weight_kg', r.weight_kg != null ? r.weight_kg + ' kg' : null, ['weight_kg']],
      ['temperature_c', r.temperature_c != null ? r.temperature_c + ' °C' : null, ['temperature_c']],
      ['fever_days', r.fever_days, ['fever_days']],
      ['symptoms', (r.symptoms || []).map((s) => symIn(l, s)).join(', ') || null, ['symptoms']],
      ['medicines_given', (r.medicines_given || []).join(', ') || null, ['medicines_given']],
      ['medicines_needed', (r.medicines_needed || []).join(', ') || null, ['medicines_needed']],
      ['next_visit_date', fmtDateIn(l, r.next_visit_date), ['next_visit_date']],
      ['visit_type', vtypeIn(l, r.visit_type), ['visit_type']],
    ];
  }

  function renderReview() {
    const r = draft.record;
    $('rName').textContent = r.beneficiary_name || '—';
    $('rType').textContent = vtype(r.visit_type);
    $('rEngine').textContent = 'engine: ' + draft.engine;
    const dl = $('rFields'); dl.innerHTML = '';
    for (const [k, v, keys] of fieldRowsIn(lang, r)) {
      if (k === 'visit_type') continue;
      const dt = document.createElement('dt'); dt.textContent = label(k);
      const dd = document.createElement('dd');
      const empty = v == null || v === '';
      dd.textContent = empty ? '—' : v;
      if (empty) dd.classList.add('empty');
      if (keys.some((x) => draft.changed.includes(x))) dd.classList.add('changed');
      dl.append(dt, dd);
    }
    const dangers = P.dangerSigns(r);
    const dBox = $('danger');
    dBox.hidden = !dangers.length;
    dBox.innerHTML = '';
    if (dangers.length) {
      const strong = document.createElement('div'); strong.textContent = '⚠️ ' + tr('refer_today');
      const small = document.createElement('small'); small.textContent = dangers.map((d) => d[lang] || d.en).join(' • ');
      dBox.append(strong, small);
    }
    return dangers;
  }

  function showReview(readAll) {
    hideQuestion();
    $('review').hidden = false;
    const dangers = renderReview();
    $('review').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const texts = readAll ? readBackAll(draft.record, dangers) : readBackChanged(draft.record, dangers);
    speak(texts, () => { if (draft && !$('review').hidden && !listening) listen('confirm', handleConfirm); });
  }

  function readBackAll(r, dangers) {
    return allLangs((l) => {
      const parts = [r.beneficiary_name || ''];
      if (r.visit_type === 'ANC' && r.pregnancy_month != null) parts.push({ en: `${r.pregnancy_month} months pregnant`, te: `${r.pregnancy_month} నెలల గర్భిణి`, hi: `${r.pregnancy_month} महीने की गर्भवती` }[l]);
      else if (r.visit_type) parts.push(vtypeIn(l, r.visit_type));
      if (r.bp_systolic != null) parts.push({ en: `BP ${r.bp_systolic} by ${r.bp_diastolic}`, te: `బీపీ ${r.bp_systolic} బై ${r.bp_diastolic}`, hi: `बीपी ${r.bp_systolic} बाय ${r.bp_diastolic}` }[l]);
      if (r.weight_kg != null) parts.push({ en: `weight ${r.weight_kg} kilos`, te: `బరువు ${r.weight_kg} కిలోలు`, hi: `वजन ${r.weight_kg} किलो` }[l]);
      if (r.temperature_c != null) parts.push({ en: `temperature ${r.temperature_c} degrees`, te: `ఉష్ణోగ్రత ${r.temperature_c} డిగ్రీలు`, hi: `तापमान ${r.temperature_c} डिग्री` }[l]);
      if (r.fever_days != null) parts.push({ en: `fever for ${r.fever_days} days`, te: `${r.fever_days} రోజులుగా జ్వరం`, hi: `${r.fever_days} दिन से बुखार` }[l]);
      const sy = (r.symptoms || []).filter((s) => s !== 'fever').map((s) => symIn(l, s));
      if (sy.length) parts.push(sy.join(', '));
      if ((r.medicines_given || []).length) parts.push({ en: 'given: ', te: 'ఇచ్చినవి: ', hi: 'दी गई: ' }[l] + r.medicines_given.join(', '));
      if ((r.medicines_needed || []).length) parts.push({ en: 'needed: ', te: 'కావాల్సినవి: ', hi: 'ज़रूरी: ' }[l] + r.medicines_needed.join(', '));
      if (r.next_visit_date) parts.push(labelIn(l, 'next_visit_date') + ' ' + fmtDateIn(l, r.next_visit_date));
      let s = parts.filter(Boolean).join('. ') + '. ';
      if (dangers.length) s += trIn(l, 'danger_say', { reasons: dangers.map((d) => d[l] || d.en).join(', ') }) + ' ';
      return s + trIn(l, 'is_correct');
    });
  }
  function readBackChanged(r, dangers) {
    return allLangs((l) => {
      const what = fieldRowsIn(l, r).filter(([, , keys]) => keys.some((x) => draft.changed.includes(x))).map(([k, v]) => labelIn(l, k) + ' ' + (v == null ? '—' : v));
      if (draft.changed.includes('beneficiary_name')) what.unshift(labelIn(l, 'beneficiary_name') + ' ' + r.beneficiary_name);
      let s = trIn(l, 'changed_to', { what: what.join(', ') });
      if (dangers.length) s += ' ' + trIn(l, 'danger_say', { reasons: dangers.map((d) => d[l] || d.en).join(', ') });
      return s;
    });
  }

  async function handleConfirm(text) {
    if (!text) return; // silence: card stays, she can tap
    if (P.isYes(text)) return saveDraft();
    await correct(text, false);
  }

  async function correct(text, fromQuestion) {
    setStatus(tr('thinking'));
    const res = await extract(text, 'correct', draft.record);
    setStatus('');
    if (!res.changed || !res.changed.length) {
      if (fromQuestion) return resolveDraft([]);
      say('nothing_changed', {}, () => { if (draft && !$('review').hidden) listen('confirm', handleConfirm); });
      return;
    }
    draft.record = res.record;
    draft.changed = res.changed;
    res.changed.forEach((k) => draft.verified.delete(k));
    if (res.changed.includes('beneficiary_name')) draft.verified.delete('new_benef');
    const r = draft.record;
    const needsQuestion = P.implausible(r).some((x) => !draft.verified.has(x.field)) || (!r.beneficiary_id && !draft.verified.has('new_benef')) || !r.visit_type;
    if (needsQuestion) return resolveDraft([]);
    showReview(false);
  }

  function saveDraft() {
    if (!draft) return;
    stopListening();
    const r = draft.record;
    const dangers = P.dangerSigns(r);
    db.visits.push(Object.assign({}, r, { id: 'v' + Date.now(), saved_at: new Date().toISOString(), dangers: dangers.map((d) => d.en) }));
    const b = db.beneficiaries.find((x) => x.id === r.beneficiary_id);
    if (b) b.next_due = r.next_visit_date || null;
    persist();
    draft = null;
    $('review').hidden = true;
    $('transcript').hidden = true;
    toast('✓ ' + tr('saved'));
    say('saved');
    renderLists();
  }
  function discardDraft() { stopListening(); draft = null; $('review').hidden = true; hideQuestion(); toast(tr('discarded')); }

  // ---------------- summary ----------------
  const tsLocalISO = (ts) => localISO(new Date(ts));
  function buildSummary() {
    const today = todayISO(), tomorrow = addDays(1);
    const visits = db.visits.filter((v) => tsLocalISO(v.saved_at) === today);
    const flagged = visits.filter((v) => v.dangers && v.dangers.length);
    const meds = {};
    visits.forEach((v) => (v.medicines_needed || []).forEach((m) => { (meds[m] = meds[m] || []).push(v.beneficiary_name); }));
    const dueTomorrow = db.beneficiaries.filter((b) => b.next_due === tomorrow);
    const L = {
      en: { title: 'ASHA daily report', visits: 'Visits done', danger: 'Danger signs — refer to PHC', meds: 'Medicines needed', due: "Tomorrow's due visits", none: 'none' },
      te: { title: 'ASHA రోజువారీ నివేదిక', visits: 'చేసిన సందర్శనలు', danger: 'ప్రమాద సంకేతాలు — PHC కి పంపండి', meds: 'కావాల్సిన మందులు', due: 'రేపటి సందర్శనలు', none: 'లేవు' },
      hi: { title: 'ASHA दैनिक रिपोर्ट', visits: 'की गई विज़िट', danger: 'खतरे के संकेत — PHC भेजें', meds: 'ज़रूरी दवाएँ', due: 'कल की विज़िट', none: 'कोई नहीं' },
    }[lang];
    const lines = [`${L.title} — ${fmtDate(today)}`, '', `${L.visits}: ${visits.length}`];
    visits.forEach((v) => lines.push(`• ${v.beneficiary_name} — ${vtype(v.visit_type)}${v.bp_systolic != null ? `, BP ${v.bp_systolic}/${v.bp_diastolic}` : ''}${v.weight_kg != null ? `, ${v.weight_kg} kg` : ''}${v.temperature_c != null ? `, ${v.temperature_c}°C` : ''}`));
    lines.push('', `${L.danger}: ${flagged.length || L.none}`);
    flagged.forEach((v) => lines.push(`⚠️ ${v.beneficiary_name}: ${v.dangers.join(', ')}`));
    const medNames = Object.keys(meds);
    lines.push('', `${L.meds}: ${medNames.length ? '' : L.none}`);
    medNames.forEach((m) => lines.push(`• ${m} — ${meds[m].join(', ')}`));
    lines.push('', `${L.due}: ${dueTomorrow.length ? '' : L.none}`);
    dueTomorrow.forEach((b) => lines.push(`• ${b.name} (${b.household || vtype(b.default_visit_type)})`));
    const names = (arr, f) => (arr.length ? ': ' + arr.map(f).join(', ') : '');
    const spoken = {
      en: `${visits.length} visits today. ${flagged.length} with danger signs${names(flagged, (v) => v.beneficiary_name)}. ${medNames.length ? 'Medicines needed: ' + medNames.join(', ') + '.' : ''} ${dueTomorrow.length} visits due tomorrow${names(dueTomorrow, (b) => b.name)}.`,
      te: `ఈ రోజు ${visits.length} సందర్శనలు. ${flagged.length} మందికి ప్రమాద సంకేతాలు${names(flagged, (v) => v.beneficiary_name)}. ${medNames.length ? 'కావాల్సిన మందులు: ' + medNames.join(', ') + '.' : ''} రేపు ${dueTomorrow.length} సందర్శనలు${names(dueTomorrow, (b) => b.name)}.`,
      hi: `आज ${visits.length} विज़िट। ${flagged.length} में खतरे के संकेत${names(flagged, (v) => v.beneficiary_name)}। ${medNames.length ? 'ज़रूरी दवाएँ: ' + medNames.join(', ') + '।' : ''} कल ${dueTomorrow.length} विज़िट${names(dueTomorrow, (b) => b.name)}।`,
    };
    return { text: lines.join('\n'), spoken };
  }
  function showSummary(read) {
    const s = buildSummary();
    $('summary').hidden = false;
    $('summaryText').textContent = s.text;
    $('waBtn').href = 'https://wa.me/?text=' + encodeURIComponent(s.text);
    if (read) { $('summary').scrollIntoView({ behavior: 'smooth', block: 'start' }); speak(s.spoken); }
  }
  function hideSummary() { $('summary').hidden = true; }

  // ---------------- lists ----------------
  function listItem(who, meta, badgeText, red) {
    const li = document.createElement('li');
    const left = document.createElement('div');
    const w = document.createElement('div'); w.className = 'who'; w.textContent = who;
    const m = document.createElement('div'); m.className = 'meta'; m.textContent = meta;
    left.append(w, m);
    const badge = document.createElement('span'); badge.className = 'badge' + (red ? ' red' : ''); badge.textContent = badgeText;
    li.append(left, badge);
    return li;
  }
  function renderLists() {
    const today = todayISO(), tomorrow = addDays(1);
    const ul = $('dueList'); ul.innerHTML = '';
    db.beneficiaries.filter((b) => b.next_due).sort((a, b) => a.next_due.localeCompare(b.next_due)).forEach((b) => {
      const when = b.next_due < today ? tr('overdue') : b.next_due === today ? tr('due_today') : b.next_due === tomorrow ? tr('due_tomorrow') : fmtDate(b.next_due);
      ul.append(listItem(b.name, `${vtype(b.default_visit_type)} · ${b.household || ''}`, when, b.next_due < today));
    });
    const dl = $('doneList'); dl.innerHTML = '';
    const done = db.visits.filter((v) => tsLocalISO(v.saved_at) === today).reverse();
    if (!done.length) { const li = document.createElement('li'); li.className = 'meta'; li.textContent = tr('no_visits'); dl.append(li); }
    done.forEach((v) => {
      const flag = v.dangers && v.dangers.length;
      const meta = [vtype(v.visit_type), v.bp_systolic != null ? `BP ${v.bp_systolic}/${v.bp_diastolic}` : '', v.weight_kg != null ? v.weight_kg + ' kg' : ''].filter(Boolean).join(' · ');
      const li = listItem(v.beneficiary_name, meta, flag ? '⚠️ PHC' : '✓', flag);
      if (flag) li.classList.add('flag');
      dl.append(li);
    });
  }

  // ---------------- language ----------------
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = tr(el.dataset.i18n); });
    document.querySelectorAll('.lang').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.lang === lang)));
    renderLists();
    if (draft && !$('review').hidden) renderReview();
    if (!$('summary').hidden) showSummary(false);
    if (!SR) setStatus(tr('no_speech_api'));
  }

  const DEMOS = [
    'Lakshmi, seven months pregnant, BP 140 by 90, swelling in feet, iron tablets finished, next visit Monday',
    'లక్ష్మి ఏడు నెలల గర్భిణి, బీపీ 140 బై 90, కాళ్ళ వాపు, ఐరన్ మాత్రలు అయిపోయాయి, సోమవారం మళ్ళీ',
    'Kavitha baby weight 2.2 kg, not feeding properly, ORS given, repu malli vastanu',
    'Fatima ko 4 din se bukhar hai, 102 degree, paracetamol diya, kal phir aana',
    'Sunitha after delivery, BP 120 by 80, calcium tablets given, next week',
    'Renuka 5 months pregnant, BP 410 by 90',
  ];

  function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.timer); toast.timer = setTimeout(() => { t.hidden = true; }, 2200); }

  // ---------------- wire up ----------------
  $('mic').addEventListener('click', onMic);
  document.querySelectorAll('.lang').forEach((b) => b.addEventListener('click', () => {
    lang = b.dataset.lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
    applyLang();
  }));
  $('typeToggle').addEventListener('click', () => { $('typeForm').hidden = !$('typeForm').hidden; if (!$('typeForm').hidden) $('typeInput').focus(); });
  $('typeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = $('typeInput').value.trim();
    if (!v) return;
    $('typeInput').value = '';
    $('transcript').hidden = false; $('transcript').textContent = v;
    stopListening();
    if (pendingAnswer) return pendingAnswer(v);
    if (draft && !$('review').hidden) return handleConfirm(v);
    failCount = 0; handleVisit(v, false);
  });
  $('saveBtn').addEventListener('click', saveDraft);
  $('fixBtn').addEventListener('click', () => listen('confirm', handleConfirm));
  $('discardBtn').addEventListener('click', discardDraft);
  $('summaryBtn').addEventListener('click', () => showSummary(true));
  $('closeSummary').addEventListener('click', hideSummary);
  $('copyBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('summaryText').textContent); toast(tr('copied')); } catch (e) { toast('Copy failed'); } });
  $('resetBtn').addEventListener('click', () => { db = seed(); persist(); draft = null; $('review').hidden = true; hideQuestion(); hideSummary(); renderLists(); toast(tr('reset_confirm')); });
  DEMOS.forEach((d) => {
    const b = document.createElement('button'); b.className = 'demo'; b.textContent = '▶ ' + d;
    b.onclick = () => { stopListening(); $('transcript').hidden = false; $('transcript').textContent = d; failCount = 0; handleVisit(d, false); };
    $('demoList').append(b);
  });
  applyLang();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

  // test hooks
  window.__saathi = { get draft() { return draft; }, get db() { return db; }, handleVisit, handleConfirm, saveDraft, buildSummary, correct };
})();
