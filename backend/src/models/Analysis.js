import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  pair: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  decision: {
    type: String,
    enum: ['BUY', 'SELL', 'WAIT', 'AGGRESSIVE_BUY', 'AGGRESSIVE_SELL'],
    required: true
  },
  entry: {
    type: Number,
    default: null
  },
  stopLoss: {
    type: Number,
    default: null
  },
  takeProfit: {
    type: Number,
    default: null
  },
  riskReward: {
    type: String,
    default: null
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },
  reason: {
    type: String,
    default: ''
  },
  rawData: {
    type: Object,
    default: {}
  },
  timeframes: {
    type: Object,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 2592000 // Auto-delete after 30 days
  }
});

// Index for faster queries
analysisSchema.index({ user: 1, createdAt: -1 });
analysisSchema.index({ pair: 1, createdAt: -1 });

const Analysis = mongoose.model('Analysis', analysisSchema);

export default Analysis;
