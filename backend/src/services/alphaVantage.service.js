import axios from 'axios';

const BASE_URL = 'https://www.alphavantage.co/query';

// Alpha Vantage free tier only supports these major forex pairs
const SUPPORTED_PAIRS = [
  'EURUSD', 'USDJPY', 'GBPUSD', 'USDCHF', 'AUDUSD', 'USDCAD', 'NZDUSD',
  'EURGBP', 'EURJPY', 'GBPJPY', 'AUDJPY', 'CADJPY', 'CHFJPY', 'EURAUD',
  'EURCAD', 'GBPAUD', 'GBPCAD', 'GBPCHF', 'AUDCAD', 'AUDCHF', 'AUDNZD',
  'CADCHF', 'EURNZD', 'NZDCAD', 'NZDCHF', 'NZDJPY'
];

class AlphaVantageService {
  constructor() {
    this.apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    console.log('Alpha Vantage API Key status:', this.apiKey ? 'Loaded' : 'NOT FOUND');
    
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: 15000,
    });

    this.lastRequestTime = 0;
    this.minDelayMs = 13000;
    this.dailyRequestCount = 0;
    this.lastResetDate = new Date().toDateString();
  }

  isSupported(symbol) {
    const cleanSymbol = symbol.replace('/', '').toUpperCase();
    return SUPPORTED_PAIRS.includes(cleanSymbol);
  }

  async checkRateLimit() {
    const today = new Date().toDateString();
    if (today !== this.lastResetDate) {
      this.dailyRequestCount = 0;
      this.lastResetDate = today;
    }

    if (this.dailyRequestCount >= 25) {
      throw new Error('Daily API limit reached (25 requests/day)');
    }

    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    if (timeSinceLastRequest < this.minDelayMs) {
      const delayMs = this.minDelayMs - timeSinceLastRequest;
      console.log(`Alpha Vantage rate limit: delaying ${delayMs}ms`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
    
    this.lastRequestTime = Date.now();
    this.dailyRequestCount++;
    console.log(`Alpha Vantage: Request ${this.dailyRequestCount}/25 today`);
  }

  formatSymbol(symbol) {
    if (symbol.includes('/')) {
      return symbol.replace('/', '');
    }
    return symbol;
  }

  async getForexData(symbol, interval = '5min', outputsize = 100) {
    try {
      // Check if symbol is supported
      if (!this.isSupported(symbol)) {
        throw new Error(`Symbol ${symbol} not supported by Alpha Vantage free tier. Only major forex pairs supported (EURUSD, GBPUSD, etc). Gold (XAUUSD) is not supported.`);
      }

      await this.checkRateLimit();
      
      const formattedSymbol = this.formatSymbol(symbol);
      const fromSymbol = formattedSymbol.slice(0, 3);
      const toSymbol = formattedSymbol.slice(3);
      
      console.log(`Alpha Vantage: Fetching ${fromSymbol}/${toSymbol} using FX_DAILY (free tier)`);

      const params = {
        function: 'FX_DAILY',
        from_symbol: fromSymbol,
        to_symbol: toSymbol,
        apikey: this.apiKey,
        outputsize: outputsize > 100 ? 'full' : 'compact',
      };

      const response = await this.client.get('', { params });
      
      if (response.data.Note || response.data.Information || response.data['Error Message']) {
        throw new Error(response.data.Note || response.data.Information || response.data['Error Message']);
      }

      const timeSeriesKey = 'Time Series FX (Daily)';
      const timeSeriesData = response.data[timeSeriesKey];
      
      if (!timeSeriesData) {
        console.log('Alpha Vantage response:', JSON.stringify(response.data).substring(0, 200));
        throw new Error('No time series data found');
      }

      const formattedData = this.formatCandleData(timeSeriesData, interval);
      
      console.log(`Alpha Vantage: Fetched ${formattedData.length} candles`);
      return formattedData;
    } catch (error) {
      console.error('Alpha Vantage Error:', error.message);
      throw new Error('Alpha Vantage failed: ' + error.message);
    }
  }

  formatCandleData(timeSeriesData, interval) {
    if (!timeSeriesData || typeof timeSeriesData !== 'object') {
      return [];
    }

    const candles = Object.entries(timeSeriesData).map(([datetime, values]) => {
      const unixTime = Math.floor(new Date(datetime).getTime() / 1000);

      return {
        time: unixTime,
        open: parseFloat(values['1. open']),
        high: parseFloat(values['2. high']),
        low: parseFloat(values['3. low']),
        close: parseFloat(values['4. close']),
      };
    }).filter(c => !isNaN(c.time) && !isNaN(c.open) && c.open !== 0);

    candles.sort((a, b) => a.time - b.time);
    return candles;
  }

  async getMultiTimeframeData(symbol) {
    try {
      console.log('Alpha Vantage: Analyzing', symbol, 'using free FX_DAILY...');

      // Check if supported first
      if (!this.isSupported(symbol)) {
        throw new Error(`${symbol} not supported. Alpha Vantage free tier only supports major forex pairs, not commodities like Gold.`);
      }

      const dailyData = await this.getForexData(symbol, 'daily', 100);
      
      // For multi-timeframe, we use the same daily data but slice differently
      const data4H = dailyData.slice(-50);
      const data15M = dailyData.slice(-20);
      const data5M = dailyData.slice(-10);

      console.log(`Alpha Vantage: Data fetched: 4H=${data4H.length}, 15M=${data15M.length}, 5M=${data5M.length}`);

      return {
        '4H': data4H,
        '15M': data15M,
        '5M': data5M,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Alpha Vantage multi-timeframe failed:', error.message);
      throw new Error('Alpha Vantage multi-timeframe failed: ' + error.message);
    }
  }
}

export default new AlphaVantageService();
