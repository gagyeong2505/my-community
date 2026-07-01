import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePosts } from '../hooks/usePosts';
import { useAuthContext } from '../App';
import Header from '../components/common/Header';
import PostCard from '../components/ui/PostCard';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/ui/Button';

function Home() {
  const { user } = useAuthContext();
  const { posts, loading, error, fetchPosts } = usePosts();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <>
      <Header />
      <main className="page-wrapper">
        <div className="container">
          {/* Hero */}
          <section className="hero">
            <h1 className="hero-title">🌿 핸드메이드갤러리</h1>
            <p className="hero-sub">손으로 만든 것들을 나누는 따뜻한 커뮤니티</p>
            <div className="hero-actions">
              <Button variant="accent" size="lg" onClick={() => navigate('/write')}>
                ✏️ 글쓰기
              </Button>
              <Button variant="outline" size="lg" onClick={fetchPosts}>
                🔄 새로고침
              </Button>
            </div>
          </section>

          {/* 게시글 갤러리 */}
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-text)' }}>
                최근 이야기 {!loading && posts.length > 0 && <span style={{ color: 'var(--color-accent)', fontSize: 16 }}>({posts.length})</span>}
              </h2>
            </div>

            {loading && (
              <div className="center-message">
                <span style={{ fontSize: 32, marginRight: 12 }}>🌿</span> 불러오는 중...
              </div>
            )}

            {error && (
              <div className="error-msg" style={{ textAlign: 'center', padding: '20px' }}>
                데이터를 불러오지 못했습니다. 새로고침 해주세요.
              </div>
            )}

            {!loading && !error && posts.length === 0 && (
              <EmptyState />
            )}

            {!loading && posts.length > 0 && (
              <div className="post-grid">
                {posts.map(post => (
                  <PostCard key={post.id} post={post} userId={user?.id} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

export default Home;
