import { Client, Message } from 'whatsapp-web.js';
import { config } from '../config';
import fs from 'fs';
import path from 'path';

export function setupViewOnceHandler(client: Client): void {
  // Ensure media directory exists
  if (!fs.existsSync(config.MEDIA_PATH)) {
    fs.mkdirSync(config.MEDIA_PATH, { recursive: true });
  }

  if (!fs.existsSync(path.join(config.MEDIA_PATH, 'view-once'))) {
    fs.mkdirSync(path.join(config.MEDIA_PATH, 'view-once'), { recursive: true });
  }

  client.on('message', async (message: Message) => {
    try {
      if (!config.FEATURES.SAVE_VIEW_ONCE) return;

      // Check if message is view-once
      if ((message as any).isViewOnceMessage) {
        console.log('View-once message detected!');

        const chat = await message.getChat();
        const contact = await message.getContact();
        const senderName = contact.pushname || contact.name || 'Unknown';

        // Download the media before it's "viewed once"
        if (message.hasMedia) {
          const media = await message.downloadMedia();

          if (media) {
            const extension = media.mimetype.split('/')[1];
            const timestamp = Date.now();
            const filename = `view_once_${senderName}_${timestamp}.${extension}`;
            const filepath = path.join(config.MEDIA_PATH, 'view-once', filename);

            fs.writeFileSync(filepath, media.data, 'base64');
            console.log(`View-once media saved: ${filename}`);

            // Optional: Notify the group that media was saved
            if (chat.isGroup) {
              const notificationMessage = `💾 View-once media from @${senderName} has been saved for moderation purposes.`;
              await chat.sendMessage(notificationMessage, {
                mentions: [contact.id._serialized]
              });
            }
          }
        }

        // Handle sticker conversion if enabled
        if (config.FEATURES.STICKER_CONVERSION && message.type === 'image') {
          await convertToSticker(message);
        }
      }
    } catch (error) {
      console.error('Error handling view-once message:', error);
    }
  });

  console.log('View-once handler feature initialized');
}

async function convertToSticker(message: Message): Promise<void> {
  try {
    // This is a placeholder for sticker conversion
    // In a real implementation, you'd use wa-sticker-formatter
    console.log('Sticker conversion feature (placeholder)');

    // Example implementation would be:
    // const media = await message.downloadMedia();
    // const sticker = await Sticker.fromBuffer(media.data);
    // const stickerBuffer = await sticker.toBuffer();
    // // Save or send the sticker

  } catch (error) {
    console.error('Error converting to sticker:', error);
  }
}
