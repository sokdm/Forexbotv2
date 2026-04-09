import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import analyzeRoutes from './routes/analyze.routes.js';
import automationRoutes from './routes/automation.routes.js';
import TelegramService from './services/telegram.service.js';
import TradeTracker from './services/tradeTracker.service.js';
import { errorHandler } from './middleware/error.middleware.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://yourdomain.com']
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/analyze', analyzeRoutes);
app.use('/api/automation', automationRoutes);
console.log('🔧 Routes registered: /api/auth, /api/analyze, /api/automation');

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    env: {
      node_env: process.env.NODE_ENV,
      twelve_data_key_loaded: !!process.env.TWELVE_DATA_API_KEY
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Global automation runner
let autoRunner = null;

// Send startup message and start automation
async function initializeBot() {
  try {
    console.log('\n🤖 Initializing Bot Services...\n');
    
    // Initialize Telegram
    const telegramOk = await TelegramService.initialize();
    
    // Initialize Trade Tracker
    await TradeTracker.initialize();
    
    if (telegramOk) {
      await TelegramService.sendToChannel(`
🤖 *Forex Bot is ACTIVE!*

✅ Backend server started successfully
📊 Monitoring: EURUSD, GBPUSD, USDJPY, AUDUSD, USDCAD, USDCHF, NZDUSD, XAUUSD
⏱️ Scanning every 30 seconds for high-probability setups
📈 Performance tracking enabled
🔴 *Automation: AUTO-STARTING...*

_Get ready for today's signals!_

🕐 ${new Date().toLocaleString()}
      `);
    }
    
    // AUTO-START AUTOMATION
    console.log('🚀 Auto-starting market scanner...\n');
    const { default: AutoRunner } = await import('./scanner/autoRunner.js');
    autoRunner = new AutoRunner();
    await autoRunner.start();
    
    console.log('✅ Bot fully operational!\n');
    
  } catch (error) {
    console.error('❌ Failed to initialize bot:', error.message);
  }
}

connectDB().then(async () => {
  app.listen(PORT, () => {
    console.log('╔══════════════════════════════════════════╗');
    console.log('║      FOREX BOT SERVER STARTED            ║');
    console.log(`║      Port: ${PORT}                        ║`);
    console.log('╚══════════════════════════════════════════╝\n');
    console.log('Environment: ' + process.env.NODE_ENV);
    console.log('TwelveData API Key loaded: ' + !!process.env.TWELVE_DATA_API_KEY);
  });
  
  // Initialize bot after server starts
  await initializeBot();
  
}).catch(err => {
  console.error('Failed to connect to database:', err);
  process.exit(1);
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down...');
  if (autoRunner) {
    const { default: MarketScanner } = await import('./scanner/marketScanner.js');
    MarketScanner.stop();
    TradeTracker.stop();
    await TelegramService.stop();
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 SIGTERM received...');
  if (autoRunner) {
    const { default: MarketScanner } = await import('./scanner/marketScanner.js');
    MarketScanner.stop();
    TradeTracker.stop();
    await TelegramService.stop();
  }
  process.exit(0);
});
