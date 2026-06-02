import { Router } from 'express';
import db from '../db/database.js';

export const mailRoutes = Router();

mailRoutes.get('/', (_req, res) => {
  const mail = db.prepare('SELECT * FROM mail ORDER BY created_at DESC LIMIT 50').all();
  res.json(mail);
});

mailRoutes.get('/unread-count', (_req, res) => {
  const result = db.prepare('SELECT COUNT(*) as count FROM mail WHERE read = 0').get() as { count: number };
  res.json({ count: result.count });
});

mailRoutes.patch('/:id/read', (req, res) => {
  db.prepare('UPDATE mail SET read = 1 WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

mailRoutes.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM mail WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});
