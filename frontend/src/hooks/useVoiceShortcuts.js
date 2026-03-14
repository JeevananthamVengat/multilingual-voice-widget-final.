import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { stopSpeaking } from '../services/ttsService';

/**
 * Global keyboard shortcuts:
 *   Space (hold)     → record (only in Voice Mode, no text focused)
 *   Ctrl+Shift+V     → toggle Voice ↔ Text mode
 *   Ctrl+Shift+M     → toggle TTS mute
 *   Ctrl+Shift+G     → cycle gender (female → male → female)
 *   Escape           → stop TTS / cancel recording
 *   Ctrl+K           → clear chat
 */
export function useVoiceShortcuts(startRecording, stopRecording) {
  const {
    inputMode, setInputMode,
    gender, setGender,
    ttsEnabled, toggleTTS,
    isSpeaking, isRecording,
    clearMessages, addNotification,
  } = useStore();

  useEffect(() => {
    let holdActive = false;

    const onKeyDown = async (e) => {
      // Ignore when typing in inputs
      const tag = document.activeElement?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;

      // Escape: stop speech or recording
      if (e.key === 'Escape') {
        stopSpeaking();
        if (isRecording) await stopRecording();
        return;
      }

      // Ctrl+Shift+V: toggle mode
      if (e.ctrlKey && e.shiftKey && e.key === 'V') {
        e.preventDefault();
        const next = inputMode === 'voice' ? 'text' : 'voice';
        setInputMode(next);
        addNotification({ type: 'info', message: `Switched to ${next} mode` });
        return;
      }

      // Ctrl+Shift+M: mute/unmute TTS
      if (e.ctrlKey && e.shiftKey && e.key === 'M') {
        e.preventDefault();
        toggleTTS();
        addNotification({ type: 'info', message: `TTS ${ttsEnabled ? 'muted' : 'unmuted'}` });
        return;
      }

      // Ctrl+Shift+G: cycle gender
      if (e.ctrlKey && e.shiftKey && e.key === 'G') {
        e.preventDefault();
        const next = gender === 'female' ? 'male' : 'female';
        setGender(next);
        addNotification({ type: 'info', message: `Voice: ${next}` });
        return;
      }

      // Ctrl+K: clear chat
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        clearMessages();
        addNotification({ type: 'info', message: 'Chat cleared' });
        return;
      }

      // Space: push-to-talk (only in voice mode, not in inputs)
      if (e.code === 'Space' && inputMode === 'voice' && !isInput && !holdActive) {
        e.preventDefault();
        holdActive = true;
        await startRecording?.();
      }
    };

    const onKeyUp = async (e) => {
      if (e.code === 'Space' && inputMode === 'voice' && holdActive) {
        e.preventDefault();
        holdActive = false;
        await stopRecording?.();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup',   onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup',   onKeyUp);
    };
  }, [inputMode, gender, ttsEnabled, isRecording, isSpeaking,
      startRecording, stopRecording, setInputMode, setGender,
      toggleTTS, clearMessages, addNotification]);
}
