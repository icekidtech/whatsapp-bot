import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

export const config = {
  // Bot Configuration
  BOT_NAME: process.env.BOT_NAME || 'WhatsApp Bot',
  BOT_PREFIX: process.env.BOT_PREFIX || '!',

  // Database Configuration
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/whatsapp-bot',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',

  // API Configuration
  API_PORT: parseInt(process.env.PORT || '3001'),
  API_URL: process.env.API_URL || 'http://localhost:3001',
  JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key',

  // Feature Toggles (will be moved to database later)
  FEATURES: {
    AUTO_REPLY: process.env.AUTO_REPLY === 'true',
    WELCOME_MESSAGE: process.env.WELCOME_MESSAGE === 'true',
    GOODBYE_MESSAGE: process.env.GOODBYE_MESSAGE === 'true',
    MODERATION: process.env.MODERATION === 'true',
    SCAM_DETECTION: process.env.SCAM_DETECTION === 'true',
    AUTO_VIEW_STATUS: process.env.AUTO_VIEW_STATUS === 'true',
    DOWNLOAD_STATUS: process.env.DOWNLOAD_STATUS === 'true',
    SAVE_VIEW_ONCE: process.env.SAVE_VIEW_ONCE === 'true',
    STICKER_CONVERSION: process.env.STICKER_CONVERSION === 'true',
  },

  // File Paths
  SESSION_PATH: process.env.SESSION_PATH || './.wwebjs_auth',
  MEDIA_PATH: process.env.MEDIA_PATH || './media',
  LOGS_PATH: process.env.LOGS_PATH || './logs',

  // Rate Limiting
  MESSAGE_RATE_LIMIT: parseInt(process.env.MESSAGE_RATE_LIMIT || '10'), // messages per minute
  STATUS_CHECK_INTERVAL: parseInt(process.env.STATUS_CHECK_INTERVAL || '15'), // minutes

  // WhatsApp Configuration
  WHATSAPP_SESSION_TIMEOUT: parseInt(process.env.WHATSAPP_SESSION_TIMEOUT || '3600000'), // in milliseconds
  WHATSAPP_QR_TIMEOUT: parseInt(process.env.WHATSAPP_QR_TIMEOUT || '60000'), // in milliseconds

  // Development Configuration
  NODE_ENV: process.env.NODE_ENV || 'development',
  DEBUG: process.env.DEBUG === 'true'
};
