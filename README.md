<p align="center">
  <img src="docs/banner.svg" alt="ASHA Saathi — Speak the visit. Skip the register." width="100%">
</p>

<p align="center">
  <a href="https://asha-saathi-x675.onrender.com"><img alt="Live demo" src="https://img.shields.io/badge/Live%20demo-open%20in%20Chrome-12804F?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  <a href="https://youtu.be/3WCJ-JbxyXY"><img alt="Video demo" src="https://img.shields.io/badge/Demo%20video-2%3A24-E0483E?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <img alt="docker compose up" src="https://img.shields.io/badge/docker%20compose-up-2496ED?style=for-the-badge&logo=docker&logoColor=white">
</p>
<p align="center">
  <img alt="No API keys" src="https://img.shields.io/badge/API%20keys-none%20needed-0C3326?style=flat-square">
  <img alt="Languages" src="https://img.shields.io/badge/voice-Telugu%20%C2%B7%20Hindi%20%C2%B7%20English-F2A93B?style=flat-square">
  <img alt="Tests" src="https://img.shields.io/badge/tests-11%20passing-1FA36A?style=flat-square">
  <img alt="Offline" src="https://img.shields.io/badge/works-offline%20(PWA)-4B5A52?style=flat-square">
  <img alt="Dependencies" src="https://img.shields.io/badge/npm%20dependencies-0-4B5A52?style=flat-square">
</p>

<p align="center"><b>Theme:</b> Healthcare access · <b>Scaler × Wispr Flow “Build for Bharat”</b> · <b>Team Phoenix</b>, BVRIT Narsapur, Telangana</p>

---

## 🌙 The problem — 9:47 PM

The home visits are done. The paperwork isn’t.

India’s ASHA health workers write every visit **twice**: once in a paper register, then again in a government phone app, often late at night, in English form fields on a small keyboard. Names get misspelt, fields stay empty, and danger signs in pregnant women and newborns sit in a notebook instead of reaching the clinic the same day.

<p align="center"><img src="docs/stats.svg" alt="10.4 lakh ASHAs · ~75% of rural India · every visit written twice · 1 spoken sentence with Saathi" width="100%"></p>

<sub>Sources: 1.04 million ASHAs covering ~75% of the rural population (Avvenire / Khabar Lahariya, 2025); ASHAs reporting work until midnight to finish records offline and online (New Lines Magazine).</sub>

## 🎙️ The solution — speak once, confirm, act

**ASHA Saathi** lets her simply *say* what happened, in her own language, the way she’d tell her ANM. It turns that speech into a structured visit record, reads it back for confirmation, flags danger signs with **“refer to PHC today”**, and builds her daily report.

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screens/1-speak.jpg" alt="Speak in Telugu" width="200"><br><b>1 · Speak</b><br><sub>One big mic. Live transcript in Telugu.</sub></td>
    <td align="center" width="25%"><img src="docs/screens/2-record.jpg" alt="Structured record with danger alert" width="200"><br><b>2 · Record + alert</b><br><sub>Every field filled. High BP → refer to PHC today.</sub></td>
    <td align="center" width="25%"><img src="docs/screens/3-misheard.jpg" alt="Did you say BP 410/90?" width="200"><br><b>3 · Misheard? It asks</b><br><sub>Impossible values are never saved silently.</sub></td>
    <td align="center" width="25%"><img src="docs/screens/4-summary.jpg" alt="Daily summary" width="200"><br><b>4 · Daily summary</b><br><sub>Visits, danger signs, medicines, tomorrow. Share on WhatsApp.</sub></td>
  </tr>
</table>

### From 15 seconds of speech to a complete record

> 🗣️ **She says:** *లక్ష్మి ఏడు నెలల గర్భిణి, బీపీ 140 బై 90, కాళ్ళ వాపు, ఐరన్ మాత్రలు అయిపోయాయి, సోమవారం మళ్ళీ*
> <br><sub>“Lakshmi, seven months pregnant, BP 140 by 90, swelling in feet, iron tablets finished, again on Monday.”</sub>

