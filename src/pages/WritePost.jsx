import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePosts } from '../hooks/usePosts';
import { useAuthContext } from '../App';
import Header from '../components/common/Header';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

function WritePost() {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { createPost } = usePosts();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) { setError('제목을 입력해 주세요.'); return; }
    setLoading(true);
    setError(null);
    try {
      await createPost({ title: title.trim(), content: content.trim(), imageFile, userId: user.id });
      navigate('/');
    } catch (err) {
      setError(err.message || '게시글 작성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="page-wrapper">
        <div className="container" style={{ maxWidth: 720 }}>
          <div className="write-card">
            <h1 className="write-title">✏️ 새 글 쓰기</h1>

            {error && <div className="error-msg">{error}</div>}

            <form onSubmit={handleSubmit}>
              <Input
                label="제목"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="어떤 이야기를 나누고 싶으신가요?"
                isRequired
              />
              <Input
                label="내용"
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="자유롭게 이야기해 주세요 :)"
                isMultiline
                rows={8}
              />

              {/* 이미지 업로드 */}
              <div className="form-group">
                <label className="form-label">사진 첨부</label>
                <div className="upload-zone" onClick={() => fileRef.current.click()}>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} />
                  {preview ? (
                    <img src={preview} alt="미리보기" className="image-preview" />
                  ) : (
                    <div>
                      <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
                      <label className="upload-label">클릭하여 사진 업로드</label>
                      <p style={{ fontSize: 12, color: '#bbb', marginTop: 4 }}>JPG, PNG, GIF 지원</p>
                    </div>
                  )}
                </div>
                {preview && (
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setPreview(null); }}
                    style={{ fontSize: 13, color: 'var(--color-accent)', marginTop: 6, background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    × 사진 제거
                  </button>
                )}
              </div>

              <div className="form-actions">
                <Button type="button" variant="outline" onClick={() => navigate('/')}>취소</Button>
                <Button type="submit" variant="accent" isDisabled={loading}>
                  {loading ? '업로드 중...' : '게시하기'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}

export default WritePost;
