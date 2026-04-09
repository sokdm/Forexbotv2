import twelveDataService from './twelveData.service.js';
import alphaVantageService from './alphaVantage.service.js';

class MarketDataService {
  constructor() {
    this.primaryService = twelveDataService;
    this.fallbackService = alphaVantageService;
    this.useFallback = false;
    this.lastTwelveDataFailure = 0;
    this.retryDelayMs = 60000; // Wait 1 minute before retrying TwelveData
  }

  async getMultiTimeframeData(symbol) {
    const errors = [];
    
    // Try TwelveData first (with retry logic)
    const timeSinceLastFailure = Date.now() - this.lastTwelveDataFailure;
    if (!this.useFallback || timeSinceLastFailure > this.retryDelayMs) {
      try {
        // Reset fallback if enough time has passed
        if (timeSinceLastFailure > this.retryDelayMs) {
          console.log('Retrying TwelveData after cooldown period...');
          this.useFallback = false;
        }
        
        const data = await this.primaryService.getMultiTimeframeData(symbol);
        console.log('Using TwelveData as primary source');
        this.useFallback = false; // Success, reset fallback
        return { data, source: 'twelvedata' };
      } catch (error) {
        console.warn('TwelveData failed:', error.message);
        errors.push('TwelveData: ' + error.message);
        this.useFallback = true;
        this.lastTwelveDataFailure = Date.now();
        
        // If it's a rate limit error, don't even try Alpha Vantage immediately
        if (error.message.includes('API credits') || error.message.includes('rate limit')) {
          console.log('TwelveData rate limited. Will retry TwelveData in 1 minute.');
          // For XAUUSD (Gold), Alpha Vantage won't work anyway, so wait and retry TwelveData
          if (!this.fallbackService.isSupported(symbol)) {
            throw new Error(`TwelveData rate limited. Alpha Vantage doesn't support ${symbol}. Please wait 1 minute and try again.`);
          }
        }
      }
    } else {
      const waitTime = Math.ceil((this.retryDelayMs - timeSinceLastFailure) / 1000);
      console.log(`Waiting ${waitTime}s before retrying TwelveData...`);
    }

    // Fallback to Alpha Vantage only for supported symbols
    try {
      if (!this.fallbackService.isSupported(symbol)) {
        throw new Error(`${symbol} not supported by Alpha Vantage free tier (only major forex pairs)`);
      }
      
      const data = await this.fallbackService.getMultiTimeframeData(symbol);
      console.log('Using Alpha Vantage as fallback source');
      return { data, source: 'alphavantage' };
    } catch (fallbackError) {
      console.error('Alpha Vantage also failed:', fallbackError.message);
      errors.push('Alpha Vantage: ' + fallbackError.message);
      
      // If both failed, provide helpful message
      if (errors[0].includes('rate limit')) {
        throw new Error('TwelveData rate limited (8 calls/min). Alpha Vantage does not support Gold (XAUUSD). Please wait 1 minute and try again.');
      }
      
      throw new Error('All data sources failed: ' + errors.join('; '));
    }
  }

  async getForexData(symbol, interval, outputsize) {
    const errors = [];
    
    // Try TwelveData first
    try {
      const data = await this.primaryService.getForexData(symbol, interval, outputsize);
      return { data, source: 'twelvedata' };
    } catch (error) {
      console.warn('TwelveData failed:', error.message);
      errors.push('TwelveData: ' + error.message);
    }

    // Fallback to Alpha Vantage
    try {
      if (!this.fallbackService.isSupported(symbol)) {
        throw new Error(`${symbol} not supported by Alpha Vantage`);
      }
      
      const data = await this.fallbackService.getForexData(symbol, interval, outputsize);
      return { data, source: 'alphavantage' };
    } catch (fallbackError) {
      errors.push('Alpha Vantage: ' + fallbackError.message);
      throw new Error('All data sources failed: ' + errors.join('; '));
    }
  }

  resetFallback() {
    this.useFallback = false;
    this.lastTwelveDataFailure = 0;
  }
}

export default new MarketDataService();
