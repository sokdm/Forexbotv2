import express from 'express';
import { analyzeMarket, getAnalysisHistory, getAnalysisById } from '../controllers/analyze.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import marketDataService from '../services/marketData.service.js';

const router = express.Router();

// Chart data route - supports specific interval fetching
router.get('/chart', protect, async (req, res) => {
  try {
    const { pair, interval } = req.query;

    if (!pair) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pair parameter'
      });
    }

    // If specific interval requested, try to get just that data
    if (interval) {
      try {
        const { data, source } = await marketDataService.getForexData(pair.toUpperCase(), interval, 100);
        return res.json({
          success: true,
          source,
          data: {
            [interval]: data
          }
        });
      } catch (error) {
        // If specific interval fails, fall back to multi-timeframe
        console.log(`Specific interval ${interval} failed, trying multi-timeframe...`);
      }
    }

    // Get all timeframes
    const { data, source } = await marketDataService.getMultiTimeframeData(pair.toUpperCase());

    res.json({
      success: true,
      source,
      data: data
    });
  } catch (error) {
    console.error('Chart route error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Analysis history
router.get('/history', protect, getAnalysisHistory);

// Get single analysis - this must be LAST to avoid catching other routes
router.get('/:id', protect, getAnalysisById);

// Create new analysis
router.post('/', protect, analyzeMarket);

export default router;
