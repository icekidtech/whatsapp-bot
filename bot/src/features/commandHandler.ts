import { Client, Message } from 'whatsapp-web.js';
import { config } from '../config';

export function setupCommandHandler(client: Client): void {
  console.log('Setting up Command Handler...');

  client.on('message', async (message: Message) => {
    try {
      // CRITICAL: Ignore messages sent by the bot itself
      if (message.fromMe) {
        console.log('🔄 Ignoring message sent by bot itself');
        return;
      }

      // Ignore status broadcasts
      if (message.from === 'status@broadcast') {
        return;
      }

      // Only respond to messages that start with the prefix
      if (!message.body.startsWith(config.BOT_PREFIX)) {
        return;
      }

      const args = message.body.slice(config.BOT_PREFIX.length).trim().split(/ +/);
      const command = args.shift()?.toLowerCase();

      if (!command) return;

      const chat = await message.getChat();
      const contact = await message.getContact();
      
      console.log(`📨 COMMAND RECEIVED: "${command}"`);
      console.log(`📱 From: ${contact.pushname || contact.number}`);
      console.log(`💬 Chat Type: ${chat.isGroup ? 'Group' : 'Private'}`);
      console.log(`📍 Chat Name: ${chat.name || 'Private Chat'}`);

      switch (command) {
        case 'info':
          console.log('🔄 Processing !info command...');
          await handleInfoCommand(message);
          break;

        case 'ping':
          console.log('🔄 Processing !ping command...');
          await message.reply('🏓 Pong! Bot is working!');
          break;

        case 'help':
          await handleHelpCommand(message);
          break;

        case 'testwelcome':
          if (chat.isGroup) {
            const testWelcome = `${config.WELCOME_MESSAGE}\n\n@${contact.number.replace('@c.us', '')}, this is a test welcome message! 👋`;
            
            console.log('🧪 SENDING TEST WELCOME MESSAGE...');
            await chat.sendMessage(testWelcome, {
              mentions: [contact.id._serialized]
            });
            console.log('✅ Test welcome message sent!');
          } else {
            await message.reply('❌ This command only works in groups.');
          }
          break;

        default:
          await message.reply(`❌ Unknown command: \`${command}\`\nType \`${config.BOT_PREFIX}help\` to see available commands.`);
      }

    } catch (error) {
      console.error('❌ Error in command handler:', error);
    }
  });
}

async function handleHelpCommand(message: Message): Promise<void> {
  const helpText = `
🤖 *WhatsApp Bot Commands*

*Basic Commands:*
• \`${config.BOT_PREFIX}help\` - Show this help message
• \`${config.BOT_PREFIX}status\` - Show bot status
• \`${config.BOT_PREFIX}ping\` - Test bot response
• \`${config.BOT_PREFIX}info\` - Get bot information

*Group Commands:* (Admins only)
• \`${config.BOT_PREFIX}mute @user\` - Mute a user
• \`${config.BOT_PREFIX}unmute @user\` - Unmute a user
• \`${config.BOT_PREFIX}rules\` - Show group rules

*Fun Commands:*
• \`${config.BOT_PREFIX}quote\` - Get a random quote
• \`${config.BOT_PREFIX}joke\` - Get a random joke
• \`${config.BOT_PREFIX}weather [city]\` - Get weather info

*Need help?* Contact the bot administrator.
`;

  await message.reply(helpText);
}

async function handleStatusCommand(message: Message): Promise<void> {
  const uptime = process.uptime();
  const hours = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);

  const statusText = `
🟢 *Bot Status: Online*

⏰ Uptime: ${hours}h ${minutes}m
🔢 Features Active: ${Object.values(config).filter(v => v === true).length}
📱 Phone: Connected
💾 Memory Usage: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB

✅ All systems operational!
`;

  await message.reply(statusText);
}

async function handlePingCommand(message: Message): Promise<void> {
  const start = Date.now();
  const reply = await message.reply('🏓 Pinging...');
  const latency = Date.now() - start;
  
  await reply.edit(`🏓 Pong! Response time: ${latency}ms`);
}

async function handleInfoCommand(message: Message): Promise<void> {
  try {
    console.log('📝 Creating info response...');
    
    const botNumber = message.to;
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);

    const infoText = `🤖 *WhatsApp Bot Information*

*Bot Number:* ${botNumber}
*Version:* 1.0.0
*Uptime:* ${hours}h ${minutes}m
*Command Prefix:* ${config.BOT_PREFIX}

*Status:* Online and Ready! ✅

Type ${config.BOT_PREFIX}help for more commands.`;

    console.log('📤 SENDING INFO RESPONSE...');
    const sentMessage = await message.reply(infoText);
    console.log('✅ INFO RESPONSE SENT SUCCESSFULLY');
    
  } catch (error) {
    console.error('❌ Error sending info response:', error);
    await message.reply('❌ Error retrieving bot information.');
  }
}

