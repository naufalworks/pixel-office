import { v4 as uuid } from 'uuid';
import db from '../db/database.js';

export function createMailFromRun(avatarId: string, subject: string, body: string, type: 'info' | 'success' | 'error' | 'urgent' = 'info') {
  const mailId = uuid();
  db.prepare(`
    INSERT INTO mail (id, avatar_id, subject, body, type, read)
    VALUES (?, ?, ?, ?, ?, 0)
  `).run(mailId, avatarId, subject, body, type);
  return mailId;
}

export function getUnreadMailCount(): number {
  const result = db.prepare('SELECT COUNT(*) as count FROM mail WHERE read = 0').get() as { count: number };
  return result.count;
}

export function getMailForAvatar(avatarId: string) {
  return db.prepare('SELECT * FROM mail WHERE avatar_id = ? ORDER BY created_at DESC').all(avatarId);
}
