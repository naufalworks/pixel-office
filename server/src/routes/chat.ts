import { Router } from 'express';
import OpenAI from 'openai';
import { v4 as uuid } from 'uuid';
import db from '../db/database.js';

export const chatRoutes = Router();

const aiClient = new OpenAI({
  baseURL: process.env.AI_BASE_URL || 'http://localhost:11434/v1',
  apiKey: process.env.AI_API_KEY || 'no-key',
});

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_MESSAGE_LENGTH = 2000;

chatRoutes.post('/send', async (req, res) => {
  const { avatarId, message } = req.body;

  if (!avatarId || !message) {
    return res.status(400).json({ error: 'avatarId and message are required' });
  }
  if (!UUID_REGEX.test(avatarId)) {
    return res.status(400).json({ error: 'Invalid avatarId format' });
  }
  if (typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message must be a non-empty string' });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({ error: `Message must be ${MAX_MESSAGE_LENGTH} characters or less` });
  }

  const avatar = db.prepare('SELECT * FROM avatars WHERE id = ?').get(avatarId) as any;
  if (!avatar) return res.status(404).json({ error: 'Avatar not found' });

  db.prepare('INSERT INTO memories (id, avatar_id, role, content) VALUES (?, ?, ?, ?)').run(uuid(), avatarId, 'user', message.trim());

  const recentMemories = db.prepare(
    'SELECT role, content FROM memories WHERE avatar_id = ? ORDER BY created_at DESC LIMIT 20'
  ).all(avatarId) as { role: string; content: string }[];

  const avatarContext = db.prepare(
    'SELECT name, role, status, automation_type FROM avatars WHERE id = ?'
  ).get(avatarId) as any;

  const allAvatars = db.prepare('SELECT name, role, status, automation_type FROM avatars').all();

  const systemPrompt = `${avatar.personality}

Current context:
- Your name is ${avatarContext.name}
- Your role is ${avatarContext.role}
- Your current status is ${avatarContext.status}
${avatarContext.automation_type ? `- Your automation type is ${avatarContext.automation_type}` : ''}

Team members in the office:
${(allAvatars as any[]).map(a => `- ${a.name} (${a.role}, ${a.status})`).join('\n')}

Keep responses concise (2-3 sentences max). Stay in character. Be fun and engaging like a game NPC.`;

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...recentMemories.reverse().map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ];

  try {
    const completion = await aiClient.chat.completions.create({
      model: process.env.AI_MODEL || 'gpt-4o-mini',
      messages,
      max_tokens: 300,
      temperature: 0.8,
    });

    const reply = completion.choices[0]?.message?.content || 'Hmm, I seem to be lost in thought...';

    db.prepare('INSERT INTO memories (id, avatar_id, role, content) VALUES (?, ?, ?, ?)').run(uuid(), avatarId, 'assistant', reply);

    res.json({ reply, avatarId });
  } catch (err: any) {
    console.error('AI chat error:', err.message);
    const fallback = `*${avatarContext.name} looks confused* Sorry boss, my brain is acting up right now. Try again later?`;
    try {
      db.prepare('INSERT INTO memories (id, avatar_id, role, content) VALUES (?, ?, ?, ?)').run(uuid(), avatarId, 'assistant', fallback);
    } catch (dbErr) {
      console.error('Failed to write fallback memory:', dbErr);
    }
    res.json({ reply: fallback, avatarId, error: err.message });
  }
});

chatRoutes.get('/history/:avatarId', (req, res) => {
  if (!UUID_REGEX.test(req.params.avatarId)) {
    return res.status(400).json({ error: 'Invalid avatarId format' });
  }
  const memories = db.prepare(
    'SELECT * FROM memories WHERE avatar_id = ? ORDER BY created_at ASC LIMIT 50'
  ).all(req.params.avatarId);
  res.json(memories);
});
