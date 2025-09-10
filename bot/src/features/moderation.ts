import { Client, Message } from 'whatsapp-web.js';
import { config } from '../config';

export function setupModeration(client: Client): void {
  client.on('message', async (message: Message) => {
    try {
      const content = message.body.toLowerCase();
      const chat = await message.getChat();

      // Only moderate in groups
      if (!chat.isGroup) return;

      // Basic spam detection - messages with too many caps
      const capsRatio = (content.match(/[A-Z]/g) || []).length / content.length;
      if (capsRatio > 0.7 && content.length > 10) {
        console.log('Detected caps spam, but not removing (basic moderation only)');
        // In a real implementation, you might warn or remove the message
      }

      // Basic link detection
      const linkRegex = /(https?:\/\/[^\s]+)/g;
      if (linkRegex.test(content)) {
        console.log('Link detected in message');
        // Could implement link approval system here
      }

      // Basic word filter (placeholder)
      const badWords = ['spam', 'scam', 'fake']; // Add more as needed
      const hasBadWord = badWords.some(word => content.includes(word));

      if (hasBadWord) {
        console.log('Potentially inappropriate content detected');
        // Could implement warning system here
      }

    } catch (error) {
      console.error('Error in moderation:', error);
    }
  });

  console.log('Basic moderation feature initialized');
}
