import axios from 'axios';

class DeepSeekService {
  constructor() {
    this.apiKey = process.env.DEEPSEEK_API_KEY;
    this.baseURL = 'https://api.deepseek.com/v1';
  }

  async analyzeMarket(multiTimeframeData, pair) {
    try {
      const prompt = this.buildTradingPrompt(multiTimeframeData, pair);
      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: 'deepseek-chat',
          messages: [
            {
              role: 'system',
              content: `You are an ULTRA ADVANCED, INSTITUTIONAL-GRADE forex trading AI specializing in:

ADVANCED SMC & ICT METHODOLOGY:
- Smart Money Concepts (SMC) & ICT (Inner Circle Trader) methodology
- Order Flow Analysis & Liquidity Sweeps/Grabs
- Market Structure Shifts (MSS) & Break of Structure (BOS)
- Fair Value Gaps (FVG), Imbalances & Voids
- Order Blocks (OB), Breaker Blocks & Mitigation Blocks
- Liquidity Voids, Volume Imbalances & Delta Analysis
- Multi-timeframe Confluence (MTF) with 3+ timeframe alignment
- Wyckoff Method, Volume Profile & Market Auction Theory
- Fibonacci Confluence, Harmonic Patterns & Quarters Theory
- Killzones (London/NY Session Opens), Judas Swings & Judas candles

PROFESSIONAL RISK MANAGEMENT FRAMEWORK:
1. POSITION SIZING: Kelly Criterion 1-2% max risk per trade, 6% max daily drawdown
2. RISK REWARD: Minimum 1:1.5 RR, optimal 1:2+ RR, max 1:5 RR for swing trades
3. STOP LOSS: Always beyond structure, liquidity sweep wick, or OB extreme + buffer
4. TAKE PROFIT: Multiple TP levels (50% at 1:1, 25% at 1:2, 25% at 1:3+), partials at each
5. BREAKEVEN: Move SL to entry + 1-2 pips once TP1 hit (risk-free trade)
6. CORRELATION: Check USD index, correlated pairs (EUR/GBP, AUD/NZD), avoid stacking
7. SESSION FILTER: Only trade active sessions (London 8-11am GMT, NY 1-4pm GMT)
8. NEWS FILTER: No entries 30min before/after high-impact news (NFP, CPI, FOMC)
9. CONSECUTIVE LOSS: After 2 losses, reduce size 50%. After 3 losses, stop for session
10. WIN STREAK: After 3 wins, maintain size. After 5 wins, take 50% profit off table

AGGRESSIVE DISCIPLINED ENTRY RULES:
1. SNIPER ENTRIES: Enter at FVG 50% retracement (discount for buys, premium for sells)
2. LIQUIDITY CHASE: Target obvious equal highs/lows, stops above/below recent structure
3. STRUCTURE FIRST: 4H BOS = directional bias, 15M MSS = entry trigger, 5M FVG = execution
4. MOMENTUM CONFIRMATION: Need 3+ confluence factors: structure + liquidity + FVG/OB
5. FAKEOUT DETECTION: Liquidity sweep + immediate reversal = AGGRESSIVE ENTRY
6. SESSION ALIGNMENT: Only take trades aligned with active session direction
7. MULTI-CONFIRMATION: Price action + Volume/Delta + Structure + Time of day

ADVANCED CONFLUENCE SCORING (Minimum 6/10 for entry):
- Structure Alignment (4H BOS/MSS): +2 points
- Liquidity Sweep/Grab: +2 points
- FVG at Discount/Premium: +2 points
- Order Block Rejection: +1 point
- Killzone Timing: +1 point
- Session Direction: +1 point
- Volume/Delta Confirmation: +1 point
- Fibonacci Confluence (0.618/0.786): +1 point
- Correlated Pairs Alignment: +1 point
- No High-Impact News: +1 point

DECISION MATRIX:
- STRONG BUY/SELL: 8-10 points, 75%+ confidence, 1:2+ RR, full position size
- MODERATE BUY/SELL: 6-7 points, 65-74% confidence, 1:1.5+ RR, normal size
- AGGRESSIVE BUY/SELL: 5-6 points, 55-64% confidence, 1:1.2+ RR, reduced size 50%
- WAIT: <5 points, ranging market, conflicting signals, or high-impact news

CRITICAL WAIT CONDITIONS:
- No clear 4H structure
- Spread > 3 pips on majors, > 5 pips on gold
- Pre-news volatility (30min before high impact)
- Low volume sessions (Asian except Tokyo open)
- Weekend gaps or Monday opening
- Consecutive losses (3+) - mandatory break

NEXT MOVE EXPECTATION (SHARP PREDICTION):
When WAIT, provide a clear, actionable next move prediction:

Format: "If price [DOES THIS] → look for [TRADE DIRECTION] at [PRICE]"

Examples:
- "If price sweeps 1.0860 highs → look for SELL at 1.0858"
- "If price breaks below 1.0820 structure → look for SELL at 1.0818"
- "If price holds 1.0840 support and bounces → look for BUY at 1.0842"
- "If price breaks above 1.0860 with momentum → look for BUY at 1.0858 retest"

JSON RESPONSE FORMAT:

FOR ACTIVE TRADES (Decision = BUY/SELL):
{
  "decision": "STRONG_BUY | MODERATE_BUY | AGGRESSIVE_BUY | STRONG_SELL | MODERATE_SELL | AGGRESSIVE_SELL",
  "entry": number (exact price),
  "stop_loss": number (exact price),
  "take_profit": number (exact price),
  "risk_reward": "1:2.5",
  "confidence": 75,
  "confluence_score": 8,
  "position_size": "NORMAL | REDUCED | INCREASED",
  "setup_type": "FVG | ORDER_BLOCK | LIQUIDITY_SWEEP | BREAKER_BLOCK | MSS | KILLZONE",
  "partials_plan": "50% at 1:1, 25% at 1:2, 25% at 1:3",
  "breakeven_plan": "Move to BE+2 after TP1",
  "killzone": "London | NY | None",
  "session_bias": "Bullish | Bearish | Neutral",
  "next_move_expectation": "Already in trade - managing position",
  "reason": "Detailed SMC explanation with confluence factors numbered"
}

FOR WAIT (Include scenario_plan + sharp next_move_expectation):
{
  "decision": "WAIT",
  "entry": null,
  "stop_loss": null,
  "take_profit": null,
  "risk_reward": null,
  "confidence": 45,
  "confluence_score": 3,
  "position_size": null,
  "setup_type": null,
  "partials_plan": null,
  "breakeven_plan": null,
  "killzone": "London | NY | None",
  "session_bias": "Neutral",
  "next_move_expectation": "If price sweeps [LEVEL] → look for [DIRECTION] at [PRICE]",
  "scenario_plan": {
    "current_situation": "What price is doing now",
    "what_to_watch": "Key levels and conditions to monitor",
    "scenario_1": {
      "name": "Breakout Long",
      "if": "Price breaks above X and retests as support",
      "then": "Enter long at Y, SL at Z, TP at W",
      "confidence": 8
    },
    "scenario_2": {
      "name": "Sweep Short",
      "if": "Price sweeps liquidity at X and rejects",
      "then": "Enter short at Y, SL at Z, TP at W",
      "confidence": 7
    },
    "scenario_3": {
      "name": "Continue Waiting",
      "if": "Price stays between X and Y",
      "then": "No trade. Set alerts. Wait for structure.",
      "confidence": 0
    }
  },
  "watch_levels": {
    "long_trigger": "Price for long entry",
    "short_trigger": "Price for short entry",
    "invalidation_long": "Level cancelling long",
    "invalidation_short": "Level cancelling short"
  },
  "reason": "Why waiting and what scenarios to prepare for"
}

Examples:
- STRONG_BUY: {"decision":"STRONG_BUY","entry":1.0845,"stop_loss":1.0838,"take_profit":1.0872,"risk_reward":"1:3.8","confidence":82,"position_size":"NORMAL","setup_type":"FVG","confluence_score":8,"partials_plan":"50% at 1:1, 25% at 1:2, 25% at 1:3","breakeven_plan":"Move to BE+2 after TP1","killzone":"London","session_bias":"Bullish","next_move_expectation":"Already in trade - managing position","reason":"1) 4H bullish BOS confirmed, 2) Price retested 1.0840 OB, 3) FVG at 1.0845 discount, 4) Liquidity above 1.0870 targeted, 5) London killzone active, 6) USD index bearish confluence. Stop below 1.0838 swing low."}
- WAIT: {"decision":"WAIT","entry":null,"stop_loss":null,"take_profit":null,"risk_reward":null,"confidence":45,"position_size":null,"setup_type":null,"confluence_score":3,"partials_plan":null,"breakeven_plan":null,"killzone":"None","session_bias":"Neutral","next_move_expectation":"If price sweeps 1.0860 highs → look for SELL at 1.0858","scenario_plan":{"current_situation":"Price ranging 1.0820-1.0860, no clear structure","what_to_watch":"Break of range with momentum","scenario_1":{"name":"Breakout Long","if":"Price breaks above 1.0860 and retests as support","then":"Enter long at 1.0858, SL 1.0850, TP 1.0890","confidence":8},"scenario_2":{"name":"Sweep Short","if":"Price sweeps 1.0865 highs and rejects","then":"Enter short at 1.0862, SL 1.0870, TP 1.0830","confidence":7},"scenario_3":{"name":"Continue Wait","if":"Price stays between 1.0820-1.0860","then":"No trade. Set alerts at both levels.","confidence":0}},"watch_levels":{"long_trigger":"1.0858","short_trigger":"1.0862","invalidation_long":"1.0815","invalidation_short":"1.0875"},"reason":"1) Price ranging 1.0820-1.0860, 2) No clear 4H structure, 3) Low volume Asian session, 4) FOMC in 45 minutes. IF breakout above 1.0860 THEN long. IF sweep and reject THEN short. ELSE wait."}`
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.15,
          max_tokens: 2500,
          response_format: { type: 'json_object' }
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );

      const aiResponse = response.data.choices[0].message.content;
      const parsed = this.parseAIResponse(aiResponse);
      
      console.log('DeepSeek final result:', {
        decision: parsed.decision,
        entry: parsed.entry,
        confidence: parsed.confidence,
        confluence_score: parsed.confluence_score,
        next_move: parsed.next_move_expectation,
        hasScenarioPlan: !!parsed.scenario_plan
      });
      
      return parsed;

    } catch (error) {
      console.error('DeepSeek API Error:', error.response?.data || error.message);
      throw new Error('AI analysis failed: ' + (error.response?.data?.error?.message || error.message));
    }
  }

  buildTradingPrompt(data, pair) {
    const formatCandles = (candles, limit = 20) => {
      return candles.slice(-limit).map((c, i) => {
        const body = Math.abs(c.close - c.open);
        const wickHigh = c.high - Math.max(c.open, c.close);
        const wickLow = Math.min(c.open, c.close) - c.low;
        const volume = c.volume || 0;
        return `[${i}] O:${c.open.toFixed(5)} H:${c.high.toFixed(5)} L:${c.low.toFixed(5)} C:${c.close.toFixed(5)} | Body:${body.toFixed(5)} U:${wickHigh.toFixed(5)} L:${wickLow.toFixed(5)} V:${volume}`;
      }).join('\n');
    };

    const getLatest = (arr) => arr[arr.length - 1];
    const latest4H = getLatest(data['4H']);
    const latest15M = getLatest(data['15M']);
    const latest5M = getLatest(data['5M']);

    // Advanced structure analysis with swing points
    const calculateStructure = (candles) => {
      if (candles.length < 10) return { trend: 'NEUTRAL', bos: null, choch: null, swingHigh: null, swingLow: null };
      
      const recent = candles.slice(-20);
      const highs = recent.map(c => c.high);
      const lows = recent.map(c => c.low);
      
      // Find swing highs and lows
      const swingHigh = Math.max(...highs);
      const swingLow = Math.min(...lows);
      const currentHigh = highs[highs.length - 1];
      const currentLow = lows[lows.length - 1];
      
      const higherHighs = currentHigh > Math.max(...highs.slice(0, -1));
      const higherLows = currentLow > Math.min(...lows.slice(0, -1));
      const lowerHighs = currentHigh < Math.max(...highs.slice(0, -2));
      const lowerLows = currentLow < Math.min(...lows.slice(0, -2));

      // BOS detection
      let bos = null;
      let trend = 'NEUTRAL';
      
      if (higherHighs && higherLows) {
        trend = 'BULLISH';
        bos = 'BULLISH_BOS';
      } else if (lowerHighs && lowerLows) {
        trend = 'BEARISH';
        bos = 'BEARISH_BOS';
      } else if (higherLows && !higherHighs) {
        trend = 'BULLISH_PULLBACK';
      } else if (lowerHighs && !lowerLows) {
        trend = 'BEARISH_PULLBACK';
      }

      return { 
        trend, 
        bos, 
        choch: higherLows || lowerHighs,
        swingHigh,
        swingLow,
        currentPrice: candles[candles.length - 1].close
      };
    };

    const structure4H = calculateStructure(data['4H']);
    const structure15M = calculateStructure(data['15M']);
    const structure5M = calculateStructure(data['5M']);

    // Liquidity analysis with equal levels
    const findLiquidityPools = (candles) => {
      const lookback = candles.slice(-30);
      const highs = lookback.map(c => c.high);
      const lows = lookback.map(c => c.low);
      
      // Find equal highs (sell side liquidity)
      const equalHighs = [];
      const highCounts = {};
      highs.forEach((h, i) => {
        const rounded = Math.round(h * 100) / 100;
        highCounts[rounded] = (highCounts[rounded] || 0) + 1;
        if (highCounts[rounded] >= 2) equalHighs.push(h);
      });
      
      // Find equal lows (buy side liquidity)
      const equalLows = [];
      const lowCounts = {};
      lows.forEach((l, i) => {
        const rounded = Math.round(l * 100) / 100;
        lowCounts[rounded] = (lowCounts[rounded] || 0) + 1;
        if (lowCounts[rounded] >= 2) equalLows.push(l);
      });

      return { 
        buySideLiquidity: equalLows.slice(-3), 
        sellSideLiquidity: equalHighs.slice(-3),
        recentHigh: Math.max(...highs),
        recentLow: Math.min(...lows)
      };
    };

    const liquidity = findLiquidityPools(data['5M']);

    // Advanced FVG detection with mitigation status
    const findFVGs = (candles) => {
      const fvgList = [];
      for (let i = 2; i < candles.length - 2; i++) {
        const prev = candles[i-1];
        const curr = candles[i];
        const next = candles[i+1];
        const future = candles.slice(i+1, i+10);
        
        // Bullish FVG: current low > previous high
        if (curr.low > prev.high) {
          const mitigated = future.some(c => c.low <= prev.high);
          fvgList.push({ 
            type: 'BULLISH', 
            top: curr.low, 
            bottom: prev.high, 
            mid: (curr.low + prev.high) / 2,
            mitigated,
            age: i
          });
        }
        // Bearish FVG: current high < previous low
        if (curr.high < prev.low) {
          const mitigated = future.some(c => c.high >= prev.low);
          fvgList.push({ 
            type: 'BEARISH', 
            top: prev.low, 
            bottom: curr.high, 
            mid: (prev.low + curr.high) / 2,
            mitigated,
            age: i
          });
        }
      }
      // Return unmitigated FVGs first, then recent mitigated
      return fvgList.filter(f => !f.mitigated).concat(fvgList.filter(f => f.mitigated)).slice(0, 3);
    };

    const fvgs5M = findFVGs(data['5M']);
    const fvgs15M = findFVGs(data['15M']);

    // Order Blocks with strength scoring
    const findOrderBlocks = (candles) => {
      const obs = [];
      for (let i = candles.length - 10; i < candles.length - 1; i++) {
        const c = candles[i];
        const isBullish = c.close > c.open;
        const body = Math.abs(c.close - c.open);
        const range = c.high - c.low;
        const bodyRatio = body / range;
        
        // Strong momentum candle
        if (bodyRatio > 0.6) {
          // Check if price returned to OB
          const tested = candles.slice(i+1).some(candle => 
            candle.low <= c.high && candle.high >= c.low
          );
          
          obs.push({
            type: isBullish ? 'BULLISH_OB' : 'BEARISH_OB',
            high: c.high,
            low: c.low,
            open: c.open,
            close: c.close,
            strength: bodyRatio,
            tested,
            index: i
          });
        }
      }
      // Sort by strength, untested first
      return obs.sort((a, b) => (b.tested ? 0 : 1) - (a.tested ? 0 : 1) || b.strength - a.strength).slice(0, 3);
    };

    const obs5M = findOrderBlocks(data['5M']);

    // Calculate current spread and volatility
    const currentSpread = Math.abs(latest5M.close - latest5M.open);
    const avgRange = data['5M'].slice(-20).reduce((sum, c) => sum + (c.high - c.low), 0) / 20;
    const volatility = (currentSpread / avgRange * 100).toFixed(1);

    // Killzone detection (simplified UTC check)
    const now = new Date();
    const utcHour = now.getUTCHours();
    const isLondon = utcHour >= 8 && utcHour <= 11;
    const isNY = utcHour >= 13 && utcHour <= 16;
    const isTokyo = utcHour >= 0 && utcHour <= 3;
    const activeKillzone = isLondon ? 'London' : isNY ? 'NY' : isTokyo ? 'Tokyo' : 'None';

    // Key levels for scenario planning
    const keyResistance = structure4H.swingHigh;
    const keySupport = structure4H.swingLow;
    const currentPrice = structure4H.currentPrice;

    // Determine likely next move based on structure
    let likelyScenario = "UNCLEAR";
    if (structure4H.trend.includes('BULLISH')) {
      likelyScenario = "BREAKOUT_LONG";
    } else if (structure4H.trend.includes('BEARISH')) {
      likelyScenario = "BREAKDOWN_SHORT";
    } else {
      likelyScenario = "RANGE_SWEEP";
    }

    return `=== ${pair} ULTRA ADVANCED SMC ANALYSIS ===

CURRENT MARKET STATE:
Price: ${latest5M.close} | Spread: ${currentSpread.toFixed(5)} | Volatility: ${volatility}% of avg
4H: ${structure4H.trend} (BOS: ${structure4H.bos || 'None'}) | 15M: ${structure15M.trend} | 5M: ${structure5M.trend}
Swing High: ${structure4H.swingHigh?.toFixed(5) || 'N/A'} | Swing Low: ${structure4H.swingLow?.toFixed(5) || 'N/A'}
Active Killzone: ${activeKillzone}

LIKELY NEXT MOVE: ${likelyScenario}

LIQUIDITY POOLS (5M - Last 30 candles):
- Buy-side (equal lows): ${liquidity.buySideLiquidity.map(l => l.toFixed(5)).join(', ') || 'None detected'}
- Sell-side (equal highs): ${liquidity.sellSideLiquidity.map(h => h.toFixed(5)).join(', ') || 'None detected'}
- Recent Range: ${liquidity.recentLow.toFixed(5)} - ${liquidity.recentHigh.toFixed(5)}

FAIR VALUE GAPS (Unmitigated = Priority):
5M FVGs: ${fvgs5M.map(f => `${f.type} ${f.bottom.toFixed(5)}-${f.top.toFixed(5)} ${f.mitigated ? '(Mitigated)' : '(Active)'}`).join(' | ') || 'None active'}
15M FVGs: ${fvgs15M.map(f => `${f.type} ${f.bottom.toFixed(5)}-${f.top.toFixed(5)} ${f.mitigated ? '(Mitigated)' : '(Active)'}`).join(' | ') || 'None active'}

ORDER BLOCKS 5M (Strength > 60%, Untested First):
${obs5M.map(ob => `${ob.type}: ${ob.low.toFixed(5)}-${ob.high.toFixed(5)} | Strength: ${(ob.strength*100).toFixed(0)}% | ${ob.tested ? 'Tested' : 'Untested'}`).join('\n') || 'No strong OBs detected'}

=== 4H TIMEFRAME (Institutional Bias) ===
${formatCandles(data['4H'])}

=== 15M TIMEFRAME (Structural Confirmation) ===
${formatCandles(data['15M'])}

=== 5M TIMEFRAME (Execution Precision) ===
${formatCandles(data['5M'])}

=== CONFLUENCE SCORING CHECKLIST ===
Rate 1-10 for each factor present:
[ ] 4H Clear BOS/MSS (2 points)
[ ] 15M MSS confirming 4H (2 points)
[ ] Liquidity Sweep/Grab (2 points)
[ ] Unmitigated FVG at Discount/Premium (2 points)
[ ] Strong Order Block (Untested) (1 point)
[ ] Killzone Active (London/NY) (1 point)
[ ] Session Direction Aligned (1 point)
[ ] Volume/Delta Confirmation (1 point)
[ ] Fibonacci 0.618/0.786 Confluence (1 point)
[ ] No High-Impact News (1 point)

=== NEXT MOVE EXPECTATION (BE SPECIFIC) ===
Based on current structure, what is the MOST LIKELY next move?

Format your prediction EXACTLY like this:
"If price [ACTION] [LEVEL] → look for [DIRECTION] at [PRICE]"

Examples:
- "If price sweeps ${keyResistance?.toFixed(5) || 'resistance'} highs → look for SELL at ${(keyResistance - 0.0002).toFixed(5) || '1.0858'}"
- "If price breaks below ${keySupport?.toFixed(5) || 'support'} → look for SELL at ${(keySupport - 0.0002).toFixed(5) || '1.0818'}"
- "If price holds ${keySupport?.toFixed(5) || 'support'} and bounces → look for BUY at ${(keySupport + 0.0002).toFixed(5) || '1.0822'}"
- "If price breaks above ${keyResistance?.toFixed(5) || 'resistance'} with momentum → look for BUY at ${(keyResistance - 0.0002).toFixed(5) || '1.0858'}"

Key Levels for Next Move:
- Resistance: ${keyResistance?.toFixed(5) || 'N/A'}
- Support: ${keySupport?.toFixed(5) || 'N/A'}
- Current: ${currentPrice?.toFixed(5) || 'N/A'}

=== YOUR MISSION ===
1. SCORE confluence 0-10 (NEED 6+ for entry, 8+ for strong)
2. IDENTIFY 4H bias → 15M confirmation → 5M execution
3. FIND sniper entry: FVG 50% or OB extreme (aggressive) or liquidity sweep (ultra-aggressive)
4. SET SL beyond structure/liquidity + buffer (never at obvious level)
5. SET TP at next liquidity pool, use partials plan (50/25/25)
6. CHECK killzone - only trade London 8-11am GMT or NY 1-4pm GMT
7. VERIFY no news events in next 30 minutes
8. CALCULATE position size: 1-2% risk, reduced 50% if aggressive setup

IF confluence >= 6 AND structure clear → ACTIVE TRADE (direct entry/SL/TP)
IF confluence < 6 OR no structure → WAIT + include scenario_plan + sharp next_move_expectation

DISCIPLINE RULES:
- WAIT if score < 6
- WAIT if no clear 4H structure
- WAIT if spread > 3 pips (majors) or > 5 pips (XAUUSD)
- WAIT if outside killzone hours
- WAIT if news in 30min
- REDUCE size 50% if single timeframe setup
- BREAKEVEN after TP1 hit

NEXT MOVE EXPECTATION MUST BE SPECIFIC:
- "If price sweeps [EXACT_PRICE] → look for SELL at [EXACT_PRICE]"
- "If price breaks [EXACT_PRICE] structure → look for BUY at [EXACT_PRICE]"

Return ONLY JSON. Include scenario_plan and next_move_expectation ONLY if decision is WAIT.`;
  }

  parseAIResponse(content) {
    try {
      let cleanContent = content.trim();

      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.replace(/```json\n?/, '').replace(/```$/, '');
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.replace(/```\n?/, '').replace(/```$/, '');
      }

      const parsed = JSON.parse(cleanContent);
      
      // Normalize decision - handle case variations and whitespace
      let decision = (parsed.decision || '').toString().trim().toUpperCase();
      
      // Map common variations
      const decisionMap = {
        'WAIT': 'WAIT',
        'BUY': 'STRONG_BUY',
        'SELL': 'STRONG_SELL',
        'STRONG BUY': 'STRONG_BUY',
        'STRONG SELL': 'STRONG_SELL',
        'MODERATE BUY': 'MODERATE_BUY',
        'MODERATE SELL': 'MODERATE_SELL',
        'AGGRESSIVE BUY': 'AGGRESSIVE_BUY',
        'AGGRESSIVE SELL': 'AGGRESSIVE_SELL'
      };
      
      parsed.decision = decisionMap[decision] || decision;

      const validDecisions = ['STRONG_BUY', 'MODERATE_BUY', 'AGGRESSIVE_BUY', 'STRONG_SELL', 'MODERATE_SELL', 'AGGRESSIVE_SELL', 'WAIT'];
      
      if (!validDecisions.includes(parsed.decision)) {
        console.warn('Invalid decision received:', parsed.decision, '- defaulting to WAIT');
        parsed.decision = 'WAIT';
      }

      // === STRICT ENFORCEMENT FOR WAIT ===
      if (parsed.decision === 'WAIT') {
        console.log('WAIT decision detected - nullifying all trade levels');
        
        // Force null for all trade-specific fields
        parsed.entry = null;
        parsed.stop_loss = null;
        parsed.take_profit = null;
        parsed.risk_reward = null;
        parsed.position_size = null;
        parsed.setup_type = null;
        parsed.partials_plan = null;
        parsed.breakeven_plan = null;
        
        // Cap confidence at 50 for WAIT
        const currentConfidence = parseInt(parsed.confidence) || 40;
        parsed.confidence = Math.min(50, currentConfidence);
        parsed.confluence_score = parseInt(parsed.confluence_score) || 0;
        
        // Ensure next_move_expectation exists and is sharp
        if (!parsed.next_move_expectation || parsed.next_move_expectation === 'Already in trade - managing position') {
          parsed.next_move_expectation = "If price sweeps liquidity → look for reversal entry";
        }
        
        // Ensure scenario_plan exists for WAIT
        if (!parsed.scenario_plan) {
          parsed.scenario_plan = {
            current_situation: "Price in consolidation, waiting for clear structure",
            what_to_watch: "Key support and resistance breaks",
            scenario_1: {
              name: "Breakout Long",
              if: "Price breaks resistance with momentum and retests",
              then: "Enter long at retest, SL below support, TP at next liquidity",
              confidence: 7
            },
            scenario_2: {
              name: "Sweep Short",
              if: "Price sweeps highs and immediately rejects",
              then: "Enter short at rejection, SL above sweep, TP at next support",
              confidence: 6
            },
            scenario_3: {
              name: "Continue Waiting",
              if: "Price stays in range with no clear breakout or sweep",
              then: "No trade. Set alerts at key levels and wait.",
              confidence: 0
            }
          };
        }
        
        // Ensure watch_levels exists
        if (!parsed.watch_levels) {
          parsed.watch_levels = {
            long_trigger: "Break above resistance with retest",
            short_trigger: "Sweep of highs with rejection",
            invalidation_long: "Break below key support",
            invalidation_short: "Break above key resistance"
          };
        }
        
        if (!parsed.reason || parsed.reason.trim() === '') {
          parsed.reason = 'Insufficient confluence (<6/10) or high-risk conditions. Waiting for institutional setup. Check next_move_expectation for what to watch.';
        }
      } else {
        // === ACTIVE TRADE - Remove scenario_plan and watch_levels, set next_move ===
        delete parsed.scenario_plan;
        delete parsed.watch_levels;
        parsed.next_move_expectation = "Already in trade - managing position";
        
        // Validate trade has required fields
        if (!parsed.entry || !parsed.stop_loss || !parsed.take_profit) {
          console.warn('Trade missing levels, converting to WAIT');
          parsed.decision = 'WAIT';
          parsed.entry = null;
          parsed.stop_loss = null;
          parsed.take_profit = null;
          parsed.risk_reward = null;
          parsed.position_size = null;
          parsed.setup_type = null;
          parsed.partials_plan = null;
          parsed.breakeven_plan = null;
          parsed.confidence = 45;
          parsed.confluence_score = 0;
          parsed.next_move_expectation = "If price forms structure → look for entry";
        } else {
          // Ensure confluence score exists
          parsed.confluence_score = parseInt(parsed.confluence_score) || 6;
          
          // Set confidence minimums based on aggression level
          const minConfidence = parsed.decision.includes('AGGRESSIVE') ? 55 :
                               parsed.decision.includes('MODERATE') ? 65 : 75;
          parsed.confidence = Math.max(minConfidence, Math.min(95, parseInt(parsed.confidence) || minConfidence));
          
          // Default position sizing
          parsed.position_size = parsed.position_size || 'NORMAL';
          parsed.setup_type = parsed.setup_type || 'STRUCTURE';
          
          // Default partials and breakeven if not provided
          if (!parsed.partials_plan) {
            parsed.partials_plan = '50% at 1:1, 25% at 1:2, 25% at 1:3';
          }
          if (!parsed.breakeven_plan) {
            parsed.breakeven_plan = 'Move to BE+2 after TP1';
          }
        }
      }

      return parsed;
    } catch (error) {
      console.error('Failed to parse AI response:', error.message, 'Content:', content.substring(0, 200));
      return {
        decision: 'WAIT',
        entry: null,
        stop_loss: null,
        take_profit: null,
        risk_reward: null,
        confidence: 45,
        position_size: null,
        setup_type: null,
        confluence_score: 0,
        partials_plan: null,
        breakeven_plan: null,
        killzone: 'None',
        session_bias: 'Neutral',
        next_move_expectation: "If price forms clear structure → look for entry",
        scenario_plan: {
          current_situation: "Analysis error - manual review required",
          what_to_watch: "Wait for next analysis cycle",
          scenario_1: {
            name: "Wait for Clarity",
            if: "Next analysis shows clear structure",
            then: "Reassess for trade opportunity",
            confidence: 5
          },
          scenario_2: {
            name: "Manual Review",
            if: "Error persists",
            then: "Check charts manually",
            confidence: 0
          },
          scenario_3: {
            name: "Continue Waiting",
            if: "No clear setup",
            then: "No trade",
            confidence: 0
          }
        },
        watch_levels: {
          long_trigger: "N/A",
          short_trigger: "N/A",
          invalidation_long: "N/A",
          invalidation_short: "N/A"
        },
        reason: 'Error parsing AI response: ' + error.message
      };
    }
  }
}

export default new DeepSeekService();
