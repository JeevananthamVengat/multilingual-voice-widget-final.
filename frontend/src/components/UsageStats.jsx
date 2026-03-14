import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useStore } from '../store/useStore';
import { EDGE_VOICES } from '../config/languages';

const BASE = import.meta.env.VITE_API_URL || '';

function StatCard({ label, value, color = 'indigo', icon }) {
  const colors = {
    indigo: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300',
    teal:   'bg-teal-500/10   border-teal-500/20   text-teal-300',
    purple: 'bg-purple-500/10 border-purple-500/20 text-purple-300',
    orange: 'bg-orange-500/10 border-orange-500/20 text-orange-300',
    pink:   'bg-pink-500/10   border-pink-500/20   text-pink-300',
    gray:   'bg-white/5       border-white/10      text-white/50',
  };
  return (
    <div className={`rounded-2xl border p-3 ${colors[color]}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-base">{icon}</span>
        <span className="text-[10px] font-medium uppercase tracking-wider opacity-70">{label}</span>
      </div>
      <div className="text-xl font-semibold text-white">{value ?? '—'}</div>
    </div>
  );
}

function formatUptime(s) {
  if (!s) return '—';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export default function UsageStats({ onClose }) {
  const [stats,       setStats]       = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const { messages, language, region, gender, agents } = useStore();

  const fetchStats = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE}/api/stats`, { timeout: 5000 });
      setStats(res.data);
      setError(null);
    } catch (e) {
      setError('Backend offline — /api/stats unreachable');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    let t;
    if (autoRefresh) t = setInterval(fetchStats, 5000);
    return () => clearInterval(t);
  }, [fetchStats, autoRefresh]);

  const activeAgents  = Object.entries(agents).filter(([, v]) => v.enabled).map(([k]) => k);
  const edgeVoice     = EDGE_VOICES[region?.id]?.[gender] || EDGE_VOICES[region?.id]?.female || '—';

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-xl bg-gray-900 border border-white/15 rounded-3xl overflow-hidden shadow-2xl animate-slide-up">

        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2 className="text-base font-semibold text-white">📊 Usage Dashboard</h2>
            <p className="text-xs text-white/40 mt-0.5">Live backend stats · refreshes every 5s</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} className="accent-teal-500 w-3.5 h-3.5" />
              <span className="text-xs text-white/40">Auto</span>
            </label>
            <button onClick={fetchStats} className="text-xs px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-white/60 transition-all">↻ Refresh</button>
            <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/60 hover:text-white transition-all">✕</button>
          </div>
        </div>

        <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-sm text-red-300">
              <div className="font-medium mb-1">⚠️ Cannot reach backend</div>
              <div className="text-red-400/70 text-xs">{error}</div>
            </div>
          )}

          {!error && (
            <>
              <div>
                <div className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3">Backend Counters</div>
                <div className="grid grid-cols-3 gap-2">
                  <StatCard icon="🤖" label="Chats"       value={stats?.chatSent}   color="indigo" />
                  <StatCard icon="🎙" label="Transcribed" value={stats?.transcribed} color="teal"   />
                  <StatCard icon="💬" label="SMS Sent"    value={stats?.smsSent}     color="purple" />
                  <StatCard icon="📧" label="Emails"      value={stats?.emailSent}   color="orange" />
                  <StatCard icon="📞" label="Calls"       value={stats?.callsMade}   color="pink"   />
                  <StatCard icon="⚡" label="Total Req."  value={stats?.requests}    color="gray"   />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 rounded-2xl p-3">
                  <div className="text-[10px] text-white/40 uppercase tracking-wider">Uptime</div>
                  <div className="text-lg font-semibold text-teal-300 mt-1">{loading ? '…' : formatUptime(stats?.uptimeSeconds)}</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-3">
                  <div className="text-[10px] text-white/40 uppercase tracking-wider">Errors</div>
                  <div className={`text-lg font-semibold mt-1 ${(stats?.errors || 0) > 0 ? 'text-red-400' : 'text-teal-300'}`}>{loading ? '…' : stats?.errors ?? 0}</div>
                </div>
              </div>
            </>
          )}

          <div>
            <div className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3">This Session</div>
            <div className="bg-white/5 rounded-2xl p-4">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {[
                  ['Messages',    messages.length],
                  ['Language',    `${language.flag} ${language.name}`],
                  ['Region',      region?.name || '—'],
                  ['Gender',      gender === 'female' ? '♀ Female' : '♂ Male'],
                  ['Active Voice',edgeVoice],
                  ['Agents ON',   activeAgents.length > 0 ? activeAgents.join(', ') : 'None'],
                  ['TTS Engine',  'Edge Neural (backend)'],
                  ['STT Engine',  'Groq Whisper v3'],
                  ['LLM',         'LLaMA 3.3 70B'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-white/5 pb-1.5">
                    <span className="text-white/40">{k}</span>
                    <span className="text-white/80 font-medium text-right text-[11px] truncate max-w-[140px]">{String(v)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3">Free Tier Limits</div>
            <div className="space-y-1.5">
              {[
                { svc: '🤖 Groq LLaMA 3.3 70B',      limit: '14,400 req/hr',       color: 'indigo' },
                { svc: '🎙 Groq Whisper Large-v3',     limit: '7,200 sec audio/hr',  color: 'teal'   },
                { svc: '🔊 Edge Neural TTS',            limit: 'Unlimited (free!)',   color: 'teal'   },
                { svc: '💬 Fast2SMS Dev API',           limit: '100 SMS/day',         color: 'purple' },
                { svc: '📧 Gmail SMTP',                 limit: '500 emails/day',      color: 'orange' },
                { svc: '📞 Twilio Trial',               limit: '$15 credit',          color: 'pink'   },
              ].map(({ svc, limit, color }) => {
                const colorMap = { indigo: 'text-indigo-300', teal: 'text-teal-300', purple: 'text-purple-300', orange: 'text-orange-300', pink: 'text-pink-300' };
                return (
                  <div key={svc} className="flex items-center justify-between px-3 py-2 bg-white/5 rounded-xl text-xs">
                    <span className="text-white/70">{svc}</span>
                    <span className={`font-medium ${colorMap[color]}`}>{limit}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
