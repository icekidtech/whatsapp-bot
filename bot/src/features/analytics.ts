import { Client, Message } from 'whatsapp-web.js';
import { config } from '../config';
import fs from 'fs';
import path from 'path';

interface MessageLog {
  timestamp: Date;
  sender: string;
  content: string;
  type: string;
  chatId: string;
  isGroup: boolean;
}

export function setupAnalytics(client: Client): void {
  // Ensure logs directory exists
  if (!fs.existsSync(config.LOGS_PATH)) {
    fs.mkdirSync(config.LOGS_PATH, { recursive: true });
  }

  const logFile = path.join(config.LOGS_PATH, 'messages.log');

  client.on('message', async (message: Message) => {
    try {
      const chat = await message.getChat();
      const contact = await message.getContact();

      const logEntry: MessageLog = {
        timestamp: new Date(),
        sender: contact.pushname || contact.name || message.author || 'Unknown',
        content: message.body,
        type: message.type,
        chatId: chat.id._serialized,
        isGroup: chat.isGroup
      };

      // Log to file
      const logLine = JSON.stringify(logEntry) + '\n';
      fs.appendFileSync(logFile, logLine);

      // Basic analytics
      console.log(`📊 Message logged: ${logEntry.sender} in ${chat.isGroup ? 'group' : 'private'} chat`);

      // Track message frequency (basic implementation)
      trackMessageFrequency(chat.id._serialized);

    } catch (error) {
      console.error('Error in analytics:', error);
    }
  });

  // Periodic analytics report
  setInterval(() => {
    generateAnalyticsReport();
  }, 60 * 60 * 1000); // Every hour

  console.log('Analytics feature initialized');
}

function trackMessageFrequency(chatId: string): void {
  // Basic message frequency tracking
  // In a real implementation, this would use Redis or a database
  console.log(`Message frequency tracked for chat: ${chatId}`);
}

function generateAnalyticsReport(): void {
  try {
    const logFile = path.join(config.LOGS_PATH, 'messages.log');

    if (!fs.existsSync(logFile)) {
      console.log('No logs available for analytics report');
      return;
    }

    const logs = fs.readFileSync(logFile, 'utf-8')
      .split('\n')
      .filter(line => line.trim())
      .map(line => JSON.parse(line) as MessageLog);

    // Basic analytics
    const totalMessages = logs.length;
    const groupMessages = logs.filter(log => log.isGroup).length;
    const privateMessages = totalMessages - groupMessages;

    const uniqueChats = new Set(logs.map(log => log.chatId)).size;
    const uniqueSenders = new Set(logs.map(log => log.sender)).size;

    console.log('\n📈 Analytics Report:');
    console.log(`Total messages: ${totalMessages}`);
    console.log(`Group messages: ${groupMessages}`);
    console.log(`Private messages: ${privateMessages}`);
    console.log(`Unique chats: ${uniqueChats}`);
    console.log(`Unique senders: ${uniqueSenders}`);
    console.log('─'.repeat(30));

  } catch (error) {
    console.error('Error generating analytics report:', error);
  }
}
