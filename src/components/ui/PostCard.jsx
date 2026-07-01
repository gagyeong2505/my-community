import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLikes } from '../../hooks/useLikes';

/**
 * PostCard 컴포넌트 — 게시글 갤러리 카드
 * @param {object} post - 게시글 데이터 (profiles, post_likes 포함) [Required]
 * @param {string} userId - 현재 로그인 사용자 ID [Required]
 *
 * Example usage:
 * <PostCard post={post} userId={user.id} />
 */
function PostCard({ post, userId }) {
  const navigate = useNavigate();
  const { toggleLike } = useLikes();

  const initialLiked = post.post_likes?.some(l => l.user_id === userId) ?? false;
  const initialCount = post.post_likes?.length ?? 0;

  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialCount);

  const handleLike = async (e) => {
    e.stopPropagation();
    const prev = isLiked;
    setIsLiked(!prev);
    setLikeCount(c => prev ? c - 1 : c + 1);
    try {
      await toggleLike(post.id, userId, prev);
    } catch {
      setIsLiked(prev);
      setLikeCount(c => prev ? c + 1 : c - 1);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return '방금 전';
    if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}일 전`;
    return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  const nickname = post.profiles?.nickname || '익명';
  const initial = nickname.charAt(0).toUpperCase();

  return (
    <div className="post-card" onClick={() => navigate(`/posts/${post.id}`)}>
      {post.image_url ? (
        <img src={post.image_url} alt={post.title} className="post-card-image" />
      ) : (
        <div className="post-card-image-placeholder">🌿</div>
      )}

      <div className="post-card-body">
        <p className="post-card-title">{post.title}</p>
        {post.content && <p className="post-card-content">{post.content}</p>}

        <div className="post-card-footer">
          <div className="post-card-author">
            <div className="avatar avatar-sm" style={{ background: 'var(--color-primary)' }}>
              {post.profiles?.avatar_url ? (
                <img src={post.profiles.avatar_url} alt={nickname} className="avatar avatar-sm" />
              ) : (
                initial
              )}
            </div>
            <span>{nickname}</span>
            <span style={{ color: '#ccc' }}>·</span>
            <span>{formatDate(post.created_at)}</span>
          </div>

          <button className={`like-btn${isLiked ? ' liked' : ''}`} onClick={handleLike}>
            {isLiked ? '❤️' : '🤍'} {likeCount}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PostCard;
