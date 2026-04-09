import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TradingChart from '../components/TradingChart';
import { analyzeMarket } from '../services/api';
import { Search, Sparkles, Clock, BarChart3, RefreshCw, TrendingUp } from 'lucide-react';

const FOREX_PAIRS = [
  { value: 'XAUUSD', label: 'XAU/USD (Gold)', category: 'Metals' },
  { value: 'EURUSD', label: 'EUR/USD', category: 'Major' },
  { value: 'GBPUSD', label: 'GBP/USD', category: 'Major' },
  { value: 'USDJPY', label: 'USD/JPY', category: 'Major' },
  { value: 'USDCHF', label: 'USD/CHF', category: 'Major' },
  { value: 'AUDUSD', label: 'AUD/USD', category: 'Major' },
  { value: 'USDCAD', label: 'USD/CAD', category: 'Major' },
  { value: 'NZDUSD', label: 'NZD/USD', category: 'Major' },
  { value: 'GBPJPY', label: 'GBP/JPY', category: 'Cross' },
  { value: 'EURJPY', label: 'EUR/JPY', category: 'Cross' },
  { value: 'EURGBP', label: 'EUR/GBP', category: 'Cross' },
];

const TIMEFRAMES = [
  { value: '5min', label: '5M', description: 'Entry' },
  { value: '15min', label: '15M', description: 'Confirmation' },
  { value: '1h', label: '1H', description: 'Analysis' },
  { value: '4h', label: '4H', description: 'Bias' },
];

