import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

// Service for communicating with the WhatsApp bot
// This communicates with the bot service rather than directly controlling it

export interface BotStatus {
  isRunning: boolean;
  uptime: number;
  lastActivity: Date;
  features: Record<string, boolean>;
  isConnected: boolean;
  phoneNumber: string | null;
  qrCode: string | null;
  lastSeen: string | null;
}

export interface BotCommand {
  action: string;
  feature?: string;
  enabled?: boolean;
  parameters?: Record<string, any>;
}

class BotService {
  private status: BotStatus = {
    isRunning: false,
    uptime: 0,
    lastActivity: new Date(),
    features: {
      autoReply: true,
      welcomeMessage: true,
      goodbyeMessage: true,
      moderation: true,
      scamDetection: true,
      autoViewStatus: false,
      downloadStatus: false,
      saveViewOnce: false,
      stickerConversion: false
    },
    isConnected: false,
    phoneNumber: null,
    qrCode: null,
    lastSeen: null
  };

  // Store current QR code and connection status
  private currentQRCode: string | null = null;
  private connectionStatus = {
    isConnected: false,
    phoneNumber: null as string | null,
    lastSeen: null as string | null
  };

  // Get bot phone number from environment
  private getBotPhoneNumber(): string {
    return process.env.BOT_PHONE_NUMBER || '';
  }

  public getStatus(): BotStatus {
    return { 
      ...this.status,
      isConnected: this.connectionStatus.isConnected,
      phoneNumber: this.connectionStatus.phoneNumber || this.getBotPhoneNumber(),
      qrCode: this.currentQRCode,
      lastSeen: this.connectionStatus.lastSeen
    };
  }

  public async sendCommand(command: BotCommand): Promise<{ success: boolean; message: string }> {
    try {
      console.log('Bot command received:', command);

      switch (command.action) {
        case 'toggle_feature':
          if (command.feature && typeof command.enabled === 'boolean') {
            this.status.features[command.feature] = command.enabled;
            // In a real implementation, this would send the command to the bot process
            // via IPC, Redis pub/sub, or HTTP API
            return {
              success: true,
              message: `${command.feature} ${command.enabled ? 'enabled' : 'disabled'}`
            };
          }
          break;

        case 'restart':
          // In a real implementation, this would restart the bot process
          this.updateConnectionStatus({ isConnected: false, phoneNumber: null, lastSeen: null });
          setTimeout(() => {
            // Simulate bot restart using environment phone number
            this.updateConnectionStatus({ 
              isConnected: true, 
              phoneNumber: this.getBotPhoneNumber(),
              lastSeen: new Date().toISOString()
            });
          }, 3000);
          
          return {
            success: true,
            message: 'Bot restart initiated'
          };

        case 'status':
          return {
            success: true,
            message: 'Bot status retrieved'
          };

        default:
          return {
            success: false,
            message: 'Unknown command'
          };
      }

      return {
        success: false,
        message: 'Invalid command parameters'
      };
    } catch (error) {
      console.error('Error executing bot command:', error);
      return {
        success: false,
        message: 'Command execution failed'
      };
    }
  }

  public updateStatus(updates: Partial<BotStatus>): void {
    this.status = { ...this.status, ...updates };
    this.status.lastActivity = new Date();
  }

  // Method to update connection status (called from bot events)
  public updateConnectionStatus(updates: {
    isConnected?: boolean;
    phoneNumber?: string | null;
    lastSeen?: string | null;
  }): void {
    this.connectionStatus = { ...this.connectionStatus, ...updates };
    this.status.lastActivity = new Date();
  }

  // Method to update QR code (called when bot generates QR)
  public updateQRCode(qrCode: string | null): void {
    this.currentQRCode = qrCode;
  }

  // Method to toggle features
  public toggleFeature(feature: string, enabled: boolean): void {
    this.status.features[feature] = enabled;
    // In production, this would communicate with the bot process
    console.log(`Feature ${feature} ${enabled ? 'enabled' : 'disabled'}`);
  }

