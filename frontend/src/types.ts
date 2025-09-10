// Type definitions for the frontend

export interface BotStatus {
  isRunning: boolean;
  uptime: number;
  lastActivity: Date;
  features: Record<string, boolean>;
}

export interface Feature {
  name: string;
  description: string;
  enabled: boolean;
}

export interface LogEntry {
  timestamp: Date;
  sender: string;
  content: string;
  type: string;
  chatId: string;
  isGroup: boolean;
}

export interface AnalyticsData {
  totalMessages: number;
  activeChats: number;
  featuresUsed: Record<string, number>;
  uptime: number;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  role: 'admin' | 'user';
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ToggleFeatureRequest {
  feature: string;
  enabled: boolean;
}

export interface BotCommand {
  action: string;
  feature?: string;
  enabled?: boolean;
  parameters?: Record<string, any>;
}
