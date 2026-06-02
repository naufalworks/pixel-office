-- Pixel Office Database Schema

CREATE TABLE IF NOT EXISTS avatars (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('manager', 'worker')),
  personality TEXT NOT NULL,
  sprite_id TEXT NOT NULL,
  position_x INTEGER DEFAULT 100,
  position_y INTEGER DEFAULT 100,
  automation_type TEXT CHECK(automation_type IN ('cron', 'webhook', 'manual')),
  automation_config TEXT,
  status TEXT DEFAULT 'idle' CHECK(status IN ('idle', 'working', 'error', 'sleeping')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS memories (
  id TEXT PRIMARY KEY,
  avatar_id TEXT NOT NULL REFERENCES avatars(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mail (
  id TEXT PRIMARY KEY,
  avatar_id TEXT NOT NULL REFERENCES avatars(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK(type IN ('info', 'success', 'error', 'urgent')),
  read INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS automation_runs (
  id TEXT PRIMARY KEY,
  avatar_id TEXT NOT NULL REFERENCES avatars(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK(status IN ('success', 'error', 'timeout')),
  result TEXT,
  error TEXT,
  started_at DATETIME,
  finished_at DATETIME
);

CREATE INDEX IF NOT EXISTS idx_memories_avatar ON memories(avatar_id);
CREATE INDEX IF NOT EXISTS idx_mail_avatar ON mail(avatar_id);
CREATE INDEX IF NOT EXISTS idx_mail_read ON mail(read);
CREATE INDEX IF NOT EXISTS idx_runs_avatar ON automation_runs(avatar_id);
