import { Client, GroupNotification } from 'whatsapp-web.js';
import { config } from '../config';

export function setupWelcomeGoodbye(client: Client): void {
  console.log('Setting up Welcome/Goodbye Messages...');

  // Handle group participant additions (new members)
  client.on('group_join', async (notification: GroupNotification) => {
    try {
      const chat = await notification.getChat();
      const contact = await notification.getContact();
      
      console.log('\n' + '='.repeat(50));
      console.log('👥 NEW GROUP MEMBER DETECTED');
      console.log(`📍 Group: ${chat.name}`);
      console.log(`👤 New Member: ${contact.pushname || contact.number}`);
      console.log(`📱 Member Number: ${contact.number}`);
      console.log('='.repeat(50));

      if (config.FEATURES?.WELCOME_MESSAGE) {
        const welcomeText = `${config.WELCOME_MESSAGE}\n\n@${contact.number.replace('@c.us', '')}, please introduce yourself! 👋`;
        
        console.log('📤 SENDING WELCOME MESSAGE...');
        console.log(`Message: ${welcomeText}`);
        
        const sentMessage = await chat.sendMessage(welcomeText, {
          mentions: [contact.id._serialized]
        });
        
        console.log('✅ WELCOME MESSAGE SENT SUCCESSFULLY');
        console.log(`📧 Message ID: ${sentMessage.id._serialized}`);
        console.log('📱 Check your WhatsApp now - message should appear');
        console.log('='.repeat(50) + '\n');
        
      } else {
        console.log('⚠️ Welcome messages are disabled in config');
      }

    } catch (error) {
      console.error('❌ Error sending welcome message:', error);
    }
  });

  // Handle group participant removals (members leaving)
  client.on('group_leave', async (notification: GroupNotification) => {
    try {
      const chat = await notification.getChat();
      const contact = await notification.getContact();
      
      console.log('\n' + '='.repeat(50));
      console.log('👋 GROUP MEMBER LEFT');
      console.log(`📍 Group: ${chat.name}`);
      console.log(`👤 Left Member: ${contact.pushname || contact.number}`);
      console.log('='.repeat(50));

      if (config.FEATURES?.GOODBYE_MESSAGE) {
        console.log('📤 SENDING GOODBYE MESSAGE...');
        
        const sentMessage = await chat.sendMessage(config.GOODBYE_MESSAGE);
        
        console.log('✅ GOODBYE MESSAGE SENT SUCCESSFULLY');
        console.log(`📧 Message ID: ${sentMessage.id._serialized}`);
        console.log('📱 Check your WhatsApp now - message should appear');
        console.log('='.repeat(50) + '\n');
        
      } else {
        console.log('⚠️ Goodbye messages are disabled in config');
      }

    } catch (error) {
      console.error('❌ Error sending goodbye message:', error);
    }
  });
}
