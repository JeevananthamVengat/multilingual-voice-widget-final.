import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({ baseURL: BASE, timeout: 30000 });

// ── Chat ──────────────────────────────────────────────────────
export const sendChat = (messages, language, region, agentMode = 'chat') =>
  api.post('/api/chat', { messages, language, region, agentMode }).then((r) => r.data.reply);

// ── STT: Groq Whisper ─────────────────────────────────────────
export const transcribeAudio = (audioBlob, languageCode) => {
  const fd = new FormData();
  fd.append('audio', audioBlob, 'recording.webm');
  fd.append('language', languageCode || '');
  return api.post('/api/transcribe', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  }).then((r) => r.data.transcript);
};

// ── TTS: Edge Neural voices ───────────────────────────────────
export const getTTSVoices = () =>
  api.get('/api/tts/voices').then((r) => r.data);

export const getVoiceForRegion = (region, gender) =>
  api.get('/api/tts/voice', { params: { region, gender } }).then((r) => r.data.voice);

// ── SMS Agent ─────────────────────────────────────────────────
export const sendSMS = (to, message, language, region) =>
  api.post('/api/sms/send', { to, message, language, region }).then((r) => r.data);

export const composeSMS = (prompt, language, region) =>
  api.post('/api/sms/compose', { prompt, language, region }).then((r) => r.data.message);

export const sendSMSWithAI = (to, prompt, language, region) =>
  api.post('/api/sms/send', { to, prompt, language, region, aiCompose: true }).then((r) => r.data);

// ── Email Agent ───────────────────────────────────────────────
export const sendEmail = (to, subject, body, cc) =>
  api.post('/api/email/send', { to, subject, body, cc }).then((r) => r.data);

export const composeEmail = (prompt, language, region) =>
  api.post('/api/email/compose', { prompt, language, region }).then((r) => r.data);

export const sendEmailWithAI = (to, prompt, language, region, cc) =>
  api.post('/api/email/send', { to, prompt, language, region, cc, aiCompose: true }).then((r) => r.data);

// ── Call Agent ────────────────────────────────────────────────
export const makeCall = (to, message, languageCode) =>
  api.post('/api/call/make', { to, message, languageCode }).then((r) => r.data);

export const makeCallWithAI = (to, prompt, language, region, languageCode) =>
  api.post('/api/call/make', { to, prompt, language, region, languageCode, aiCompose: true }).then((r) => r.data);

export const composeCallScript = (prompt, language, region) =>
  api.post('/api/call/script', { prompt, language, region }).then((r) => r.data.script);

// ── Health ────────────────────────────────────────────────────
export const checkHealth = () => api.get('/api/health').then((r) => r.data);
