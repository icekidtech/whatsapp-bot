import { Client, Message } from 'whatsapp-web.js';
import { config } from '../config';

export function setupAutoReply(client: Client): void {
  client.on('message', async (message: Message) => {
    try {
      const content = message.body.toLowerCase().trim();

      // Check if message starts with bot prefix
      if (!content.startsWith(config.BOT_PREFIX)) {
        return;
      }

      const command = content.slice(config.BOT_PREFIX.length);

      // Handle auto reply keywords
      const reply = config.AUTO_REPLY_KEYWORDS[command as keyof typeof config.AUTO_REPLY_KEYWORDS];

      if (reply) {
        await message.reply(reply);
        console.log(`Auto replied to: ${command}`);
      }
    } catch (error) {
      console.error('Error in auto reply:', error);
    }
  });

  console.log('Auto reply feature initialized');
}
