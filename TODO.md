# 커뮤니티 웹사이트 (my-community) 작업 계획

> 디자인 컨셉: **Handmade Gallery Community**  
> 컬러 시스템: HANRORO ColorSystem — Lime Green `#7ED84B` + Coral Red `#E8583A`  
> 기술 스택: React + Vite + Supabase

---

## Phase 1. 프로젝트 초기 세팅

- [ ] `lecture1/_template_settings/template-setup` 복사 → `my-community`
- [ ] `package.json` name 필드 → `my-community`로 수정
- [ ] `.env` 파일 생성 (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
- [ ] `.env.example` 파일 생성
- [ ] 개발 서버 동작 확인 (`timeout 10 npm run dev`)
- [ ] Supabase 클라이언트 파일 생성 (`src/lib/supabaseClient.js`)

---

## Phase 2. 폴더 및 파일 구조 구성

```
my-community/
├── src/
│   ├── components/
│   │   ├── common/        ← Header, EmptyState
│   │   └── ui/            ← PostCard, Button, Input
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Home.jsx
│   │   ├── WritePost.jsx
│   │   ├── EditPost.jsx
│   │   ├── PostDetail.jsx
│   │   └── MyPage.jsx
│   ├── hooks/             ← useAuth.js, usePosts.js, useLikes.js
│   ├── lib/
│   │   └── supabaseClient.js
│   ├── styles/
│   │   ├── global.css     ← CSS 초기화, 변수 정의
│   │   └── variables.css  ← HANRORO 컬러 CSS 변수
│   ├── App.jsx            ← React Router 라우팅 설정
│   └── main.jsx
├── TODO.md
├── README.md
├── .env
├── .env.example
└── package.json
```

- [ ] `src/components/common/` 폴더 생성 및 Header.jsx 파일 생성
- [ ] `src/components/ui/` 폴더 생성 및 PostCard.jsx, Button.jsx, Input.jsx 생성
- [ ] `src/pages/` 7개 페이지 파일 생성
- [ ] `src/hooks/` 커스텀 훅 파일 생성
- [ ] `src/styles/` 글로벌 CSS 및 변수 파일 생성

---

## Phase 3. Supabase MCP 연동 계획

- [ ] Supabase 신규 프로젝트 생성 (`my-community` 프로젝트)
- [ ] 프로젝트 URL 및 anon key 확인 → `.env`에 저장
- [ ] Supabase Auth 설정 확인 (이메일/비밀번호 인증 활성화)
- [ ] Storage 버킷 2개 생성: `post-images`, `avatars`
- [ ] Storage 버킷 공개 정책 설정

---

## Phase 4. 데이터베이스 테이블 설계

### profiles 테이블
```sql
CREATE TABLE profiles (
  id         uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  nickname   text NOT NULL,
  avatar_url text,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);
```

### posts 테이블
```sql
CREATE TABLE posts (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title      text NOT NULL,
  content    text,
  image_url  text,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);
```

### post_likes 테이블
```sql
CREATE TABLE post_likes (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id    uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  user_id    uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamp DEFAULT now(),
  UNIQUE(post_id, user_id)
);
```

- [ ] `profiles` 테이블 생성 + RLS 활성화
- [ ] `posts` 테이블 생성 + RLS 활성화
- [ ] `post_likes` 테이블 생성 + UNIQUE 제약 + RLS 활성화
- [ ] `handle_new_user` 트리거 함수 생성 (회원가입 시 자동 프로필 생성)

---

## Phase 5. RLS 정책 적용

### profiles
- [ ] SELECT: 모든 인증 사용자 조회 가능
- [ ] UPDATE: 본인 프로필만 수정 가능

### posts
- [ ] SELECT: 모든 인증 사용자 조회 가능
- [ ] INSERT: 인증 사용자만 작성 가능 (`user_id = auth.uid()`)
- [ ] UPDATE: 본인 게시글만 수정 가능
- [ ] DELETE: 본인 게시글만 삭제 가능

### post_likes
- [ ] SELECT: 모든 인증 사용자 조회 가능
- [ ] INSERT: 인증 사용자만 좋아요 가능 (`user_id = auth.uid()`)
- [ ] DELETE: 본인의 좋아요만 취소 가능

---

## Phase 6. 인증 기능 구현

- [ ] `useAuth.js` 커스텀 훅 작성
  - `signUp(email, password, nickname)`
  - `signIn(email, password)`
  - `signOut()`
  - `getUser()` (세션 유지)
- [ ] `Signup.jsx` 페이지 구현
- [ ] `Login.jsx` 페이지 구현
- [ ] `App.jsx`에 인증 라우팅 가드 적용 (비로그인 시 `/login`으로 리다이렉트)
- [ ] 로그인 상태 전역 관리 (Context API 또는 상태 전달)

---

## Phase 7. 게시글 CRUD 구현

- [ ] `usePosts.js` 커스텀 훅 작성
  - `fetchPosts()` — 전체 게시글 + 좋아요 수 조회
  - `fetchPostById(id)` — 단일 게시글 조회
  - `createPost(data)` — 게시글 작성
  - `updatePost(id, data)` — 게시글 수정
  - `deletePost(id)` — 게시글 삭제
- [ ] `Home.jsx` — 갤러리 형식 게시글 목록
- [ ] `WritePost.jsx` — 게시글 작성 폼
- [ ] `EditPost.jsx` — 게시글 수정 폼 (기존 데이터 프리필)
- [ ] `PostDetail.jsx` — 게시글 상세 + 본인 게시글 수정/삭제 버튼

---

## Phase 8. 이미지 업로드 구현

- [ ] `post-images` 버킷에 게시글 이미지 업로드
- [ ] `avatars` 버킷에 프로필 이미지 업로드
- [ ] 업로드 후 public URL → DB 저장
- [ ] 이미지 미리보기 컴포넌트 구현
- [ ] 드래그 앤 드롭 또는 클릭 업로드 UI 구현
- [ ] 이미지 없을 경우 placeholder 표시

---

## Phase 9. 좋아요 기능 구현

- [ ] `useLikes.js` 커스텀 훅 작성
  - `toggleLike(postId)` — 좋아요 추가/취소
  - `getLikeStatus(postId)` — 현재 사용자 좋아요 여부 확인
- [ ] PostCard에 좋아요 버튼 + 카운트 표시
- [ ] PostDetail에 좋아요 버튼 + 카운트 표시
- [ ] 좋아요 상태 실시간 UI 반영 (낙관적 업데이트)

---

## Phase 10. 마이페이지 구현

- [ ] `MyPage.jsx` 페이지 구현
  - 프로필 이미지 (원형, 기본 아바타 fallback)
  - 닉네임 표시 및 수정 입력
  - 이메일 표시 (수정 불가)
  - 프로필 이미지 변경 기능
  - 저장 버튼 (Supabase profiles 업데이트)
  - 내가 쓴 게시글 목록
  - 로그아웃 버튼

---

## Phase 11. 디자인 시스템 적용

### HANRORO 컬러 적용
| 역할 | 컬러 | HEX |
|------|------|-----|
| 메인 배경/Hero/버튼 배경 | Lime Green | `#7ED84B` |
| Hover/강조 | Deep Lime Green | `#5AB832` |
| CTA 버튼/좋아요/아이콘 | Coral Red | `#E8583A` |
| 카드/입력창 배경 | Pure White | `#FFFFFF` |
| 본문 텍스트 | Dark Charcoal | `#1A1A1A` |
| 보조 텍스트 | Soft Gray | `#777777` |
| 테두리 | Coral Border | `rgba(232,88,58,0.3)` |

- [ ] `variables.css` — CSS 변수 정의
- [ ] `global.css` — CSS 초기화, 기본 스타일, Pretendard 폰트 적용
- [ ] `Button.jsx` — Primary(라임), Accent(코랄), Outline, Danger 4종
- [ ] `Input.jsx` — 둥근 입력창, 코랄 focus 테두리
- [ ] `PostCard.jsx` — 둥근 카드, hover 애니메이션
- [ ] `Header.jsx` — 로고 + 네비게이션 + 모바일 메뉴
- [ ] `EmptyState.jsx` — 빈 상태 안내 컴포넌트

---

## Phase 12. 반응형 레이아웃 구현

- [ ] Desktop (md: 900px~): 게시글 카드 3~4열
- [ ] Tablet (sm: 600px~): 게시글 카드 2열
- [ ] Mobile (xs: ~600px): 게시글 카드 1열, 전체폭 버튼
- [ ] Header 모바일 햄버거 메뉴
- [ ] Hero Section 반응형 높이 조정
- [ ] 이미지 업로드 영역 모바일 최적화

---

## Phase 13. 최종 검수

### 기능
- [ ] 회원가입 / 로그인 / 로그아웃 동작 확인
- [ ] 로그인 상태 유지 (새로고침 후에도 유지)
- [ ] 비로그인 시 홈 접근 제한 확인
- [ ] 게시글 작성 / 수정 / 삭제 동작 확인
- [ ] 이미지 첨부 및 표시 확인
- [ ] 좋아요 추가 / 취소 확인
- [ ] 마이페이지 닉네임 / 프로필 이미지 수정 확인

### 디자인
- [ ] HANRORO 컬러 시스템 적용 확인
- [ ] 카드 갤러리 레이아웃 확인
- [ ] 모바일 레이아웃 정상 여부 확인
- [ ] 빈 상태(EmptyState) 표시 확인

### 코드
- [ ] 환경 변수 분리 확인 (`.env` 파일)
- [ ] 재사용 컴포넌트 분리 확인
- [ ] 에러 처리 및 로딩 상태 확인
- [ ] Supabase 로직이 hooks/lib 에 분리되었는지 확인

---

## 작업 순서 요약

```
Phase 1 (초기세팅) → Phase 2 (폴더구조) → Phase 3~5 (Supabase DB/RLS) 
→ Phase 6 (인증) → Phase 7 (게시글 CRUD) → Phase 8 (이미지)
→ Phase 9 (좋아요) → Phase 10 (마이페이지) → Phase 11~12 (디자인/반응형)
→ Phase 13 (검수)
```
