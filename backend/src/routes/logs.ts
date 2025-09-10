import express from 'express';
import { botService } from '../services/botService';
import fs from 'fs';
import path from 'path';

const router: express.Router = express.Router();

// GET /api/logs - Get bot logs
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const logs = await botService.getLogs(limit);

    res.json({
      success: true,
      data: logs
    });
  } catch (error) {
    console.error('Error getting logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get logs'
    });
  }
});

// GET /api/logs/messages - Get message logs from file
router.get('/messages', (req, res) => {
  try {
    const logsPath = path.join(process.cwd(), '..', 'bot', 'logs', 'messages.log');

    if (!fs.existsSync(logsPath)) {
      return res.json({
        success: true,
        data: []
      });
    }

    const logContent = fs.readFileSync(logsPath, 'utf-8');
    const logLines = logContent.split('\n').filter(line => line.trim());

    // Parse JSON log entries
    const logs = logLines.map(line => {
      try {
        return JSON.parse(line);
      } catch {
        return { raw: line };
      }
    }).reverse(); // Most recent first

    const limit = parseInt(req.query.limit as string) || 50;
    const limitedLogs = logs.slice(0, limit);

    res.json({
      success: true,
      data: limitedLogs
    });
  } catch (error) {
    console.error('Error getting message logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get message logs'
    });
  }
});

// GET /api/logs/errors - Get error logs
router.get('/errors', (req, res) => {
  try {
    const logsPath = path.join(process.cwd(), '..', 'bot', 'logs', 'errors.log');

    if (!fs.existsSync(logsPath)) {
      return res.json({
        success: true,
        data: []
      });
    }

    const logContent = fs.readFileSync(logsPath, 'utf-8');
    const logLines = logContent.split('\n').filter(line => line.trim());

    res.json({
      success: true,
      data: logLines.reverse() // Most recent first
    });
  } catch (error) {
    console.error('Error getting error logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get error logs'
    });
  }
});

// DELETE /api/logs - Clear logs
router.delete('/', (req, res) => {
  try {
    const logsDir = path.join(process.cwd(), '..', 'bot', 'logs');

    if (fs.existsSync(logsDir)) {
      const files = fs.readdirSync(logsDir);
      files.forEach(file => {
        if (file.endsWith('.log')) {
          fs.unlinkSync(path.join(logsDir, file));
        }
      });
    }

    res.json({
      success: true,
      message: 'Logs cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear logs'
    });
  }
});

export default router;
