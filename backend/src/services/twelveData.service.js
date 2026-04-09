import axios from 'axios';

const BASE_URL = 'https://api.twelvedata.com';

class TwelveDataService {
  constructor() {
    this.apiKey = process.env.TWELVE_DATA_API_KEY;
    
    console.log('TwelveData API Key status:', this.apiKey ? 'Loaded' : 'NOT FOUND');
    if (this.apiKey) {
      console.log('Key preview:', this.apiKey.substring(0, 8) + '...');
    }
    
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: 10000,
      headers: {
        'Accept': 'application/json'
      }
    });
    
    // Add delay between requests to avoid rate limiting
    this.lastRequestTime = 0;
    this.minDelayMs = 500; // 500ms between requests
  }

  // Helper method to add delay between requests
  async delayIfNeeded() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    if (timeSinceLastRequest < this.minDelayMs) {
      const delayMs = this.minDelayMs - timeSinceLastRequest;
      console.log(`Rate limit protection: delaying ${delayMs}ms`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
    this.lastRequestTime = Date.now();
  }

  // Helper method to format symbol correctly
  formatSymbol(symbol) {
    if (!symbol.includes('/')) {
      if (symbol.length === 6) {
        return symbol.slice(0, 3) + '/' + symbol.slice(3);
      }
      if (symbol.startsWith('XAU') || symbol.startsWith('XAG') || symbol.startsWith('XPT')) {
        return symbol.slice(0, 3) + '/' + symbol.slice(3);
      }
    }
    return symbol;
  }

  async getForexData(symbol, interval = '5min', outputsize = 100) {
    try {
      await this.delayIfNeeded(); // Rate limit protection
      
      const formattedSymbol = this.formatSymbol(symbol);
      console.log('Fetching', formattedSymbol, interval);
      
      const params = {
        symbol: formattedSymbol,
        interval: interval,
        outputsize: outputsize,
        apikey: this.apiKey,
        format: 'JSON'
      };
      
      const response = await this.client.get('/time_series', { params });

      if (response.data.status === 'error') {
        console.error('TwelveData API error:', response.data);
        throw new Error(response.data.message || 'API Error');
      }

      // Convert datetime strings to Unix timestamps for lightweight-charts
      const formattedData = this.formatCandleData(response.data.values);
      console.log('Fetched', formattedData.length, 'candles for', interval);
      
      return formattedData;
    } catch (error) {
      console.error('Error fetching', symbol, interval, ':', error.message);
      throw new Error('Failed to fetch market data: ' + error.message);
    }
  }

  formatCandleData(values) {
    if (!values || !Array.isArray(values)) {
      console.warn('No candle data received');
      return [];
    }

    return values.map(candle => {
      // Convert datetime string to Unix timestamp (seconds)
      const unixTime = Math.floor(new Date(candle.datetime).getTime() / 1000);
      
      return {
        time: unixTime,  // Unix timestamp in seconds - REQUIRED for lightweight-charts intraday
        open: parseFloat(candle.open),
        high: parseFloat(candle.high),
        low: parseFloat(candle.low),
        close: parseFloat(candle.close)
      };
    }).reverse(); // Reverse to chronological order (oldest first)
  }

  async getMultiTimeframeData(symbol) {
    try {
      console.log('Analyzing', symbol, 'across timeframes...');
      
      // Fetch sequentially with delays to avoid rate limiting
      const data4H = await this.getForexData(symbol, '4h', 50);
      const data15M = await this.getForexData(symbol, '15min', 100);
      const data5M = await this.getForexData(symbol, '5min', 100);

      console.log('Data fetched: 4H=' + data4H.length + ', 15M=' + data15M.length + ', 5M=' + data5M.length);

      return {
        '4H': data4H,
        '15M': data15M,
        '5M': data5M,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Multi-timeframe fetch failed:', error.message);
      throw new Error('Multi-timeframe fetch failed: ' + error.message);
    }
  }

  async getAvailablePairs() {
    try {
      await this.delayIfNeeded();
      const response = await this.client.get('/forex_pairs', {
        params: { apikey: this.apiKey }
      });
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching pairs:', error.message);
      return [];
    }
  }
}

export default new TwelveDataService();
