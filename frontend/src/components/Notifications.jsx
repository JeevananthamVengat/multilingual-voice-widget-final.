import { useStore } from '../store/useStore';

const TYPE_STYLES = {
  success: 'bg-teal-500/20  border-teal-500/40  text-teal-200',
  error:   'bg-red-500/20   border-red-500/40   text-red-200',
  info:    'bg-indigo-500/20 border-indigo-500/40 text-indigo-200',
};

const TYPE_ICON = { success: '✅', error: '❌', info: 'ℹ️' };

export default function Notifications() {
  const { notifications } = useStore();

  if (!notifications.length) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-xs">
      {notifications.map((n) => (
        <div key={n.id}
          className={`flex items-start gap-2 px-4 py-3 rounded-2xl border text-sm shadow-lg animate-slide-up ${TYPE_STYLES[n.type] || TYPE_STYLES.info}`}>
          <span>{TYPE_ICON[n.type] || '•'}</span>
          <span>{n.message}</span>
        </div>
      ))}
    </div>
  );
}
