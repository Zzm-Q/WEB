import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks';
import { getImageUrl } from '../../utils/image';
import './layout.css';

const navItems = [
  { path: '/', label: '首页' },
  { path: '/plants', label: '植物管理' },
  { path: '/care', label: '养护计划' },
  { path: '/forum', label: '植物社区' },
  { path: '/devices', label: '设备管理' },
  { path: '/ai', label: 'AI 助手' },
];

const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuth } = useAuth() as any;
  const currentPath = '/' + location.pathname.split('/')[1];
  const lastScroll = React.useRef(0);
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (y < 60) { setVisible(true); }
      else if (y > lastScroll.current + 10) { setVisible(false); }
      else if (y < lastScroll.current - 5) { setVisible(true); }
      lastScroll.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="layout">
      <header className={`topbar ${visible ? 'topbar-visible' : 'topbar-hidden'}`}>
        <div className="topbar-inner">
          <div className="topbar-brand" onClick={() => navigate('/')}>
            <span className="brand-text">Greenly</span>
          </div>
          <nav className="topbar-nav">
            {navItems.map(item => (
              <a
                key={item.path}
                className={`nav-link ${currentPath === item.path ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="topbar-user">
            {isAuth ? (
              <div className="user-badge" onClick={() => navigate('/user')}>
                  {user?.avatar ? (
                    <img src={getImageUrl(user.avatar)} alt="" className="user-avatar" />
                  ) : (
                    <span className="user-avatar-placeholder">👤</span>
                  )}
                  <span className="user-name">{user?.name}</span>
                </div>
            ) : (
              <span className="user-login-btn" onClick={() => navigate('/')}>登录</span>
            )}
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span>Greenly — 智能植物养护助手</span>
          </div>
          <div className="footer-links">
            <span onClick={() => navigate('/encyclopedia')}>植物百科</span>
            <span onClick={() => navigate('/stats')}>养护统计</span>
            <span onClick={() => navigate('/ai/settings')}>AI 设置</span>
          </div>
          <div className="footer-copy">© 2026 Greenly. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
};

export const BlankLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;
export { Layout };
