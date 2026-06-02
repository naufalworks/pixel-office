import React, { useEffect } from 'react';
import { useMailStore } from '../stores/mailStore';

interface MailboxProps {
  onClose: () => void;
}

const TYPE_COLORS: Record<string, string> = {
  info: '#3b82f6',
  success: '#2cb67d',
  error: '#e53170',
  urgent: '#ff8906',
};

const TYPE_ICONS: Record<string, string> = {
  info: '📨',
  success: '✅',
  error: '❌',
  urgent: '🚨',
};

export default function Mailbox({ onClose }: MailboxProps) {
  const { mails, markRead, deleteMail, loading, fetchMails } = useMailStore();

  useEffect(() => {
    fetchMails();
  }, [fetchMails]);

  return (
    <div className="mailbox">
      <div className="mailbox-header">
        <span className="mailbox-title">📬 MAILBOX</span>
        <button className="chat-close" onClick={onClose}>x</button>
      </div>

      <div className="mailbox-list">
        {loading && mails.length === 0 ? (
          <div className="loading-spinner">
            <span /><span /><span />
          </div>
        ) : mails.length === 0 ? (
          <div className="mail-empty">
            <span className="mail-empty-icon">📭</span>
            No mail yet. Your avatars will send reports here!
          </div>
        ) : (
          mails.map((mail, i) => (
            <div
              key={mail.id}
              className={`mail-card ${mail.read ? 'read' : 'unread'}`}
              style={{ '--mail-color': TYPE_COLORS[mail.type] || undefined, animationDelay: `${i * 0.05}s` } as React.CSSProperties}
              onClick={() => !mail.read && markRead(mail.id)}
            >
              <div className="mail-card-header">
                <span className="mail-card-subject">
                  {TYPE_ICONS[mail.type] || '📧'} {mail.subject}
                </span>
                <button
                  className="mail-card-delete"
                  onClick={(e) => { e.stopPropagation(); deleteMail(mail.id); }}
                >
                  🗑
                </button>
              </div>
              <div className="mail-card-body">{mail.body}</div>
              <div className="mail-card-time">
                {mail.created_at ? new Date(mail.created_at).toLocaleString() : ''}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
