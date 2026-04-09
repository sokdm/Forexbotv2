import TelegramBot from 'node-telegram-bot-api';
import config from '../../config/scanner.config.js';

class TelegramService {
  constructor() {
    this.bot = null;
    this.isInitialized = false;
    this.channelId = config.telegram.channelId || process.env.TELEGRAM_CHANNEL_ID;
    this.adminId = config.telegram.adminId || process.env.TELEGRAM_ADMIN_ID;
    this.sentSignals = new Set();
  }

  async initialize() {
    if (!config.telegram.enabled && !process.env.TELEGRAM_BOT_TOKEN) {
      console.log('⚠️ Telegram disabled');
      return false;
    }

    const botToken = config.telegram.botToken || process.env.TELEGRAM_BOT_TOKEN;
    
    if (!botToken) {
      console.warn('❌ TELEGRAM_BOT_TOKEN not set');
      return false;
    }

    try {
      this.bot = new TelegramBot(botToken, { polling: false });
      this.isInitialized = true;
      
      console.log('✅ Telegram Bot initialized');
      console.log('   Channel:', this.channelId);
      
      return true;
    } catch (error) {
      console.error('❌ Telegram init failed:', error.message);
      return false;
    }
  }

  async sendToChannel(text) {
    if (!this.isInitialized || !this.channelId) {
      console.error('❌ Cannot send: Telegram not initialized');
      return false;
    }

    try {
      await this.bot.sendMessage(this.channelId, text, { parse_mode: 'Markdown' });
      console.log('📤 Message sent to channel');
      return true;
    } catch (error) {
      console.error('❌ Failed to send to channel:', error.message);
      return false;
    }
  }

  async sendSignal(signal) {
    if (!this.isInitialized) {
      console.error('❌ Telegram not initialized');
      return false;
    }

    // Prevent duplicates
    const dupKey = `${signal.pair}_${signal.direction}_${Math.floor(Date.now() / 3600000)}`;
    if (this.sentSignals.has(dupKey)) {
      console.log('📵 Duplicate signal blocked');
      return false;
    }
    this.sentSignals.add(dupKey);

    // Format based on signal type
    let msg;
    
    if (signal.isAlert) {
      // SETUP FORMING ALERT - improved formatting
      const scenarios = signal.scenarios;
      let scenariosText = '';
      
      // Extract scenarios from the AI response
      if (scenarios && typeof scenarios === 'object') {
        // Handle different scenario formats
        const scenarioList = [];
        
        if (scenarios.scenario_1) {
          scenarioList.push(`1️⃣ *${scenarios.scenario_1.name || 'Scenario 1'}*\n   If: ${scenarios.scenario_1.if?.substring(0, 80) || 'N/A'}...`);
        }
        if (scenarios.scenario_2) {
          scenarioList.push(`2️⃣ *${scenarios.scenario_2.name || 'Scenario 2'}*\n   If: ${scenarios.scenario_2.if?.substring(0, 80) || 'N/A'}...`);
        }
        if (scenarios.scenario_3) {
          scenarioList.push(`3️⃣ *${scenarios.scenario_3.name || 'Scenario 3'}*\n   If: ${scenarios.scenario_3.if?.substring(0, 80) || 'N/A'}...`);
        }
        
        scenariosText = scenarioList.join('\n\n');
      }
      
      // If no scenarios, show next move
      if (!scenariosText && signal.nextMove) {
        scenariosText = `🔮 *Next Move:*\n${signal.nextMove}`;
      }
      
      msg = `
⚠️ *SETUP FORMING* ⚠️

💱 *${signal.pair}*
🎯 Confidence: ${signal.confidence}%
📊 Score: ${signal.confluenceScore}/10

💡 *Status:* ${signal.reason?.substring(0, 150) || 'Analyzing market structure...'}

${scenariosText || '⏳ Waiting for clear structure...'}

⏰ *Patience:* Setup developing, not ready yet

🕐 ${new Date(signal.timestamp).toLocaleTimeString()}
      `;
    } else {
      // ACTIVE TRADE SIGNAL
      const emoji = signal.direction.includes('BUY') ? '🟢' : '🔴';
      const strength = signal.confluenceScore >= 8 ? '🔥 STRONG' : signal.confluenceScore >= 6 ? '⚡ MODERATE' : '⚠️ AGGRESSIVE';
      
      msg = `
${emoji} *${signal.direction}* ${emoji}
${strength}

💱 *${signal.pair}*
🎯 Confidence: ${signal.confidence}%
📊 Score: ${signal.confluenceScore}/10

💰 ENTRY: \`${signal.entry}\`
🛑 SL: \`${signal.stopLoss}\`
✅ TP: \`${signal.takeProfit}\`
📈 R:R ${signal.riskReward || 'N/A'}

📝 ${signal.setupType || 'SMC Setup'}
${signal.reason?.substring(0, 250)}...

⚠️ Risk 1-2% only!

🕐 ${new Date(signal.timestamp).toLocaleTimeString()}
      `;
    }

    try {
      await this.bot.sendMessage(this.channelId, msg, { parse_mode: 'Markdown' });
      console.log('📤 Signal sent:', signal.pair, signal.isAlert ? '(ALERT)' : '(TRADE)');
      return true;
    } catch (error) {
      console.error('❌ Failed to send signal:', error.message);
      return false;
    }
  }

  async sendAdminMessage(text) {
    if (!this.isInitialized || !this.adminId) return false;
    
    try {
      await this.bot.sendMessage(this.adminId, text, { parse_mode: 'Markdown' });
      return true;
    } catch (e) {
      return false;
    }
  }

  async stop() {
    if (this.isInitialized) {
      await this.sendToChannel('🛑 *Forex Bot Stopped*');
      this.isInitialized = false;
    }
  }
}

export default new TelegramService();
