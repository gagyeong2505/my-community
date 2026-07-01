import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuthContext } from '../App';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import PostCard from '../components/ui/PostCard';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import EmptyState from '../components/common/EmptyState';

function MyPage() {
  const { user } = useAuthContext();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const avatarRef = useRef();

  const [profile, setProfile] = useState(null);
  const [myPosts, setMyPosts] = useState([]);
  const [nickname, setNickname] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: prof }, { data: posts }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('posts')
          .select('*, profiles(nickname, avatar_url), post_likes(id, user_id)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
      ]);
      if (prof) { setProfile(prof); setNickname(prof.nickname || ''); }
      setMyPosts(posts || []);
      setLoading(false);
    })();
  }, [user]);

  const handleSave = async () => {
    if (!nickname.trim()) return;
    setSaving(true);
    setMsg(null);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ nickname: nickname.trim(), updated_at: new Date().toISOString() })
        .eq('id', user.id);
      if (error) throw error;
      setProfile(p => ({ ...p, nickname: nickname.trim() }));
      setMsg({ type: 'success', text: '프로필이 저장되었습니다!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const ext = file.name.split('.').pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (uploadErr) throw uploadErr;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const { error: updateErr } = await supabase
        .from('profiles')
        .update({ avatar_url: data.publicUrl, updated_at: new Date().toISOString() })
        .eq('id', user.id);
      if (updateErr) throw updateErr;
      setProfile(p => ({ ...p, avatar_url: data.publicUrl }));
      setMsg({ type: 'success', text: '프로필 사진이 변경되었습니다!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  const initial = (profile?.nickname || '?').charAt(0).toUpperCase();

  if (loading) {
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
        <div className="container" style={{ maxWidth: 860 }}>

          {/* 프로필 카드 */}
          <div className="mypage-profile-card">
            {/* 아바타 */}
            <div className="mypage-avatar-wrap" onClick={() => avatarRef.current.click()}>
              <input ref={avatarRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.nickname} className="avatar avatar-xl" />
              ) : (
                <div className="avatar avatar-xl">{initial}</div>
              )}
            </div>

            {/* 정보 */}
            <div className="mypage-info">
              <p className="mypage-email">{user?.email}</p>

              {msg && (
                <div className={msg.type === 'success' ? 'success-msg' : 'error-msg'}>
                  {msg.text}
                </div>
              )}

              <Input
                label="닉네임"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                placeholder="닉네임 입력"
              />

              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <Button variant="accent" isDisabled={saving} onClick={handleSave}>
                  {saving ? '저장 중...' : '💾 저장'}
                </Button>
                <Button variant="outline" onClick={signOut}>
                  🚪 로그아웃
                </Button>
              </div>
            </div>
          </div>

          {/* 내 게시글 */}
          <div>
            <h2 className="mypage-section-title">✏️ 내가 쓴 글 ({myPosts.length})</h2>

            {myPosts.length === 0 ? (
              <EmptyState
                title="아직 작성한 글이 없어요"
                sub="첫 번째 이야기를 남겨보세요!"
              />
            ) : (
              <div className="post-grid">
                {myPosts.map(post => (
                  <PostCard key={post.id} post={post} userId={user?.id} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

export default MyPage;
