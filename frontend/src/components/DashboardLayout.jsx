import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import {
  TrendingUp,
  LayoutDashboard,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Menu,
  X
} from 'lucide-react';

const DashboardLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { path: '/dashboard/analysis', label: 'AI Analysis', icon: Sparkles },
    { path: '/dashboard/charts', label: 'Charts', icon: BarChart3 },
    { path: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  const sidebarWidth = isMobile ? (mobileMenuOpen ? '260px' : '0') : (sidebarCollapsed ? '70px' : '250px');

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      background: 'var(--bg-primary)',
      overflow: 'hidden'
    }}>
      {/* Mobile Overlay */}
      {isMobile && mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 40
          }}
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: sidebarWidth,
        background: 'var(--bg-secondary)',
        borderRight: isMobile ? 'none' : '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s ease',
        flexShrink: 0,
        position: isMobile ? 'fixed' : 'relative',
        left: isMobile ? (mobileMenuOpen ? '0' : '-100%') : '0',
        top: 0,
        bottom: 0,
        zIndex: 50,
        boxShadow: isMobile && mobileMenuOpen ? '0 0 20px rgba(0,0,0,0.5)' : 'none'
      }}>
        <div style={{
          padding: '20px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarCollapsed && !isMobile ? 'center' : 'flex-start',
          gap: '12px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'var(--gradient-gold)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <TrendingUp size={24} color="#0a0a0f" />
          </div>
          {(!sidebarCollapsed || isMobile) && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{
                fontSize: '18px',
                fontWeight: 700,
                color: 'var(--accent-gold)',
                fontFamily: 'Space Grotesk, sans-serif',
                whiteSpace: 'nowrap'
              }}>
                Forex AI Pro
              </div>
              <div style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                whiteSpace: 'nowrap'
              }}>
                Smart Trading
              </div>
            </div>
          )}

          {/* Mobile Close Button */}
          {isMobile && (
            <button
              onClick={() => setMobileMenuOpen(false)}
              style={{
                marginLeft: 'auto',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={24} />
            </button>
          )}
        </div>

        {/* Desktop Toggle Button */}
        {!isMobile && (
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            style={{
              position: 'absolute',
              left: sidebarCollapsed ? '60px' : '240px',
              top: '80px',
              width: '24px',
              height: '24px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10,
              transition: 'left 0.3s ease'
            }}
          >
            {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}

        <nav style={{
          flex: 1,
          padding: '20px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={() => isMobile && setMobileMenuOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: sidebarCollapsed && !isMobile ? '0' : '12px',
                padding: sidebarCollapsed && !isMobile ? '12px 0' : '12px 20px',
                margin: '0 10px',
                borderRadius: '8px',
                textDecoration: 'none',
                color: isActive ? '#0a0a0f' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-gold)' : 'transparent',
                transition: 'all 0.2s ease',
                justifyContent: sidebarCollapsed && !isMobile ? 'center' : 'flex-start'
              })}
            >
              <item.icon size={20} />
              {(!sidebarCollapsed || isMobile) && (
                <span style={{ fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  {item.label}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={{
          padding: '20px',
          borderTop: '1px solid var(--border-color)'
        }}>
          {/* Theme Toggle - Added here */}
          <div style={{
            marginBottom: '12px',
            display: 'flex',
            justifyContent: sidebarCollapsed && !isMobile ? 'center' : 'flex-start'
          }}>
            <ThemeToggle />
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px',
            justifyContent: sidebarCollapsed && !isMobile ? 'center' : 'flex-start'
          }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--accent-gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              fontWeight: 600,
              color: '#0a0a0f',
              flexShrink: 0
            }}>
              {user?.name?.charAt(0) || 'U'}
            </div>
            {(!sidebarCollapsed || isMobile) && (
              <div style={{ overflow: 'hidden' }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap'
                }}>
                  {user?.name || 'User'}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap'
                }}>
                  {user?.email || ''}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: sidebarCollapsed && !isMobile ? '0' : '8px',
              width: '100%',
              padding: '10px',
              background: 'transparent',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '14px',
              justifyContent: sidebarCollapsed && !isMobile ? 'center' : 'center',
              transition: 'all 0.2s ease'
            }}
          >
            <LogOut size={18} />
            {(!sidebarCollapsed || isMobile) && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        width: '100%'
      }}>
        {/* Header */}
        <header style={{
          padding: isMobile ? '15px 20px' : '20px 24px',
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            {/* Mobile Menu Button */}
            {isMobile && (
              <button
                onClick={() => setMobileMenuOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  padding: '5px'
                }}
              >
                <Menu size={24} />
              </button>
            )}
            <h1 style={{
              margin: 0,
              fontSize: isMobile ? '20px' : '24px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              fontFamily: 'Space Grotesk, sans-serif'
            }}>
              Trading Dashboard
            </h1>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            {/* Theme Toggle - Added to header for mobile */}
            {isMobile && <ThemeToggle />}
            <div style={{
              padding: isMobile ? '6px 12px' : '8px 16px',
              background: 'var(--bg-primary)',
              borderRadius: '20px',
              border: '1px solid var(--border-color)',
              fontSize: isMobile ? '12px' : '14px',
              color: 'var(--text-secondary)'
            }}>
              <span style={{ color: 'var(--accent-gold)' }}>●</span> Live
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div style={{
          flex: 1,
          padding: isMobile ? '15px' : '24px',
          overflow: 'auto',
          background: 'var(--bg-primary)'
        }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
