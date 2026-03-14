import { useCallback } from 'react';
import { useStore } from '../store/useStore';
import { sendChat } from '../services/api';
import { speak, stopSpeaking } from '../services/ttsService';

export function useChat() {
  const {
    language, region, gender, ttsEnabled, activeAgentMode,
    messages, addMessage, setThinking, setSpeaking, addNotification,
    agents,
  } = useStore();

  const sendMessage = useCallback(async (userText) => {
    if (!userText?.trim()) return;

    // Add user message to store
    addMessage({ role: 'user', content: userText });

    setThinking(true);
    stopSpeaking();

    // Build conversation array for Groq (last 10 msgs to keep context window small)
    const history = [...messages.slice(-10), { role: 'user', content: userText }]
      .map(({ role, content }) => ({ role, content }));

    try {
      const reply = await sendChat(
        history,
        language.systemName,
        region.name,
        activeAgentMode,
      );

      addMessage({ role: 'assistant', content: reply });

      // TTS: speak response
      if (ttsEnabled) {
        setSpeaking(true);
        await speak(reply, region.id, gender, {
          onEnd:   () => setSpeaking(false),
          onError: () => setSpeaking(false),
        });
      }

      return reply;
    } catch (err) {
      const msg = err?.response?.data?.error || err.message || 'Request failed';
      addNotification({ type: 'error', message: msg });
      addMessage({ role: 'assistant', content: `⚠️ Error: ${msg}` });
    } finally {
      setThinking(false);
    }
  }, [language, region, gender, ttsEnabled, activeAgentMode, messages,
      addMessage, setThinking, setSpeaking, addNotification]);

  return { sendMessage };
}