const Dashboard = () => {
  const [selectedPair, setSelectedPair] = useState('XAUUSD');
  const [selectedTimeframe, setSelectedTimeframe] = useState('5min');
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const analysisData = await analyzeMarket(selectedPair);
      console.log('Analysis data received:', analysisData);
      
      navigate('/dashboard/analysis', {
        state: {
          analysis: analysisData,
          pair: selectedPair,
          timestamp: new Date().toISOString()
        }
      });
    } catch (err) {
      console.error('Analysis error:', err);
      alert('Failed to analyze market. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: isMobile ? '15px' : '24px',
      height: '100%'
    }}>
      {/* Control Panel - Mobile Optimized */}
      <div className="card" style={{ padding: isMobile ? '15px' : '24px' }}>
        <div style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: isMobile ? '15px' : '20px',
          alignItems: isMobile ? 'stretch' : 'flex-end',
          justifyContent: 'space-between'
        }}>
          {/* Pair Selector */}
          <div style={{ flex: isMobile ? '1' : '1 1 200px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: isMobile ? '12px' : '13px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Currency Pair
            </label>
            <div style={{ position: 'relative' }}>
              <Search size={isMobile ? 16 : 18} style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                zIndex: 1
              }} />
              <select
                value={selectedPair}
                onChange={(e) => setSelectedPair(e.target.value)}
                style={{
                  width: '100%',
                  padding: isMobile ? '10px 16px 10px 40px' : '12px 16px 12px 44px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '10px',
                  color: 'var(--text-primary)',
                  fontSize: isMobile ? '14px' : '15px',
                  cursor: 'pointer',
                  appearance: 'none',
                  fontFamily: 'Space Grotesk, sans-serif'
                }}
              >
                {FOREX_PAIRS.map(pair => (
                  <option key={pair.value} value={pair.value}>
                    {pair.label}
                  </option>
                ))}
              </select>
              <div style={{
                position: 'absolute',
                right: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
                color: 'var(--text-muted)'
              }}>
                ▼
              </div>
            </div>
          </div>

          {/* Timeframe Selector */}
          <div style={{ flex: isMobile ? '1' : '1 1 300px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: isMobile ? '12px' : '13px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Timeframe
            </label>
            <div style={{
              display: 'flex',
              gap: '6px',
              background: 'var(--bg-secondary)',
              padding: '4px',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              overflowX: isMobile ? 'auto' : 'visible'
            }}>
              {TIMEFRAMES.map(tf => (
                <button
                  key={tf.value}
                  onClick={() => setSelectedTimeframe(tf.value)}
                  style={{
                    flex: 1,
                    padding: isMobile ? '8px 10px' : '10px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    background: selectedTimeframe === tf.value ? 'var(--accent-gold)' : 'transparent',
                    color: selectedTimeframe === tf.value ? '#0a0a0f' : 'var(--text-secondary)',
                    fontSize: isMobile ? '11px' : '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    fontFamily: 'Space Grotesk, sans-serif',
                    minWidth: isMobile ? '60px' : 'auto',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {tf.label}
                  <span style={{
                    display: 'block',
                    fontSize: '9px',
                    fontWeight: 400,
                    opacity: 0.8,
                    marginTop: '2px'
                  }}>
                    {tf.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* AI Analyze Button - Full width on mobile */}
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="btn-primary"
            style={{
              padding: isMobile ? '12px 20px' : '14px 32px',
              fontSize: isMobile ? '14px' : '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              width: isMobile ? '100%' : 'auto',
              minWidth: isMobile ? 'auto' : '180px'
            }}
          >
            {loading ? (
              <>
                <RefreshCw size={isMobile ? 16 : 18} className="animate-spin" />
                {isMobile ? 'Analyzing...' : 'Analyzing...'}
              </>
            ) : (
              <>
                <Sparkles size={isMobile ? 16 : 18} />
                AI Analyze
              </>
            )}
          </button>
        </div>

        {/* Info Banner - Hidden on very small screens */}
        {!isMobile && (
          <div style={{
            marginTop: '20px',
            padding: '12px 16px',
            background: 'rgba(52, 152, 219, 0.1)',
            border: '1px solid rgba(52, 152, 219, 0.3)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '13px',
            color: 'var(--text-secondary)'
          }}>
            <BarChart3 size={16} color="var(--accent-blue)" />
            <span>
              AI analyzes <strong>4H bias</strong> → <strong>15M confirmation</strong> → <strong>5M entry</strong>
            </span>
          </div>
        )}
      </div>

      {/* Chart Section - FULL SIZE on mobile */}
      <div className="card" style={{
        padding: isMobile ? '10px' : '20px',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minHeight: isMobile ? '400px' : '500px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: isMobile ? '10px' : '16px'
        }}>
          <h2 style={{
            margin: 0,
            fontSize: isMobile ? '16px' : '18px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <TrendingUp size={isMobile ? 18 : 20} color="var(--accent-gold)" />
            {isMobile ? 'Live Chart' : 'Live Price Chart'}
          </h2>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: isMobile ? '11px' : '12px',
            color: 'var(--text-muted)'
          }}>
            <Clock size={isMobile ? 12 : 14} />
            Live
          </div>
        </div>

        {/* Full-size chart container */}
        <div style={{
          flex: 1,
          minHeight: isMobile ? '350px' : '450px',
          width: '100%',
          borderRadius: '12px',
          overflow: 'hidden'
        }}>
          <TradingChart pair={selectedPair} interval={selectedTimeframe} />
        </div>
      </div>

      {/* Quick Stats - Horizontal scroll on mobile */}
      <div style={{
        display: 'flex',
        gap: isMobile ? '10px' : '16px',
        overflowX: isMobile ? 'auto' : 'visible',
        paddingBottom: isMobile ? '10px' : '0',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none'
      }}>
        {[
          { label: 'Pair', value: selectedPair, icon: TrendingUp, color: 'var(--accent-gold)' },
          { label: 'TF', value: selectedTimeframe, icon: Clock, color: 'var(--accent-blue)' },
          { label: 'Ready', value: 'Yes', icon: Sparkles, color: '#00d084' },
          { label: 'Market', value: 'Open', icon: BarChart3, color: '#ff4757' }
        ].map((stat, idx) => (
          <div key={idx} className="card" style={{
            padding: isMobile ? '12px 15px' : '20px',
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? '10px' : '16px',
            minWidth: isMobile ? '140px' : 'auto',
            flex: isMobile ? '0 0 auto' : '1'
          }}>
            <div style={{
              width: isMobile ? '36px' : '48px',
              height: isMobile ? '36px' : '48px',
              borderRadius: '10px',
              background: `${stat.color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <stat.icon size={isMobile ? 18 : 24} color={stat.color} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontSize: isMobile ? '10px' : '12px',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '2px'
              }}>
                {stat.label}
              </div>
              <div style={{
                fontSize: isMobile ? '14px' : '18px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {stat.value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
