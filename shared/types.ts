export interface Avatar {
  id: string;
  name: string;
  role: 'manager' | 'worker';
  personality: string;
  spriteId: string;
  positionX: number;
  positionY: number;
  automationType?: 'cron' | 'webhook' | 'manual';
  automationConfig?: Record<string, unknown>;
  status: 'idle' | 'working' | 'error' | 'sleeping';
  createdAt: string;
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
  avatarId: string;
  subject: string;
  body: string;
  type: 'info' | 'success' | 'error' | 'urgent';
  read: boolean;
  createdAt: string;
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
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface HireRequest {
  name: string;
  personality: string;
  automationType: 'cron' | 'webhook' | 'manual';
  automationConfig: Record<string, unknown>;
}
