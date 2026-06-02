import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { avatarRoutes } from './routes/avatars.js';
import { chatRoutes } from './routes/chat.js';
import { mailRoutes } from './routes/mail.js';
import { automationRoutes } from './routes/automations.js';
import { seedManager } from './services/seed.js';
import { loadAllAvatarTasks } from './services/automationEngine.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', ts: Date.now() });
});

app.use('/api/avatars', avatarRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/mail', mailRoutes);
app.use('/api/automations', automationRoutes);

// Global error handler — must be after all routes
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Seed and load automation tasks after DB is confirmed initialized
try {
  seedManager();
  loadAllAvatarTasks();
} catch (err) {
  console.error('Failed to initialize server data:', err);
}

const server = app.listen(PORT, () => {
  console.log(`Pixel Office server running on http://localhost:${PORT}`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Try: lsof -i :${PORT} | grep LISTEN`);
  } else {
    console.error('Server error:', err.message);
  }
  process.exit(1);
});
