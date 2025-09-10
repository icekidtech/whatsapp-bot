import { Client, Message, MessageTypes } from 'whatsapp-web.js';
import { config } from '../config';
import fs from 'fs';
import path from 'path';
import { ensureDirectoryExists, sanitizeFilename, generateTimestamp } from '../utils';

export function setupStatusHandler(client: Client): void {
  console.log('Setting up Status Handler...');

  // Ensure media directory exists
  ensureDirectoryExists(config.MEDIA_PATH);
  const statusDir = path.join(config.MEDIA_PATH, 'status');
  ensureDirectoryExists(statusDir);

  client.on('message', async (message: Message) => {
    try {
      // Check if this is a status message
      const chat = await message.getChat();
      
      // Status messages typically come from contacts with status updates
      // We need to check if the message is from a status broadcast
      if (chat.isGroup && chat.name && chat.name.includes('status')) {
        await handleStatusMessage(message, statusDir);
      }
      
      // Alternative approach: Check message properties that might indicate status
      const messageInfo = message.rawData as any;
      if (messageInfo && (messageInfo.broadcast || messageInfo.isStatus)) {
        await handleStatusMessage(message, statusDir);
      }
      
    } catch (error) {
      console.error('Error in status handler:', error);
    }
  });

  // Listen for status updates if available
  client.on('message_create', async (message: Message) => {
    try {
      const messageData = message.rawData as any;
      if (messageData && messageData.isStatusV3) {
        await handleStatusMessage(message, statusDir);
      }
    } catch (error) {
      console.error('Error handling status message:', error);
    }
  });
}

async function handleStatusMessage(message: Message, statusDir: string): Promise<void> {
  try {
    const contact = await message.getContact();
    const timestamp = generateTimestamp();
    const contactName = contact.pushname || contact.number;
    
    // Create contact-specific directory
    const contactDir = path.join(statusDir, sanitizeFilename(contactName));
    ensureDirectoryExists(contactDir);
    
    if (message.hasMedia) {
      // Download and save media status
      const media = await message.downloadMedia();
      const extension = getFileExtension(media.mimetype);
      const filename = `status_${timestamp}.${extension}`;
      const filePath = path.join(contactDir, filename);
      
      // Save media file
      fs.writeFileSync(filePath, media.data, 'base64');
      
      // Save metadata
      const metadata = {
        timestamp: new Date().toISOString(),
        contact: contactName,
        contactNumber: contact.number,
        type: message.type,
        mimetype: media.mimetype,
        filename: filename,
        caption: message.body || null
      };
      
      const metadataPath = path.join(contactDir, `status_${timestamp}_metadata.json`);
      fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
      
      console.log(`✅ Status media saved: ${contactName} - ${filename}`);
    } else if (message.body) {
      // Save text status
      const textStatus = {
        timestamp: new Date().toISOString(),
        contact: contactName,
        contactNumber: contact.number,
        type: 'text',
        content: message.body
      };
      
      const textPath = path.join(contactDir, `status_${timestamp}.json`);
      fs.writeFileSync(textPath, JSON.stringify(textStatus, null, 2));
      
      console.log(`✅ Text status saved: ${contactName}`);
    }
    
    // Auto-view the status (simulate viewing)
    console.log(`👁️ Auto-viewed status from ${contactName}`);
    
  } catch (error) {
    console.error('Error handling status message:', error);
  }
}

function getFileExtension(mimetype: string): string {
  const mimeMap: { [key: string]: string } = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'audio/ogg': 'ogg',
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav'
  };
  
  return mimeMap[mimetype] || 'bin';
}