| Field | Extracted | |
|---|---|---|
| 👤 Name | **Lakshmi** (matched from her list) | |
| 🤰 Visit | **Pregnancy check (ANC) · month 7** | |
| 🩺 BP | **140 / 90** | 🔴 **Danger: high BP in pregnancy → refer to PHC today** |
| 🦶 Symptom | **swelling** | |
| 💊 Medicine needed | **iron (IFA) tablets** | |
| 📅 Next visit | **Monday, 30 Nov** | |

*This is the prototype’s exact output for that Telugu sentence, and one of the automated tests.*

## 🔄 The voice flow

```mermaid
flowchart LR
    A["🎙️ Tap mic<br/>speak in Telugu / Hindi / English"] --> B["📝 Live transcript<br/>stops after 2 s silence"]
    B --> C["🧠 Extract record<br/>rule parser, optional LLM"]
    C --> D{"Name matched?<br/>Values plausible?"}
    D -- "No" --> E["❓ One short spoken question<br/>Which Lakshmi? Did you say 410?"]
    E --> C
    D -- "Yes" --> F["🔊 Read back aloud<br/>+ danger rules in code"]
    F --> G{"She says…"}
    G -- "correct / సరే / हाँ" --> H["✅ Saved on phone"]
    G -- "change BP to 130 by 85" --> I["✏️ Only that field changes"]
    I --> F
    H --> J["📋 Today's summary<br/>→ WhatsApp to ANM"]
```

## 🛡️ Built for how India actually speaks

| Situation | She says | ASHA Saathi does |
|---|---|---|
| 🔊 Noisy street | “…Lakshmi… *(bus horn)*…” | “I couldn’t hear clearly, please say it again.” After 2 tries → **Type instead** |
| 🔀 Mixed languages | “Lakshmi ki BP 140 by 90 undi, feet swelling” | Understands Telugu, Hindi & English words, number words (ఏడు, सात, seven) and native digits (౭, ७) |
| 🔢 Misheard number | “BP four-ten by ninety” | Never saved silently: **“Did you say BP 410 by 90?”** |
| 🔤 Name spelt differently | “Laxmi, seven months…” | Fuzzy-matched to *Lakshmi* in her list (edit distance ≤ 2); asks if two match |
| ❔ Something missing | “Seven months, BP normal” | One spoken question: “Whose visit is this?” |
| 📵 No signal | — | Installable offline PWA; the same parser runs on the phone |
| 🤖 LLM down / bad JSON | — | Retry once, then fall back to the built-in parser |

## 🚨 Danger rules — plain code, never AI

| Rule | Threshold | Spoken alert |
|---|---|---|
| High BP in pregnancy | **≥ 140 / 90** | “Danger sign: high BP in pregnancy. Please refer to PHC today.” |
| Low birth weight | **< 2.5 kg** | “…low birth weight…” |
| Long fever | **> 3 days** | “…fever for more than 3 days…” |
| High temperature | **≥ 39 °C** (°F auto-converted) | “…temperature 39 °C or above…” |
| Danger symptoms | bleeding · fits · breathlessness · blurred vision · baby not feeding | “…danger symptom…” |

> ⚕️ **ASHA Saathi records and reminds. It does not diagnose — the ASHA / ANM decides.** Data stays on the phone.

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Phone["📱 Browser / PWA (on her phone)"]
        UI["app.js<br/>voice flow state machine"]
        STT["Web Speech API<br/>te-IN · hi-IN · en-IN"]
        TTS["speechSynthesis<br/>spoken read-back"]
        P1["parser.js<br/>offline fallback"]
        DB[("localStorage<br/>visits + beneficiaries")]
        SW["sw.js<br/>offline cache"]
    end
    subgraph Server["🐳 Docker · Node 20 · zero npm deps"]
        API["POST /api/extract"]
        P2["parser.js<br/>rule engine + danger rules"]
        LLM["Optional LLM<br/>any OpenAI-compatible API"]
    end
    STT --> UI --> TTS
    UI <--> DB
    UI -- "online" --> API
    UI -. "offline" .-> P1
    API --> P2
    API -. "if LLM_API_KEY set" .-> LLM
