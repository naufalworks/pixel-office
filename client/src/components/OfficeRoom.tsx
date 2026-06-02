import React, { useState, useEffect, useMemo } from 'react';
import AvatarSprite from './AvatarSprite';

interface Avatar {
  id: string;
  name: string;
  role: string;
  personality: string;
  sprite_id?: string;
  status: string;
}

interface OfficeRoomProps {
  avatars: Avatar[];
  onAvatarClick: (id: string) => void;
}

export default function OfficeRoom({ avatars, onAvatarClick }: OfficeRoomProps) {
  const [clockTime, setClockTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setClockTime(new Date()), 10000);
    return () => clearInterval(interval);
  }, []);

  const minutes = clockTime.getMinutes();
  const hours = clockTime.getHours();
  const minuteDeg = minutes * 6;
  const hourDeg = (hours % 12) * 30 + minutes * 0.5;
  const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

  const managers = avatars.filter(a => a.role === 'manager');
  const workers = avatars.filter(a => a.role !== 'manager');

  const particles = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: `${5 + Math.random() * 90}%`,
      delay: `${Math.random() * 15}s`,
      duration: `${12 + Math.random() * 12}s`,
      size: 2 + Math.random() * 3,
    })),
  []);

  return (
    <div className="office-room">
      {/* === CEILING LIGHTS === */}
      <div className="ceiling-lights">
        <div className="ceiling-light light-1"><div className="light-fixture" /><div className="light-glow" /></div>
        <div className="ceiling-light light-2"><div className="light-fixture" /><div className="light-glow" /></div>
        <div className="ceiling-light light-3"><div className="light-fixture" /><div className="light-glow" /></div>
      </div>

      {/* === MANAGER'S OFFICE (left room) === */}
      <div className="manager-room">
        <div className="room-label">MANAGER'S OFFICE</div>

        {/* Wall decorations */}
        <div className="mgr-window">
          <div className="mgr-window-sky" />
          <div className="mgr-window-cross-h" />
          <div className="mgr-window-cross-v" />
        </div>
        <div className="mgr-clock">
          <div className="mgr-clock-face">
            <div className="mgr-clock-hour" style={{ transform: `rotate(${hourDeg}deg)` }} />
            <div className="mgr-clock-minute" style={{ transform: `rotate(${minuteDeg}deg)` }} />
            <div className="mgr-clock-dot" />
          </div>
          <div className="mgr-clock-time">{timeStr}</div>
        </div>
        <div className="mgr-diploma">
          <div className="diploma-text">BEST BOSS<br/>AWARD<br/>2024</div>
        </div>

        {/* Manager's desk (bigger, fancier) */}
        <div className="mgr-desk-area">
          <div className="mgr-desk">
            <div className="mgr-desk-top" />
            <div className="mgr-desk-front" />
          </div>
          <div className="mgr-chair">
            <div className="chair-back-lg" />
            <div className="chair-seat-lg" />
            <div className="chair-wheel" />
          </div>
          <div className="mgr-monitor">
            <div className="mgr-monitor-screen">
              <div className="mgr-screen-content" />
            </div>
            <div className="mgr-monitor-stand" />
          </div>
          <div className="mgr-nameplate">BOSS</div>
        </div>

        {/* Manager avatar(s) */}
        {managers.map((m) => (
          <AvatarSprite
            key={m.id}
            avatar={m}
            zone="manager"
            zoneIndex={0}
            totalInZone={managers.length}
            onClick={onAvatarClick}
          />
        ))}

        {/* Manager room furniture */}
        <div className="mgr-bookshelf">
          <div className="shelf-row">
            <div className="book b-red" /><div className="book b-blue" /><div className="book b-green" />
            <div className="book b-gold" /><div className="book b-purple" /><div className="book b-orange" />
          </div>
          <div className="shelf-row">
            <div className="book b-purple" /><div className="book b-red" /><div className="book b-blue" />
            <div className="book b-orange" /><div className="book b-green" />
          </div>
          <div className="shelf-plank" />
          <div className="shelf-plank shelf-plank-bottom" />
        </div>
        <div className="mgr-plant">
          <div className="big-pot" />
          <div className="big-leaves">
            <div className="big-leaf" /><div className="big-leaf bl-2" /><div className="big-leaf bl-3" />
          </div>
        </div>
      </div>

      {/* === DOORWAY between rooms === */}
      <div className="doorway">
        <div className="door-frame" />
        <div className="door-sign">STAFF ONLY →</div>
      </div>

      {/* === BULLPEN (right open area) === */}
      <div className="bullpen">
        {/* Wall decorations for bullpen */}
        <div className="bp-whiteboard">
          <div className="wb-title">SPRINT BOARD</div>
          <div className="wb-cols">
            <div className="wb-col">
              <div className="wb-header">TODO</div>
              <div className="wb-card wc-1">Fix login bug</div>
              <div className="wb-card wc-2">Add dark mode</div>
            </div>
            <div className="wb-col">
              <div className="wb-header">DOING</div>
              <div className="wb-card wc-3">Deploy v2.1</div>
            </div>
            <div className="wb-col">
              <div className="wb-header">DONE</div>
              <div className="wb-card wc-4">Setup CI/CD</div>
              <div className="wb-card wc-5">Auth flow</div>
            </div>
          </div>
        </div>

        <div className="bp-poster">
          <div className="poster-text">
            <span>HUSTLE</span>
            <span>&&</span>
            <span>SHIP IT</span>
          </div>
        </div>

        {/* Worker desks */}
        <div className="bp-desks">
          {workers.map((w, i) => (
            <div className="worker-desk-slot" key={w.id}>
              <div className="worker-desk">
                <div className="wd-surface" />
                <div className="wd-legs">
                  <div className="wd-leg" />
                  <div className="wd-leg" />
                </div>
              </div>
              <div className="worker-chair">
                <div className="wc-back" />
                <div className="wc-seat" />
              </div>
              <div className="worker-monitor">
                <div className={`wm-screen ${w.status}`}>
                  {w.status === 'working' && (
                    <>
                      <div className="code-line cl-1" />
                      <div className="code-line cl-2" />
                      <div className="code-line cl-3" />
                      <div className="code-line cl-4" />
                    </>
                  )}
                  {w.status === 'error' && <div className="screen-error">!</div>}
                  {w.status === 'idle' && <div className="screen-idle-cursor" />}
                </div>
              </div>
              <div className="worker-keyboard" />
              <div className="worker-nameplate">{w.name}</div>

              {/* Avatar at this desk */}
              <AvatarSprite
                avatar={w}
                zone="bullpen"
                zoneIndex={i}
                totalInZone={workers.length}
                onClick={onAvatarClick}
              />
            </div>
          ))}
        </div>

        {/* Common area along bottom */}
        <div className="bp-common-area">
          <div className="coffee-station" id="spot-coffee">
            <div className="coffee-machine">
              <div className="cm-body" />
              <div className="cm-top" />
              <div className="cm-spout" />
              <div className="cm-cup" />
              <div className="cm-led" />
            </div>
            <div className="spot-label">☕ COFFEE</div>
          </div>

          <div className="water-station" id="spot-water">
            <div className="water-cooler">
              <div className="wcooler-bottle" />
              <div className="wcooler-body" />
              <div className="wcooler-tap" />
            </div>
            <div className="spot-label">💧 WATER</div>
          </div>

          <div className="snack-table" id="spot-snack">
            <div className="snack-box" />
            <div className="snack-fruit" />
            <div className="spot-label">🍕 SNACKS</div>
          </div>

          <div className="bp-plant bp-plant-1">
            <div className="bp-pot" />
            <div className="bp-leaves">
              <div className="bp-leaf" /><div className="bp-leaf bp-l2" /><div className="bp-leaf bp-l3" />
            </div>
          </div>

          <div className="bp-plant bp-plant-2">
            <div className="bp-pot" />
            <div className="bp-leaves">
              <div className="bp-leaf" /><div className="bp-leaf bp-l2" /><div className="bp-leaf bp-l3" />
            </div>
          </div>
        </div>
      </div>

      {/* === WALL BASEBOARD === */}
      <div className="wall-baseboard" />

      {/* === FLOOR === */}
      <div className="office-floor-tiles" />

      {/* === PARTICLES === */}
      <div className="room-particles">
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              width: p.size,
              height: p.size,
            }}
          />
        ))}
      </div>
    </div>
  );
}
