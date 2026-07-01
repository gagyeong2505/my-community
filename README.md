# 🌿 핸드메이드갤러리 커뮤니티

> 손으로 만든 것들을 나누는 따뜻한 커뮤니티 — Handmade Gallery Community

## 프로젝트 소개

카드 갤러리형 커뮤니티 웹사이트입니다. 사용자가 회원가입 후 게시글을 작성하고, 사진을 첨부하며, 다른 사람의 게시글에 좋아요를 누를 수 있습니다.

## 기술 스택

- **Frontend**: React 19 + Vite 8
- **라우터**: React Router DOM 7 (HashRouter)
- **데이터베이스/인증**: Supabase (Auth + PostgreSQL + Storage)
- **디자인 시스템**: HANRORO ColorSystem (Lime Green `#7ED84B` + Coral Red `#E8583A`)
- **폰트**: Pretendard
- **배포**: GitHub Pages + GitHub Actions

## 실행 방법

```bash
npm install
npm run dev
```

## 환경 변수 설정

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Supabase 설정

### 1. 테이블 생성 (SQL Editor)

```sql
CREATE TABLE profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  nickname text NOT NULL DEFAULT '익명',
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION handle_new_user() RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, nickname, avatar_url)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nickname', '익명'), NULL);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

CREATE TABLE posts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL, content text, image_url text,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "posts_select" ON posts FOR SELECT TO authenticated USING (true);
CREATE POLICY "posts_insert" ON posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "posts_update" ON posts FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "posts_delete" ON posts FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE post_likes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(post_id, user_id)
);
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "likes_select" ON post_likes FOR SELECT TO authenticated USING (true);
CREATE POLICY "likes_insert" ON post_likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "likes_delete" ON post_likes FOR DELETE TO authenticated USING (auth.uid() = user_id);
```

### 2. Storage 버킷 생성 (Public)

- `post-images` — 게시글 첨부 이미지
- `avatars` — 프로필 이미지

### 3. GitHub Secrets 설정 (배포용)

GitHub 저장소 → Settings → Secrets and variables → Actions
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 주요 기능

- 회원가입 / 로그인 / 로그아웃
- 게시글 작성 / 수정 / 삭제 (본인만)
- 이미지 첨부 (Supabase Storage)
- 카드 갤러리 목록 (반응형 4→2→1열)
- 좋아요 토글
- 마이페이지 (프로필 수정 + 내 게시글)

## 배포 URL

https://gagyeong2505.github.io/my-community/