async function handleMuteCommand(message: Message, args: string[]): Promise<void> {
  const chat = await message.getChat();
  
  if (!chat.isGroup) return;

  // Check if user is admin (simplified check)
  const author = message.author;
  if (!author) {
    await message.reply('❌ Only group admins can use this command.');
    return;
  }

  if (args.length === 0) {
    await message.reply('❌ Please mention a user to mute.\nUsage: `!mute @username`');
    return;
  }

  // In a real implementation, you would:
  // 1. Check if the message author is a group admin
  // 2. Parse the mentioned user
  // 3. Remove the user's send message permissions
  
  await message.reply('🔇 User mute functionality is being processed...\n(This feature requires additional WhatsApp API permissions)');
}

async function handleUnmuteCommand(message: Message, args: string[]): Promise<void> {
  const chat = await message.getChat();
  
  if (!chat.isGroup) return;

  await message.reply('🔊 User unmute functionality is being processed...\n(This feature requires additional WhatsApp API permissions)');
}

async function handleRulesCommand(message: Message): Promise<void> {
  const rulesText = `
📋 *Group Rules*

1. Be respectful to all members
2. No spam or excessive messaging
3. No offensive content or harassment
4. Stay on topic
5. No sharing of personal information
6. Follow WhatsApp's Terms of Service

⚠️ Violations may result in warnings or removal from the group.

*Bot Moderation:* This group uses automated moderation for safety.
`;

  await message.reply(rulesText);
}

async function handleQuoteCommand(message: Message): Promise<void> {
  const quotes = [
    "The only way to do great work is to love what you do. - Steve Jobs",
    "Innovation distinguishes between a leader and a follower. - Steve Jobs",
    "Life is what happens to you while you're busy making other plans. - John Lennon",
    "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt",
    "It is during our darkest moments that we must focus to see the light. - Aristotle"
  ];

  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
  await message.reply(`💭 *Quote of the moment:*\n\n"${randomQuote}"`);
}

async function handleJokeCommand(message: Message): Promise<void> {
  const jokes = [
    "Why don't scientists trust atoms? Because they make up everything!",
    "Why did the scarecrow win an award? He was outstanding in his field!",
    "Why don't eggs tell jokes? They'd crack each other up!",
    "What do you call a fake noodle? An impasta!",
    "Why did the coffee file a police report? It got mugged!"
  ];

  const randomJoke = jokes[Math.floor(Math.random() * jokes.length)];
  await message.reply(`😄 *Here's a joke for you:*\n\n${randomJoke}`);
}

async function handleWeatherCommand(message: Message, args: string[]): Promise<void> {
  if (args.length === 0) {
    await message.reply('❌ Please provide a city name.\nUsage: `!weather Lagos`');
    return;
  }

  const city = args.join(' ');
  
  // In a real implementation, you would use a weather API
  await message.reply(`🌤️ *Weather for ${city}:*\n\n📍 Location: ${city}\n🌡️ Temperature: 28°C\n☁️ Condition: Partly Cloudy\n💨 Wind: 15 km/h\n\n*Note:* This is a demo response. Connect a real weather API for live data.`);
}

async function handleTranslateCommand(message: Message, args: string[]): Promise<void> {
  if (args.length === 0) {
    await message.reply('❌ Please provide text to translate.\nUsage: `!translate Hello world`');
    return;
  }

  const text = args.join(' ');
  
  // In a real implementation, you would use Google Translate API or similar
  await message.reply(`🌐 *Translation:*\n\nOriginal: "${text}"\nTranslated: "Hola mundo" (Spanish)\n\n*Note:* This is a demo response. Connect a translation API for real translations.`);
}

async function handleNumberCommand(message: Message): Promise<void> {
  try {
    const botNumber = message.to;
    const responseText = `🤖 *My WhatsApp Number:* ${botNumber}

This is the number I'm using as a bot. Send commands to this number to interact with me!`;
    
    console.log(`📤 Sending number response to: ${message.from}`);
    await message.reply(responseText);
    console.log(`✅ Number response sent successfully`);
  } catch (error) {
    console.error('❌ Error in handleNumberCommand:', error);
  }
}

async function handleSessionCommand(message: Message): Promise<void> {
  const uptime = process.uptime();
  const hours = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);
  
  const sessionText = `
🔐 *Session Information*

*Status:* Connected ✅
*Uptime:* ${hours}h ${minutes}m
*Last Connected:* ${new Date().toLocaleString()}
*Session Path:* ${config.SESSION_PATH}

*Note:* Sessions are automatically saved and restored on restart.
`;

  await message.reply(sessionText);
}