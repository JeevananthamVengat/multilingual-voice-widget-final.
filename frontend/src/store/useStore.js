import { create } from 'zustand';
import { LANGUAGES, getLangById, getDefaultRegion } from '../config/languages';

const defaultLang   = getLangById('tamil');
const defaultRegion = defaultLang.regions[0];

export const useStore = create((set, get) => ({
  // ── Language / Voice settings ──────────────────────────
  language:   defaultLang,
  region:     defaultRegion,
  gender:     'female',          // 'female' | 'male'
  inputMode:  'text',            // 'text' | 'voice'
  ttsEnabled: true,

  setLanguage: (lang) => {
    const l = typeof lang === 'string' ? getLangById(lang) : lang;
    set({ language: l, region: l.regions[0] });
  },
  setRegion:  (r) => set({ region: r }),
  setGender:  (g) => set({ gender: g }),
  setInputMode: (m) => set({ inputMode: m }),
  toggleTTS:  () => set((s) => ({ ttsEnabled: !s.ttsEnabled })),

  // ── Chat history ───────────────────────────────────────
  messages: [],
  addMessage: (msg) => set((s) => ({ messages: [...s.messages, { ...msg, id: Date.now() + Math.random() }] })),
  clearMessages: () => set({ messages: [] }),

  // ── Recording state ────────────────────────────────────
  isRecording:     false,
  isTranscribing:  false,
  isSpeaking:      false,
  isThinking:      false,
  setRecording:    (v) => set({ isRecording: v }),
  setTranscribing: (v) => set({ isTranscribing: v }),
  setSpeaking:     (v) => set({ isSpeaking: v }),
  setThinking:     (v) => set({ isThinking: v }),

  // ── Agent tools config ─────────────────────────────────
  agents: {
    voice: { enabled: false, config: {} },
    sms:   { enabled: false, config: { to: '', aiCompose: true } },
    email: { enabled: false, config: { to: '', cc: '', aiCompose: true } },
    call:  { enabled: false, config: { to: '', aiCompose: true } },
  },
  toggleAgent: (id) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [id]: { ...s.agents[id], enabled: !s.agents[id].enabled },
      },
    })),
  setAgentConfig: (id, cfg) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [id]: { ...s.agents[id], config: { ...s.agents[id].config, ...cfg } },
      },
    })),

  // ── Active agent mode (for chat context) ──────────────
  activeAgentMode: 'chat',   // 'chat'|'voice'|'sms'|'email'|'call'
  setActiveAgentMode: (m) => set({ activeAgentMode: m }),

  // ── Notifications ──────────────────────────────────────
  notifications: [],
  addNotification: (n) => {
    const id = Date.now();
    set((s) => ({ notifications: [...s.notifications, { ...n, id }] }));
    setTimeout(() => set((s) => ({ notifications: s.notifications.filter((x) => x.id !== id) })), 4000);
  },
}));
