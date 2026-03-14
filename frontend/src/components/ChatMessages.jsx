import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-3 animate-slide-up ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm ${
        isUser ? 'bg-indigo-500' : 'bg-teal-500'
      }`}>
        {isUser ? '👤' : '🤖'}
      </div>

      {/* Bubble */}
      <div className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
        isUser
          ? 'bg-indigo-600/80 text-white rounded-tr-sm'
          : 'bg-white/10 text-white/90 rounded-tl-sm border border-white/10'
      }`}>
        {msg.content}
      </div>
    </div>
  );
}

function ThinkingIndicator() {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-sm">🤖</div>
      <div className="px-4 py-3 bg-white/10 border border-white/10 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="w-2 h-2 rounded-full bg-white/60 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </div>
  );
}

export default function ChatMessages() {
  const { messages, isThinking, isSpeaking, language, region } = useStore();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full gap-3 text-center py-12">
          <div className="text-5xl animate-pulse-slow">
            {language.flag}
          </div>
          <div className="text-white/60 text-sm">
            <p className="font-medium text-white/80 mb-1">
              {language.name} · {region?.name}
            </p>
            <p>Start chatting in text or voice mode.</p>
          </div>
        </div>
      )}

      {messages.map((msg) => (
        <MessageBubble key={msg.id} msg={msg} />
      ))}

      {isThinking && <ThinkingIndicator />}

      {/* Speaking indicator */}
      {isSpeaking && (
        <div className="flex items-center gap-2 text-purple-300 text-xs pl-11 animate-fade-in">
          <div className="flex items-end gap-0.5 h-4">
            {[0,1,2,3,4].map((i) => (
              <div key={i} className="w-0.5 bg-purple-400 rounded-full animate-wave"
                style={{ height: `${6 + (i % 3) * 4}px`, animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
          <span>Speaking…</span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
