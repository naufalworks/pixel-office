import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import db from '../db/database.js';
import { scheduleAvatarTask, cancelAvatarTask } from '../services/automationEngine.js';

export const avatarRoutes = Router();

avatarRoutes.get('/', (_req, res) => {
  const avatars = db.prepare('SELECT * FROM avatars ORDER BY created_at').all();
  res.json(avatars);
});

avatarRoutes.get('/:id', (req, res) => {
  const avatar = db.prepare('SELECT * FROM avatars WHERE id = ?').get(req.params.id);
  if (!avatar) return res.status(404).json({ error: 'Avatar not found' });
  res.json(avatar);
});

avatarRoutes.post('/', (req, res) => {
  const { name, personality, spriteId, automationType, automationConfig } = req.body;
  const id = uuid();
  const avatarCount = (db.prepare('SELECT COUNT(*) as count FROM avatars').get() as { count: number }).count;
  const posX = 100 + (avatarCount * 80) % 600;
  const posY = 150 + Math.floor(avatarCount / 8) * 80;

  db.prepare(`
    INSERT INTO avatars (id, name, role, personality, sprite_id, position_x, position_y, automation_type, automation_config, status)
    VALUES (?, ?, 'worker', ?, ?, ?, ?, ?, ?, 'idle')
  `).run(id, name, personality || `You are ${name}, a diligent worker avatar in Pixel Office.`, spriteId || 'worker_1', posX, posY, automationType || 'manual', JSON.stringify(automationConfig || {}));

  const avatar = db.prepare('SELECT * FROM avatars WHERE id = ?').get(id);

  const config = automationConfig || {};
  if (config.cron) {
    scheduleAvatarTask(id, config.cron, config.description || `${name}'s automation`);
  }

  res.status(201).json(avatar);
});

avatarRoutes.patch('/:id', (req, res) => {
  const { name, status, positionX, positionY } = req.body;
  const updates: string[] = [];
  const values: unknown[] = [];

  if (name !== undefined) { updates.push('name = ?'); values.push(name); }
  if (status !== undefined) { updates.push('status = ?'); values.push(status); }
  if (positionX !== undefined) { updates.push('position_x = ?'); values.push(positionX); }
  if (positionY !== undefined) { updates.push('position_y = ?'); values.push(positionY); }

  if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

  values.push(req.params.id);
  db.prepare(`UPDATE avatars SET ${updates.join(', ')} WHERE id = ?`).run(...values);

  const avatar = db.prepare('SELECT * FROM avatars WHERE id = ?').get(req.params.id);
  res.json(avatar);
});

avatarRoutes.delete('/:id', (req, res) => {
  const avatar = db.prepare('SELECT * FROM avatars WHERE id = ?').get(req.params.id);
  if (!avatar) return res.status(404).json({ error: 'Avatar not found' });

  db.prepare('DELETE FROM avatars WHERE id = ?').run(req.params.id);
  cancelAvatarTask(req.params.id);
  res.json({ success: true });
});
