// Type definitions for the backend API

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface BotStatus {
  isRunning: boolean;
  uptime: number;
  lastActivity: Date;
  features: Record<string, boolean>;
}

export interface BotCommand {
  action: string;
  feature?: string;
  enabled?: boolean;
  parameters?: Record<string, any>;
}

export interface LogEntry {
  timestamp: Date;
  level: 'info' | 'warn' | 'error';
  message: string;
  source?: string;
  data?: any;
}

export interface MessageLog {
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
  messagesByHour: Array<{ hour: number; count: number }>;
  messagesByDay: Array<{ date: string; count: number }>;
  topSenders: Array<{ sender: string; count: number }>;
  groupVsPrivate: {
    group: number;
    private: number;
  };
  messageTypes: Record<string, number>;
}

export interface FeatureInfo {
  name: string;
  description: string;
  enabled: boolean;
  usageCount?: number;
  lastUsed?: Date;
}

export interface PerformanceMetrics {
  uptime: number;
  memoryUsage: NodeJS.MemoryUsage;
  cpuUsage: NodeJS.CpuUsage;
  responseTime: number;
  errorRate: number;
  activeConnections: number;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  role: 'admin' | 'user';
  createdAt: Date;
  lastLogin?: Date;
}

export interface AuthToken {
  token: string;
  expiresAt: Date;
  userId: string;
}
