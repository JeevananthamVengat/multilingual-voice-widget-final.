import { useRef, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { transcribeAudio } from '../services/api';

export function useSTT() {
  const mediaRef    = useRef(null);
  const chunksRef   = useRef([]);
  const streamRef   = useRef(null);

  const { language, region, setRecording, setTranscribing, addNotification } = useStore();

  const startRecording = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      addNotification({ type: 'error', message: 'Microphone not supported in this browser' });
      return null;
    }

    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];

      // Prefer webm/opus, fallback to anything available
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/ogg';

      mediaRef.current = new MediaRecorder(streamRef.current, { mimeType });
      mediaRef.current.ondataavailable = (e) => {
        if (e.data?.size > 0) chunksRef.current.push(e.data);
      };

      mediaRef.current.start(250); // collect chunks every 250ms
      setRecording(true);
      return true;
    } catch (err) {
      addNotification({ type: 'error', message: `Mic error: ${err.message}` });
      return null;
    }
  }, [setRecording, addNotification]);

  const stopRecording = useCallback(() => {
    return new Promise((resolve) => {
      if (!mediaRef.current || mediaRef.current.state === 'inactive') {
        resolve(null);
        return;
      }

      mediaRef.current.onstop = async () => {
        // Stop microphone tracks
        streamRef.current?.getTracks().forEach((t) => t.stop());
        setRecording(false);

        if (!chunksRef.current.length) { resolve(null); return; }

        const blob = new Blob(chunksRef.current, { type: mediaRef.current.mimeType });

        setTranscribing(true);
        try {
          const transcript = await transcribeAudio(blob, language.groqCode);
          resolve(transcript);
        } catch (err) {
          addNotification({ type: 'error', message: `Transcription failed: ${err.message}` });
          resolve(null);
        } finally {
          setTranscribing(false);
        }
      };

      mediaRef.current.stop();
    });
  }, [language, setRecording, setTranscribing, addNotification]);

  const cancelRecording = useCallback(() => {
    if (mediaRef.current && mediaRef.current.state !== 'inactive') {
      mediaRef.current.onstop = null;
      mediaRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setRecording(false);
    setTranscribing(false);
  }, [setRecording, setTranscribing]);

  return { startRecording, stopRecording, cancelRecording };
}
