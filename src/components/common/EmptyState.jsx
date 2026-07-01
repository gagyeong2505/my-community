import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';

/**
 * EmptyState 컴포넌트 — 데이터 없을 때 안내
 * @param {string} icon - 이모지 아이콘 [Optional, 기본값: '🌿']
 * @param {string} title - 제목 [Optional]
 * @param {string} sub - 부제목 [Optional]
 * @param {boolean} showAction - 글쓰기 버튼 표시 여부 [Optional, 기본값: true]
 *
 * Example usage:
 * <EmptyState title="아직 게시글이 없어요" sub="첫 번째 이야기를 남겨보세요!" />
 */
function EmptyState({ icon = '🌿', title = '아직 올라온 글이 없어요', sub = '첫 번째 이야기를 남겨보세요!', showAction = true }) {
  const navigate = useNavigate();

  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <p className="empty-title">{title}</p>
      <p className="empty-sub">{sub}</p>
      {showAction && (
        <Button variant="accent" onClick={() => navigate('/write')}>
          ✏️ 첫 글 쓰기
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
