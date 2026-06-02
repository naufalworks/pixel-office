import cron from 'node-cron';
import { v4 as uuid } from 'uuid';
import db from '../db/database.js';
import { createMailFromRun } from './mailService.js';

interface ScheduledTask {
  avatarId: string;
  cronExpression: string;
  task: () => Promise<void>;
  cronJob?: cron.ScheduledTask;
}

const scheduledTasks = new Map<string, ScheduledTask>();

export function scheduleAvatarTask(avatarId: string, cronExpression: string, taskDescription: string) {
  // Validate cron expression BEFORE storing the task
  if (!cron.validate(cronExpression)) {
    console.warn(`Invalid cron expression for avatar ${avatarId}: "${cronExpression}". Task not scheduled.`);
    return null;
  }

  const task: ScheduledTask = {
    avatarId,
    cronExpression,
    task: async () => {
      const runId = uuid();
      const startedAt = new Date().toISOString();

      db.prepare('UPDATE avatars SET status = ? WHERE id = ?').run('working', avatarId);

      db.prepare(`
        INSERT INTO automation_runs (id, avatar_id, status, started_at)
        VALUES (?, ?, ?, ?)
      `).run(runId, avatarId, 'success', startedAt);

      try {
        const result = `Automation completed: ${taskDescription} at ${startedAt}`;

        db.prepare(`
          UPDATE automation_runs SET status = ?, result = ?, finished_at = ? WHERE id = ?
        `).run('success', JSON.stringify({ message: result }), new Date().toISOString(), runId);

        const avatar = db.prepare('SELECT name FROM avatars WHERE id = ?').get(avatarId) as { name: string };

        createMailFromRun(avatarId, `Task Complete: ${avatar.name}`, result, 'success');

        db.prepare('UPDATE avatars SET status = ? WHERE id = ?').run('idle', avatarId);
      } catch (err: any) {
        db.prepare(`
          UPDATE automation_runs SET status = ?, error = ?, finished_at = ? WHERE id = ?
        `).run('error', err.message, new Date().toISOString(), runId);

        const avatar = db.prepare('SELECT name FROM avatars WHERE id = ?').get(avatarId) as { name: string };

        createMailFromRun(avatarId, `Task Failed: ${avatar.name}`, err.message, 'error');

        db.prepare('UPDATE avatars SET status = ? WHERE id = ?').run('error', avatarId);
      }
    },
  };

  const cronJob = cron.schedule(cronExpression, task.task, { scheduled: true });
  task.cronJob = cronJob;

  scheduledTasks.set(avatarId, task);
  return task;
}

export function cancelAvatarTask(avatarId: string) {
  const task = scheduledTasks.get(avatarId);
  if (task?.cronJob) {
    task.cronJob.stop();
  }
  scheduledTasks.delete(avatarId);
}

export function getAllScheduledTasks() {
  return Array.from(scheduledTasks.entries());
}

export function loadAllAvatarTasks() {
  const avatars = db.prepare(
    "SELECT id, automation_config FROM avatars WHERE automation_type = 'cron' AND automation_config IS NOT NULL"
  ).all() as any[];

  for (const avatar of avatars) {
    try {
      const config = JSON.parse(avatar.automation_config);
      if (config.cron) {
        scheduleAvatarTask(avatar.id, config.cron, config.description || 'Automation task');
      }
    } catch (err) {
      console.error(`Failed to load task for avatar ${avatar.id}:`, err);
    }
  }
}
