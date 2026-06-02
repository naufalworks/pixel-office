import React, { useEffect } from 'react';
import { useAvatarStore } from '../stores/avatarStore';

const SPRITE_SIZE = 48;

interface OfficeProps {
  onAvatarClick: (id: string) => void;
}

export default function Office({ onAvatarClick }: OfficeProps) {
  const { avatars, fetchAvatars } = useAvatarStore();

  useEffect(() => {
    fetchAvatars();
    const interval = setInterval(fetchAvatars, 5000);
    return () => clearInterval(interval);
  }, [fetchAvatars]);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(180deg, #2d1b69 0%, #1a1a2e 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Floor tiles */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: '60%',
        backgroundImage: `
          repeating-linear-gradient(90deg, #3d2b7a 0px, #3d2b7a 63px, #4a3590 63px, #4a3590 64px),
          repeating-linear-gradient(0deg, #3d2b7a 0px, #3d2b7a 63px, #4a3590 63px, #4a3590 64px)
        `,
        backgroundSize: '64px 64px',
        transform: 'perspective(400px) rotateX(30deg)',
        transformOrigin: 'bottom',
      }} />

      {/* Wall decorations */}
      <div style={{
        position: 'absolute',
        top: 40,
        left: '50%',
        transform: 'translateX(-50%)',
        color: '#ffd700',
        fontSize: 24,
        fontFamily: '"Courier New", monospace',
        textShadow: '0 0 10px rgba(255, 215, 0, 0.5)',
        letterSpacing: 4,
      }}>
        PIXEL OFFICE
      </div>

      {/* Desks */}
      {avatars.map((avatar, i) => (
        <div key={avatar.id} style={{
          position: 'absolute',
          left: 80 + (i % 6) * 120,
          top: 120 + Math.floor(i / 6) * 140,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          cursor: 'pointer',
        }} onClick={() => onAvatarClick(avatar.id)}>
          {/* Desk */}
          <div style={{
            width: 80,
            height: 40,
            background: '#8B5E3C',
            borderRadius: '4px 4px 0 0',
            border: '2px solid #6B4226',
            marginTop: 8,
            position: 'relative',
          }}>
            {/* Monitor on desk */}
            <div style={{
              position: 'absolute',
              top: -20,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 24,
              height: 18,
              background: avatar.status === 'error' ? '#ff4444' : '#333',
              border: '2px solid #555',
              borderRadius: 2,
            }}>
              <div style={{
                width: '100%',
                height: '100%',
                background: avatar.status === 'working' ? '#44ff44' : avatar.status === 'error' ? '#ff4444' : '#1a1a2e',
                opacity: 0.6,
              }} />
            </div>
          </div>

          {/* Avatar */}
          <div style={{
            width: SPRITE_SIZE,
            height: SPRITE_SIZE,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            filter: avatar.status === 'error' ? 'drop-shadow(0 0 6px rgba(255,0,0,0.6))' : 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
            transition: 'all 0.3s',
            animation: avatar.status === 'working' ? 'bounce 1s infinite' : 'none',
          }}>
            <img
              src={`/sprites/${avatar.sprite_id}.svg`}
              alt={avatar.name}
              style={{ width: SPRITE_SIZE, height: SPRITE_SIZE, imageRendering: 'pixelated' }}
              onError={(e) => { (e.target as HTMLImageElement).src = '/sprites/worker_1.svg'; }}
            />
            {/* Status indicator */}
            <div style={{
              position: 'absolute',
              top: -4,
              right: -4,
              width: 12,
              height: 12,
              borderRadius: '50%',
              background: avatar.status === 'idle' ? '#888' : avatar.status === 'working' ? '#44ff44' : avatar.status === 'error' ? '#ff4444' : '#666',
              border: '2px solid #1a1a2e',
            }} />
          </div>

          {/* Name tag */}
          <div style={{
            marginTop: 4,
            padding: '2px 8px',
            background: 'rgba(0,0,0,0.6)',
            borderRadius: 4,
            color: '#fff',
            fontSize: 11,
            fontFamily: '"Courier New", monospace',
            whiteSpace: 'nowrap',
          }}>
            {avatar.name}
          </div>
        </div>
      ))}

      {/* CSS animations */}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
}
