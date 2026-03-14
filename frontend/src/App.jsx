import { useState, useEffect } from 'react';
import { useStore } from './store/useStore';
import LanguageSelector from './components/LanguageSelector';
import VoiceControls from './components/VoiceControls';
import ChatMessages from './components/ChatMessages';
import ChatInput from './components/ChatInput';
import AgentPanel from './components/AgentPanel';
import ToolIntegration from './components/ToolIntegration';
import SettingsModal from './components/SettingsModal';
import UsageStats from './components/UsageStats';
import Onboarding from './components/Onboarding';
import ChatExport from './components/ChatExport';
import Notifications from './components/Notifications';
import { useSTT } from './hooks/useSTT';
import { useVoiceShortcuts } from './hooks/useVoiceShortcuts';
import { checkHealth } from './services/api';

function ShortcutBar() {
  return (
    <div className="hidden lg:flex items-center gap-4 px-4 py-1.5 border-t border-white/5 text-[10px] text-white/20">
      <span><kbd className="bg-white/10 px-1 rounded">Space</kbd> push-to-talk</span>
      <span><kbd className="bg-white/10 px-1 rounded">Ctrl+Shift+V</kbd> voice/text</span>
      <span><kbd className="bg-white/10 px-1 rounded">Ctrl+Shift+M</kbd> mute TTS</span>
      <span><kbd className="bg-white/10 px-1 rounded">Esc</kbd> stop</span>
      <span><kbd className="bg-white/10 px-1 rounded">Ctrl+K</kbd> clear</span>
    </div>
  );
}

export default function App() {
  const [sidebarOpen,    setSidebarOpen]    = useState(false);
  const [settingsOpen,   setSettingsOpen]   = useState(false);
  const [statsOpen,      setStatsOpen]      = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(
    () => !localStorage.getItem('vw_onboarded')
  );
  const [health, setHealth] = useState(null);

  const { language, region, gender, inputMode, messages, clearMessages } = useStore();
  const { startRecording, stopRecording } = useSTT();
  useVoiceShortcuts(startRecording, stopRecording);

  useEffect(() => {
    const fetch = () =>
      checkHealth().then(setHealth).catch(() => setHealth({ status: 'offline' }));
    fetch();
    const t = setInterval(fetch, 60000);
    return () => clearInterval(t);
  }, []);

  const handleOnboardingDone = () => {
    localStorage.setItem('vw_onboarded', '1');
    setShowOnboarding(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-indigo-950 flex items-center justify-center p-4">
      <Notifications />
      {showOnboarding && <Onboarding onDone={handleOnboardingDone} />}
      {settingsOpen   && <SettingsModal onClose={() => setSettingsOpen(false)} />}
      {statsOpen      && <UsageStats   onClose={() => setStatsOpen(false)} />}

      <div className="w-full max-w-5xl flex flex-col lg:flex-row gap-4 h-[90vh]">

        {/* Sidebar */}
        <div className={`lg:w-72 flex-shrink-0 fixed lg:relative inset-0 z-30 lg:z-auto transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {sidebarOpen && (
            <div className="fixed inset-0 bg-black/60 z-[-1] lg:hidden" onClick={() => setSidebarOpen(false)} />
          )}
          <div className="h-full lg:h-auto lg:max-h-[90vh] bg-gray-900/95 lg:bg-gray-900/70 backdrop-blur-xl border border-white/10 rounded-2xl overflow-y-auto flex flex-col">
            <div className="sticky top-0 bg-gray-900/90 backdrop-blur z-10 px-4 py-3 border-b border-white/10 flex items-center justify-between flex-shrink-0">
              <h2 className="text-sm font-semibold text-white/80">⚙️ Configuration</h2>
              <div className="flex items-center gap-1">
                <button onClick={() => { setStatsOpen(true); setSidebarOpen(false); }} className="text-white/40 hover:text-white/80 text-xs px-2 py-1 rounded-lg hover:bg-white/10 transition-all" title="Usage Dashboard">📊</button>
                <button onClick={() => { setSettingsOpen(true); setSidebarOpen(false); }} className="text-white/40 hover:text-white/80 text-xs px-2 py-1 rounded-lg hover:bg-white/10 transition-all" title="Settings">🔧</button>
                <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/40 hover:text-white text-lg ml-1">✕</button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto"><AgentPanel /></div>
            <div className="border-t border-white/10 flex-shrink-0"><ToolIntegration /></div>
            <div className="px-4 pb-4 flex-shrink-0">
              <button onClick={() => { setShowOnboarding(true); setSidebarOpen(false); }} className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/40 hover:text-white/70 transition-all">
                🔄 Show Setup Guide
              </button>
            </div>
          </div>
        </div>

        {/* Main chat */}
        <div className="flex-1 flex flex-col bg-gray-900/70 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden min-h-0">
          <div className="flex-shrink-0 px-4 pt-4 pb-3 border-b border-white/10 space-y-3">
            <div className="flex items-center gap-2">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all flex-shrink-0">⚙️</button>
              <div className="flex-1 min-w-0">
                <h1 className="text-base font-semibold text-white flex items-center gap-2 truncate">
                  <span className="text-xl flex-shrink-0">{language.flag}</span>
                  <span className="truncate">Multilingual Voice Widget</span>
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${health?.status === 'ok' ? 'bg-teal-400' : health?.status === 'offline' ? 'bg-red-400' : 'bg-amber-400 animate-pulse'}`} title={health ? `Backend: ${health.status}` : 'Connecting…'} />
                </h1>
                <p className="text-xs text-white/40 mt-0.5 truncate">
                  {region?.name} · {gender === 'female' ? '♀ Female' : '♂ Male'} · {inputMode === 'voice' ? '🎙 Voice' : '⌨️ Text'} · <span className="text-indigo-300">Groq LLaMA 3.3</span>
                </p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <ChatExport />
                <button onClick={() => setStatsOpen(true)} className="hidden sm:flex w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 items-center justify-center text-white/40 hover:text-white/80 transition-all text-sm" title="Usage stats">📊</button>
                <button onClick={() => setSettingsOpen(true)} className="hidden sm:flex w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 items-center justify-center text-white/40 hover:text-white/80 transition-all text-sm" title="Settings">🔧</button>
                {messages.length > 0 && (
                  <button onClick={clearMessages} className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/40 hover:text-white/80 transition-all text-sm" title="Clear chat (Ctrl+K)">🗑</button>
                )}
              </div>
            </div>
            <LanguageSelector />
            <VoiceControls />
          </div>
          <ChatMessages />
          <ChatInput />
          <ShortcutBar />
        </div>
      </div>
    </div>
  );
}
