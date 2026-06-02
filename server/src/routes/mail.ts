import { Router } from 'express';
import { getUnreadMailCount } from '../services/mailService.js';
import db from '../db/database.js';

export const mailRoutes = Router();

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

mailRoutes.get('/', (_req, res) => {
  const mail = db.prepare('SELECT * FROM mail ORDER BY created_at DESC LIMIT 50').all();
  res.json(mail);
});

mailRoutes.get('/unread-count', (_req, res) => {
  const count = getUnreadMailCount();
  res.json({ count });
});

mailRoutes.patch('/:id/read', (req, res) => {
  if (!UUID_REGEX.test(req.params.id)) {
    return res.status(400).json({ error: 'Invalid mail id format' });
  }
  const mail = db.prepare('SELECT id FROM mail WHERE id = ?').get(req.params.id);
  if (!mail) return res.status(404).json({ error: 'Mail not found' });
  db.prepare('UPDATE mail SET read = 1 WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

mailRoutes.delete('/:id', (req, res) => {
  if (!UUID_REGEX.test(req.params.id)) {
    return res.status(400).json({ error: 'Invalid mail id format' });
  }
  const result = db.prepare('DELETE FROM mail WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Mail not found' });
  res.json({ success: true });
});
