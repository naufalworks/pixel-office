import { useState, useCallback, useEffect, useRef } from 'react';
import Office from './components/Office';
import ChatPanel from './components/ChatPanel';
import Mailbox from './components/Mailbox';
import HireDialog from './components/HireDialog';
import HUD from './components/HUD';
import ToastContainer from './components/ToastContainer';
import { useAvatarStore } from './stores/avatarStore';
import { useMailStore } from './stores/mailStore';
import { useGameStore } from './stores/gameStore';
import { config } from './config';

export default function App() {
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [showHireDialog, setShowHireDialog] = useState(false);
  const [showMailbox, setShowMailbox] = useState(false);
  const { avatars } = useAvatarStore();
  const { unreadCount } = useMailStore();
  const { timeOfDay, tickTime, addToast, addXp, addCoins } = useGameStore();

  const lastRunIdsRef = useRef<Set<string>>(new Set());
  const prevUnreadRef = useRef(unreadCount);

  // Time-of-day ticking
  useEffect(() => {
    tickTime();
    const interval = setInterval(tickTime, 60000);
    return () => clearInterval(interval);
  }, [tickTime]);

  // Poll automation runs for events
  useEffect(() => {
    const pollRuns = async () => {
      try {
        const res = await fetch(`${config.apiBase}/automations/runs`);
        if (!res.ok) return;
        const runs = await res.json() as { id: string; status: string; avatar_name: string }[];

        for (const run of runs) {
          if (lastRunIdsRef.current.has(run.id)) continue;
          lastRunIdsRef.current.add(run.id);

          // Only fire toasts for runs discovered after initial load
          if (lastRunIdsRef.current.size > runs.length) {
            if (run.status === 'success') {
              addToast({ type: 'success', title: 'Task Complete!', message: `${run.avatar_name} finished a task` });
              addXp(10);
              addCoins(5);
            } else if (run.status === 'error') {
              addToast({ type: 'error', title: 'Task Failed!', message: `${run.avatar_name} hit an error` });
            }
          }
        }
      } catch {}
    };

    pollRuns();
    const interval = setInterval(pollRuns, 15000);
    return () => clearInterval(interval);
  }, [addToast, addXp, addCoins]);

  // Detect new mail
  useEffect(() => {
    if (unreadCount > prevUnreadRef.current) {
      addToast({ type: 'mail', title: 'New Mail!', message: `You have ${unreadCount} unread message${unreadCount > 1 ? 's' : ''}` });
    }
    prevUnreadRef.current = unreadCount;
  }, [unreadCount, addToast]);

  const handleAvatarClick = useCallback((id: string) => {
    setSelectedAvatar(id);
  }, []);

  return (
    <div className={`app-layout time-${timeOfDay}`}>
      <HUD
        onHireClick={() => setShowHireDialog(true)}
        onMailClick={() => setShowMailbox(true)}
        avatarCount={avatars.length}
      />

      <main className="app-body">
        <Office onAvatarClick={handleAvatarClick} />

        {selectedAvatar && (
          <div className="panel-slide-right" onClick={() => setSelectedAvatar(null)}>
            <div className="panel-container-slide" onClick={(e) => e.stopPropagation()}>
              <ChatPanel avatarId={selectedAvatar} onClose={() => setSelectedAvatar(null)} />
            </div>
          </div>
        )}

        {showMailbox && (
          <div className="modal-overlay" onClick={() => setShowMailbox(false)}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>
              <Mailbox onClose={() => setShowMailbox(false)} />
            </div>
          </div>
        )}
      </main>

      {showHireDialog && (
        <div className="modal-overlay" onClick={() => setShowHireDialog(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <HireDialog onClose={() => setShowHireDialog(false)} />
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
