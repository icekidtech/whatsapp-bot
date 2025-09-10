import { Client, Message } from 'whatsapp-web.js';
import { config } from '../config';

export function setupScamDetector(client: Client): void {
  client.on('message', async (message: Message) => {
    try {
      const content = message.body.toLowerCase();
      const chat = await message.getChat();

      // Only detect in groups for now
      if (!chat.isGroup) return;

      // Check for scam keywords
      const hasScamKeyword = config.SCAM_KEYWORDS.some(keyword =>
        content.includes(keyword.toLowerCase())
      );

      if (hasScamKeyword) {
        console.log('Potential scam detected!');

        // Get sender info
        const contact = await message.getContact();
        const senderName = contact.pushname || contact.name || 'Unknown';

        // Send warning to group
        const warningMessage = `⚠️ *Potential Scam Alert*\n\n@${senderName} sent a message that may contain scam content. Please be cautious!\n\n*Message:* ${message.body.substring(0, 100)}${message.body.length > 100 ? '...' : ''}`;

        await chat.sendMessage(warningMessage, {
          mentions: [contact.id._serialized]
        });

        // Log the incident
        console.log(`Scam alert sent for message from ${senderName}: ${content}`);
      }

      // Check for suspicious patterns
      const suspiciousPatterns = [
        /\b\d{10,}\b/g, // Long numbers (potentially phone numbers)
        /\b(bitcoin|crypto|investment)\b.*\b(profit|earn|money)\b/i,
        /\b(free|win|prize)\b.*\b(click|send|contact)\b/i
      ];

      const hasSuspiciousPattern = suspiciousPatterns.some(pattern => pattern.test(content));

      if (hasSuspiciousPattern && !hasScamKeyword) {
        console.log('Suspicious pattern detected (not flagged as scam)');
        // Could implement additional monitoring here
      }

    } catch (error) {
      console.error('Error in scam detection:', error);
    }
  });

  console.log('Scam detection feature initialized');
}
