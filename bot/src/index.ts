import { Client, LocalAuth } from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { config } from './config';
import { initializeFeatures } from './features';

class WhatsAppBot {
  private client: Client;

  constructor() {
    // Let whatsapp-web.js handle puppeteer internally
    this.client = new Client({
      authStrategy: new LocalAuth(),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      }
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.client.on('qr', (qr: string) => {
      console.log('QR Code received. Scan it with WhatsApp:');
      qrcode.generate(qr, { small: true });
    });

    this.client.on('ready', () => {
      console.log('WhatsApp Bot is ready!');
      console.log('Bot number:', this.client.info.wid.user);
    });

    this.client.on('authenticated', () => {
      console.log('WhatsApp authenticated successfully!');
    });

    this.client.on('auth_failure', (msg: string) => {
      console.error('Authentication failed:', msg);
    });

    this.client.on('disconnected', (reason: string) => {
      console.log('WhatsApp disconnected:', reason);
    });

    // Initialize all features
    initializeFeatures(this.client);
  }

  public async start(): Promise<void> {
    try {
      console.log('Starting WhatsApp Bot...');
      await this.client.initialize();
    } catch (error) {
      console.error('Failed to start bot:', error);
      process.exit(1);
    }
  }

  public getClient(): Client {
    return this.client;
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down gracefully...');
  process.exit(0);
});

// Start the bot
const bot = new WhatsAppBot();
bot.start().catch(console.error);

export { WhatsAppBot };
