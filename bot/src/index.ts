import { Client, LocalAuth } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { config } from './config';
import { initializeFeatures } from './features';
import { setupCommandHandler } from './features/commandHandler';

class WhatsAppBot {
  private client: Client;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: config.SESSION_PATH
      }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--disable-web-security',
          '--disable-features=VizDisplayCompositor'
        ]
      },
      webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html',
      }
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.client.on('qr', (qr: string) => {
      console.log('\n' + '='.repeat(50));
      console.log('📱 SCAN THIS QR CODE WITH WHATSAPP:');
      console.log('='.repeat(50));
      qrcode.generate(qr, { small: true });
      console.log('='.repeat(50));
      console.log('📱 Open WhatsApp → Settings → Linked Devices → Link a Device');
      console.log('⏰ QR Code expires in 60 seconds');
      console.log('='.repeat(50));
    });

    this.client.on('ready', () => {
      console.log('\n' + '='.repeat(50));
      console.log('✅ WhatsApp Bot Connected Successfully!');
      console.log(`📱 Bot Number: ${this.client.info.wid.user}`);
      console.log(`🔗 Web Dashboard: http://localhost:3000`);
      console.log(`📊 Status: Connected and operational`);
      console.log(`⏰ Started: ${new Date().toLocaleString()}`);
      console.log('='.repeat(50));
      console.log('Send "!help" to see available commands');
      
      this.reconnectAttempts = 0; // Reset on successful connection
    });

    this.client.on('authenticated', () => {
      console.log('🔐 WhatsApp authentication successful!');
      console.log('💾 Session saved. Bot will auto-reconnect on restart.');
    });

    this.client.on('auth_failure', (msg: string) => {
      console.error('❌ Authentication failed:', msg);
      console.log('🔄 Please scan QR code again to re-authenticate');
    });

    this.client.on('disconnected', (reason: string) => {
      console.log(`🔌 WhatsApp disconnected: ${reason}`);
      
      if (reason === 'LOGOUT') {
        console.log('🚪 Bot was logged out. Please scan QR code again.');
        return;
      }
      
      // Auto-reconnect for other disconnection reasons
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        console.log(`🔄 Attempting to reconnect... (${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
        this.scheduleReconnect();
      } else {
        console.log('❌ Max reconnection attempts reached. Please restart the bot manually.');
      }
    });

    this.client.on('loading_screen', (percent: number, message: string) => {
      console.log(`⏳ Loading: ${percent}% - ${message}`);
    });

    // Track messages sent by the bot
    this.client.on('message_create', async (message) => {
      if (message.fromMe) {
        const chat = await message.getChat();
        console.log('\n📤 BOT MESSAGE SENT:');
        console.log(`💬 Chat: ${chat.isGroup ? `Group: ${chat.name}` : 'Private Chat'}`);
        console.log(`📝 Message: ${message.body}`);
        console.log(`⏰ Time: ${new Date().toLocaleString()}`);
        console.log(`📧 Message ID: ${message.id._serialized}`);
        console.log('📱 This message should now appear on your phone!\n');
      }
    });

    // Track message delivery status
    this.client.on('message_ack', (message, ack) => {
      const ackStatus: Record<number, string> = {
        1: 'Sent ✓',
        2: 'Delivered ✓✓', 
        3: 'Read (Blue ticks) ✓✓'
      };
      
      if (message.fromMe) {
        console.log(`📋 Message Status: ${ackStatus[ack as number] || 'Unknown'} - ID: ${message.id._serialized}`);
      }
    });

    // Initialize features
    initializeFeatures(this.client);
    setupCommandHandler(this.client);
  }

  private scheduleReconnect(): void {
    if (this.reconnectInterval) {
      clearTimeout(this.reconnectInterval);
    }
    
    this.reconnectInterval = setTimeout(async () => {
      this.reconnectAttempts++;
      console.log(`🔄 Reconnection attempt ${this.reconnectAttempts}...`);
      
      try {
        await this.client.initialize();
      } catch (error) {
        console.error('❌ Reconnection failed:', error);
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        }
      }
    }, 30000); // Wait 30 seconds before reconnecting
  }

  public async start(): Promise<void> {
    try {
      console.log('🚀 Starting WhatsApp Bot...');
      console.log('📂 Session path:', config.SESSION_PATH);
      
      await this.client.initialize();
    } catch (error) {
      console.error('❌ Failed to start bot:', error);
      process.exit(1);
    }
  }

  public getClient(): Client {
    return this.client;
  }

  public getBotNumber(): string | null {
    return this.client?.info?.wid?.user || null;
  }

  public isConnected(): boolean {
    return this.client?.info?.wid?.user ? true : false;
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  process.exit(0);
});

// Start the bot
const bot = new WhatsAppBot();
bot.start().catch(console.error);

export { WhatsAppBot };
