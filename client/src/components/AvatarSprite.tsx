import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../stores/gameStore';

const QUIPS: Record<string, string[]> = {
  working: ['Almost done!', '*typing sounds*', 'Flow state!', 'One more commit...', 'Shipping it!'],
  idle: ['*yawns*', 'Need coffee...', '*stretches*', 'Bored...', '*taps desk*', 'Coffee break?'],
  error: ['This bug again?!', 'NOOO', 'Why?!', '*sad noises*', 'Send help'],
  sleeping: ['Zzz...', '*snores*'],
};

const GRUMPY_QUIPS: Record<string, string[]> = {
  working: ['Ugh, fine...', '*grumbles*'],
  idle: ['Not my problem', '*rolls eyes*'],
  error: ['I TOLD you so', 'Typical.'],
  sleeping: ['...go away'],
};

const CHEERFUL_QUIPS: Record<string, string[]> = {
  working: ['WOO!', 'Best job ever!', 'On fire!! 🔥'],
  idle: ['What can I help with?', 'Coffee run! ☕'],
  error: ['Oopsie! Ill fix it!', 'Learning moment!'],
  sleeping: ['*happy dreams*'],
};

interface AvatarSpriteProps {
  avatar: {
    id: string;
    name: string;
    role: string;
    personality: string;
    sprite_id?: string;
    status: string;
  };
  zone: 'manager' | 'bullpen';
  zoneIndex: number;
  totalInZone: number;
  onClick: (id: string) => void;
}

type WalkTarget = 'desk' | 'coffee' | 'water' | 'snack' | 'wander';

function getQuipPool(personality: string, status: string): string[] {
  const lower = personality.toLowerCase();
  if (lower.includes('grumpy')) return GRUMPY_QUIPS[status] || GRUMPY_QUIPS.idle;
  if (lower.includes('cheerful') || lower.includes('enthusiastic')) return CHEERFUL_QUIPS[status] || CHEERFUL_QUIPS.idle;
  return QUIPS[status] || QUIPS.idle;
}

export default function AvatarSprite({ avatar, zone, zoneIndex, totalInZone, onClick }: AvatarSpriteProps) {
  const { activeBubbles, showBubble } = useGameStore();
  const bubbleText = activeBubbles[avatar.id];
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const walkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [walkTarget, setWalkTarget] = useState<WalkTarget>('desk');
  const [facingLeft, setFacingLeft] = useState(false);

  // Speech bubble scheduling
  useEffect(() => {
    const scheduleNext = () => {
      const delay = 6000 + Math.random() * 10000;
      bubbleTimerRef.current = setTimeout(() => {
        const pool = getQuipPool(avatar.personality, avatar.status);
        const quip = pool[Math.floor(Math.random() * pool.length)];
        showBubble(avatar.id, quip);
        scheduleNext();
      }, delay);
    };
    scheduleNext();
    return () => { if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current); };
  }, [avatar.id, avatar.personality, avatar.status, showBubble]);

  // Walking behavior — only when idle
  useEffect(() => {
    if (avatar.status !== 'idle' || zone === 'manager') return;

    const targets: WalkTarget[] = ['coffee', 'water', 'snack', 'wander', 'desk'];
    const scheduleWalk = () => {
      const delay = 5000 + Math.random() * 10000;
      walkTimerRef.current = setTimeout(() => {
        const next = targets[Math.floor(Math.random() * targets.length)];
        setWalkTarget(prev => {
          // Determine facing direction
          const targetOrder = ['desk', 'coffee', 'water', 'snack', 'wander'];
          const prevIdx = targetOrder.indexOf(prev);
          const nextIdx = targetOrder.indexOf(next);
          setFacingLeft(nextIdx < prevIdx);
          return next;
        });
        scheduleWalk();
      }, delay);
    };
    scheduleWalk();
    return () => { if (walkTimerRef.current) clearTimeout(walkTimerRef.current); };
  }, [avatar.status, zone]);

  // Always return to desk when status changes away from idle
  useEffect(() => {
    if (avatar.status !== 'idle') {
      setWalkTarget('desk');
    }
  }, [avatar.status]);

  const statusClass = avatar.status || 'idle';
  const spriteId = avatar.sprite_id || 'worker_1';
  const isWalking = statusClass === 'idle' && walkTarget !== 'desk' && zone !== 'manager';

  // Compute position based on zone and walk target
  const pos = computePosition(zone, zoneIndex, totalInZone, walkTarget);

  return (
    <div
      className={`avatar-entity ${statusClass} ${isWalking ? 'walking' : ''} ${facingLeft ? 'facing-left' : ''}`}
      style={{
        left: pos.left,
        bottom: pos.bottom,
      }}
      onClick={(e) => { e.stopPropagation(); onClick(avatar.id); }}
    >
      {/* Speech Bubble */}
      {bubbleText && (
        <div className="speech-bubble">{bubbleText}</div>
      )}

      {/* Zzz */}
      {statusClass === 'sleeping' && (
        <div className="avatar-zzz"><span>z</span><span>z</span><span>z</span></div>
      )}

      {/* Smoke */}
      {statusClass === 'error' && (
        <div className="avatar-smoke"><div /><div /><div /></div>
      )}

      {/* Walking dust */}
      {isWalking && (
        <div className="walk-dust"><span /><span /></div>
      )}

      {/* The sprite */}
      <div className={`avatar-sprite-img ${statusClass}`}>
        <img src={`/sprites/${spriteId}.svg`} alt={avatar.name} className="pixel-sprite" />
      </div>

      {/* Name tag */}
      <div className="avatar-nametag">
        <span className={`nametag-dot ${statusClass}`} />
        {avatar.name}
      </div>

      {/* Tooltip */}
      <div className="avatar-tooltip">
        <strong>{avatar.name}</strong>
        <span>{avatar.role === 'manager' ? '👔 Manager' : '🧑‍💻 Worker'}</span>
        <span className={`tooltip-status ${statusClass}`}>{statusClass}</span>
      </div>
    </div>
  );
}

function computePosition(
  zone: 'manager' | 'bullpen',
  zoneIndex: number,
  totalInZone: number,
  walkTarget: WalkTarget,
): { left: string; bottom: string } {
  if (zone === 'manager') {
    return { left: '40%', bottom: '12%' };
  }

  // Bullpen base position (at desk)
  const slotWidth = 80 / (totalInZone + 1);
  const deskLeft = `${10 + slotWidth * (zoneIndex + 1)}%`;
  const deskBottom = '14%';

  switch (walkTarget) {
    case 'coffee': return { left: '5%', bottom: '6%' };
    case 'water': return { left: '35%', bottom: '6%' };
    case 'snack': return { left: '65%', bottom: '6%' };
    case 'wander': {
      const wanderLeft = 10 + Math.random() * 70;
      return { left: `${wanderLeft}%`, bottom: `${8 + Math.random() * 10}%` };
    }
    case 'desk':
    default: return { left: deskLeft, bottom: deskBottom };
  }
}
