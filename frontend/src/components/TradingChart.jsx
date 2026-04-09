import React, { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CrosshairMode } from 'lightweight-charts';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Map frontend intervals to backend intervals
const INTERVAL_MAP = {
  '5M': '5min',
  '15M': '15min',
  '1H': '1h',
  '4H': '4h',
  '5min': '5min',
  '15min': '15min',
  '1h': '1h',
  '4h': '4h'
};

const TradingChart = ({ pair, interval = '5min' }) => {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const candlestickSeriesRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [dataSource, setDataSource] = useState('');
  const [currentInterval, setCurrentInterval] = useState(interval);
  const { theme } = useTheme();

  useEffect(() => {
    setCurrentInterval(interval);
  }, [interval]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (chartRef.current && chartContainerRef.current) {
        const { clientWidth, clientHeight } = chartContainerRef.current;
        if (clientWidth > 0 && clientHeight > 0) {
          chartRef.current.applyOptions({
            width: clientWidth,
            height: clientHeight,
          });
        }
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!chartContainerRef.current || !pair) return;

    const container = chartContainerRef.current;
    const width = container.clientWidth || container.parentElement?.clientWidth || 300;
    const height = container.clientHeight || container.parentElement?.clientHeight || 400;

    const isDark = theme === 'dark';
    const chartBg = isDark ? '#16161f' : '#ffffff';
    const gridColor = isDark ? '#2a2a3a' : '#e0e0e0';
    const textColor = isDark ? '#a0a0b0' : '#4a4a5a';
    const crosshairColor = isDark ? '#ffd700' : '#b8860b';

    const chart = createChart(container, {
      width: width,
      height: height,
      layout: {
        background: { type: ColorType.Solid, color: chartBg },
        textColor: textColor,
        fontSize: isMobile ? 10 : 12,
      },
      grid: {
        vertLines: { color: gridColor, style: 1 },
        horzLines: { color: gridColor, style: 1 },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: crosshairColor,
          labelBackgroundColor: crosshairColor,
          width: isMobile ? 1 : 2,
        },
        horzLine: {
          color: crosshairColor,
          labelBackgroundColor: crosshairColor,
          width: isMobile ? 1 : 2,
        },
      },
      rightPriceScale: {
        borderColor: gridColor,
        scaleMargins: { top: 0.1, bottom: 0.1 },
        visible: true,
        autoScale: true,
      },
      timeScale: {
        borderColor: gridColor,
        timeVisible: true,
        secondsVisible: false,
        rightOffset: isMobile ? 8 : 12,
        barSpacing: isMobile ? 6 : 8,
        minBarSpacing: isMobile ? 4 : 6,
      },
      handleScroll: { vertTouchDrag: false, horzTouchDrag: true },
      handleScale: { pinch: true, mouseWheel: true },
    });

    chartRef.current = chart;

    const upColor = isDark ? '#00d084' : '#26a69a';
    const downColor = isDark ? '#ff4757' : '#ef5350';

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: upColor,
      downColor: downColor,
      borderUpColor: upColor,
      borderDownColor: downColor,
      wickUpColor: upColor,
      wickDownColor: downColor,
      wickVisible: true,
    });

    candlestickSeriesRef.current = candlestickSeries;

    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        if (chartRef.current && width > 0 && height > 0) {
          chartRef.current.applyOptions({ width, height });
          chartRef.current.timeScale().fitContent();
        }
      }
    });

    if (container) resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [pair, isMobile, theme]);

  useEffect(() => {
    const fetchData = async () => {
      if (!pair || !candlestickSeriesRef.current) return;

      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem('token');
        const backendInterval = INTERVAL_MAP[currentInterval] || '5min';
        
        console.log(`Fetching chart data: ${pair} ${backendInterval}`);
        
        const response = await axios.get(
          `${API_URL}/analyze/chart?pair=${pair}&interval=${backendInterval}`,
          {
            timeout: 30000,
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          }
        );

        console.log('Chart API response:', response.data);

        const chartData = response.data.data;
        const source = response.data.source;
        setDataSource(source || '');

        // Find the correct data for the selected interval
        let candles;
        const possibleKeys = [
          currentInterval,
          backendInterval,
          '5M', '15M', '1H', '4H',
          '5min', '15min', '1h', '4h'
        ];
        
        for (const key of possibleKeys) {
          if (chartData && chartData[key] && chartData[key].length > 0) {
            candles = chartData[key];
            console.log(`Found data for key: ${key}, candles: ${candles.length}`);
            break;
          }
        }

        if (!candles || candles.length === 0) {
          throw new Error('No candle data available for this timeframe');
        }

        const formattedData = candles.map(candle => ({
          time: typeof candle.time === 'string' ? parseInt(candle.time) : candle.time,
          open: parseFloat(candle.open),
          high: parseFloat(candle.high),
          low: parseFloat(candle.low),
          close: parseFloat(candle.close),
        })).filter(c => !isNaN(c.time) && !isNaN(c.open));

        if (formattedData.length === 0) {
          throw new Error('No valid candle data');
        }

        formattedData.sort((a, b) => a.time - b.time);
        
        console.log(`Setting ${formattedData.length} candles to chart`);
        
        candlestickSeriesRef.current.setData(formattedData);
        
        if (chartRef.current) {
          chartRef.current.timeScale().fitContent();
        }

      } catch (err) {
        console.error('Chart data error:', err);
        const errorMsg = err.response?.data?.message || err.message;
        
        if (errorMsg.includes('rate limit') || errorMsg.includes('API credits')) {
          setError('Rate limit hit. Please wait 1 minute.');
        } else {
          setError(errorMsg || 'Failed to load chart data');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Refresh every 30 seconds
    const refreshInterval = setInterval(fetchData, 30000);
    return () => clearInterval(refreshInterval);
  }, [pair, currentInterval]);

  const isDark = theme === 'dark';
  const bgColor = isDark ? '#16161f' : '#ffffff';
  const borderColor = isDark ? '#2a2a3a' : '#e0e0e0';

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      background: bgColor,
      borderRadius: '12px',
      overflow: 'hidden',
      border: `1px solid ${borderColor}`
    }}>
      {loading && (
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: isDark ? 'rgba(22, 22, 31, 0.9)' : 'rgba(255, 255, 255, 0.9)',
          zIndex: 10
        }}>
          <div style={{ 
            fontSize: isMobile ? '14px' : '16px',
            color: isDark ? '#ffd700' : '#b8860b'
          }}>
            Loading{dataSource ? ` (${dataSource})` : ''}...
          </div>
        </div>
      )}

      {error && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          color: '#ff4757',
          padding: '20px',
          maxWidth: '90%'
        }}>
          <p style={{ fontSize: isMobile ? '12px' : '14px' }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '10px',
              padding: isMobile ? '8px 16px' : '10px 20px',
              background: isDark ? '#ffd700' : '#b8860b',
              color: '#0a0a0f',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: isMobile ? '12px' : '14px',
              fontWeight: 600
            }}
          >
            Retry
          </button>
        </div>
      )}

      <div ref={chartContainerRef} style={{ width: '100%', height: '100%' }} />

      <div style={{
        position: 'absolute',
        top: isMobile ? '8px' : '12px',
        left: isMobile ? '8px' : '12px',
        background: isDark ? 'rgba(10, 10, 15, 0.8)' : 'rgba(240, 240, 240, 0.9)',
        padding: isMobile ? '6px 10px' : '8px 16px',
        borderRadius: '6px',
        border: `1px solid ${borderColor}`,
        fontWeight: 600,
        fontSize: isMobile ? '12px' : '14px',
        color: isDark ? '#ffd700' : '#b8860b',
        zIndex: 5
      }}>
        {pair} | {currentInterval} {dataSource && `(${dataSource})`}
      </div>
    </div>
  );
};

export default TradingChart;
