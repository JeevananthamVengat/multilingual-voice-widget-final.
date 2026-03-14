import { useState, useEffect } from 'react';
import { checkHealth } from '../services/api';

const INTEGRATIONS = [
  { id: 'groq',      label: 'Groq AI',       category: 'LLM + STT',   icon: '🤖', freeNote: 'Free tier — generous limits',    alwaysOn: false },
  { id: 'edgettsid', label: 'Edge Neural TTS',category: 'TTS voices',  icon: '🔊', freeNote: '100% Free — no API key',         alwaysOn: true  },
  { id: 'webspeech', label: 'Web Speech',     category: 'TTS fallback',icon: '💬', freeNote: 'Built-in browser',               alwaysOn: true  },
  { id: 'sms',       label: 'Fast2SMS',       category: 'SMS India',   icon: '📱', freeNote: '100 free SMS/day',               alwaysOn: false },
  { id: 'sms',       label: 'Textbelt',       category: 'SMS Global',  icon: '📨', freeNote: 'key="textbelt" = 1 free/day',    alwaysOn: false },
  { id: 'email',     label: 'Gmail SMTP',     category: 'Email',       icon: '📧', freeNote: '500 emails/day free',            alwaysOn: false },
  { id: 'call',      label: 'Twilio',         category: 'Voice Call',  icon: '📞', freeNote: '$15 free trial credit',          alwaysOn: false },
];

export default function ToolIntegration() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    const load = () => checkHealth().then(setHealth).catch(() => setHealth({ status: 'offline', services: {} }));
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  const svc = health?.services || {};

  const isActive = (intg) => {
    if (intg.alwaysOn) return true;
    return !!svc[intg.id];
  };

  return (
    <div className="px-4 pb-4 space-y-2">
      <div className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3 pt-2">
        Tool Integrations
      </div>

      {INTEGRATIONS.map((intg, i) => {
        const active = isActive(intg);
        return (
          <div key={`${intg.id}-${i}`}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
              active ? 'bg-white/5 border-white/10' : 'bg-white/[0.02] border-white/5 opacity-60'
            }`}>
            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
              active ? 'bg-teal-400' : health ? 'bg-red-400' : 'bg-amber-400 animate-pulse'
            }`} />
            <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-sm flex-shrink-0">
              {intg.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className={`text-xs font-medium ${active ? 'text-white/80' : 'text-white/40'}`}>{intg.label}</span>
                <span className="text-[10px] text-white/25">{intg.category}</span>
              </div>
              <div className="text-[10px] text-white/30 truncate">{intg.freeNote}</div>
            </div>
          </div>
        );
      })}

      <div className="text-[10px] text-white/20 text-center pt-1">
        Configure keys in <code className="text-white/30">backend/.env</code>
      </div>
    </div>
  );
}
