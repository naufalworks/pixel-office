import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import db from '../db/database.js';
import { scheduleAvatarTask, cancelAvatarTask } from '../services/automationEngine.js';

export const avatarRoutes = Router();

const VALID_STATUSES = ['idle', 'working', 'error', 'sleeping'];
const VALID_SPRITES = ['manager', 'worker_1', 'worker_2', 'worker_3', 'worker_4'];
const VALID_AUTOMATION_TYPES = ['cron', 'webhook', 'manual'];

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

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({ error: 'Name is required and must be a non-empty string' });
  }
  if (spriteId && !VALID_SPRITES.includes(spriteId)) {
    return res.status(400).json({ error: `Invalid spriteId. Must be one of: ${VALID_SPRITES.join(', ')}` });
  }
  if (automationType && !VALID_AUTOMATION_TYPES.includes(automationType)) {
    return res.status(400).json({ error: `Invalid automationType. Must be one of: ${VALID_AUTOMATION_TYPES.join(', ')}` });
  }

  const id = uuid();
  const avatarCount = (db.prepare('SELECT COUNT(*) as count FROM avatars').get() as { count: number }).count;
  const posX = 100 + (avatarCount * 80) % 600;
  const posY = 150 + Math.floor(avatarCount / 8) * 80;

  const finalSpriteId = spriteId || 'worker_1';
  const finalAutomationType = automationType || 'manual';
  const finalConfig = automationConfig || {};

  db.prepare(`
    INSERT INTO avatars (id, name, role, personality, sprite_id, position_x, position_y, automation_type, automation_config, status)
    VALUES (?, ?, 'worker', ?, ?, ?, ?, ?, ?, 'idle')
  `).run(id, name.trim(), personality || `You are ${name}, a diligent worker avatar in Pixel Office.`, finalSpriteId, posX, posY, finalAutomationType, JSON.stringify(finalConfig));

  const avatar = db.prepare('SELECT * FROM avatars WHERE id = ?').get(id);

  if (finalConfig.cron) {
    scheduleAvatarTask(id, finalConfig.cron, finalConfig.description || `${name}'s automation`);
  }

  res.status(201).json(avatar);
});

avatarRoutes.patch('/:id', (req, res) => {
  const { name, status, positionX, positionY, automationConfig } = req.body;
  const updates: string[] = [];
  const values: unknown[] = [];

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ error: 'Name must be a non-empty string' });
    }
    updates.push('name = ?');
    values.push(name.trim());
  }
  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }
    updates.push('status = ?');
    values.push(status);
  }
  if (positionX !== undefined) {
    if (typeof positionX !== 'number') {
      return res.status(400).json({ error: 'positionX must be a number' });
    }
    updates.push('position_x = ?');
    values.push(positionX);
  }
  if (positionY !== undefined) {
    if (typeof positionY !== 'number') {
      return res.status(400).json({ error: 'positionY must be a number' });
    }
    updates.push('position_y = ?');
    values.push(positionY);
  }
  if (automationConfig !== undefined) {
    updates.push('automation_config = ?');
    values.push(JSON.stringify(automationConfig));
  }

  if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

  values.push(req.params.id);
  db.prepare(`UPDATE avatars SET ${updates.join(', ')} WHERE id = ?`).run(...values);

  // Reschedule automation task if config changed
  if (automationConfig !== undefined && automationConfig.cron) {
    cancelAvatarTask(req.params.id);
    scheduleAvatarTask(req.params.id, automationConfig.cron, automationConfig.description || 'Automation task');
  } else if (automationConfig !== undefined && !automationConfig.cron) {
    cancelAvatarTask(req.params.id);
  }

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
