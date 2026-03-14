import { useState, useRef } from 'react';
import { useStore } from '../store/useStore';
import { useSTT } from '../hooks/useSTT';
import { useChat } from '../hooks/useChat';
import MicButton from './MicButton';
import AudioVisualizer from './AudioVisualizer';

export default function ChatInput() {
  const [text, setText]   = useState('');
  const inputRef          = useRef(null);
  const { inputMode, isRecording, isTranscribing, isThinking } = useStore();
  const { startRecording, stopRecording } = useSTT();
  const { sendMessage }   = useChat();

  const handleSend = async () => {
    const t = text.trim();
    if (!t || isThinking) return;
    setText('');
    await sendMessage(t);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleMicStart = async () => {
    await startRecording();
  };

  const handleMicStop = async () => {
    const transcript = await stopRecording();
    if (transcript?.trim()) {
      await sendMessage(transcript.trim());
    }
  };

  if (inputMode === 'voice') {
    return (
      <div className="p-4 border-t border-white/10 flex flex-col items-center gap-3">
        {/* Status text */}
        <p className="text-sm text-white/50">
          {isTranscribing ? '✨ Transcribing with Groq Whisper…' :
           isRecording    ? '🔴 Recording — Release to send' :
           isThinking     ? '🤔 Thinking…' :
           'Hold the button and speak'}
        </p>

        {/* Central mic */}
        <MicButton onStart={handleMicStart} onStop={handleMicStop} />

        {/* Visual waveform - live audio visualizer */}
        <div className="w-full flex justify-center">
          <AudioVisualizer isActive={isRecording} />
        </div>
      </div>
    );
  }

  // Text mode
  return (
    <div className="p-4 border-t border-white/10">
      <div className="flex gap-2 items-end">
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message… (Enter to send)"
          rows={1}
          disabled={isThinking}
          className="flex-1 bg-white/10 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 resize-none focus:outline-none focus:border-indigo-500/60 focus:bg-white/15 transition-all disabled:opacity-50 max-h-32 overflow-y-auto"
          style={{ lineHeight: '1.5' }}
          onInput={(e) => {
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
          }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || isThinking}
          className="flex-shrink-0 w-10 h-10 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all active:scale-95"
          aria-label="Send"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 rotate-90">
            <line x1="12" y1="19" x2="12" y2="5" />
            <polyline points="5 12 12 5 19 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
