import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TradingChart from '../components/TradingChart';
import { ArrowLeft, Sparkles, TrendingUp, Target, Shield, Clock, Minus } from 'lucide-react';

const AnalysisResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { analysis, pair, timestamp } = location.state || {};
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!analysis) {
    return (
      <div className="card" style={{
        padding: isMobile ? '30px 20px' : '40px',
        textAlign: 'center',
        color: 'var(--text-muted)'
      }}>
        <h2 style={{ fontSize: isMobile ? '20px' : '24px' }}>No Analysis Data</h2>
        <p style={{ fontSize: isMobile ? '14px' : '16px' }}>Please go back and run an analysis first.</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="btn-primary"
          style={{
            marginTop: '20px',
            padding: isMobile ? '10px 20px' : '12px 24px',
            fontSize: isMobile ? '14px' : '16px'
          }}
        >
          <ArrowLeft size={isMobile ? 16 : 18} style={{ marginRight: '8px' }} />
          Back to Dashboard
        </button>
      </div>
    );
  }

  // Support both old field names (recommendation, reasoning) and new (decision, reason)
  const { 
    decision, 
    recommendation,
    confidence, 
    reason, 
    reasoning,
    entry, 
    stopLoss, 
    takeProfit, 
    riskReward 
  } = analysis;

  // Use decision if available, fallback to recommendation
  const actualDecision = decision || recommendation;
  const actualReason = reason || reasoning;

  const getSignalIcon = () => {
    const signal = actualDecision?.toLowerCase();
    if (signal?.includes('buy') || signal?.includes('long')) {
      return <TrendingUp size={isMobile ? 32 : 48} color="#00d084" />;
    }
    if (signal?.includes('sell') || signal?.includes('short')) {
      return <TrendingUp size={isMobile ? 32 : 48} color="#ff4757" style={{ transform: 'rotate(180deg)' }} />;
    }
    return <Minus size={isMobile ? 32 : 48} color="#ffd700" />;
  };

  const getSignalColor = () => {
    const signal = actualDecision?.toLowerCase();
    if (signal?.includes('buy') || signal?.includes('long')) return '#00d084';
    if (signal?.includes('sell') || signal?.includes('short')) return '#ff4757';
    return '#ffd700';
  };

  // Format decision text - replace underscores and handle long text
  const formatDecision = (decision) => {
    if (!decision) return 'WAIT';
    return decision.replace(/_/g, ' ');
  };

  const displayDecision = formatDecision(actualDecision);
  const isWait = !actualDecision || actualDecision === 'WAIT' || actualDecision?.toLowerCase() === 'wait';

  // Calculate font size based on text length
  const getDecisionFontSize = () => {
    const length = displayDecision.length;
    if (isMobile) {
      if (length > 12) return '16px';
      if (length > 8) return '20px';
      return '24px';
    } else {
      if (length > 12) return '24px';
      if (length > 8) return '28px';
      return '36px';
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: isMobile ? '15px' : '24px',
      paddingBottom: isMobile ? '20px' : '0'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: isMobile ? '8px 12px' : '10px 20px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: isMobile ? '13px' : '14px'
          }}
        >
          <ArrowLeft size={isMobile ? 16 : 18} />
          Back
        </button>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: isMobile ? '11px' : '14px',
          color: 'var(--text-muted)'
        }}>
          <Clock size={isMobile ? 12 : 16} />
          {timestamp ? new Date(timestamp).toLocaleString() : new Date().toLocaleString()}
        </div>
      </div>

      <div className="card" style={{
        padding: isMobile ? '20px' : '32px',
        background: `linear-gradient(135deg, ${getSignalColor()}20 0%, transparent 50%)`,
        border: `1px solid ${getSignalColor()}40`
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? '15px' : '24px',
          flexWrap: 'wrap'
        }}>
          <div style={{
            width: isMobile ? '60px' : '80px',
            height: isMobile ? '60px' : '80px',
            borderRadius: isMobile ? '15px' : '20px',
            background: `${getSignalColor()}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `2px solid ${getSignalColor()}`,
            flexShrink: 0
          }}>
            {getSignalIcon()}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: isMobile ? '11px' : '14px',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '4px'
            }}>
              AI Signal
            </div>
            {/* Dynamic font size based on text length */}
            <div style={{
              fontSize: getDecisionFontSize(),
              fontWeight: 800,
              color: getSignalColor(),
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontFamily: 'Space Grotesk, sans-serif',
              lineHeight: 1.2,
              wordBreak: 'break-word'
            }}>
              {displayDecision}
            </div>
            <div style={{
              fontSize: isMobile ? '13px' : '16px',
              color: 'var(--text-secondary)',
              marginTop: '4px'
            }}>
              {pair} Analysis
            </div>
          </div>

          <div style={{
            textAlign: 'center',
            padding: isMobile ? '15px' : '20px',
            background: 'var(--bg-secondary)',
            borderRadius: isMobile ? '12px' : '16px',
            border: '1px solid var(--border-color)',
            minWidth: isMobile ? '80px' : 'auto'
          }}>
            <div style={{
              fontSize: isMobile ? '32px' : '48px',
              fontWeight: 800,
              color: 'var(--accent-gold)',
              fontFamily: 'Space Grotesk, sans-serif',
              lineHeight: 1
            }}>
              {isWait ? Math.min(confidence || 0, 50) : (confidence || 0)}%
            </div>
            <div style={{
              fontSize: isMobile ? '10px' : '12px',
              color: 'var(--text-muted)',
              textTransform: 'uppercase'
            }}>
              Confidence
            </div>
          </div>
        </div>
      </div>

      {/* Only show trade details if NOT wait AND has entry */}
      {!isWait && entry && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: isMobile ? '10px' : '16px'
        }}>
          <div className="card" style={{ padding: isMobile ? '15px' : '20px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px'
            }}>
              <Target size={isMobile ? 16 : 20} color="var(--accent-gold)" />
              <span style={{
                fontSize: isMobile ? '10px' : '12px',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                letterSpacing: '0.5px'
              }}>
                Entry
              </span>
            </div>
            <div style={{
              fontSize: isMobile ? '18px' : '24px',
              fontWeight: 700,
              color: 'var(--text-primary)'
            }}>
              {entry}
            </div>
          </div>

          <div className="card" style={{ padding: isMobile ? '15px' : '20px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px'
            }}>
              <Shield size={isMobile ? 16 : 20} color="#ff4757" />
              <span style={{
                fontSize: isMobile ? '10px' : '12px',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                letterSpacing: '0.5px'
              }}>
                Stop Loss
              </span>
            </div>
            <div style={{
              fontSize: isMobile ? '18px' : '24px',
              fontWeight: 700,
              color: '#ff4757'
            }}>
              {stopLoss}
            </div>
          </div>

          <div className="card" style={{ padding: isMobile ? '15px' : '20px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px'
            }}>
              <TrendingUp size={isMobile ? 16 : 20} color="#00d084" />
              <span style={{
                fontSize: isMobile ? '10px' : '12px',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                letterSpacing: '0.5px'
              }}>
                Take Profit
              </span>
            </div>
            <div style={{
              fontSize: isMobile ? '18px' : '24px',
              fontWeight: 700,
              color: '#00d084'
            }}>
              {takeProfit}
            </div>
          </div>

          {riskReward && (
            <div className="card" style={{ padding: isMobile ? '15px' : '20px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '8px'
              }}>
                <Sparkles size={isMobile ? 16 : 20} color="var(--accent-blue)" />
                <span style={{
                  fontSize: isMobile ? '10px' : '12px',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  letterSpacing: '0.5px'
                }}>
                  R:R
                </span>
              </div>
              <div style={{
                fontSize: isMobile ? '18px' : '24px',
                fontWeight: 700,
                color: 'var(--accent-blue)'
              }}>
                {riskReward}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Show message when waiting */}
      {isWait && (
        <div className="card" style={{ 
          padding: isMobile ? '20px' : '30px',
          textAlign: 'center',
          background: 'var(--bg-secondary)',
          border: '2px dashed var(--border-color)'
        }}>
          <Minus size={isMobile ? 40 : 48} color="#ffd700" style={{ marginBottom: '15px' }} />
          <h3 style={{ 
            color: '#ffd700', 
            margin: '0 0 10px 0',
            fontSize: isMobile ? '18px' : '22px'
          }}>
            No Trade Setup
          </h3>
          <p style={{ 
            color: 'var(--text-muted)',
            fontSize: isMobile ? '13px' : '15px',
            margin: 0
          }}>
            Market conditions don't meet entry criteria. Waiting for high-probability setup.
          </p>
        </div>
      )}

      {actualReason && (
        <div className="card" style={{ padding: isMobile ? '15px' : '24px' }}>
          <h3 style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            margin: '0 0 12px 0',
            fontSize: isMobile ? '16px' : '18px',
            color: 'var(--accent-gold)'
          }}>
            <Sparkles size={isMobile ? 16 : 20} />
            AI Analysis
          </h3>
          <p style={{
            lineHeight: '1.7',
            color: 'var(--text-secondary)',
            fontSize: isMobile ? '13px' : '15px',
            margin: 0
          }}>
            {actualReason}
          </p>
        </div>
      )}

      <div className="card" style={{ padding: isMobile ? '10px' : '20px' }}>
        <h3 style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          margin: '0 0 12px 0',
          fontSize: isMobile ? '16px' : '18px'
        }}>
          <TrendingUp size={isMobile ? 16 : 20} color="var(--accent-gold)" />
          Chart
        </h3>
        <div style={{ height: isMobile ? '300px' : '400px' }}>
          <TradingChart pair={pair} interval="5min" />
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;
