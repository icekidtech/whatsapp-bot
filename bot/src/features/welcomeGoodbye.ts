import { Client, GroupNotification } from 'whatsapp-web.js';
import { config } from '../config';

export function setupWelcomeGoodbye(client: Client): void {
  client.on('group_join', async (notification: GroupNotification) => {
    try {
      if (!config.FEATURES.WELCOME_MESSAGE) return;

      const chat = await notification.getChat();
      const newParticipant = notification.recipientIds[0];

      // Get participant info
      const contact = await client.getContactById(newParticipant);
      const participantName = contact.pushname || contact.name || 'New Member';

      const welcomeMessage = `${config.WELCOME_MESSAGE}\n\n@${participantName.split(' ')[0]}, please introduce yourself!`;

      await chat.sendMessage(welcomeMessage, {
        mentions: [contact.id._serialized]
      });

      console.log(`Welcome message sent to: ${participantName}`);
    } catch (error) {
      console.error('Error sending welcome message:', error);
    }
  });

  client.on('group_leave', async (notification: GroupNotification) => {
    try {
      if (!config.FEATURES.GOODBYE_MESSAGE) return;

      const chat = await notification.getChat();
      const leftParticipant = notification.recipientIds[0];

      // Get participant info
      const contact = await client.getContactById(leftParticipant);
      const participantName = contact.pushname || contact.name || 'Someone';

      const goodbyeMessage = `${config.GOODBYE_MESSAGE}\n\n@${participantName.split(' ')[0]} has left the group.`;

      await chat.sendMessage(goodbyeMessage);

      console.log(`Goodbye message sent for: ${participantName}`);
    } catch (error) {
      console.error('Error sending goodbye message:', error);
    }
  });

  console.log('Welcome/Goodbye messages feature initialized');
}
