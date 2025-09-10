import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Bot Configuration
  BOT_NAME: process.env.BOT_NAME || 'WhatsApp Bot',
  BOT_PREFIX: process.env.BOT_PREFIX || '!',

  // Database Configuration
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/whatsapp-bot',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',

  // WhatsApp Configuration
  SESSION_PATH: process.env.SESSION_PATH || './.wwebjs_auth',

  // Feature Toggles (will be moved to database later)
  FEATURES: {
    AUTO_REPLY: process.env.AUTO_REPLY === 'true' || true,
    WELCOME_MESSAGE: process.env.WELCOME_MESSAGE === 'true' || true,
    GOODBYE_MESSAGE: process.env.GOODBYE_MESSAGE === 'true' || true,
    MODERATION: process.env.MODERATION === 'true' || true,
    SCAM_DETECTION: process.env.SCAM_DETECTION === 'true' || true,
    AUTO_VIEW_STATUS: process.env.AUTO_VIEW_STATUS === 'true' || false,
    DOWNLOAD_STATUS: process.env.DOWNLOAD_STATUS === 'true' || false,
    SAVE_VIEW_ONCE: process.env.SAVE_VIEW_ONCE === 'true' || false,
    STICKER_CONVERSION: process.env.STICKER_CONVERSION === 'true' || false,
  },

  // API Configuration
  API_PORT: parseInt(process.env.API_PORT || '3001'),
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key-change-in-production',

  // File Paths
  MEDIA_PATH: process.env.MEDIA_PATH || './media',
  LOGS_PATH: process.env.LOGS_PATH || './logs',

  // Rate Limiting
  MESSAGE_RATE_LIMIT: parseInt(process.env.MESSAGE_RATE_LIMIT || '10'), // messages per minute
  STATUS_CHECK_INTERVAL: parseInt(process.env.STATUS_CHECK_INTERVAL || '15'), // minutes

  // Scam Detection
  SCAM_KEYWORDS: [
    'free money',
    'win prize',
    'lottery',
    'bitcoin investment',
    'crypto scam',
    'fake job',
    'urgent payment'
  ],

  // Welcome/Goodbye Messages
  WELCOME_MESSAGE: process.env.WELCOME_MESSAGE_TEXT || 'Welcome to the group! 🎉',
  GOODBYE_MESSAGE: process.env.GOODBYE_MESSAGE_TEXT || 'Goodbye! 👋',

  // Auto Reply
  AUTO_REPLY_KEYWORDS: {
    'hello': 'Hi there! 👋',
    'help': 'Available commands: !help, !info, !status',
    'info': 'This is a WhatsApp bot for group management and automation.',
    'status': 'Bot is running and monitoring the group. ✅'
  }
};
