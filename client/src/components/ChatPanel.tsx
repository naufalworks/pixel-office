import React, { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../stores/chatStore';
import { useAvatarStore } from '../stores/avatarStore';

interface ChatPanelProps {
  avatarId: string;
  onClose: () => void;
}

export default function ChatPanel({ avatarId, onClose }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const { messages, sending, sendMessage, loadHistory } = useChatStore();
  const { avatars } = useAvatarStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const avatar = avatars.find((a) => a.id === avatarId);
  const history = messages[avatarId] || [];

  useEffect(() => {
    loadHistory(avatarId);
  }, [avatarId, loadHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const msg = input.trim();
    setInput('');
    await sendMessage(avatarId, msg);
  };

  return (
    <div style={{
      position: 'absolute',
      right: 20,
      top: 60,
      bottom: 20,
      width: 360,
      background: 'rgba(20, 20, 40, 0.95)',
      border: '2px solid #4a3590',
      borderRadius: 12,
      display: 'flex',
      flexDirection: 'column',
      fontFamily: '"Courier New", monospace',
      boxShadow: '0 0 30px rgba(74, 53, 144, 0.4)',
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid #4a3590',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <span style={{ color: '#ffd700', fontSize: 16, fontWeight: 'bold' }}>
            {avatar?.name || 'Avatar'}
          </span>
          <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
            {avatar?.role === 'manager' ? '👔 Manager' : '🧑‍💻 Worker'}
          </span>
        </div>
        <button onClick={onClose} style={{
          background: 'none',
          border: 'none',
          color: '#888',
          fontSize: 20,
          cursor: 'pointer',
        }}>x</button>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}>
        {history.map((msg, i) => (
          <div key={i} style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '80%',
            padding: '8px 12px',
            borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
            background: msg.role === 'user' ? '#4a3590' : '#2d2d4e',
            color: '#e0e0e0',
            fontSize: 13,
            lineHeight: 1.5,
          }}>
            {msg.content}
          </div>
        ))}
        {sending && (
          <div style={{
            alignSelf: 'flex-start',
            padding: '8px 12px',
            borderRadius: '12px 12px 12px 2px',
            background: '#2d2d4e',
            color: '#888',
            fontSize: 13,
          }}>
            typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: 12,
        borderTop: '1px solid #4a3590',
        display: 'flex',
        gap: 8,
      }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Talk to ${avatar?.name || 'avatar'}...`}
          style={{
            flex: 1,
            background: '#1a1a2e',
            border: '1px solid #4a3590',
            borderRadius: 8,
            padding: '8px 12px',
            color: '#e0e0e0',
            fontSize: 13,
            fontFamily: '"Courier New", monospace',
            outline: 'none',
          }}
        />
        <button onClick={handleSend} disabled={sending} style={{
          background: '#4a3590',
          border: 'none',
          borderRadius: 8,
          padding: '8px 16px',
          color: '#ffd700',
          cursor: sending ? 'not-allowed' : 'pointer',
          fontSize: 13,
          fontFamily: '"Courier New", monospace',
        }}>
          Send
        </button>
      </div>
    </div>
  );
}
