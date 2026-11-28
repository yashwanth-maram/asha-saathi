# ASHA Saathi — speak the visit, skip the register

**Theme: Healthcare access · Scaler × Wispr Flow "Build for Bharat" · Team Phoenix**

India's 10 lakh+ ASHA health workers write every home visit twice: once in a paper register, again in a phone app, often late at night, in English form fields on a small keyboard. **ASHA Saathi** lets her simply *say* what happened, in Telugu, Hindi, English or a mix. It turns the speech into a structured visit record, reads it back for confirmation, flags danger signs with "refer to PHC today", and builds her daily report.

> ASHA Saathi records and reminds. It does **not** diagnose — the ASHA / ANM decides.

---

## Run it (no API keys needed)

```bash
git clone <this repo> && cd asha-saathi
docker compose up --build
# open http://localhost:3000 in Chrome (voice input uses Chrome's Web Speech API)
```

Without Docker: `node server.js` (Node 18+, zero npm dependencies). Tests: `npm test`.

**Mic tip:** browsers only allow the microphone on `https://` or `http://localhost`. If you have no mic, open **"Try an example"** for one-tap demo notes, or use **"Type instead"**.

### Optional: plug in an LLM
The app ships with a built-in rule-based Telugu/Hindi/English parser, so it works fully offline and with no keys. To also use an LLM for extraction (with automatic fallback to the parser), copy `.env.example` to `.env` and set:

| Variable | Default | Notes |
|---|---|---|
| `LLM_API_KEY` | *(empty)* | Any OpenAI-compatible provider. Empty = rule parser only |
| `LLM_BASE_URL` | `https://api.openai.com/v1` | e.g. Gemini `https://generativelanguage.googleapis.com/v1beta/openai`, Groq `https://api.groq.com/openai/v1` |
| `LLM_MODEL` | `gpt-4o-mini` | e.g. `gemini-2.0-flash` |

---

## The core voice flow

1. She taps the big mic and speaks: *"Lakshmi, seven months pregnant, BP 140 by 90, swelling in feet, iron tablets finished, next visit Monday."* (or the same in Telugu: *"లక్ష్మి ఏడు నెలల గర్భిణి, బీపీ 140 బై 90, కాళ్ళ వాపు…"*)
2. Live transcript appears; recording stops after 2 s of silence.
3. The note becomes a structured record: name, visit type (ANC/PNC/newborn/child/fever), pregnancy month, BP, weight, temperature, fever days, symptoms, medicines given/needed, next visit date.
4. The name is fuzzy-matched to her beneficiary list (edit distance ≤ 2, Telugu/Hindi/English spellings). If several match, she is asked which one; if none, she is offered "Add as new".
5. The card is **read back aloud** in her language. She says **"correct / సరే / हाँ"** to save, or a correction like **"change BP to 130 by 85"**. Only that field changes, highlighted and read back.
6. **Danger rules run in plain code, never in an LLM:** BP ≥ 140/90 in pregnancy, newborn < 2.5 kg, fever > 3 days, temperature ≥ 39 °C, or danger symptoms (bleeding, convulsions, breathlessness, blurred vision, baby not feeding). These trigger a red banner plus a spoken *"Danger sign … Please refer to PHC today."*
7. **"Today's summary"** (button or spoken): visits done, danger flags, medicines needed, tomorrow's due visits, with **Copy** and **Share on WhatsApp**.

## When things go wrong

| Problem | What ASHA Saathi does |
|---|---|
| Noise / too short / low confidence | "I could not hear clearly, please say it again" → after 2 failures offers **Type instead** |
| Mixed languages | Telugu, Hindi and English keywords, number words (ఏడు, सात, seven) and native digits (౭, ७) are all understood; medical words like BP, iron and ORS stay in English |
| Misheard numbers | Implausible values (BP outside 70–220, weight outside 0.5–120 kg, temp outside 34–43 °C, month outside 1–10) are **never saved silently**: *"Did you say BP 410 by 90?"* |
| Misheard names | Transcript is always shown, and names are fuzzy-matched against her own list |
| Missing name / visit type | One short spoken question per missing field |
| No internet | App shell is cached (PWA service worker) and the same parser runs in the browser |
| LLM returns bad JSON / is down | Retry once, then fall back to the rule parser |
| No speech support (non-Chrome) | Clear message, plus typing and one-tap examples |

## Architecture

```
public/
  index.html, styles.css   mobile-first UI, big touch targets, high contrast
  app.js                   voice flow state machine, Web Speech API (te-IN / hi-IN / en-IN), speechSynthesis read-back, localStorage
  parser.js                rule-based multilingual extractor + danger rules + plausibility checks (shared by browser and server)
  sw.js, manifest          offline PWA
server.js                  zero-dependency Node server: static files + POST /api/extract (LLM optional → rule fallback)
test/parser.test.js        acceptance tests (npm test)
```

- **Speech to text:** browser Web Speech API in Chrome (te-IN, hi-IN, en-IN). No key needed.
- **Text to speech:** `speechSynthesis`; if the phone has no Telugu voice it falls back to Hindi/English speech while the screen stays in Telugu.
- **Data:** stays on the phone (localStorage). No login, no server-side storage.

## Tests (`npm test`)
The Lakshmi example saves correctly with a high-BP banner · a Telugu-script note · a mixed Telugu-English note · a Hindi-English fever note (°F→°C, fever days, danger) · a newborn low-weight note · missing fields stay null · "change BP to 130 by 85" updates only BP · "BP 410 by 90" triggers confirmation · fuzzy names · yes/summary voice commands · the API works with no key.

## Limitations (honest)
- Speech accuracy depends on the browser's speech engine; dialect-heavy Telugu may need the read-back correction step.
- Not yet synced with government systems; it saves time on the ASHA's own records and daily report first.
- Demo data is synthetic; no real patient data is used.
