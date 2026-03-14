import { useStore } from '../store/useStore';

export default function MicButton({ onStart, onStop }) {
  const { isRecording, isTranscribing } = useStore();

  return (
    <button
      onMouseDown={onStart}
      onMouseUp={onStop}
      onTouchStart={(e) => { e.preventDefault(); onStart(); }}
      onTouchEnd={(e)   => { e.preventDefault(); onStop(); }}
      className={`relative flex items-center justify-center w-14 h-14 rounded-full transition-all select-none ${
        isTranscribing
          ? 'bg-amber-500 cursor-wait scale-95'
          : isRecording
            ? 'bg-red-500 scale-110 ring-4 ring-red-500/40'
            : 'bg-indigo-500 hover:bg-indigo-400 hover:scale-105 active:scale-95'
      }`}
      title={isRecording ? 'Release to stop' : 'Hold to record'}
      aria-label={isRecording ? 'Recording…' : 'Hold to speak'}
    >
      {/* Pulse ring when recording */}
      {isRecording && (
        <>
          <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-40" />
          <span className="absolute inset-0 rounded-full bg-red-500 animate-pulse opacity-20 scale-125" />
        </>
      )}

      {/* Wave bars when transcribing */}
      {isTranscribing ? (
        <div className="flex items-center gap-0.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-1 bg-white rounded-full animate-wave"
              style={{ height: '18px', animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0" />
          <line x1="12" y1="17" x2="12" y2="22" />
          <line x1="8" y1="22" x2="16" y2="22" />
        </svg>
      )}
    </button>
  );
}
