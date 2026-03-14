import { useState } from 'react';
import { useStore } from '../store/useStore';
import * as api from '../services/api';

const AGENT_META = {
  voice: { icon: '🎙', label: 'Voice Agent', color: 'indigo',  desc: 'Real-time STT+LLM+TTS pipeline' },
  sms:   { icon: '💬', label: 'SMS Agent',   color: 'teal',    desc: 'Fast2SMS / Textbelt (free tier)' },
  email: { icon: '📧', label: 'Email Agent', color: 'purple',  desc: 'Gmail SMTP (nodemailer, free)' },
  call:  { icon: '📞', label: 'Call Agent',  color: 'orange',  desc: 'Twilio Programmable Voice' },
};

const COLOR_MAP = {
  indigo: { bg: 'bg-indigo-500/20', border: 'border-indigo-500/40', text: 'text-indigo-300', ring: 'ring-indigo-500/30', btn: 'bg-indigo-500 hover:bg-indigo-400' },
  teal:   { bg: 'bg-teal-500/20',   border: 'border-teal-500/40',   text: 'text-teal-300',   ring: 'ring-teal-500/30',   btn: 'bg-teal-500 hover:bg-teal-400' },
  purple: { bg: 'bg-purple-500/20', border: 'border-purple-500/40', text: 'text-purple-300', ring: 'ring-purple-500/30', btn: 'bg-purple-500 hover:bg-purple-400' },
  orange: { bg: 'bg-orange-500/20', border: 'border-orange-500/40', text: 'text-orange-300', ring: 'ring-orange-500/30', btn: 'bg-orange-500 hover:bg-orange-400' },
};

