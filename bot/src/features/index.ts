import { Client } from 'whatsapp-web.js';
import { config } from '../config';

// Import all feature modules
import { setupAutoReply } from './autoReply';
import { setupModeration } from './moderation';
import { setupScamDetector } from './scamDetector';
import { setupStatusHandler } from './statusHandler';
import { setupViewOnceHandler } from './viewOnceHandler';
import { setupWelcomeGoodbye } from './welcomeGoodbye';
import { setupAnalytics } from './analytics';

export function initializeFeatures(client: Client): void {
  console.log('Initializing bot features...');

  // Simple Features
  if (config.FEATURES.AUTO_REPLY) {
    setupAutoReply(client);
    console.log('✅ Auto Reply feature enabled');
  }

  if (config.FEATURES.WELCOME_MESSAGE || config.FEATURES.GOODBYE_MESSAGE) {
    setupWelcomeGoodbye(client);
    console.log('✅ Welcome/Goodbye messages enabled');
  }

  if (config.FEATURES.MODERATION) {
    setupModeration(client);
    console.log('✅ Moderation feature enabled');
  }

  if (config.FEATURES.SCAM_DETECTION) {
    setupScamDetector(client);
    console.log('✅ Scam Detection feature enabled');
  }

  if (config.FEATURES.AUTO_VIEW_STATUS) {
    setupStatusHandler(client);
    console.log('✅ Auto View Status feature enabled');
  }

  if (config.FEATURES.SAVE_VIEW_ONCE) {
    setupViewOnceHandler(client);
    console.log('✅ View-Once Media Handler enabled');
  }

  // Analytics (always enabled for monitoring)
  setupAnalytics(client);
  console.log('✅ Analytics feature enabled');

  console.log('All features initialized successfully!');
}
