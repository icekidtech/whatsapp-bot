// Common types for the WhatsApp bot

export interface BotConfig {
  BOT_NAME: string;
  BOT_PREFIX: string;
  MONGODB_URI: string;
  REDIS_URL: string;
  SESSION_PATH: string;
  FEATURES: FeatureToggles;
  API_PORT: number;
  JWT_SECRET: string;
  MEDIA_PATH: string;
  LOGS_PATH: string;
  MESSAGE_RATE_LIMIT: number;
  STATUS_CHECK_INTERVAL: number;
  SCAM_KEYWORDS: string[];
  WELCOME_MESSAGE: string;
  GOODBYE_MESSAGE: string;
  AUTO_REPLY_KEYWORDS: Record<string, string>;
}

export interface FeatureToggles {
  AUTO_REPLY: boolean;
  WELCOME_MESSAGE: boolean;
  GOODBYE_MESSAGE: boolean;
  MODERATION: boolean;
  SCAM_DETECTION: boolean;
  AUTO_VIEW_STATUS: boolean;
  DOWNLOAD_STATUS: boolean;
  SAVE_VIEW_ONCE: boolean;
  STICKER_CONVERSION: boolean;
}

export interface MessageLog {
  timestamp: Date;
  sender: string;
  content: string;
  type: string;
  chatId: string;
  isGroup: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  joinDate: Date;
  messageCount: number;
  lastActivity: Date;
  isAdmin: boolean;
  warnings: number;
}

export interface GroupStats {
  id: string;
  name: string;
  memberCount: number;
  messageCount: number;
  createdDate: Date;
  lastActivity: Date;
}

export interface ScamAlert {
  id: string;
  timestamp: Date;
  sender: string;
  chatId: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  keywords: string[];
  action: 'warned' | 'removed' | 'none';
}

export interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  type: string;
  size: number;
  uploadDate: Date;
  sender: string;
  chatId: string;
  isViewOnce: boolean;
  path: string;
}
