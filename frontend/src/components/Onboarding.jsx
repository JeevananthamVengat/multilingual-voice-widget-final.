import { useState } from 'react';
import { useStore } from '../store/useStore';
import { LANGUAGES } from '../config/languages';

const STEPS = [
  { id: 'welcome',  icon: '🌐', title: 'Multilingual Voice Widget',   subtitle: '15 languages · Regional dialects · Male & Female voices',           desc: 'Powered by Groq Whisper STT, LLaMA 3.3 LLM, and Microsoft Edge Neural TTS — no extra API key needed for voices.' },
  { id: 'language', icon: '🗣', title: 'Choose Your Language',         subtitle: 'Select language and regional dialect',                               desc: 'Tamil supports Indian, Sri Lankan, Malaysian and Singapore variants. Each dialect uses the exact correct neural voice.' },
  { id: 'mode',     icon: '🎙', title: 'Text or Voice Mode',           subtitle: 'Two ways to interact',                                               desc: 'In Voice Mode, hold the mic button and speak — Groq Whisper transcribes your speech, the AI replies, and Edge TTS reads it back.' },
  { id: 'agents',   icon: '⚙️', title: 'Agent Tools',                  subtitle: 'SMS · Email · Call — configurable',                                  desc: 'Toggle agents ON in the sidebar to enable AI-powered SMS, Email, and Voice Calls. All use free-tier APIs.' },
];

const QUICK_LANGS = ['tamil', 'english', 'hindi', 'telugu', 'malayalam'];

export default function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const { setLanguage, setRegion, setGender, setInputMode } = useStore();
  const [pickedLang, setPickedLang] = useState(null);

  const current = STEPS[step];
  const isLast  = step === STEPS.length - 1;

  const handleLangPick = (langId) => {
    const lang = LANGUAGES.find((l) => l.id === langId);
    if (!lang) return;
    setPickedLang(lang);
    setLanguage(lang);
    setRegion(lang.regions[0]);
  };

  const next = () => { if (isLast) { onDone(); return; } setStep((s) => s + 1); };

  return (
    <div className="fixed inset-0 bg-gray-950 z-[300] flex items-center justify-center p-4">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-500/8  rounded-full blur-3xl" />
      </div>
      <div className="relative w-full max-w-md animate-fade-in">
        <div className="flex justify-center gap-2 mb-8">
          {STEPS.map((_, i) => (
            <button key={i} onClick={() => setStep(i)}
              className={`transition-all rounded-full ${i === step ? 'w-6 h-2 bg-indigo-400' : i < step ? 'w-2 h-2 bg-teal-500' : 'w-2 h-2 bg-white/20'}`} />
          ))}
        </div>
        <div className="bg-gray-900/90 backdrop-blur border border-white/10 rounded-3xl p-8 text-center space-y-6">
          <div className="text-6xl animate-pulse-slow">{current.icon}</div>
          <div>
            <h1 className="text-xl font-semibold text-white mb-1">{current.title}</h1>
            <p className="text-sm text-indigo-300">{current.subtitle}</p>
          </div>
          <p className="text-sm text-white/50 leading-relaxed">{current.desc}</p>

          {current.id === 'language' && (
            <div className="space-y-3 text-left">
              <div className="text-xs text-white/40 text-center">Quick picks:</div>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_LANGS.map((id) => {
                  const lang = LANGUAGES.find((l) => l.id === id);
                  if (!lang) return null;
                  return (
                    <button key={id} onClick={() => handleLangPick(id)}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm transition-all ${
                        pickedLang?.id === id ? 'bg-indigo-500/30 border-indigo-500/60 text-indigo-200' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                      }`}>
                      <span className="text-lg">{lang.flag}</span>
                      <div className="text-left">
                        <div className="font-medium leading-none">{lang.name}</div>
                        <div className="text-[10px] text-white/40 mt-0.5">{lang.nativeName}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {pickedLang && <div className="text-xs text-teal-400 text-center animate-fade-in">✅ {pickedLang.name} selected · {pickedLang.regions.length} region(s) available</div>}
            </div>
          )}

          {current.id === 'mode' && (
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'text',  icon: '⌨️', label: 'Text Mode',  sub: 'Type messages in any language' },
                { id: 'voice', icon: '🎙', label: 'Voice Mode', sub: 'Hold to speak · Whisper STT'   },
              ].map((m) => (
                <button key={m.id} onClick={() => setInputMode(m.id)}
                  className="flex flex-col items-center gap-2 p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all">
                  <span className="text-3xl">{m.icon}</span>
                  <div className="text-sm font-medium text-white">{m.label}</div>
                  <div className="text-xs text-white/40 text-center">{m.sub}</div>
                </button>
              ))}
            </div>
          )}

          {current.id === 'agents' && (
            <div className="space-y-2 text-left">
              {[
                { icon: '🔊', label: 'Edge Neural TTS', desc: 'Microsoft neural voices — free, no key', color: 'teal' },
                { icon: '🎙', label: 'Voice Agent',     desc: 'STT + LLM + TTS pipeline',              color: 'indigo' },
                { icon: '💬', label: 'SMS Agent',       desc: 'Fast2SMS / Textbelt (free)',             color: 'purple' },
                { icon: '📧', label: 'Email Agent',     desc: 'Gmail SMTP via Nodemailer',              color: 'orange' },
                { icon: '📞', label: 'Call Agent',      desc: 'Twilio Programmable Voice',              color: 'pink' },
              ].map((a) => (
                <div key={a.label} className="flex items-center gap-3 px-3 py-2.5 bg-white/5 rounded-xl">
                  <span className="text-xl">{a.icon}</span>
                  <div>
                    <div className="text-sm font-medium text-white/80">{a.label}</div>
                    <div className="text-xs text-white/35">{a.desc}</div>
                  </div>
                  <div className="ml-auto text-xs text-teal-400">Free</div>
                </div>
              ))}
            </div>
          )}

          <button onClick={next}
            className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 rounded-2xl text-white font-medium text-sm transition-all active:scale-95 shadow-lg shadow-indigo-500/20">
            {isLast ? '🚀 Start Using Widget' : 'Next →'}
          </button>
          {!isLast && (
            <button onClick={onDone} className="text-xs text-white/25 hover:text-white/50 transition-colors">Skip setup</button>
          )}
        </div>
      </div>
    </div>
  );
}
