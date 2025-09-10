import express from 'express';
import { botService } from '../services/botService';

const router: express.Router = express.Router();

// GET /api/config/status - Get bot status and configuration
router.get('/status', async (req, res) => {
  try {
    const status = botService.getStatus();
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Error getting bot status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get bot status'
    });
  }
});

// POST /api/config/toggle-feature - Toggle a bot feature
router.post('/toggle-feature', async (req, res) => {
  try {
    const { feature, enabled } = req.body;

    if (!feature || typeof enabled !== 'boolean') {
      return res.status(400).json({
        success: false,
        error: 'Feature name and enabled status are required'
      });
    }

    const result = await botService.sendCommand({
      action: 'toggle_feature',
      feature,
      enabled
    });

    res.json({
      success: result.success,
      message: result.message
    });
  } catch (error) {
    console.error('Error toggling feature:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle feature'
    });
  }
});

// POST /api/config/restart - Restart the bot
router.post('/restart', async (req, res) => {
  try {
    const result = await botService.sendCommand({
      action: 'restart'
    });

    res.json({
      success: result.success,
      message: result.message
    });
  } catch (error) {
    console.error('Error restarting bot:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to restart bot'
    });
  }
});

// GET /api/config/features - Get available features
router.get('/features', (req, res) => {
  const features = [
    { name: 'AUTO_REPLY', description: 'Auto reply to messages' },
    { name: 'WELCOME_MESSAGE', description: 'Send welcome messages' },
    { name: 'GOODBYE_MESSAGE', description: 'Send goodbye messages' },
    { name: 'MODERATION', description: 'Basic group moderation' },
    { name: 'SCAM_DETECTION', description: 'Detect and warn about scams' },
    { name: 'AUTO_VIEW_STATUS', description: 'Auto view WhatsApp statuses' },
    { name: 'DOWNLOAD_STATUS', description: 'Download status updates' },
    { name: 'SAVE_VIEW_ONCE', description: 'Save view-once media' },
    { name: 'STICKER_CONVERSION', description: 'Convert media to stickers' }
  ];

  res.json({
    success: true,
    data: features
  });
});

export default router;
