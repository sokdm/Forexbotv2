import React from 'react';
import { TrendingUp, TrendingDown, Minus, Target, Shield, Award, AlertCircle } from 'lucide-react';

const AnalysisResult = ({ analysis }) => {
  if (!analysis) return null;

  const { decision, entry, stopLoss, takeProfit, riskReward, confidence, reason, pair, marketData } = analysis;

  const getDecisionColor = () => {
    switch (decision) {
      case 'BUY': return '#00d084';
      case 'SELL': return '#ff4757';
      default: return '#6c6c7f';
    }
  };

  const getDecisionIcon = () => {
    switch (decision) {
      case 'BUY': return <TrendingUp size={32} />;
      case 'SELL': return <TrendingDown size={32} />;
      default: return <Minus size={32} />;
    }
  };

  const formatPrice = (price) => {
    if (!price) return '-';
    return price.toFixed(5);
  };

  return (
    <div className="card animate-slide-in" style={{ marginTop: '24px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        paddingBottom: '16px',
        borderBottom: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '12px',
            background: getDecisionColor(),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#0a0a0f',
            boxShadow: `0 0 20px ${getDecisionColor()}40`
          }}>
            {getDecisionIcon()}
          </div>
          <div>
            <h3 style={{ 
              margin: 0, 
              fontSize: '24px', 
              fontWeight: 700,
              color: getDecisionColor(),
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              {decision}
            </h3>
            <p style={{ 
              margin: '4px 0 0 0', 
              fontSize: '14px', 
              color: 'var(--text-secondary)' 
            }}>
              {pair} Analysis
            </p>
          </div>
        </div>
        
        <div style={{ textAlign: 'right' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--bg-secondary)',
            padding: '8px 16px',
            borderRadius: '20px',
            border: '1px solid var(--border-color)'
          }}>
            <Award size={18} color="var(--accent-gold)" />
            <span style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>
              {confidence}% Confidence
            </span>
          </div>
        </div>
      </div>

      {/* Price Levels Grid */}
      {decision !== 'WAIT' && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '16px',
          marginBottom: '24px'
        }}>
          <div style={{
            background: 'var(--bg-secondary)',
            padding: '16px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              marginBottom: '8px',
              color: 'var(--text-muted)',
              fontSize: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              <Target size={14} />
              Entry Price
            </div>
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 700, 
              color: 'var(--text-primary)',
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              {formatPrice(entry)}
            </div>
          </div>

          <div style={{
            background: 'var(--bg-secondary)',
            padding: '16px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              marginBottom: '8px',
              color: 'var(--text-muted)',
              fontSize: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              <Shield size={14} />
              Stop Loss
            </div>
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 700, 
              color: 'var(--accent-red)',
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              {formatPrice(stopLoss)}
            </div>
          </div>

          <div style={{
            background: 'var(--bg-secondary)',
            padding: '16px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              marginBottom: '8px',
              color: 'var(--text-muted)',
              fontSize: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              <TrendingUp size={14} />
              Take Profit
            </div>
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 700, 
              color: 'var(--accent-green)',
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              {formatPrice(takeProfit)}
            </div>
          </div>

          <div style={{
            background: 'var(--bg-secondary)',
            padding: '16px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              marginBottom: '8px',
              color: 'var(--text-muted)',
              fontSize: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              <Award size={14} />
              Risk:Reward
            </div>
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 700, 
              color: 'var(--accent-gold)',
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              {riskReward || '-'}
            </div>
          </div>
        </div>
      )}

      {/* Reason/Analysis */}
      <div style={{
        background: 'var(--bg-secondary)',
        padding: '20px',
        borderRadius: '10px',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '12px',
          color: 'var(--accent-gold)',
          fontSize: '14px',
          fontWeight: 600
        }}>
          <AlertCircle size={16} />
          AI Analysis & Reasoning
        </div>
        <p style={{
          margin: 0,
          fontSize: '14px',
          lineHeight: '1.7',
          color: 'var(--text-secondary)'
        }}>
          {reason}
        </p>
      </div>

      {/* Current Price */}
      {marketData?.currentPrice && (
        <div style={{
          marginTop: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 16px',
          background: 'rgba(255, 215, 0, 0.05)',
          borderRadius: '8px',
          border: '1px solid rgba(255, 215, 0, 0.2)'
        }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Current Market Price
          </span>
          <span style={{ 
            fontSize: '16px', 
            fontWeight: 700, 
            color: 'var(--accent-gold)',
            fontFamily: 'Space Grotesk, sans-serif'
          }}>
            {marketData.currentPrice.toFixed(5)}
          </span>
        </div>
      )}
    </div>
  );
};

export default AnalysisResult;
