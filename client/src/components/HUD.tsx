import React, { useEffect } from 'react';
import { useMailStore } from '../stores/mailStore';

interface HUDProps {
  onHireClick: () => void;
  onMailClick: () => void;
}

export default function HUD({ onHireClick, onMailClick }: HUDProps) {
  const { unreadCount, fetchUnreadCount } = useMailStore();

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 10000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      padding: '12px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: 'linear-gradient(180deg, rgba(20,20,40,0.9) 0%, transparent 100%)',
      fontFamily: '"Courier New", monospace',
      pointerEvents: 'none',
    }}>
      <div style={{ display: 'flex', gap: 10, pointerEvents: 'auto' }}>
        <button onClick={onHireClick} style={{
          background: '#4a3590',
          border: '2px solid #ffd700',
          borderRadius: 8,
          padding: '8px 16px',
          color: '#ffd700',
          cursor: 'pointer',
          fontFamily: '"Courier New", monospace',
          fontSize: 13,
          fontWeight: 'bold',
        }}>
          + Hire Avatar
        </button>
      </div>

      <div style={{ display: 'flex', gap: 10, pointerEvents: 'auto' }}>
        <button onClick={onMailClick} style={{
          background: '#1a1a2e',
          border: '2px solid #4a3590',
          borderRadius: 8,
          padding: '8px 16px',
          color: '#e0e0e0',
          cursor: 'pointer',
          fontFamily: '"Courier New", monospace',
          fontSize: 13,
          position: 'relative',
        }}>
          📬 Mail
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: -6,
              right: -6,
              background: '#ef4444',
              color: '#fff',
              borderRadius: '50%',
              width: 20,
              height: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 'bold',
            }}>
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
