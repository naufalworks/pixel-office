export interface Avatar {
  id: string;
  name: string;
  role: 'manager' | 'worker';
  personality: string;
  sprite_id?: string;
  spriteId?: string;
  position_x?: number;
  positionX?: number;
  position_y?: number;
  positionY?: number;
  automation_type?: 'cron' | 'webhook' | 'manual' | null;
  automationConfig?: Record<string, unknown>;
  status: 'idle' | 'working' | 'error' | 'sleeping';
  created_at?: string;
  createdAt?: string;
}

export interface Memory {
  id: string;
  avatarId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
}

export interface Mail {
  id: string;
  avatar_id?: string;
  avatarId?: string;
  subject: string;
  body: string;
  type: 'info' | 'success' | 'error' | 'urgent';
  read: number;
  created_at?: string;
  createdAt?: string;
}

export interface AutomationRun {
  id: string;
  avatarId: string;
  status: 'success' | 'error' | 'timeout';
  result?: string;
  error?: string;
  startedAt: string;
  finishedAt?: string;
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface HireRequest {
  name: string;
  personality: string;
  automationType: 'cron' | 'webhook' | 'manual';
  automationConfig: Record<string, unknown>;
}
