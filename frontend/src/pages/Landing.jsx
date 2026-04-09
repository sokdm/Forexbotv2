import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Shield, Zap, BarChart3, ChevronRight, Globe, Award, Lock } from 'lucide-react';

const Landing = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const features = [
    {
      icon: <Zap size={32} />,
      title: "AI-Powered Analysis",
      desc: "DeepSeek AI analyzes market structure using Smart Money Concepts and ICT methodologies across multiple timeframes."
    },
    {
      icon: <BarChart3 size={32} />,
      title: "Multi-Timeframe Precision",
      desc: "4H bias → 15M confirmation → 5M entry. Systematic approach to high-probability trade setups."
    },
    {
      icon: <Shield size={32} />,
      title: "Risk Management",
      desc: "Minimum 1:2 risk-reward ratio. Clear entry, stop loss, and take profit levels on every signal."
    },
    {
      icon: <Globe size={32} />,
      title: "Global Markets",
      desc: "Trade XAUUSD, EURUSD, GBPUSD and major forex pairs with real-time data from Twelve Data API."
    }
  ];

  const stats = [
    { value: "3", label: "Timeframes Analyzed" },
    { value: "1:2+", label: "Min Risk Reward" },
    { value: "24/7", label: "Market Coverage" },
    { value: "AI", label: "Powered Engine" }
  ];

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'var(--bg-primary)',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Animated Background Grid */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          linear-gradient(rgba(255, 215, 0, 0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255, 215, 0, 0.03) 1px, transparent 1px)
        `,
        backgroundSize: '50px 50px',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Glowing Cursor Effect */}
      <div style={{
        position: 'fixed',
        left: mousePos.x - 150,
        top: mousePos.y - 150,
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(255,215,0,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
        zIndex: 0,
        transition: 'left 0.1s, top 0.1s'
      }} />

      {/* Navigation */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: '20px 40px',
        background: scrolled ? 'rgba(10, 10, 15, 0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border-color)' : 'none',
        transition: 'all 0.3s ease'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'var(--gradient-gold)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <TrendingUp size={24} color="#0a0a0f" />
            </div>
            <span style={{
              fontSize: '24px',
              fontWeight: 700,
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              <span className="gold-text">Forex</span> AI Pro
            </span>
          </div>

          <div style={{ display: 'flex', gap: '20px' }}>
            <Link to="/login" style={{
              color: 'var(--text-secondary)',
              textDecoration: 'none',
              padding: '10px 24px',
              fontWeight: 500,
              transition: 'color 0.3s ease'
            }}>
              Sign In
            </Link>
            <Link to="/register" className="btn-primary" style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              Get Started
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        position: 'relative',
        zIndex: 1,
        padding: '160px 40px 100px',
        maxWidth: '1400px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
        gap: '60px',
        alignItems: 'center'
      }}>
        <div>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            background: 'rgba(255, 215, 0, 0.1)',
            border: '1px solid rgba(255, 215, 0, 0.3)',
            borderRadius: '20px',
            marginBottom: '24px'
          }}>
            <Award size={16} color="var(--accent-gold)" />
            <span style={{ fontSize: '14px', color: 'var(--accent-gold)', fontWeight: 500 }}>
              Smart Money Concepts Powered
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(48px, 8vw, 72px)',
            fontWeight: 700,
            lineHeight: '1.1',
            marginBottom: '24px',
            fontFamily: 'Space Grotesk, sans-serif'
          }}>
            Trade Forex with{' '}
            <span className="gold-text">AI Precision</span>
          </h1>

          <p style={{
            fontSize: '20px',
            color: 'var(--text-secondary)',
            lineHeight: '1.6',
            marginBottom: '40px',
            maxWidth: '540px'
          }}>
            Institutional-grade trading analysis using Smart Money Concepts, 
            ICT methodologies, and multi-timeframe confluence. 
            Let AI identify high-probability setups.
          </p>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/register" style={{
              background: 'var(--gradient-gold)',
              color: '#0a0a0f',
              padding: '16px 32px',
              borderRadius: '12px',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 0 30px rgba(255, 215, 0, 0.3)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease'
            }}>
              Start Trading Now
              <ChevronRight size={20} />
            </Link>
            
            <a href="#features" style={{
              background: 'transparent',
              color: 'var(--text-primary)',
              padding: '16px 32px',
              borderRadius: '12px',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '16px',
              border: '1px solid var(--border-color)',
              transition: 'border-color 0.3s ease'
            }}>
              Learn More
            </a>
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '30px',
            marginTop: '60px',
            paddingTop: '40px',
            borderTop: '1px solid var(--border-color)'
          }}>
            {stats.map((stat, idx) => (
              <div key={idx}>
                <div style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  color: 'var(--accent-gold)',
                  fontFamily: 'Space Grotesk, sans-serif'
                }}>
                  {stat.value}
                </div>
                <div style={{
                  fontSize: '13px',
                  color: 'var(--text-muted)',
                  marginTop: '4px'
                }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Visual */}
        <div style={{ position: 'relative' }}>
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '20px',
            padding: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <div>
                <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>XAU/USD</div>
                <div style={{ fontSize: '24px', fontWeight: 700 }}>2,034.85</div>
              </div>
              <div style={{
                background: 'var(--accent-green)',
                color: '#0a0a0f',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 600
              }}>
                +1.24%
              </div>
            </div>
            
            {/* Mock Chart */}
            <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
              {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
                <div key={i} style={{
                  flex: 1,
                  height: `${h}%`,
                  background: i === 11 ? 'var(--accent-gold)' : 'var(--bg-tertiary)',
                  borderRadius: '2px',
                  transition: 'all 0.3s ease'
                }} />
              ))}
            </div>

            <div style={{
              marginTop: '20px',
              padding: '16px',
              background: 'rgba(0, 208, 132, 0.1)',
              border: '1px solid var(--accent-green)',
              borderRadius: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  background: 'var(--accent-green)',
                  borderRadius: '50%',
                  animation: 'pulse 2s infinite'
                }} />
                <span style={{ color: 'var(--accent-green)', fontWeight: 600, fontSize: '14px' }}>
                  AI SIGNAL: BUY
                </span>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Entry: 2034.50 | SL: 2029.00 | TP: 2045.00
              </div>
            </div>
          </div>

          {/* Floating Elements */}
          <div style={{
            position: 'absolute',
            top: '-20px',
            right: '-20px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: 'var(--shadow-card)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Shield size={20} color="var(--accent-gold)" />
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Confidence</div>
                <div style={{ fontSize: '18px', fontWeight: 700 }}>87%</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{
        position: 'relative',
        zIndex: 1,
        padding: '100px 40px',
        background: 'var(--bg-secondary)'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '80px' }}>
            <h2 style={{
              fontSize: '42px',
              fontWeight: 700,
              marginBottom: '16px',
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              Why Choose <span className="gold-text">Forex AI Pro</span>
            </h2>
            <p style={{
              fontSize: '18px',
              color: 'var(--text-secondary)',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              Institutional-grade analysis powered by advanced AI and proven trading methodologies
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '30px'
          }}>
            {features.map((feature, idx) => (
              <div key={idx} className="card" style={{
                transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                cursor: 'pointer'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  background: 'rgba(255, 215, 0, 0.1)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '24px',
                  color: 'var(--accent-gold)'
                }}>
                  {feature.icon}
                </div>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: 600,
                  marginBottom: '12px',
                  fontFamily: 'Space Grotesk, sans-serif'
                }}>
                  {feature.title}
                </h3>
                <p style={{
                  fontSize: '15px',
                  color: 'var(--text-secondary)',
                  lineHeight: '1.6'
                }}>
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        position: 'relative',
        zIndex: 1,
        padding: '100px 40px',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{
            fontSize: '48px',
            fontWeight: 700,
            marginBottom: '24px',
            fontFamily: 'Space Grotesk, sans-serif'
          }}>
            Ready to Start Trading Smarter?
          </h2>
          <p style={{
            fontSize: '18px',
            color: 'var(--text-secondary)',
            marginBottom: '40px'
          }}>
            Join thousands of traders using AI-powered analysis to find high-probability setups
          </p>
          <Link to="/register" className="btn-primary" style={{
            fontSize: '18px',
            padding: '18px 40px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
            textDecoration: 'none'
          }}>
            Get Started Free
            <ChevronRight size={22} />
          </Link>
          
          <div style={{
            marginTop: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '14px',
            color: 'var(--text-muted)'
          }}>
            <Lock size={14} />
            Secure SSL encryption • No credit card required
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        position: 'relative',
        zIndex: 1,
        padding: '40px',
        borderTop: '1px solid var(--border-color)',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '14px'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={20} color="var(--accent-gold)" />
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              Forex AI Pro
            </span>
          </div>
          <div>
            © 2024 Forex AI Pro. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
