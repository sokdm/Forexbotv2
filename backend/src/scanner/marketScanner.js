import EventEmitter from 'events';
import config from '../../config/scanner.config.js';
import marketDataService from '../services/marketData.service.js';
import deepseekService from '../services/deepseek.service.js';

class MarketScanner extends EventEmitter {
  constructor() {
    super();
    this.isRunning = false;
    this.scanTimer = null;
    this.lastSignals = new Map();
    this.priceCache = new Map();
  }

  async start() {
    if (this.isRunning) return;
    
    console.log('🚀 Starting Market Scanner (ULTRA RELAXED MODE)...');
    console.log(`📊 Monitoring: ${config.pairs.join(', ')}`);
    console.log(`⚙️  Thresholds: Confidence ≥${config.minConfidenceScore}%, Score ≥${config.minConfluenceScore}/10`);
    console.log(`⏱️  Cooldown: ${config.cooldownMinutes} minutes\n`);
    
    this.isRunning = true;
    this.emit('started');
    
    this.runScanCycle();
    this.scanTimer = setInterval(() => this.runScanCycle(), config.scanIntervalMs);
  }

  stop() {
    if (!this.isRunning) return;
    console.log('🛑 Stopping Market Scanner...');
    this.isRunning = false;
    clearInterval(this.scanTimer);
    this.emit('stopped');
  }

  async runScanCycle() {
    console.log(`\n🔍 [${new Date().toLocaleTimeString()}] Scanning ${config.pairs.length} pairs...`);
    
    for (const pair of config.pairs) {
      try {
        await this.scanPair(pair);
        await this.sleep(config.pairDelayMs);
      } catch (error) {
        console.error(`❌ ${pair}: ${error.message}`);
      }
    }
  }

  async scanPair(pair) {
    // Pre-filter check
    if (config.preFilter.enabled) {
      const preFilter = await this.preFilterCheck(pair);
      if (!preFilter.triggered) {
        console.log(`⏭️  ${pair}: No movement (${preFilter.reason})`);
        return;
      }
      console.log(`⚡ ${pair}: Movement detected (${preFilter.reason})`);
    }

    // Cooldown check
    if (this.isInCooldown(pair)) {
      const remaining = this.getCooldownRemaining(pair);
      console.log(`⏳ ${pair}: Cooldown ${remaining}min left`);
      return;
    }

    // AI Analysis
    try {
      const { data: marketData, source } = await marketDataService.getMultiTimeframeData(pair);
      const analysis = await deepseekService.analyzeMarket(marketData, pair);

      console.log(`📊 ${pair}: ${analysis.decision} | Score: ${analysis.confluence_score}/10 | Conf: ${analysis.confidence}%`);

      // VALIDATION - Now accepts 4/10 and above
      if (this.isValidSignal(analysis, pair)) {
        const signal = this.formatSignal(pair, analysis, source, marketData);
        this.lastSignals.set(pair, Date.now());
        this.emit('signal', signal);
        
        if (signal.isAlert) {
          console.log(`⚠️  ${pair}: ALERT SENT (setup forming)`);
        } else {
          console.log(`🎯 ${pair}: ✅ TRADE SIGNAL SENT!`);
        }
      } else {
        const reasons = this.getRejectionReasons(analysis, pair);
        console.log(`📉 ${pair}: ❌ Rejected - ${reasons.join(', ')}`);
      }
    } catch (error) {
      console.error(`❌ ${pair} analysis failed: ${error.message}`);
    }
  }

  async preFilterCheck(pair) {
    try {
      const { data } = await marketDataService.getForexData(pair, '5min', 20);
      if (!data || data.length < 10) return { triggered: false, reason: 'no_data' };

      const recent = data.slice(-10);
      const priceChange = Math.abs(recent[9].close - recent[0].close) / recent[0].close * 100;
      
      return { 
        triggered: priceChange >= config.preFilter.minPriceChangePercent,
        reason: `change: ${priceChange.toFixed(3)}%`
      };
    } catch (e) {
      return { triggered: true, reason: 'pre_filter_error' };
    }
  }

  isValidSignal(analysis, pair) {
    // If score is 4+ and has entry levels, treat as valid trade (not just alert)
    const hasMinimumScore = analysis.confluence_score >= config.minConfluenceScore;
    const hasMinimumConfidence = analysis.confidence >= config.minConfidenceScore;
    const hasEntryLevels = analysis.entry && analysis.stop_loss && analysis.take_profit;
    
    // STRICT BUY/SELL with good score = TRADE
    if (analysis.decision !== 'WAIT' && hasMinimumScore && hasMinimumConfidence && hasEntryLevels) {
      return true;
    }
    
    // WAIT with scenarios and decent score = ALERT (still send it)
    if (analysis.decision === 'WAIT' && analysis.confluence_score >= 4 && analysis.scenario_plan) {
      return true; // Will be marked as isAlert in formatSignal
    }
    
    // Everything else = reject
    return false;
  }

  getRejectionReasons(analysis, pair) {
    const reasons = [];
    if (analysis.confluence_score < config.minConfluenceScore) reasons.push(`score:${analysis.confluence_score}`);
    if (analysis.confidence < config.minConfidenceScore) reasons.push(`conf:${analysis.confidence}%`);
    if (!analysis.entry) reasons.push('no_entry');
    return reasons.length ? reasons : ['below_thresholds'];
  }

  isInCooldown(pair) {
    const last = this.lastSignals.get(pair);
    if (!last) return false;
    return (Date.now() - last) < (config.cooldownMinutes * 60 * 1000);
  }

  getCooldownRemaining(pair) {
    const last = this.lastSignals.get(pair);
    const remaining = (config.cooldownMinutes * 60 * 1000) - (Date.now() - last);
    return Math.ceil(remaining / 60000);
  }

  formatSignal(pair, analysis, source, marketData) {
    const current5M = marketData['5M'];
    const currentPrice = current5M?.[current5M.length - 1]?.close;
    
    // Determine if this is an alert or trade
    const isAlert = analysis.decision === 'WAIT' || analysis.confluence_score < 5;
    
    return {
      id: `${pair}_${Date.now()}`,
      timestamp: new Date().toISOString(),
      pair,
      direction: isAlert ? 'SETUP_ALERT' : analysis.decision,
      entry: analysis.entry,
      stopLoss: analysis.stop_loss,
      takeProfit: analysis.take_profit,
      riskReward: analysis.risk_reward,
      confidence: analysis.confidence,
      confluenceScore: analysis.confluence_score,
      setupType: analysis.setup_type,
      reason: analysis.reason,
      source,
      currentPrice,
      killzone: analysis.killzone,
      partialsPlan: analysis.partials_plan,
      nextMove: analysis.next_move_expectation,
      scenarios: analysis.scenario_plan,
      isAlert
    };
  }

  getStatus() {
    const now = Date.now();
    const cooldownMs = config.cooldownMinutes * 60 * 1000;
    
    return {
      isRunning: this.isRunning,
      pairsMonitored: config.pairs.length,
      config: {
        minConfidence: config.minConfidenceScore,
        minScore: config.minConfluenceScore,
        cooldown: config.cooldownMinutes
      },
      pairsReady: config.pairs.filter(p => {
        const last = this.lastSignals.get(p);
        return !last || (now - last) >= cooldownMs;
      }),
      pairsInCooldown: config.pairs.filter(p => {
        const last = this.lastSignals.get(p);
        return last && (now - last) < cooldownMs;
      }).map(p => ({
        pair: p,
        remainingMinutes: Math.ceil((cooldownMs - (now - this.lastSignals.get(p))) / 60000)
      }))
    };
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export default new MarketScanner();
