import React, { useState } from 'react';
import { useAvatarStore } from '../stores/avatarStore';

interface HireDialogProps {
  onClose: () => void;
}

const PERSONALITY_PRESETS = [
  { label: 'Diligent Worker', value: 'You are a diligent and focused worker. You take your job seriously and report results clearly.' },
  { label: 'Cheerful Helper', value: 'You are cheerful and enthusiastic! You love your job and get excited about good results.' },
  { label: 'Grumpy Veteran', value: 'You are a grumpy but competent worker. You complain about everything but always get the job done.' },
  { label: 'Anxious Intern', value: 'You are a nervous new intern. You worry a lot but try your best. Errors make you panic.' },
];

const SPRITE_OPTIONS = ['worker_1', 'worker_2', 'worker_3', 'worker_4'];

export default function HireDialog({ onClose }: HireDialogProps) {
  const [name, setName] = useState('');
  const [personality, setPersonality] = useState(PERSONALITY_PRESETS[0].value);
  const [spriteId, setSpriteId] = useState(SPRITE_OPTIONS[0]);
  const [cronExpression, setCronExpression] = useState('0 * * * *');
  const [taskDescription, setTaskDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const { addAvatar } = useAvatarStore();

  const handleHire = async () => {
    if (!name.trim()) return;
    setCreating(true);
    await addAvatar({
      name: name.trim(),
      personality,
      spriteId,
      automationType: 'cron',
      automationConfig: {
        cron: cronExpression,
        description: taskDescription,
      },
    });
    setCreating(false);
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: '#1a1a2e',
    border: '1px solid #4a3590',
    borderRadius: 8,
    padding: '8px 12px',
    color: '#e0e0e0',
    fontSize: 13,
    fontFamily: '"Courier New", monospace',
    outline: 'none',
  };

  return (
    <div style={{
      position: 'absolute',
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)',
      width: 440,
      background: 'rgba(20, 20, 40, 0.97)',
      border: '2px solid #ffd700',
      borderRadius: 12,
      fontFamily: '"Courier New", monospace',
      boxShadow: '0 0 40px rgba(255, 215, 0, 0.2)',
      padding: 24,
    }}>
      <div style={{ color: '#ffd700', fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' }}>
        🏢 Hire New Avatar
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ color: '#aaa', fontSize: 12 }}>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Data Dave" style={inputStyle} />
        </div>

        <div>
          <label style={{ color: '#aaa', fontSize: 12 }}>Personality</label>
          <select value={personality} onChange={(e) => setPersonality(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
            {PERSONALITY_PRESETS.map((p) => (
              <option key={p.label} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ color: '#aaa', fontSize: 12 }}>Avatar Style</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {SPRITE_OPTIONS.map((s) => (
              <button key={s} onClick={() => setSpriteId(s)} style={{
                flex: 1,
                padding: '8px',
                background: spriteId === s ? '#4a3590' : '#1a1a2e',
                border: `2px solid ${spriteId === s ? '#ffd700' : '#333'}`,
                borderRadius: 8,
                color: '#e0e0e0',
                cursor: 'pointer',
                fontSize: 20,
              }}>
                🧑‍💻
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ color: '#aaa', fontSize: 12 }}>Schedule (cron)</label>
          <input value={cronExpression} onChange={(e) => setCronExpression(e.target.value)} placeholder="0 * * * *" style={inputStyle} />
          <div style={{ color: '#555', fontSize: 10, marginTop: 4 }}>Default: every hour</div>
        </div>

        <div>
          <label style={{ color: '#aaa', fontSize: 12 }}>Task Description</label>
          <textarea value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} placeholder="What should this avatar do?" rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <button onClick={onClose} style={{
            flex: 1,
            padding: '10px',
            background: '#333',
            border: 'none',
            borderRadius: 8,
            color: '#aaa',
            cursor: 'pointer',
            fontFamily: '"Courier New", monospace',
          }}>Cancel</button>
          <button onClick={handleHire} disabled={!name.trim() || creating} style={{
            flex: 1,
            padding: '10px',
            background: '#4a3590',
            border: 'none',
            borderRadius: 8,
            color: '#ffd700',
            cursor: !name.trim() || creating ? 'not-allowed' : 'pointer',
            fontFamily: '"Courier New", monospace',
            fontWeight: 'bold',
          }}>
            {creating ? 'Hiring...' : '✨ Hire!'}
          </button>
        </div>
      </div>
    </div>
  );
}
