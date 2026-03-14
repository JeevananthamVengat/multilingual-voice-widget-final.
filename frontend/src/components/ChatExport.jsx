import { useState } from 'react';
import { useStore } from '../store/useStore';

export function exportChatJSON(messages, language, region) {
  const data = {
    exportedAt: new Date().toISOString(),
    language:   language.name,
    region:     region?.name,
    messages:   messages.map(({ role, content, id }) => ({ role, content, id })),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `chat_${language.id}_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportChatText(messages, language, region) {
  const lines = [
    `Chat Export — ${language.name} (${region?.name})`,
    `Exported: ${new Date().toLocaleString()}`,
    '─'.repeat(50),
    '',
    ...messages.map((m) => `[${m.role.toUpperCase()}]: ${m.content}`),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `chat_${language.id}_${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ChatExport() {
  const { messages, language, region, addNotification } = useStore();
  const [open, setOpen] = useState(false);

  if (!messages.length) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/40 hover:text-white/80 transition-all text-sm"
        title="Export chat"
      >
        ↓
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-44 bg-gray-800 border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-slide-up">
            <button
              onClick={() => { exportChatJSON(messages, language, region); setOpen(false); addNotification({ type: 'success', message: 'Exported as JSON' }); }}
              className="w-full text-left px-4 py-3 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-all flex items-center gap-2"
            >
              <span>📄</span> Export JSON
            </button>
            <button
              onClick={() => { exportChatText(messages, language, region); setOpen(false); addNotification({ type: 'success', message: 'Exported as TXT' }); }}
              className="w-full text-left px-4 py-3 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-all flex items-center gap-2 border-t border-white/5"
            >
              <span>📝</span> Export TXT
            </button>
          </div>
        </>
      )}
    </div>
  );
}
