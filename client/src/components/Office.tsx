import React, { useEffect } from 'react';
import OfficeRoom from './OfficeRoom';
import { useAvatarStore } from '../stores/avatarStore';

interface OfficeProps {
  onAvatarClick: (id: string) => void;
}

export default function Office({ onAvatarClick }: OfficeProps) {
  const { avatars, fetchAvatars, loading } = useAvatarStore();

  useEffect(() => {
    fetchAvatars();
    const interval = setInterval(fetchAvatars, 5000);
    return () => clearInterval(interval);
  }, [fetchAvatars]);

  if (loading && avatars.length === 0) {
    return (
      <div className="office-scene">
        <div className="office-loading">
          <div className="loading-spinner">
            <span /><span /><span />
          </div>
          <p>LOADING OFFICE...</p>
        </div>
      </div>
    );
  }

  if (avatars.length === 0) {
    return (
      <div className="office-scene">
        <div className="office-empty-room">
          <div className="empty-sign">🏢</div>
          <div className="empty-text">THE OFFICE IS EMPTY</div>
          <div className="empty-sub">Hire your first avatar to bring this place to life!</div>
        </div>
      </div>
    );
  }

  return <OfficeRoom avatars={avatars} onAvatarClick={onAvatarClick} />;
}
