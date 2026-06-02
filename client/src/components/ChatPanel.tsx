import React, { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../stores/chatStore';
import { useAvatarStore } from '../stores/avatarStore';

interface ChatPanelProps {
  avatarId: string;
  onClose: () => void;
}

export default function ChatPanel({ avatarId, onClose }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const { messages, sending, loading, sendMessage, loadHistory } = useChatStore();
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
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-header-info">
          <img
            src={`/sprites/${avatar?.sprite_id || 'worker_1'}.svg`}
            alt={avatar?.name}
            className="chat-header-sprite pixel-sprite"
          />
          <div>
            <div className="chat-header-name">{avatar?.name || 'Avatar'}</div>
            <div className="chat-header-role">
              {avatar?.role === 'manager' ? 'Manager' : 'Worker'}
            </div>
          </div>
        </div>
        <button className="chat-close" onClick={onClose}>x</button>
      </div>

      <div className="chat-messages">
        {loading && history.length === 0 ? (
          <div className="loading-spinner">
            <span /><span /><span />
          </div>
        ) : history.length === 0 ? (
          <div className="chat-bubble system">
            Start a conversation with {avatar?.name || 'your avatar'}...
          </div>
        ) : (
          history.map((msg) => (
            <div
              key={msg.id || `${msg.role}-${msg.content.slice(0, 20)}`}
              className={`chat-bubble ${msg.role}`}
            >
              {msg.content}
            </div>
          ))
        )}
        {sending && (
          <div className="chat-typing">
            <span /><span /><span />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <input
          className="pixel-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              handleSend();
            }
          }}
          placeholder={`Talk to ${avatar?.name || 'avatar'}...`}
        />
        <button className="chat-send-btn" onClick={handleSend} disabled={sending}>
          {sending ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
