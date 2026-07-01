import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePosts } from '../hooks/usePosts';
import { useAuthContext } from '../App';
import Header from '../components/common/Header';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { fetchPostById, updatePost } = usePosts();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    (async () => {
      const post = await fetchPostById(id);
      if (!post) { navigate('/'); return; }
      if (post.user_id !== user?.id) { navigate('/'); return; }
      setTitle(post.title);
      setContent(post.content || '');
      setExistingImageUrl(post.image_url);
      setPreview(post.image_url);
      setFetching(false);
    })();
  }, [id, user]);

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
      await updatePost({ id, title: title.trim(), content: content.trim(), imageFile, userId: user.id, existingImageUrl });
      navigate(`/posts/${id}`);
    } catch (err) {
      setError(err.message || '수정에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <>
        <Header />
        <div className="center-message page-wrapper">불러오는 중...</div>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="page-wrapper">
        <div className="container" style={{ maxWidth: 720 }}>
          <div className="write-card">
            <h1 className="write-title">✏️ 게시글 수정</h1>

            {error && <div className="error-msg">{error}</div>}

            <form onSubmit={handleSubmit}>
              <Input label="제목" value={title} onChange={e => setTitle(e.target.value)} placeholder="제목" isRequired />
              <Input label="내용" value={content} onChange={e => setContent(e.target.value)} placeholder="내용" isMultiline rows={8} />

              <div className="form-group">
                <label className="form-label">사진</label>
                <div className="upload-zone" onClick={() => fileRef.current.click()}>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} />
                  {preview ? (
                    <img src={preview} alt="미리보기" className="image-preview" />
                  ) : (
                    <div>
                      <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
                      <label className="upload-label">클릭하여 사진 변경</label>
                    </div>
                  )}
                </div>
                {preview && (
                  <button
                    type="button"
                    onClick={() => { setImageFile(null); setPreview(null); setExistingImageUrl(null); }}
                    style={{ fontSize: 13, color: 'var(--color-accent)', marginTop: 6, background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    × 사진 제거
                  </button>
                )}
              </div>

              <div className="form-actions">
                <Button type="button" variant="outline" onClick={() => navigate(`/posts/${id}`)}>취소</Button>
                <Button type="submit" variant="accent" isDisabled={loading}>
                  {loading ? '저장 중...' : '수정 완료'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}

export default EditPost;
