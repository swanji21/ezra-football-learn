# 에스라 축구 학습 (EZRA 학습)

FIFA 축구 언어 사전 · 축구 경기 규칙 2026/27 · 8인제 축구 가이드를 하나로 묶은 학습 웹앱(PWA).
전술판 그림과 퀴즈로 익히고, 학습 기록은 기기와 계정에 저장되어 폰↔컴퓨터에서 이어 볼 수 있습니다.

- 배포 주소: https://ezra-football-learn.vercel.app
- 저장소: https://github.com/swanji21/ezra-football-learn
- 요청서: [docs/CLAUDE_CODE_요청서.md](docs/CLAUDE_CODE_요청서.md)

## 화면

| 주소 | 내용 |
|---|---|
| `/` | 홈: 오늘 학습·연속 학습일, 이어보기, 모듈별 진도 |
| `/fifa`, `/fifa/:id` | FIFA 축구 언어 사전(용어 112개) |
| `/laws`, `/laws/:id` | 경기 규칙 2026/27(변경 13 · 조항 17 · 반칙 4 · 용어 63) |
| `/8v8`, `/8v8/:id` | 8인제 가이드(규칙 13 · 골키퍼 6 · 코칭 4 · 대형 4) |
| `/me` | 내 학습: 학습 달력, 모듈별 통계, 오답 노트 |
| `/login` | Google · 이메일 로그인 |

## 개발

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 기록 병합 규칙 테스트 + 그림이 원본과 같은지 비교
npm run build      # 폰트 추리기(prebuild) → 타입 검사 → 빌드(dist)
npm run preview    # 빌드본 실행(서비스 워커·오프라인 확인용)
```

`.env.local`에 Firebase 웹 설정을 둡니다(`.env.example` 참고, 커밋하지 않음).
EZRA Football Manager와 같은 Firebase 프로젝트 `ezra-fm`을 씁니다.

## 구조

- `src/content/*.ts` — 콘텐츠 데이터(항목 id는 영구). 원본 HTML(`reference/`)에서 한 번 옮겨 왔습니다.
- `src/diagrams/*.ts` — 전술판 그림(원본 좌표 그대로). `npm run check`로 원본과 비교합니다.
- `src/lib/progress/` — 학습 기록: `model.ts`(모양·병합 규칙), `store.ts`(기기 저장 ↔ Firestore 동기화)
- `src/lib/auth.ts`, `firebase.ts` — 로그인(Firebase는 첫 화면 뒤 따로 불러옴)
- `src/lib/speak.ts` — 영어 이름 발음 듣기(기기 내장 음성, `speakable()`이 화면 표기를 읽을 말로 다듬음)
- `scripts/build-fonts.mjs` — 앱에서 쓰는 글자만 담은 폰트(woff2) 생성, 빌드 때 자동 실행
- `scripts/make-icons.mjs` — `assets/logo-source.webp`로 아이콘 전부 생성(`npm run icons`)
- `firestore.rules` — Firestore 보안 규칙(Firebase 콘솔에 게시)

학습 기록은 `users/{uid}/progress/{fifa|laws|eight}` 문서에 저장되고, 로그인 전에는 기기(localStorage)에 저장됩니다.
로그인하면 기기 기록과 계정 기록을 합칩니다(학습 항목·날짜는 합치기, 마지막 위치는 최근 것, 퀴즈는 더 많이 푼 쪽, 오답은 문제별 최근 것).

## 배포

`main`에 푸시하면 Vercel이 자동으로 배포합니다(프로젝트 `swanji21s-projects/ezra-football-learn`).
환경 변수 `VITE_FIREBASE_*` 6개는 Vercel 프로젝트에 등록되어 있습니다.
자동 배포가 안 되면 빈 커밋으로 다시 푸시합니다.

```bash
git commit --allow-empty -m "재배포" && git push
```

## Firebase 콘솔에서 할 일 (ezra-fm 프로젝트)

1. **Firestore → 규칙**: `firestore.rules` 내용을 붙여 넣고 게시(학습 기록 저장 허용).
2. **Authentication → 로그인 방법**: 이메일/비밀번호 사용 설정.
3. **Authentication → 설정 → 승인된 도메인**: `ezra-football-learn.vercel.app` 추가.
