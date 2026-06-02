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

app.use(cors());
app.use(express.json());

app.use('/api/avatars', avatarRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/mail', mailRoutes);
app.use('/api/automations', automationRoutes);

seedManager();
loadAllAvatarTasks();

app.listen(PORT, () => {
  console.log(`Pixel Office server running on http://localhost:${PORT}`);
});
