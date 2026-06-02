import React, { useEffect } from 'react';
import { useMailStore } from '../stores/mailStore';
import { useAvatarStore } from '../stores/avatarStore';
import { useGameStore } from '../stores/gameStore';
import type { TimeOfDay } from '../stores/gameStore';

interface HUDProps {
  onHireClick: () => void;
  onMailClick: () => void;
  avatarCount: number;
}

const TIME_ICONS: Record<TimeOfDay, string> = {
  morning: '🌅',
  afternoon: '☀️',
  evening: '🌆',
  night: '🌙',
};

export default function HUD({ onHireClick, onMailClick, avatarCount }: HUDProps) {
  const { unreadCount, fetchUnreadCount } = useMailStore();
  const { avatars } = useAvatarStore();
  const { xp, level, coins, timeOfDay } = useGameStore();

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 10000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const workingCount = avatars.filter(a => a.status === 'working').length;
  const errorCount = avatars.filter(a => a.status === 'error').length;
  const xpForNextLevel = level * 100;
  const xpPercent = Math.min((xp / xpForNextLevel) * 100, 100);

  return (
    <header className="hud">
      <div className="hud-left">
        <div className="hud-title">
          <span className="hud-title-icon">🎮</span>
          <span className="hud-title-text">PIXEL OFFICE</span>
        </div>

        <div className="hud-level-area">
          <div className="hud-level-badge">{level}</div>
          <div className="hud-xp-wrap">
            <div className="hud-xp-bar">
              <div className="hud-xp-fill" style={{ width: `${xpPercent}%` }} />
            </div>
            <span className="hud-xp-label">{xp}/{xpForNextLevel} XP</span>
          </div>
        </div>
      </div>

      <div className="hud-center">
        <div className="hud-stat">
          <span className="hud-stat-icon">👥</span>
          <span className="hud-stat-value">{avatarCount}</span>
          <span className="hud-stat-label">TEAM</span>
        </div>
        <div className="hud-stat">
          <span className="hud-stat-icon">⚡</span>
          <span className="hud-stat-value hud-stat-working">{workingCount}</span>
          <span className="hud-stat-label">ACTIVE</span>
        </div>
        {errorCount > 0 && (
          <div className="hud-stat">
            <span className="hud-stat-icon">💥</span>
            <span className="hud-stat-value hud-stat-error">{errorCount}</span>
            <span className="hud-stat-label">ERRORS</span>
          </div>
        )}
        <div className="hud-stat">
          <span className="hud-stat-icon">🪙</span>
          <span className="hud-stat-value hud-stat-coins">{coins}</span>
          <span className="hud-stat-label">COINS</span>
        </div>
      </div>

      <div className="hud-right">
        <div className="hud-time">
          <span className="hud-time-icon">{TIME_ICONS[timeOfDay]}</span>
          <span className="hud-time-label">{timeOfDay}</span>
        </div>
        <button className="pixel-btn" onClick={onHireClick}>
          + Hire
        </button>
        <button className="pixel-btn-secondary hud-mail-btn" onClick={onMailClick}>
          📬 Mail
          {unreadCount > 0 && (
            <span className="hud-badge">{unreadCount}</span>
          )}
        </button>
      </div>
    </header>
  );
}
