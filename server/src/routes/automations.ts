import { Router } from 'express';
import db from '../db/database.js';

export const automationRoutes = Router();

automationRoutes.get('/runs/:avatarId', (req, res) => {
  const runs = db.prepare(
    'SELECT * FROM automation_runs WHERE avatar_id = ? ORDER BY started_at DESC LIMIT 20'
  ).all(req.params.avatarId);
  res.json(runs);
});

automationRoutes.get('/runs', (_req, res) => {
  const runs = db.prepare(
    'SELECT r.*, a.name as avatar_name FROM automation_runs r JOIN avatars a ON r.avatar_id = a.id ORDER BY r.started_at DESC LIMIT 50'
  ).all();
  res.json(runs);
});
