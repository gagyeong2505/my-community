import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

function Signup() {
  const { signUp, loading, error } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    const ok = await signUp(email, password, nickname.trim());
    if (ok) setSuccess(true);
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>가입 완료!</h2>
          <p style={{ color: 'var(--color-text-sub)', marginBottom: 28, fontSize: 14 }}>
            이메일 확인 후 로그인해 주세요.
          </p>
          <Button variant="accent" isFullWidth onClick={() => navigate('/login')}>
            로그인하러 가기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🌿 핸드메이드갤러리</div>
        <p className="auth-subtitle">새 계정을 만들어 커뮤니티에 참여하세요</p>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit}>
          <Input
            label="닉네임"
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            placeholder="커뮤니티에서 사용할 이름"
            isRequired
          />
          <Input
            label="이메일"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            isRequired
          />
          <Input
            label="비밀번호"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="6자 이상 입력하세요"
            isRequired
          />
          <Button type="submit" variant="primary" isFullWidth isDisabled={loading}>
            {loading ? '가입 중...' : '회원가입'}
          </Button>
        </form>

        <div className="auth-footer">
          이미 계정이 있으신가요? <Link to="/login">로그인</Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;