  public async getLogs(limit: number = 100): Promise<any[]> {
    const botPhoneNumber = this.getBotPhoneNumber();
    
    // Mock log data for demo with real phone number
    const mockLogs = [];
    for (let i = 0; i < Math.min(limit, 20); i++) {
      mockLogs.push({
        id: i + 1,
        timestamp: new Date(Date.now() - i * 60000).toISOString(),
        level: ['info', 'warning', 'error'][Math.floor(Math.random() * 3)],
        message: [
          `Bot started successfully on ${botPhoneNumber}`,
          `New message received from contact`,
          'Feature auto-reply executed',
          `Connection established for ${botPhoneNumber}`,
          'QR code generated',
          `User authentication successful for ${botPhoneNumber}`
        ][Math.floor(Math.random() * 6)],
        source: 'whatsapp-bot'
      });
    }
    return mockLogs;
  }

  public async getAnalytics(): Promise<any> {
    const botPhoneNumber = this.getBotPhoneNumber();
    
    // Mock analytics data
    return {
      totalMessages: Math.floor(Math.random() * 1000) + 500,
      totalUsers: Math.floor(Math.random() * 100) + 50,
      groupChats: Math.floor(Math.random() * 15) + 5,
      privateChats: Math.floor(Math.random() * 50) + 25,
      botPhoneNumber: botPhoneNumber,
      messageTypes: {
        text: Math.floor(Math.random() * 800) + 400,
        image: Math.floor(Math.random() * 200) + 100,
        video: Math.floor(Math.random() * 100) + 50,
        audio: Math.floor(Math.random() * 50) + 10,
        document: Math.floor(Math.random() * 30) + 5
      },
      dailyActivity: Array.from({ length: 7 }, (_, i) => ({
        date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        messages: Math.floor(Math.random() * 200) + 50,
        users: Math.floor(Math.random() * 50) + 10
      })).reverse(),
      topCommands: [
        { command: '!help', count: Math.floor(Math.random() * 200) + 100 },
        { command: '!status', count: Math.floor(Math.random() * 150) + 75 },
        { command: '!info', count: Math.floor(Math.random() * 100) + 50 },
        { command: '!mute', count: Math.floor(Math.random() * 80) + 30 },
        { command: '!unmute', count: Math.floor(Math.random() * 60) + 20 }
      ],
      responseTime: Math.random() * 2 + 0.5,
      uptime: this.status.uptime || 99.8,
      activeChats: Math.floor(Math.random() * 20) + 10,
      featuresUsed: this.status.features
    };
  }

  // Method to get settings (for Settings component)
  public getSettings(): any {
    return {
      botName: process.env.BOT_NAME || 'WhatsApp Bot',
      prefix: process.env.BOT_PREFIX || '!',
      phoneNumber: this.getBotPhoneNumber(),
      ...this.status.features,
      messageRateLimit: 10,
      statusCheckInterval: 15
    };
  }

  // Method to update settings
  public updateSettings(settings: any): void {
    // Update feature toggles
    Object.keys(this.status.features).forEach(feature => {
      if (settings[feature] !== undefined) {
        this.status.features[feature] = settings[feature];
      }
    });
    
    // In production, this would save to database and notify bot process
    console.log('Settings updated:', settings);
  }
}

// Export singleton instance
export const botService = new BotService();

// Export function to get current status (for API endpoints)
export const getBotStatus = () => botService.getStatus();

// Simulate some initial data for demo
setTimeout(() => {
  botService.updateQRCode('https://example.com/qr-code-placeholder');
}, 2000);

setTimeout(() => {
  const botPhoneNumber = process.env.BOT_PHONE_NUMBER || '';
  botService.updateConnectionStatus({
    isConnected: true,
    phoneNumber: botPhoneNumber,
    lastSeen: new Date().toISOString()
  });
  botService.updateQRCode(null); // Clear QR once connected
}, 10000);
