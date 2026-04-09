import marketDataService from '../services/marketData.service.js';
import deepseekService from '../services/deepseek.service.js';
import Analysis from '../models/Analysis.js';
import User from '../models/User.js';

export const analyzeMarket = async (req, res, next) => {
  try {
    const { pair } = req.body;
    const userId = req.user.id;

    if (!pair) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a currency pair (e.g., XAUUSD, EURUSD)'
      });
    }

    const pairRegex = /^[A-Z]{6}$/;
    if (!pairRegex.test(pair.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pair format. Use 6-letter format like XAUUSD, EURUSD'
      });
    }

    console.log(`Analyzing ${pair.toUpperCase()} for user ${userId}`);

    // Fetch with fallback
    const { data: marketData, source } = await marketDataService.getMultiTimeframeData(pair.toUpperCase());
    console.log(`Using data source: ${source}`);

    const aiAnalysis = await deepseekService.analyzeMarket(marketData, pair.toUpperCase());
    
    // === DOUBLE-CHECK ENFORCEMENT ===
    // Ensure WAIT decision has no entry values (safeguard)
    if (aiAnalysis.decision === 'WAIT') {
      console.log('Controller enforcing WAIT rules - clearing any residual values');
      aiAnalysis.entry = null;
      aiAnalysis.stop_loss = null;
      aiAnalysis.take_profit = null;
      aiAnalysis.risk_reward = null;
      aiAnalysis.position_size = null;
      aiAnalysis.setup_type = null;
      if (aiAnalysis.confidence > 50) {
        aiAnalysis.confidence = 50;
      }
    }
    
    console.log('Saving analysis:', {
      decision: aiAnalysis.decision,
      entry: aiAnalysis.entry,
      confidence: aiAnalysis.confidence
    });

    const analysis = await Analysis.create({
      user: userId,
      pair: pair.toUpperCase(),
      decision: aiAnalysis.decision,
      entry: aiAnalysis.entry,
      stopLoss: aiAnalysis.stop_loss,
      takeProfit: aiAnalysis.take_profit,
      riskReward: aiAnalysis.risk_reward,
      confidence: aiAnalysis.confidence,
      reason: aiAnalysis.reason,
      rawData: aiAnalysis,
      dataSource: source,
      timeframes: {
        '4H': marketData['4H'].slice(-5),
        '15M': marketData['15M'].slice(-5),
        '5M': marketData['5M'].slice(-5)
      }
    });

    await User.findByIdAndUpdate(userId, {
      $inc: { analysisCount: 1 },
      lastAnalysis: new Date()
    });

    // Final safeguard before sending response
    const responseData = {
      id: analysis._id,
      pair: analysis.pair,
      decision: analysis.decision,
      entry: analysis.decision === 'WAIT' ? null : analysis.entry,
      stopLoss: analysis.decision === 'WAIT' ? null : analysis.stopLoss,
      takeProfit: analysis.decision === 'WAIT' ? null : analysis.takeProfit,
      riskReward: analysis.decision === 'WAIT' ? null : analysis.riskReward,
      confidence: analysis.decision === 'WAIT' ? Math.min(50, analysis.confidence) : analysis.confidence,
      reason: analysis.reason,
      dataSource: source,
      timestamp: analysis.createdAt,
      marketData: {
        currentPrice: marketData['5M'][marketData['5M'].length - 1].close,
        dataPoints: {
          '4H': marketData['4H'].length,
          '15M': marketData['15M'].length,
          '5M': marketData['5M'].length
        }
      }
    };

    res.json({
      success: true,
      data: responseData
    });

  } catch (error) {
    next(error);
  }
};

export const getChartData = async (req, res, next) => {
  try {
    const { pair, interval } = req.query;

    if (!pair || !interval) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pair and interval'
      });
    }

    console.log(`Getting chart data: ${pair} ${interval}`);

    const { data, source } = await marketDataService.getForexData(pair.toUpperCase(), interval, 100);

    res.json({
      success: true,
      data: {
        [interval]: data
      },
      source,
      pair,
      interval
    });

  } catch (error) {
    next(error);
  }
};

export const getAnalysisHistory = async (req, res, next) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const userId = req.user.id;

    const analyses = await Analysis.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Analysis.countDocuments({ user: userId });

    res.json({
      success: true,
      data: analyses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAnalysisById = async (req, res, next) => {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    next(error);
  }
};