```

## 🚀 Run it — one command, no keys

```bash
git clone https://github.com/yashwanth-maram/asha-saathi.git
cd asha-saathi
docker compose up --build
# → open http://localhost:3000 in Chrome
```

Without Docker: `node server.js` (Node 18+, **zero npm dependencies**). Tests: `npm test`.

> 🎤 Browsers allow the microphone only on `https://` or `http://localhost`. No mic? Open **“Try an example”** for one-tap demo notes, or use **“Type instead”**.

<details>
<summary><b>⚙️ Optional: plug in an LLM</b> (the app works fully without one)</summary>

Copy `.env.example` to `.env` and set:

| Variable | Default | Notes |
|---|---|---|
| `LLM_API_KEY` | *(empty)* | Empty = built-in rule parser only |
| `LLM_BASE_URL` | `https://api.openai.com/v1` | Gemini: `https://generativelanguage.googleapis.com/v1beta/openai` · Groq: `https://api.groq.com/openai/v1` |
| `LLM_MODEL` | `gpt-4o-mini` | e.g. `gemini-2.0-flash` |

Danger rules and plausibility checks always run in code, whichever engine extracts the record.
</details>

## ✅ Tests

`npm test` runs 11 acceptance tests:

| | Test |
|---|---|
| ✅ | Lakshmi example → correct record + high-BP danger |
| ✅ | Telugu-script note fills the right fields |
| ✅ | Mixed Telugu-English (Latin script) note |
| ✅ | Hindi-English fever note: fever days, °F → °C, danger |
| ✅ | Newborn low weight + “not feeding” |
| ✅ | Missing fields stay `null` (never invented) |
| ✅ | “change BP to 130 by 85” updates **only** BP |
| ✅ | “BP 410 by 90” is flagged for confirmation |
| ✅ | Fuzzy name matching |
| ✅ | Voice commands: yes / summary (Telugu, Hindi, English) |
| ✅ | API works with no key (rule engine) |

## 🗺️ Launch plan

```mermaid
timeline
    title From 5 ASHAs to a district
    Weeks 1-2 : Pilot with 5 ASHAs near Narsapur : Normal week vs Saathi week
    Month 2 : Tune on real speech : Add dialect words, test on low-end phones
    Months 3-6 : One block, ~150-200 ASHAs : Daily report to each ANM
    Year 1 : District + partners : District health office, NGOs, export to official formats
```

### 🎯 Pilot targets

| ⏱️ Time on records | 📋 Complete records | 🚑 Danger sign → referral | 🔁 Still using in week 2 |
|:---:|:---:|:---:|:---:|
| **−50%** | **90%+** | **< 24 h** | **4 of 5 ASHAs** |

**Main risk:** speech engines can mishear Telugu dialects and numbers outdoors. That’s why every record needs her spoken confirmation, impossible values are questioned instead of saved, and danger rules run in plain code.

## 📁 Project structure

```
asha-saathi/
├── public/
│   ├── index.html      # mobile-first UI, big touch targets, high contrast
│   ├── app.js          # voice flow, speech in/out, questions, summary, localStorage
│   ├── parser.js       # multilingual extractor + danger rules + plausibility checks
│   ├── styles.css
│   ├── sw.js           # offline PWA cache
│   └── manifest.webmanifest
├── server.js           # zero-dependency Node server + POST /api/extract
├── test/parser.test.js # 11 acceptance tests
├── Dockerfile
├── docker-compose.yml
└── .env.example        # optional LLM settings (all empty by default)
```

## ⚠️ Honest limitations

- Speech accuracy depends on the browser’s speech engine; dialect-heavy Telugu may need the read-back correction step.
- Not yet synced with government systems; it saves time on the ASHA’s own records and daily report first.
- All demo data is synthetic. No real patient data is used.

---

<p align="center"><b>Team Phoenix</b> · BVRIT Narsapur · Built for <b>Scaler × Wispr Flow — Build for Bharat</b><br>
<sub>Speak. Confirm. Refer the same day.</sub></p>
