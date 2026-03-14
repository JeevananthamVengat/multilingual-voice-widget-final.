import { useState, useEffect, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { getVoiceInfo, testVoice, listVoicesForRegion } from '../services/ttsService';
import { EDGE_VOICES } from '../config/languages';

export default function VoiceSelector() {
  const { region, gender, addNotification } = useStore();
  const [info,     setInfo]     = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [testing,  setTesting]  = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [browserVoices, setBrowserVoices] = useState([]);

  const loadInfo = useCallback(async () => {
    if (!region?.id) return;
    setLoading(true);
    try {
      const [vi, bv] = await Promise.all([
        getVoiceInfo(region.id, gender),
        listVoicesForRegion(region.id),
      ]);
      setInfo(vi);
      setBrowserVoices(bv);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [region?.id, gender]);

  useEffect(() => { loadInfo(); }, [loadInfo]);

  const handleTest = async () => {
    setTesting(true);
    try {
      await testVoice(region.id, gender);
    } catch (e) {
      addNotification({ type: 'error', message: 'Voice test failed: ' + e.message });
    } finally {
      setTimeout(() => setTesting(false), 3000);
    }
  };

  const edgeVoice = EDGE_VOICES[region?.id]?.[gender] || EDGE_VOICES[region?.id]?.female || '—';

  const isBrowser = info?.mode === 'browser';
  const modeColor = isBrowser ? 'text-teal-300' : 'text-indigo-300';
  const modeBg    = isBrowser ? 'bg-teal-500/15 border-teal-500/30' : 'bg-indigo-500/15 border-indigo-500/30';

  return (
    <div className="px-3 pb-2">
      {/* Collapsed row */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 py-1.5 text-left"
      >
        <div className={`flex items-center gap-1.5 flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-xs font-medium ${modeBg} ${modeColor}`}>
          <span>{isBrowser ? '🌐' : '⚡'}</span>
          <span className="truncate">
            {loading ? 'Detecting voice…' : (info?.activeVoice || edgeVoice)}
          </span>
          <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full border ${modeBg}`}>
            {isBrowser ? 'Browser' : 'Edge Neural'}
          </span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); handleTest(); }}
          disabled={testing}
          className="flex-shrink-0 px-2 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs text-white/60 hover:text-white transition-all disabled:opacity-40"
          title="Test this voice"
        >
          {testing ? '🔊…' : '▶ Test'}
        </button>
        <span className="text-white/30 text-xs">{expanded ? '▴' : '▾'}</span>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="mt-2 space-y-2 animate-fade-in">
          {/* Engine badges */}
          <div className="grid grid-cols-2 gap-2">
            <div className={`rounded-xl px-3 py-2 border ${isBrowser ? 'bg-teal-500/20 border-teal-500/40' : 'bg-white/5 border-white/10'}`}>
              <div className="text-[10px] text-white/40 mb-1">Browser Voice</div>
              <div className="text-xs text-white/70 font-medium truncate">
                {info?.browserVoice || <span className="text-white/30">Not available</span>}
              </div>
              {info?.browserVoice && isBrowser && (
                <div className="text-[10px] text-teal-400 mt-0.5">✓ Active</div>
              )}
            </div>
            <div className={`rounded-xl px-3 py-2 border ${!isBrowser ? 'bg-indigo-500/20 border-indigo-500/40' : 'bg-white/5 border-white/10'}`}>
              <div className="text-[10px] text-white/40 mb-1">Edge Neural Voice</div>
              <div className="text-xs text-white/70 font-medium truncate">{edgeVoice}</div>
              {!isBrowser && (
                <div className="text-[10px] text-indigo-400 mt-0.5">✓ Active</div>
              )}
            </div>
          </div>

          {/* Browser voices list */}
          {browserVoices.length > 0 && (
            <div className="bg-white/5 rounded-xl p-2 space-y-1">
              <div className="text-[10px] text-white/30 px-1">
                {browserVoices.length} browser voice(s) for {region?.name}
              </div>
              {browserVoices.slice(0, 4).map((v, i) => (
                <div key={i} className="flex items-center gap-2 px-2 py-1 rounded-lg text-xs">
                  <span className="text-white/40">•</span>
                  <span className="text-white/60 truncate flex-1">{v.name}</span>
                  <span className="text-white/25 text-[10px]">{v.lang}</span>
                </div>
              ))}
            </div>
          )}

          {/* Info box */}
          <div className={`rounded-xl px-3 py-2 text-[10px] leading-relaxed ${isBrowser ? 'bg-teal-500/10 text-teal-300/70' : 'bg-indigo-500/10 text-indigo-300/70'}`}>
            {isBrowser
              ? `Using OS/browser voice. Install language packs for better quality.`
              : `Using Microsoft Edge Neural TTS (free, no API key). Backend must be running.`
            }
          </div>
        </div>
      )}
    </div>
  );
}