// ── SMS Tool Form ─────────────────────────────────────────────
function SMSTool({ config, setConfig }) {
  const { language, region, addNotification } = useStore();
  const [loading, setLoading] = useState(false);
  const [prompt,  setPrompt]  = useState('');

  const handleSend = async () => {
    if (!config.to) { addNotification({ type: 'error', message: 'Enter a recipient number' }); return; }
    setLoading(true);
    try {
      if (config.aiCompose && prompt) {
        await api.sendSMSWithAI(config.to, prompt, language.systemName, region.name);
      } else {
        await api.sendSMS(config.to, config.message || prompt, language.systemName, region.name);
      }
      addNotification({ type: 'success', message: 'SMS sent successfully!' });
      setPrompt('');
    } catch (e) {
      addNotification({ type: 'error', message: e?.response?.data?.error || e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 mt-3">
      <input type="tel" placeholder="Recipient number (+91XXXXXXXXXX)"
        value={config.to || ''} onChange={(e) => setConfig({ to: e.target.value })}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-teal-500/50" />
      <div className="flex items-center gap-2">
        <input type="checkbox" id="sms-ai" checked={config.aiCompose}
          onChange={(e) => setConfig({ aiCompose: e.target.checked })} className="accent-teal-500" />
        <label htmlFor="sms-ai" className="text-xs text-white/60">AI compose (Groq)</label>
      </div>
      <textarea placeholder={config.aiCompose ? "Describe what to say (Groq will write it)" : "Type your message"}
        rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 resize-none focus:outline-none focus:border-teal-500/50" />
      <button onClick={handleSend} disabled={loading}
        className="w-full py-2 bg-teal-500 hover:bg-teal-400 disabled:opacity-50 rounded-xl text-sm font-medium text-white transition-all">
        {loading ? '⏳ Sending…' : '📨 Send SMS'}
      </button>
    </div>
  );
}

// ── Email Tool Form ───────────────────────────────────────────
function EmailTool({ config, setConfig }) {
  const { language, region, addNotification } = useStore();
  const [loading, setLoading] = useState(false);
  const [prompt,  setPrompt]  = useState('');
  const [subject, setSubject] = useState('');
  const [body,    setBody]    = useState('');
  const [preview, setPreview] = useState(null);

  const handleCompose = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const data = await api.composeEmail(prompt, language.systemName, region.name);
      setSubject(data.subject || '');
      setBody(data.body || '');
      setPreview(data);
    } catch (e) {
      addNotification({ type: 'error', message: e?.response?.data?.error || e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!config.to) { addNotification({ type: 'error', message: 'Enter recipient email' }); return; }
    setLoading(true);
    try {
      await api.sendEmail(config.to, subject, body, config.cc);
      addNotification({ type: 'success', message: 'Email sent successfully!' });
      setPreview(null); setPrompt(''); setSubject(''); setBody('');
    } catch (e) {
      addNotification({ type: 'error', message: e?.response?.data?.error || e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 mt-3">
      <input type="email" placeholder="To: recipient@example.com"
        value={config.to || ''} onChange={(e) => setConfig({ to: e.target.value })}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50" />
      <input type="email" placeholder="CC (optional)"
        value={config.cc || ''} onChange={(e) => setConfig({ cc: e.target.value })}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-purple-500/50" />
      <div className="flex gap-2">
        <textarea placeholder="Describe the email (AI will compose it)"
          rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)}
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 resize-none focus:outline-none focus:border-purple-500/50" />
        <button onClick={handleCompose} disabled={!prompt || loading}
          className="px-3 py-2 bg-purple-500/40 hover:bg-purple-500/60 text-purple-200 rounded-xl text-xs font-medium transition-all disabled:opacity-40">
          ✨ AI
        </button>
      </div>
      {preview && (
        <div className="bg-white/5 rounded-xl p-3 space-y-2 text-xs">
          <div className="text-white/40">Preview:</div>
          <div className="font-medium text-white/80">{subject}</div>
          <div className="text-white/60 max-h-20 overflow-y-auto">{body}</div>
        </div>
      )}
      <button onClick={handleSend} disabled={loading || (!body && !prompt)}
        className="w-full py-2 bg-purple-500 hover:bg-purple-400 disabled:opacity-50 rounded-xl text-sm font-medium text-white transition-all">
        {loading ? '⏳ Sending…' : '📧 Send Email'}
      </button>
    </div>
  );
}

// ── Call Tool Form ────────────────────────────────────────────
function CallTool({ config, setConfig }) {
  const { language, region, addNotification } = useStore();
  const [loading,  setLoading]  = useState(false);
  const [prompt,   setPrompt]   = useState('');
  const [script,   setScript]   = useState('');

  const handleGenerateScript = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const s = await api.composeCallScript(prompt, language.systemName, region.name);
      setScript(s);
    } catch (e) {
      addNotification({ type: 'error', message: e?.response?.data?.error || e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCall = async () => {
    if (!config.to) { addNotification({ type: 'error', message: 'Enter a phone number' }); return; }
    if (!script && !prompt) { addNotification({ type: 'error', message: 'Add a message or script' }); return; }
    setLoading(true);
    try {
      if (script) {
        await api.makeCall(config.to, script, language.groqCode);
      } else {
        await api.makeCallWithAI(config.to, prompt, language.systemName, region.name, language.groqCode);
      }
      addNotification({ type: 'success', message: 'Call initiated!' });
    } catch (e) {
      addNotification({ type: 'error', message: e?.response?.data?.error || e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 mt-3">
      <input type="tel" placeholder="Call to: +1234567890"
        value={config.to || ''} onChange={(e) => setConfig({ to: e.target.value })}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-orange-500/50" />
      <div className="flex gap-2">
        <textarea placeholder="Describe the call purpose (AI writes the script)"
          rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)}
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/30 resize-none focus:outline-none focus:border-orange-500/50" />
        <button onClick={handleGenerateScript} disabled={!prompt || loading}
          className="px-3 py-2 bg-orange-500/40 hover:bg-orange-500/60 text-orange-200 rounded-xl text-xs font-medium transition-all disabled:opacity-40">
          ✨ Script
        </button>
      </div>
      {script && (
        <div className="bg-white/5 rounded-xl p-3 space-y-1">
          <div className="text-white/40 text-xs">Generated Script:</div>
          <textarea rows={3} value={script} onChange={(e) => setScript(e.target.value)}
            className="w-full bg-transparent text-xs text-white/70 resize-none focus:outline-none" />
        </div>
      )}
      <button onClick={handleCall} disabled={loading}
        className="w-full py-2 bg-orange-500 hover:bg-orange-400 disabled:opacity-50 rounded-xl text-sm font-medium text-white transition-all">
        {loading ? '⏳ Calling…' : '📞 Make Call'}
      </button>
    </div>
  );
}

// ── Voice Agent Tool ──────────────────────────────────────────
function VoiceTool() {
  const { language, region, gender, inputMode, setInputMode } = useStore();
  return (
    <div className="space-y-2 mt-3 text-sm">
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-white/5 rounded-xl p-2">
          <div className="text-white/40">Language</div>
          <div className="text-white font-medium">{language.name} {language.flag}</div>
        </div>
        <div className="bg-white/5 rounded-xl p-2">
          <div className="text-white/40">Region</div>
          <div className="text-white font-medium">{region?.name} {region?.flag}</div>
        </div>
        <div className="bg-white/5 rounded-xl p-2">
          <div className="text-white/40">Gender</div>
          <div className="text-white font-medium capitalize">{gender}</div>
        </div>
        <div className="bg-white/5 rounded-xl p-2">
          <div className="text-white/40">Engine</div>
          <div className="text-white font-medium">Groq Whisper v3</div>
        </div>
      </div>
      <div className="text-xs text-white/40 bg-white/5 rounded-xl p-2">
        <div className="font-medium text-white/60 mb-1">Stack:</div>
        STT: Groq Whisper Large-v3 · LLM: Groq LLaMA 3.1 70B · TTS: Web Speech API
      </div>
      <button
        onClick={() => setInputMode(inputMode === 'voice' ? 'text' : 'voice')}
        className="w-full py-2 bg-indigo-500 hover:bg-indigo-400 rounded-xl text-sm font-medium text-white transition-all">
        {inputMode === 'voice' ? '⌨️ Switch to Text Mode' : '🎙 Switch to Voice Mode'}
      </button>
    </div>
  );
}

// ── Main Agent Panel ──────────────────────────────────────────
export default function AgentPanel() {
  const { agents, toggleAgent, setAgentConfig } = useStore();
  const [expanded, setExpanded] = useState({});

  const toggleExpand = (id) => setExpanded((s) => ({ ...s, [id]: !s[id] }));

  return (
    <div className="p-4 space-y-3">
      <div className="text-xs font-medium text-white/40 uppercase tracking-wider mb-4">
        Agent Tools
      </div>

      {Object.entries(AGENT_META).map(([id, meta]) => {
        const agent  = agents[id];
        const colors = COLOR_MAP[meta.color];
        const isOn   = agent.enabled;
        const isOpen = expanded[id];

        return (
          <div key={id}
            className={`rounded-2xl border transition-all ${isOn ? `${colors.bg} ${colors.border}` : 'bg-white/5 border-white/10'}`}>
            {/* Header row */}
            <div className="flex items-center gap-3 p-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${isOn ? colors.bg : 'bg-white/5'}`}>
                {meta.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-medium ${isOn ? colors.text : 'text-white/60'}`}>
                  {meta.label}
                </div>
                <div className="text-xs text-white/30 truncate">{meta.desc}</div>
              </div>

              {/* Expand config */}
              {isOn && (
                <button onClick={() => toggleExpand(id)}
                  className="text-white/30 hover:text-white/60 text-lg px-1 transition-colors">
                  {isOpen ? '▾' : '▸'}
                </button>
              )}

              {/* ON/OFF toggle */}
              <button
                onClick={() => toggleAgent(id)}
                className={`relative w-11 h-6 rounded-full transition-all flex-shrink-0 ${isOn ? `${colors.btn.split(' ')[0]} ring-2 ${colors.ring}` : 'bg-white/10'}`}
                aria-label={`${isOn ? 'Disable' : 'Enable'} ${meta.label}`}>
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${isOn ? 'left-5' : 'left-0.5'}`} />
              </button>
            </div>

            {/* Expanded config form */}
            {isOn && isOpen && (
              <div className="px-3 pb-3 border-t border-white/10 animate-slide-up">
                {id === 'voice' && <VoiceTool />}
                {id === 'sms'   && <SMSTool   config={agent.config} setConfig={(c) => setAgentConfig('sms',   c)} />}
                {id === 'email' && <EmailTool config={agent.config} setConfig={(c) => setAgentConfig('email', c)} />}
                {id === 'call'  && <CallTool  config={agent.config} setConfig={(c) => setAgentConfig('call',  c)} />}
              </div>
            )}
          </div>
        );
      })}

      {/* Credits footer */}
      <div className="text-xs text-white/20 text-center pt-2 leading-relaxed">
        STT: Groq Whisper · SMS: Fast2SMS/Textbelt<br />
        Email: Gmail SMTP · Call: Twilio
      </div>
    </div>
  );
}
