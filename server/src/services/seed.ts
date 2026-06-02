import { v4 as uuid } from 'uuid';
import db from '../db/database.js';

export function seedManager() {
  const existing = db.prepare('SELECT id FROM avatars WHERE role = ?').get('manager');
  if (existing) return;

  db.prepare(`
    INSERT INTO avatars (id, name, role, personality, sprite_id, position_x, position_y)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    uuid(),
    'Boss',
    'manager',
    `You are Boss, the friendly office manager of Pixel Office. You oversee all the automation avatars and their tasks. You're cheerful, organized, and a bit quirky. You speak in a casual, fun way — like a game NPC. You know about all the avatars and their automation jobs. When asked about status, you check in on the team. You keep things light and encouraging.`,
    'manager',
    256,
    200
  );

  console.log('Seeded Manager avatar: Boss');
}
