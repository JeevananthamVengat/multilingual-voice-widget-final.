import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { checkHealth } from '../services/api';
import { listVoicesForRegion, speak, stopSpeaking } from '../services/ttsService';
import { EDGE_VOICES } from '../config/languages';

function Dot({ ok }) {
  return (
    <span className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${ok ? 'bg-teal-400' : 'bg-red-400'}`} />
  );
}

export default function SettingsModal({ onClose }) {
  const { language, region, gender, addNotification } = useStore();
  const [health,  setHealth]  = useState(null);
  const [voices,  setVoices]  = useState([]);
  const [testing, setTesting] = useState(false);
  const [tab,     setTab]     = useState('status');

  useEffect(() => {
    checkHealth().then(setHealth).catch(() => setHealth({ status: 'offline', services: {} }));
    listVoicesForRegion(region?.id || 'ta-IN').then(setVoices);
  }, [region]);

  const testTTS = async () => {
    setTesting(true);
    const samples = {
      ta: 'வணக்கம்! நான் உங்களுக்கு உதவ இங்கே இருக்கிறேன்.',
      hi: 'नमस्ते! मैं आपकी मदद करने के लिए यहाँ हूँ।',
      en: 'Hello! I am here to help you in any language.',
      te: 'నమస్కారం! నేను మీకు సహాయం చేయడానికి ఇక్కడ ఉన్నాను.',
      kn: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ಇಲ್ಲಿದ್ದೇನೆ.',
      ml: 'നമസ്കാരം! ഞാൻ നിങ്ങളെ സഹായിക്കാൻ ഇവിടെ ഉണ്ട്.',
      mr: 'नमस्कार! मी तुमच्या मदतीसाठी इथे आहे.',
      gu: 'નમસ્તે! હું તમારી મદદ કરવા અહીં છું.',
      pa: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡੀ ਮਦਦ ਕਰਨ ਲਈ ਇੱਥੇ ਹਾਂ।',
      es: '¡Hola! Estoy aquí para ayudarte.',
      fr: 'Bonjour! Je suis ici pour vous aider.',
      ar: 'مرحباً! أنا هنا لمساعدتك.',
      zh: '你好！我在这里为您提供帮助。',
      ja: 'こんにちは！お手伝いします。',
      ko: '안녕하세요! 도와드리겠습니다.',
    };
    const text = samples[language.groqCode] || samples.en;
    try {
      await speak(text, region.id, gender, {
        onEnd:   () => setTesting(false),
        onError: () => { setTesting(false); addNotification({ type: 'error', message: 'TTS test failed — is backend running?' }); },
      });
    } catch (e) {
      setTesting(false);
      addNotification({ type: 'error', message: e.message });
    }
  };

  const svc   = health?.services || {};
  const allOk = health?.status === 'ok';
  const edgeVoices = EDGE_VOICES[region?.id] || {};

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}>

      <div className="w-full max-w-lg bg-gray-900 border border-white/15 rounded-3xl overflow-hidden shadow-2xl animate-slide-up">

        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2 className="text-base font-semibold text-white">⚙️ Settings & Status</h2>
            <p className="text-xs text-white/40 mt-0.5">Backend services · Voice preview · API docs</p>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/60 hover:text-white transition-all text-sm">✕</button>
        </div>

        <div className="flex gap-1 px-6 pt-4">
          {[
            { id: 'status', label: '🟢 Service Status' },
            { id: 'voices', label: '🔊 Voice Preview' },
            { id: 'docs',   label: '📖 API Docs' },
          ].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                tab === t.id ? 'bg-indigo-500/30 text-indigo-300' : 'text-white/40 hover:text-white/70 hover:bg-white/5'
              }`}>{t.label}</button>
          ))}
        </div>

        <div className="px-6 py-4 space-y-5 max-h-[60vh] overflow-y-auto">

          {tab === 'status' && (
            <div className="space-y-4">
              <div className="bg-white/5 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Dot ok={allOk} />
                  <span className="text-sm font-medium text-white">
                    Backend {allOk ? 'Connected' : health?.status === 'offline' ? 'Offline' : 'Connecting…'}
                  </span>
                  <span className="text-xs text-white/30 ml-auto">localhost:3001</span>
                </div>
                {health && (
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'groq',  label: '🤖 Groq LLM/STT',  hint: 'GROQ_API_KEY' },
                      { key: 'sms',   label: '💬 SMS (Fast2SMS)', hint: 'FAST2SMS_API_KEY' },
                      { key: 'email', label: '📧 Email (Gmail)',  hint: 'EMAIL_USER' },
                      { key: 'call',  label: '📞 Call (Twilio)', hint: 'TWILIO_ACCOUNT_SID' },
                    ].map(({ key, label, hint }) => (
                      <div key={key} className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
                        <Dot ok={svc[key]} />
                        <div>
                          <div className="text-xs text-white/70">{label}</div>
                          {!svc[key] && <div className="text-[10px] text-white/30">{hint} missing</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white/5 rounded-2xl p-4 space-y-2">
                <div className="text-xs font-medium text-white/50 uppercase tracking-wider mb-3">Current Session</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    ['Language',    `${language.flag} ${language.name}`],
                    ['Region',      region?.name || '—'],
                    ['Dialect',     region?.accent || '—'],
                    ['Gender',      gender === 'female' ? '♀ Female' : '♂ Male'],
                    ['STT Engine',  'Groq Whisper v3'],
                    ['LLM',         'LLaMA 3.3 70B'],
                    ['TTS Primary', 'Edge Neural (backend)'],
                    ['TTS Fallback','Web Speech API'],
                    ['Edge Voice',  edgeVoices[gender] || edgeVoices.female || '—'],
                    ['Groq Code',   language.groqCode],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2 border-b border-white/5 pb-1">
                      <span className="text-white/40">{k}</span>
                      <span className="text-white/80 font-medium text-right text-[11px]">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {!allOk && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-200 space-y-1">
                  <div className="font-medium">Setup required</div>
                  <div className="text-amber-300/70">
                    1. Edit <code className="bg-amber-500/20 px-1 rounded">backend/.env</code> and add <code className="bg-amber-500/20 px-1 rounded">GROQ_API_KEY</code><br />
                    2. Run <code className="bg-amber-500/20 px-1 rounded">npm run dev</code> from the project root
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'voices' && (
            <div className="space-y-4">
              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3 text-xs text-indigo-200">
                <div className="font-medium mb-1">⚡ Edge Neural TTS (Active)</div>
                <div className="text-indigo-300/70">
                  Female: <code className="bg-indigo-500/20 px-1 rounded">{edgeVoices.female || '—'}</code><br />
                  Male: <code className="bg-indigo-500/20 px-1 rounded">{edgeVoices.male || '—'}</code>
                </div>
              </div>

              <button
                onClick={testTTS}
                disabled={testing}
                className="w-full py-2.5 bg-purple-500 hover:bg-purple-400 disabled:opacity-40 rounded-xl text-sm font-medium text-white transition-all">
                {testing ? '🔊 Playing…' : `🔊 Test ${region?.name} ${gender} Voice`}
              </button>

              {voices.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs text-white/40">{voices.length} browser voice(s) also available for {region?.name}:</div>
                  {voices.map((v, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-2">
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-white/70 truncate">{v.name}</div>
                        <div className="text-[10px] text-white/30">{v.lang}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-white/5 rounded-2xl p-4 space-y-2 text-xs">
                <div className="font-medium text-white/60">Install OS voices for browser fallback</div>
                <div className="space-y-1.5 text-white/40">
                  <div><span className="text-white/60">Windows:</span> Settings → Time &amp; Language → Speech → Add voices</div>
                  <div><span className="text-white/60">macOS:</span> System Settings → Accessibility → Spoken Content → Voices</div>
                  <div><span className="text-white/60">Chrome:</span> Uses Google online voices — good Indian language support</div>
                </div>
              </div>
            </div>
          )}

          {tab === 'docs' && (
            <div className="space-y-3 text-xs">
              {[
                { name: 'Groq Cloud',           url: 'https://console.groq.com',                      color: 'indigo', desc: 'LLM (LLaMA 3.3 70B) + STT (Whisper Large-v3)',  free: '14,400 req/hr · 7,200s audio/hr' },
                { name: 'Edge TTS (Microsoft)', url: 'https://azure.microsoft.com/en-us/products/ai-services/text-to-speech', color: 'teal', desc: '300+ neural voices, all Indian languages', free: '100% Free — no API key needed' },
                { name: 'Fast2SMS',             url: 'https://www.fast2sms.com/docs',                  color: 'teal',   desc: 'India SMS API — Dev route',                    free: '100 free SMS/day' },
                { name: 'Textbelt',             url: 'https://textbelt.com',                           color: 'teal',   desc: 'Global SMS, key="textbelt" for free',           free: '1 free SMS/day' },
                { name: 'Gmail SMTP',           url: 'https://nodemailer.com',                         color: 'purple', desc: 'Email via Gmail App Passwords',                free: '500 emails/day' },
                { name: 'Twilio Voice',         url: 'https://www.twilio.com/docs/voice',              color: 'orange', desc: 'Programmable Voice calls + TwiML IVR',        free: '$15 free trial credit' },
                { name: 'Web Speech API',       url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API', color: 'pink', desc: 'Browser-native TTS (fallback)', free: '100% free, built into Chrome/Edge' },
              ].map((d) => (
                <div key={d.name} className="bg-white/5 rounded-2xl p-3 space-y-1 border border-white/10">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-white/80">{d.name}</div>
                    <a href={d.url} target="_blank" rel="noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 underline whitespace-nowrap transition-colors text-[10px]">docs ↗</a>
                  </div>
                  <div className="text-white/50">{d.desc}</div>
                  <div className="text-teal-400/80">✅ {d.free}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t border-white/10 flex justify-end">
          <button onClick={onClose}
            className="px-5 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-sm text-white/70 transition-all">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
