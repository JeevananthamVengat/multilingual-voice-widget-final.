# 🎙 Multilingual Voice Widget

A full-stack widget with **STT + TTS + Groq LLM** supporting 15+ languages, regional dialects,
Male/Female voice selection, Text & Voice modes, and 4 AI Agent tools (Voice, SMS, Email, Call).

---

## 📁 Project Structure

```
multilingual-voice-widget/
├── package.json                    ← Root scripts (run both dev servers)
│
├── backend/                        ← Node.js / Express API
│   ├── server.js                   ← Main entry, middleware, routes
│   ├── .env.example                ← Copy → .env, fill API keys
│   ├── package.json
│   ├── routes/
│   │   ├── chat.js                 ← POST /api/chat  (Groq LLM)
│   │   ├── transcribe.js           ← POST /api/transcribe  (Groq Whisper STT)
│   │   ├── sms.js                  ← POST /api/sms/send|compose
│   │   ├── email.js                ← POST /api/email/send|compose
│   │   └── call.js                 ← POST /api/call/make|script
│   └── services/
│       ├── groqService.js          ← Groq Whisper + LLaMA integration
│       ├── smsService.js           ← Fast2SMS (India) + Textbelt (global)
│       ├── emailService.js         ← Nodemailer + Gmail SMTP
│       └── callService.js          ← Twilio Programmable Voice
│
└── frontend/                       ← React + Vite + TailwindCSS
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx                  ← Main layout
        ├── index.css
        ├── config/
        │   └── languages.js         ← 15 languages × regional variants
        ├── store/
        │   └── useStore.js          ← Zustand global state
        ├── services/
        │   ├── api.js               ← Axios calls to backend
        │   └── ttsService.js        ← Web Speech API TTS (browser-native)
        ├── hooks/
        │   ├── useSTT.js            ← MediaRecorder → Groq Whisper
        │   └── useChat.js           ← STT + LLM + TTS pipeline
        └── components/
            ├── LanguageSelector.jsx  ← Language + Region dropdown
            ├── VoiceControls.jsx     ← Gender/Mode/TTS toggles
            ├── MicButton.jsx         ← Animated hold-to-record button
            ├── ChatMessages.jsx      ← Chat bubbles + thinking indicator
            ├── ChatInput.jsx         ← Text & Voice input modes
            ├── AgentPanel.jsx        ← 4 agent tool panels with ON/OFF
            └── Notifications.jsx     ← Toast notifications
```

---

## ⚡ Quick Start

### Step 1 — Prerequisites
```bash
node --version   # v18 or higher required
npm  --version   # v9 or higher
```

### Step 2 — Clone & Install
```bash
git clone <your-repo-url>
cd multilingual-voice-widget

# Install concurrently (root)
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Step 3 — Configure Environment

#### Backend
```bash
cp backend/.env.example backend/.env
```
Then edit `backend/.env` and add your API keys (see API Keys section below).

#### Frontend
```bash
cp frontend/.env.example frontend/.env
```

### Step 4 — Run Development Servers
```bash
# From root directory — starts both backend (port 3001) + frontend (port 5173)
npm run dev

