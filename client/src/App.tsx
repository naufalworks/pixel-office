import React, { useState } from 'react';
import Office from './components/Office';
import ChatPanel from './components/ChatPanel';
import Mailbox from './components/Mailbox';
import HireDialog from './components/HireDialog';
import HUD from './components/HUD';

export default function App() {
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(null);
  const [showHireDialog, setShowHireDialog] = useState(false);
  const [showMailbox, setShowMailbox] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <Office onAvatarClick={setSelectedAvatar} />
      <HUD
        onHireClick={() => setShowHireDialog(true)}
        onMailClick={() => setShowMailbox(true)}
      />
      {selectedAvatar && (
        <ChatPanel
          avatarId={selectedAvatar}
          onClose={() => setSelectedAvatar(null)}
        />
      )}
      {showHireDialog && (
        <HireDialog onClose={() => setShowHireDialog(false)} />
      )}
      {showMailbox && (
        <Mailbox onClose={() => setShowMailbox(false)} />
      )}
    </div>
  );
}
