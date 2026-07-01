import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Header 컴포넌트 — 글로벌 네비게이션
 * @param {string} userId - 현재 로그인 사용자 ID [Optional]
 *
 * Example usage:
 * <Header />
 */
function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
  };

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">🌿 핸드메이드갤러리</Link>

          <nav className="nav">
            <Link to="/" className={isActive('/')}>홈</Link>
            <Link to="/write" className={isActive('/write')}>✏️ 글쓰기</Link>
            <Link to="/mypage" className={isActive('/mypage')}>마이페이지</Link>
          </nav>

          <div className="header-actions">
            <button
              className="btn btn-danger btn-sm desktop-only"
              onClick={handleSignOut}
            >
              로그아웃
            </button>
            <button className="hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="메뉴">
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu${menuOpen ? ' open' : ''}`}>
        <Link to="/" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>🏠 홈</Link>
        <Link to="/write" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>✏️ 글쓰기</Link>
        <Link to="/mypage" className="mobile-nav-link" onClick={() => setMenuOpen(false)}>👤 마이페이지</Link>
        <button
          className="mobile-nav-link"
          onClick={handleSignOut}
          style={{ textAlign: 'left', width: '100%', color: 'var(--color-accent)', fontWeight: 600, fontSize: 15 }}
        >
          🚪 로그아웃
        </button>
      </div>
    </>
  );
}

export default Header;
