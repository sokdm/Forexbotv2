const config = {
  pairs: ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'XAUUSD'],
  timeframes: ['4H', '15M', '5M'],
  scanIntervalMs: 30000,
  pairDelayMs: 3000,
  
  // EVEN MORE RELAXED - Send more signals
  minConfidenceScore: 45,     // Was 50, now 45
  minConfluenceScore: 4,        // Was 5, now 4 (matches what AI is giving)
  
  cooldownMinutes: 20,          // Was 30, now 20 (more frequent)
  
  preFilter: {
    enabled: true,
    minPriceChangePercent: 0.02,  // Was 0.03, now 0.02 (easier trigger)
    lookbackCandles: 10,
    volumeSpikeFactor: 1.1        // Was 1.2, now 1.1
  },
  
  allowAggressiveTrades: true,
  
  telegram: {
    enabled: true,
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    channelId: process.env.TELEGRAM_CHANNEL_ID,
    adminId: process.env.TELEGRAM_ADMIN_ID
  },
  
  logLevel: 'info',
  logToFile: true,
  logPath: './logs/scanner.log'
};

export default config;
