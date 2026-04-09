import fs from 'fs/promises';
import path from 'path';
import TelegramService from './telegram.service.js';

const DATA_FILE = path.join(process.cwd(), 'data', 'trades.json');

class TradeTracker {
  constructor() {
    this.trades = [];
    this.dailyStats = {
      date: new Date().toDateString(),
      sent: 0,
      wins: 0,
      losses: 0,
      pending: 0
    };
    this.reportTimer = null;
  }

  async initialize() {
    // Ensure data directory exists
    try {
      await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    } catch (e) {}
    
    // Load existing trades
    await this.loadTrades();
    
    // Start periodic reporting (every 4 hours)
    this.startReporting();
    
    console.log('📊 Trade Tracker initialized');
    console.log(`   Total trades in database: ${this.trades.length}`);
  }

  async loadTrades() {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf8');
      this.trades = JSON.parse(data);
      // Update daily stats from loaded data
      this.recalculateStats();
    } catch (e) {
      this.trades = [];
    }
  }

  async saveTrades() {
    try {
      await fs.writeFile(DATA_FILE, JSON.stringify(this.trades, null, 2));
    } catch (e) {
      console.error('❌ Failed to save trades:', e.message);
    }
  }

  recalculateStats() {
    const today = new Date().toDateString();
    const todayTrades = this.trades.filter(t => {
      const tradeDate = new Date(t.timestamp).toDateString();
      return tradeDate === today;
    });
    
    this.dailyStats = {
      date: today,
      sent: todayTrades.length,
      wins: todayTrades.filter(t => t.result === 'WIN').length,
      losses: todayTrades.filter(t => t.result === 'LOSS').length,
      pending: todayTrades.filter(t => !t.result || t.result === 'PENDING').length
    };
  }

  // Called when signal is sent
  recordSignalSent(signal) {
    const trade = {
      id: signal.id,
      pair: signal.pair,
      direction: signal.direction,
      entry: signal.entry,
      stopLoss: signal.stopLoss,
      takeProfit: signal.takeProfit,
      timestamp: signal.timestamp,
      confidence: signal.confidence,
      confluenceScore: signal.confluenceScore,
      result: 'PENDING',
      exitPrice: null,
      exitTime: null,
      pips: 0,
      notes: ''
    };
    
    this.trades.push(trade);
    this.dailyStats.sent++;
    this.saveTrades();
    
    console.log(`📝 Trade recorded: ${trade.pair} ${trade.direction}`);
    return trade;
  }

  // Update trade result (manual or auto)
  updateTradeResult(tradeId, result, exitPrice = null, notes = '') {
    const trade = this.trades.find(t => t.id === tradeId);
    if (!trade) return false;
    
    trade.result = result;
    trade.exitTime = new Date().toISOString();
    trade.exitPrice = exitPrice;
    trade.notes = notes;
    
    // Calculate pips
    if (exitPrice && trade.entry) {
      const pipSize = trade.pair.includes('JPY') ? 0.01 : 0.0001;
      const direction = trade.direction.includes('BUY') ? 1 : -1;
      trade.pips = ((exitPrice - trade.entry) / pipSize) * direction;
    }
    
    // Update stats
    if (result === 'WIN') this.dailyStats.wins++;
    else if (result === 'LOSS') this.dailyStats.losses++;
    else this.dailyStats.pending--;
    
    this.saveTrades();
    return trade;
  }

  getStats(period = 'today') {
    let filteredTrades = this.trades;
    
    if (period === 'today') {
      const today = new Date().toDateString();
      filteredTrades = this.trades.filter(t => 
        new Date(t.timestamp).toDateString() === today
      );
    } else if (period === 'week') {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      filteredTrades = this.trades.filter(t => 
        new Date(t.timestamp) >= weekAgo
      );
    } else if (period === 'month') {
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      filteredTrades = this.trades.filter(t => 
        new Date(t.timestamp) >= monthAgo
      );
    } else if (period === 'all') {
      filteredTrades = this.trades;
    }

    const sent = filteredTrades.length;
    const wins = filteredTrades.filter(t => t.result === 'WIN').length;
    const losses = filteredTrades.filter(t => t.result === 'LOSS').length;
    const pending = filteredTrades.filter(t => !t.result || t.result === 'PENDING').length;
    const decided = wins + losses;
    
    const accuracy = decided > 0 ? ((wins / decided) * 100).toFixed(1) : 0;
    const totalPips = filteredTrades.reduce((sum, t) => sum + (t.pips || 0), 0).toFixed(1);
    
    // Best/worst trades
    const decidedTrades = filteredTrades.filter(t => t.result);
    const bestTrade = decidedTrades.length > 0 
      ? decidedTrades.reduce((max, t) => t.pips > max.pips ? t : max, decidedTrades[0])
      : null;
    const worstTrade = decidedTrades.length > 0
      ? decidedTrades.reduce((min, t) => t.pips < min.pips ? t : min, decidedTrades[0])
      : null;

    return {
      period,
      sent,
      wins,
      losses,
      pending,
      accuracy: `${accuracy}%`,
      totalPips,
      winRate: decided > 0 ? `${wins}/${decided}` : '0/0',
      bestTrade: bestTrade ? `${bestTrade.pair} +${bestTrade.pips.toFixed(1)} pips` : 'N/A',
      worstTrade: worstTrade ? `${worstTrade.pair} ${worstTrade.pips.toFixed(1)} pips` : 'N/A',
      avgPipsPerTrade: decided > 0 ? (totalPips / decided).toFixed(1) : '0'
    };
  }

  startReporting() {
    // Send report every 4 hours
    const REPORT_INTERVAL = 4 * 60 * 60 * 1000; // 4 hours
    
    this.reportTimer = setInterval(() => {
      this.sendPerformanceReport();
    }, REPORT_INTERVAL);
    
    // Also send first report after 1 minute (for testing)
    setTimeout(() => {
      this.sendPerformanceReport();
    }, 60000);
    
    console.log('📈 Periodic reporting started (every 4 hours)');
  }

  async sendPerformanceReport() {
    const stats = this.getStats('today');
    const weekStats = this.getStats('week');
    
    const message = `
📊 *PERFORMANCE REPORT*

*Today (${new Date().toLocaleDateString()})*
├ Signals Sent: *${stats.sent}*
├ Wins: *${stats.wins}* ✅
├ Losses: *${stats.losses}* ❌
├ Pending: *${stats.pending}* ⏳
├ Accuracy: *${stats.accuracy}*
└ Total Pips: *${stats.totalPips}*

*This Week*
├ Signals: *${weekStats.sent}*
├ Wins/Losses: *${weekStats.winRate}*
├ Accuracy: *${weekStats.accuracy}*
└ Total Pips: *${weekStats.totalPips}*

*Best Trade:* ${stats.bestTrade}
*Worst Trade:* ${stats.worstTrade}

${stats.accuracy >= 60 ? '🔥 Great performance!' : stats.accuracy >= 40 ? '⚡ Improving!' : '📊 Building sample size...'}

🕐 ${new Date().toLocaleTimeString()}
    `;
    
    await TelegramService.sendToChannel(message);
    console.log('📈 Performance report sent to Telegram');
  }

  stop() {
    if (this.reportTimer) {
      clearInterval(this.reportTimer);
    }
    this.saveTrades();
  }
}

export default new TradeTracker();
