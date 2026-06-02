import React from 'react';
import { useMailStore } from '../stores/mailStore';

interface MailboxProps {
  onClose: () => void;
}

const TYPE_COLORS: Record<string, string> = {
  info: '#3b82f6',
  success: '#22c55e',
  error: '#ef4444',
  urgent: '#f59e0b',
};

const TYPE_ICONS: Record<string, string> = {
  info: '📨',
  success: '✅',
  error: '❌',
  urgent: '🚨',
};

export default function Mailbox({ onClose }: MailboxProps) {
  const { mails, markRead, deleteMail } = useMailStore();

  return (
    <div style={{
      position: 'absolute',
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
      width: 500,
      maxHeight: '70vh',
      background: 'rgba(20, 20, 40, 0.97)',
      border: '2px solid #4a3590',
      borderRadius: 12,
      fontFamily: '"Courier New", monospace',
      boxShadow: '0 0 40px rgba(74, 53, 144, 0.5)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid #4a3590',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ color: '#ffd700', fontSize: 18, fontWeight: 'bold' }}>
          📬 Mailbox
        </span>
        <button onClick={onClose} style={{
          background: 'none',
          border: 'none',
          color: '#888',
          fontSize: 20,
          cursor: 'pointer',
        }}>x</button>
      </div>

      {/* Mail list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
        {mails.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#666', padding: 40 }}>
            No mail yet. Your avatars will send reports here!
          </div>
        ) : (
          mails.map((mail) => (
            <div
              key={mail.id}
              onClick={() => !mail.read && markRead(mail.id)}
              style={{
                padding: '12px 16px',
                marginBottom: 8,
                background: mail.read ? '#1a1a2e' : '#2d2d4e',
                border: `1px solid ${mail.read ? '#333' : TYPE_COLORS[mail.type] || '#4a3590'}`,
                borderRadius: 8,
                cursor: mail.read ? 'default' : 'pointer',
                opacity: mail.read ? 0.6 : 1,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#e0e0e0', fontSize: 14, fontWeight: 'bold' }}>
                  {TYPE_ICONS[mail.type]} {mail.subject}
                </span>
                <button onClick={(e) => { e.stopPropagation(); deleteMail(mail.id); }} style={{
                  background: 'none',
                  border: 'none',
                  color: '#666',
                  cursor: 'pointer',
                  fontSize: 14,
                }}>🗑</button>
              </div>
              <div style={{ color: '#aaa', fontSize: 12, marginTop: 6, lineHeight: 1.4 }}>
                {mail.body}
              </div>
              <div style={{ color: '#555', fontSize: 10, marginTop: 4 }}>
                {new Date(mail.created_at).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
