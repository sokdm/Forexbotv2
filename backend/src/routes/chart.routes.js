import express from 'express';
import twelveDataService from '../services/twelveData.service.js';

const router = express.Router();

// GET /api/analyze/chart?pair=XAUUSD&interval=5min
router.get('/chart', async (req, res) => {
  try {
    const { pair, interval } = req.query;
    
    if (!pair || !interval) {
      return res.status(400).json({
        success: false,
        message: 'Please provide pair and interval'
      });
    }

    // Get all timeframes from service
    const data = await twelveDataService.getMultiTimeframeData(pair);
    
    res.json({
      success: true,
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

export default router;
