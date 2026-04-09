import express from 'express';
import MarketScanner from '../scanner/marketScanner.js';
import TelegramService from '../services/telegram.service.js';
import TradeTracker from '../services/tradeTracker.service.js';
import config from '../../config/scanner.config.js';

const router = express.Router();
let runner = null;

// Get performance stats
router.get('/stats', (req, res) => {
  const { period = 'today' } = req.query;
  const stats = TradeTracker.getStats(period);
  res.json({ success: true, stats });
});

// Update trade result (manual)
router.post('/trade-result', async (req, res) => {
  try {
    const { tradeId, result, exitPrice, notes } = req.body;
    
    if (!tradeId || !result) {
      return res.status(400).json({ 
        success: false, 
        message: 'tradeId and result required' 
      });
    }
    
    const trade = TradeTracker.updateTradeResult(tradeId, result, exitPrice, notes);
    
    if (trade) {
      // Notify Telegram
      await TelegramService.sendToChannel(`
📊 *Trade Updated*

💱 ${trade.pair} ${trade.direction}
Result: *${result}* ${result === 'WIN' ? '✅' : result === 'LOSS' ? '❌' : '⏳'}
${trade.pips ? `Pips: *${trade.pips > 0 ? '+' : ''}${trade.pips.toFixed(1)}*` : ''}
${notes ? `Notes: ${notes}` : ''}
      `);
      
      res.json({ success: true, trade });
    } else {
      res.status(404).json({ success: false, message: 'Trade not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// List recent trades
router.get('/trades', (req, res) => {
  const { limit = 20, status = 'all' } = req.query;
  
  let trades = TradeTracker.trades;
  
  if (status !== 'all') {
    trades = trades.filter(t => (t.result || 'PENDING') === status);
  }
  
  trades = trades.slice(-parseInt(limit)).reverse();
  
  res.json({ 
    success: true, 
    count: trades.length,
    trades 
  });
});

// Send manual report
router.post('/report', async (req, res) => {
  const { period = 'today' } = req.body;
  await TradeTracker.sendPerformanceReport();
  res.json({ success: true, message: 'Report sent' });
});

// Start automation
router.post('/start', async (req, res) => {
  if (runner) return res.json({ success: false, message: 'Already running' });
  
  const { default: AutoRunner } = await import('../scanner/autoRunner.js');
  runner = new AutoRunner();
  await runner.start();
  
  res.json({ success: true, status: 'started', pairs: config.pairs });
});

// Stop automation
router.post('/stop', async (req, res) => {
  if (!runner) return res.json({ success: false, message: 'Not running' });
  
  MarketScanner.stop();
  TradeTracker.stop();
  await TelegramService.stop();
  runner = null;
  
  res.json({ success: true, status: 'stopped' });
});

// Get status
router.get('/status', (req, res) => {
  res.json({
    automation: runner ? 'running' : 'stopped',
    scanner: MarketScanner.getStatus(),
    telegram: TelegramService.isInitialized,
    stats: TradeTracker.getStats('today')
  });
});

// Test signal
router.post('/test', async (req, res) => {
  try {
    if (!TelegramService.isInitialized) {
      await TelegramService.initialize();
    }
    
    const result = await TelegramService.sendSignal({
      id: 'TEST_' + Date.now(),
      timestamp: new Date().toISOString(),
      pair: 'EURUSD',
      direction: 'STRONG_BUY',
      entry: 1.0850,
      stopLoss: 1.0840,
      takeProfit: 1.0870,
      riskReward: '1:2',
      confidence: 85,
      confluenceScore: 8,
      reason: 'Test signal'
    });
    
    res.json({ 
      success: result, 
      telegramInitialized: TelegramService.isInitialized
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