# OR run separately:
npm run dev:backend    # Terminal 1
npm run dev:frontend   # Terminal 2
```

Open: **http://localhost:5173**

---

## 🔑 API Keys — Where to Get Them (All Free Tiers)

### 1. Groq API Key ⭐ (REQUIRED — LLM + STT)
- **URL**: https://console.groq.com/keys
- **Free**: Yes — very generous free tier
- **Used for**: Whisper Large-v3 (STT) + LLaMA 3.1 70B (chat)
- **Add to**: `backend/.env` as `GROQ_API_KEY`

### 2. Fast2SMS (SMS — India)
- **URL**: https://www.fast2sms.com
- **Free**: 100 free SMS/day on Developer API
- **Setup**: Register → API → Dev API → copy Authorization key
- **Add to**: `backend/.env` as `FAST2SMS_API_KEY`

### 3. Textbelt (SMS — International fallback)
- **URL**: https://textbelt.com
- **Free**: Use key `textbelt` for 1 free SMS/day
- **Add to**: `backend/.env` as `TEXTBELT_API_KEY=textbelt`

### 4. Gmail SMTP (Email Agent)
- **Setup**:
  1. Enable 2-Factor Auth on your Gmail account
  2. Go to: Google Account → Security → App Passwords
  3. Create an App Password for "Mail"
  4. Copy the 16-char password (no spaces)
- **Add to**: `backend/.env` as `EMAIL_USER` and `EMAIL_APP_PASSWORD`

### 5. Twilio (Call Agent)
- **URL**: https://console.twilio.com
- **Free**: $15.50 trial credit (no credit card needed initially)
- **Setup**: Register → get Account SID, Auth Token, Phone Number
- **Add to**: `backend/.env` as `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`

---

## 📦 All Packages Installed

### Backend (`cd backend && npm install`)
| Package | Purpose |
|---------|---------|
| `express` | HTTP server framework |
| `cors` | Cross-origin resource sharing |
| `helmet` | HTTP security headers |
| `express-rate-limit` | API rate limiting |
| `dotenv` | Load .env variables |
| `groq-sdk` | Groq LLM + Whisper STT API |
| `multer` | Multipart file upload (audio) |
| `axios` | HTTP client for Fast2SMS, Textbelt |
| `nodemailer` | Email via Gmail SMTP |
| `twilio` | Programmable Voice calls + SMS |
| `form-data` | FormData construction |
| `nodemon` | Dev: auto-restart on file change |

### Frontend (`cd frontend && npm install`)
| Package | Purpose |
|---------|---------|
| `react` + `react-dom` | UI framework |
| `vite` | Build tool + dev server |
| `@vitejs/plugin-react` | React fast-refresh plugin |
| `tailwindcss` | Utility-first CSS |
| `autoprefixer` + `postcss` | CSS processing |
| `zustand` | Lightweight global state |
| `axios` | HTTP client |
| `react-icons` | Icon set |

---

## 🌐 Supported Languages & Regions

| Language | Regions |
|----------|---------|
| Tamil 🇮🇳 | Indian Tamil, Sri Lankan Tamil, Malaysian Tamil, Singapore Tamil |
| English 🇺🇸 | US, Indian, UK, Australian, Canadian |
| Hindi 🇮🇳 | Standard |
| Telugu 🇮🇳 | Andhra / Telangana |
| Kannada 🇮🇳 | Bengaluru |
| Malayalam 🇮🇳 | Kerala |
| Marathi 🇮🇳 | Pune / Mumbai |
| Gujarati 🇮🇳 | Ahmedabad |
| Punjabi 🇮🇳🇵🇰 | India / Pakistan |
| Spanish 🇪🇸 | Spain, US, Mexico |
| French 🇫🇷 | France, Canada |
| Arabic 🇸🇦 | Saudi, UAE, Egypt |
| Chinese 🇨🇳 | Simplified, Traditional |
| Japanese 🇯🇵 | Standard |
| Korean 🇰🇷 | Seoul |

---

## 🛠 Agent Tools

| Agent | Provider | Free Tier | Toggle |
|-------|----------|-----------|--------|
| Voice Agent | Groq Whisper + LLaMA + WebSpeech | ✅ Free | ON/OFF + mode switch |
| SMS Agent | Fast2SMS (India) / Textbelt (Global) | ✅ Free | ON/OFF + AI compose |
| Email Agent | Gmail SMTP (Nodemailer) | ✅ Free | ON/OFF + AI compose |
| Call Agent | Twilio Programmable Voice | Free $15 trial | ON/OFF + script gen |

---

## 🔧 How It Works

### STT Pipeline
```
Browser Microphone
   → MediaRecorder (webm/opus)
   → POST /api/transcribe
   → Groq Whisper Large-v3
   → JSON { transcript: "..." }
```

### TTS Pipeline
```
LLM Response text
   → Web Speech API (browser-native, FREE)
   → findBestVoice(regionCode, gender)
   → SpeechSynthesisUtterance with tuned rate/pitch
   → Audio output
```

### Chat Pipeline
```
User input (text or transcribed)
   → Groq LLaMA 3.1 70B
   → System prompt: language + region + agent mode
   → Response → TTS → spoken aloud
```

---

## ⚠️ Troubleshooting

**"No voices available for Tamil"**
Install Tamil/Indian language packs on your OS:
- Windows: Settings → Time & Language → Speech → Add voices
- macOS: System Preferences → Accessibility → Spoken Content → System Voice → Customize
- Linux: Install `espeak-ng` + language packs

**Microphone not working**
- HTTPS required in production (localhost is exempt)
- Check browser permissions for microphone access

**Groq rate limit**
- Whisper: 7200 seconds audio/hour on free tier
- LLM: 14,400 requests/hour for LLaMA 3.1 70B

**Fast2SMS requires DLT registration for transactional SMS in India**
- For dev/testing, use the Developer API (no DLT needed)
