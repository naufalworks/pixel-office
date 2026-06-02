import React from 'react';
import { useGameStore } from '../stores/gameStore';

const TYPE_ICONS: Record<string, string> = {
  success: '🎉',
  error: '⚠️',
  mail: '📬',
  levelup: '⭐',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useGameStore();

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast-${toast.type}`}
        >
          <span className="toast-icon">{TYPE_ICONS[toast.type]}</span>
          <div className="toast-content">
            <div className="toast-title">{toast.title}</div>
            <div className="toast-message">{toast.message}</div>
          </div>
          <button className="toast-dismiss" onClick={() => removeToast(toast.id)}>×</button>
          {toast.type === 'success' && (
            <div className="toast-confetti">
              <span /><span /><span /><span /><span /><span />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
