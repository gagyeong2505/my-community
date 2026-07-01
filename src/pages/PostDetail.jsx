import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePosts } from '../hooks/usePosts';
import { useLikes } from '../hooks/useLikes';
import { useAuthContext } from '../App';
import Header from '../components/common/Header';
import Button from '../components/ui/Button';

function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { fetchPostById, deletePost } = usePosts();
  const { toggleLike } = useLikes();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await fetchPostById(id);
      if (!data) { navigate('/'); return; }
      setPost(data);
      setLikeCount(data.post_likes?.length ?? 0);
      setIsLiked(data.post_likes?.some(l => l.user_id === user?.id) ?? false);
      setLoading(false);
    })();
  }, [id]);

  const handleLike = async () => {
    const prev = isLiked;
    setIsLiked(!prev);
    setLikeCount(c => prev ? c - 1 : c + 1);
    try {
      await toggleLike(id, user.id, prev);
    } catch {
      setIsLiked(prev);
      setLikeCount(c => prev ? c + 1 : c - 1);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('정말 삭제하시겠어요?')) return;
    setDeleting(true);
    try {
      await deletePost(id);
      navigate('/');
    } catch {
      alert('삭제에 실패했습니다.');
      setDeleting(false);
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  if (loading) {
    return (
      <>
        <Header />
        <div className="center-message page-wrapper">불러오는 중...</div>
      </>
    );
  }

  const isOwner = user?.id === post.user_id;
  const nickname = post.profiles?.nickname || '익명';
  const initial = nickname.charAt(0).toUpperCase();

  return (
    <>
      <Header />
      <main className="page-wrapper">
        <div className="container" style={{ maxWidth: 760 }}>

          {/* 뒤로가기 */}
          <button
            onClick={() => navigate('/')}
            style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 24, color: 'var(--color-text-sub)', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer' }}
          >
            ← 목록으로
          </button>

          <div className="card" style={{ padding: '36px' }}>
            {post.image_url && (
              <img src={post.image_url} alt={post.title} className="detail-image" />
            )}

            <h1 className="detail-title">{post.title}</h1>

            {/* 작성자 정보 */}
            <div className="detail-meta">
              <div className="avatar avatar-md" style={{ background: 'var(--color-primary)' }}>
                {post.profiles?.avatar_url ? (
                  <img src={post.profiles.avatar_url} alt={nickname} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                ) : initial}
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 15 }}>{nickname}</p>
                <p style={{ fontSize: 13, color: 'var(--color-text-sub)' }}>{formatDate(post.created_at)}</p>
              </div>
            </div>

            {/* 본문 */}
            <div className="detail-content">{post.content}</div>

            {/* 액션 버튼 */}
            <div className="detail-actions">
              <button
                className={`detail-like${isLiked ? ' liked' : ''}`}
                onClick={handleLike}
              >
                {isLiked ? '❤️' : '🤍'} {likeCount}
              </button>

              {isOwner && (
                <>
                  <Button variant="outline" size="sm" onClick={() => navigate(`/edit/${id}`)}>
                    ✏️ 수정
                  </Button>
                  <Button variant="danger" size="sm" isDisabled={deleting} onClick={handleDelete}>
                    {deleting ? '삭제 중...' : '🗑️ 삭제'}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default PostDetail;
