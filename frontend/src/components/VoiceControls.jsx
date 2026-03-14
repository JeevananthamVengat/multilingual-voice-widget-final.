import { useStore } from '../store/useStore';
import VoiceSelector from './VoiceSelector';

export default function VoiceControls() {
  const { gender, setGender, inputMode, setInputMode, ttsEnabled, toggleTTS } = useStore();

  return (
    <div className="space-y-2">
      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-3">

        {/* Gender toggle */}
        <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1">
          {[
            { id: 'female', label: '♀', full: 'Female' },
            { id: 'male',   label: '♂', full: 'Male'   },
          ].map((g) => (
            <button
              key={g.id}
              title={`${g.full} Voice`}
              onClick={() => setGender(g.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                gender === g.id
                  ? 'bg-indigo-500 text-white shadow-lg'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              {g.label} <span className="text-xs font-normal">{g.full}</span>
            </button>
          ))}
        </div>

        {/* Input mode toggle */}
        <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1">
          {[
            { id: 'text',  icon: '⌨️', label: 'Text'  },
            { id: 'voice', icon: '🎙', label: 'Voice' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setInputMode(m.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                inputMode === m.id
                  ? 'bg-teal-500 text-white shadow-lg'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* TTS toggle */}
        <button
          onClick={toggleTTS}
          title={ttsEnabled ? 'Mute TTS' : 'Enable TTS'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border transition-all ${
            ttsEnabled
              ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
              : 'bg-white/5 border-white/10 text-white/40'
          }`}
        >
          <span>{ttsEnabled ? '🔊' : '🔇'}</span>
          <span className="hidden sm:block">{ttsEnabled ? 'TTS On' : 'TTS Off'}</span>
        </button>
      </div>

      {/* Voice engine indicator — shows which voice is active */}
      {ttsEnabled && <VoiceSelector />}
    </div>
  );
}
