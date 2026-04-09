import MarketScanner from './marketScanner.js';
import TelegramService from '../services/telegram.service.js';
import TradeTracker from '../services/tradeTracker.service.js';

class AutoRunner {
  constructor() {
    this.scanner = MarketScanner;
    this.telegram = TelegramService;
    this.tradeTracker = TradeTracker;
    this.isShuttingDown = false;
  }

  async start() {
    console.log('╔══════════════════════════════════╗');
    console.log('║   MARKET SCANNER STARTING...     ║');
    console.log('╚══════════════════════════════════╝\n');

    // Setup signal handler with trade tracking
    this.scanner.on('signal', async (signal) => {
      console.log(`\n🎯 ${signal.pair} ${signal.direction} @ ${signal.entry}`);
      
      // Record the trade
      this.tradeTracker.recordSignalSent(signal);
      
      // Send to Telegram
      if (this.telegram.isInitialized) {
        await this.telegram.sendSignal(signal);
      }
    });

    // Handle scanner events
    this.scanner.on('started', () => {
      console.log('✅ Scanner active - monitoring markets\n');
      
      // Send notification that scanning started
      this.telegram.sendToChannel(`
🔴 *AUTOMATION ACTIVE*

Scanner is now monitoring markets.
Waiting for high-probability setups...

📊 Pairs: EURUSD, GBPUSD, USDJPY, AUDUSD, USDCAD, USDCHF, NZDUSD, XAUUSD
⚙️  Thresholds: Score ≥5/10, Confidence ≥50%

🕐 ${new Date().toLocaleTimeString()}
      `);
    });

    this.scanner.on('stopped', () => {
      console.log('🛑 Scanner stopped');
    });

    // Start the scanner
    await this.scanner.start();
  }

  stop() {
    this.scanner.stop();
    this.tradeTracker.stop();
  }
}

export default AutoRunner;
