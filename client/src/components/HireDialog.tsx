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

const CRON_REGEX = /^([\d\*\/,\-]+)\s+([\d\*\/,\-]+)\s+([\d\*\/,\-]+)\s+([\d\*\/,\-]+)\s+([\d\*\/,\-]+)$/;

export default function HireDialog({ onClose }: HireDialogProps) {
  const [name, setName] = useState('');
  const [personality, setPersonality] = useState(PERSONALITY_PRESETS[0].value);
  const [spriteId, setSpriteId] = useState(SPRITE_OPTIONS[0]);
  const [cronExpression, setCronExpression] = useState('0 * * * *');
  const [taskDescription, setTaskDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cronError, setCronError] = useState<string | null>(null);

  const { addAvatar } = useAvatarStore();

  const validateCron = (expr: string): boolean => {
    if (!expr.trim()) {
      setCronError('Cron expression is required');
      return false;
    }
    if (!CRON_REGEX.test(expr.trim())) {
      setCronError('Invalid cron format. Use 5 fields: min hour day month weekday');
      return false;
    }
    setCronError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (!validateCron(cronExpression)) return;

    setCreating(true);
    const result = await addAvatar({
      name: name.trim(),
      personality,
      spriteId,
      automationType: 'cron',
      automationConfig: {
        cron: cronExpression.trim(),
        description: taskDescription.trim() || undefined,
      },
    });
    setCreating(false);

    if (result) {
      onClose();
    } else {
      setError('Failed to hire avatar. Please try again.');
    }
  };

  return (
    <div className="hire-dialog" onClick={(e) => e.stopPropagation()}>
      <div className="hire-title">🏢 HIRE NEW AVATAR</div>

      {error && <div className="hire-error">{error}</div>}

      <form className="hire-form" onSubmit={handleSubmit}>
        <div className="hire-field">
          <label>Name</label>
          <input
            className="pixel-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Data Dave"
            autoFocus
          />
        </div>

        <div className="hire-field">
          <label>Personality</label>
          <select
            className="pixel-input"
            value={personality}
            onChange={(e) => setPersonality(e.target.value)}
          >
            {PERSONALITY_PRESETS.map((p) => (
              <option key={p.label} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        <div className="hire-field">
          <label>Avatar Style</label>
          <div className="hire-sprite-grid">
            {SPRITE_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                className={`hire-sprite-option ${spriteId === s ? 'selected' : ''}`}
                onClick={() => setSpriteId(s)}
              >
                <img src={`/sprites/${s}.svg`} alt={s} className="pixel-sprite" />
                <span>{s.replace('_', ' ')}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="hire-field">
          <label>Schedule (cron)</label>
          <input
            className="pixel-input"
            value={cronExpression}
            onChange={(e) => { setCronExpression(e.target.value); setCronError(null); }}
            placeholder="0 * * * *"
            style={cronError ? { borderColor: 'var(--accent-error)' } : undefined}
          />
          {cronError ? (
            <div className="hire-cron-error">{cronError}</div>
          ) : (
            <div className="hire-cron-hint">Default: every hour (min hour day month weekday)</div>
          )}
        </div>

        <div className="hire-field">
          <label>Task Description</label>
          <textarea
            className="pixel-input"
            value={taskDescription}
            onChange={(e) => setTaskDescription(e.target.value)}
            placeholder="What should this avatar do?"
            rows={3}
            style={{ resize: 'vertical' }}
          />
        </div>

        <div className="hire-actions">
          <button type="button" className="pixel-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="pixel-btn" disabled={!name.trim() || creating}>
            {creating ? 'Hiring...' : '✨ Hire!'}
          </button>
        </div>
      </form>
    </div>
  );
}
