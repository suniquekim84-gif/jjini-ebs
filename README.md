# 찌니 방학 EBS

찌니가 태블릿 홈 화면에 추가해 쓰는 **겨울방학 EBS 무료 강의 전용 웹페이지(PWA)** 입니다.
찌니 대시보드와는 별도 주소로 분리되어 있고, 모든 강의는 **EBS 공식 사이트(ebs.co.kr)** 로만 열립니다. (유튜브·광고 링크 없음)

- 라이브 주소: https://suniquekim84-gif.github.io/jjini-ebs/
- 검색 차단: `<meta name="robots" content="noindex, nofollow">`

## 파일 구성

| 파일 | 설명 |
|---|---|
| `index.html` | 한 화면 구성 — 오늘 요약 카드, EBS 무료 프로그램 5선, 함께 열어 보기(3학년 복습) |
| `styles.css` | 모바일 390 → 태블릿 800/1024 → 넓은 화면 반응형 스타일 |
| `app.js` | 오늘 본 편 체크·누적 횟수 저장(localStorage), 서비스 워커 등록 |
| `manifest.webmanifest` | PWA 정보(이름 `찌니 방학 EBS`, standalone, 아이콘 4종) |
| `sw.js` | 오프라인 캐시 서비스 워커 (`CACHE = 'jjini-ebs-v1'`) |
| `icons/` | `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` |
| `assets/fonts/` | NanumSquareRound, GmarketSans (로컬 폰트 — 외부 CDN 없음) |

## 저장 키 (기기 localStorage)

- 오늘 완료 상태: `ebs_done_YYYY-MM-DD_{id}` — `'1'` 봤어요 / `'0'` 아직 (기기 날짜 기준)
- 누적 시청 횟수: `ebs_count_{id}` — 체크할 때 +1, 체크를 풀면 -1 (0 아래로 내려가지 않음)

프로그램 id: `whycard`, `3kingdoms`, `software`, `mit`, `winter4`, `winter3`(복습)
오늘 본 편 수(`0 / 5`)는 5선 카드만 셉니다. 복습 카드는 따로 체크·누적됩니다.

## 프로그램 링크 (전부 EBS 공식)

- 최고다! 호기심딱지 — https://home.ebs.co.kr/whycard/main
- 한자로 통하는 삼국지 — https://home.ebs.co.kr/3kingdoms/main
- 헬로! EBS 소프트웨어! — https://mid.ebs.co.kr/pleasure/course/view?courseId=10021654
- 매직 아이스크림 트럭 — https://home.ebs.co.kr/mit/main
- EBS 초등 겨울방학생활 4학년 — https://primary.ebs.co.kr/course/view?courseId=100007142
- 겨울방학생활 3학년 (복습) — https://primary.ebs.co.kr/course/view?courseId=100007141
- EBS 로그인 — https://sso.ebs.co.kr/auth/login

## 수정·배포 방법

1. 파일을 고치면 `sw.js` 의 `CACHE` 이름을 올립니다 (예: `jjini-ebs-v2`). 그래야 태블릿 캐시가 새 파일로 바뀝니다.
2. GitHub 웹 업로드: `https://github.com/suniquekim84-gif/jjini-ebs/upload/main` (하위 폴더는 `/upload/main/icons`, `/upload/main/assets/fonts`).
3. 1~2분 뒤 `https://suniquekim84-gif.github.io/jjini-ebs/` 에서 확인합니다.

> 개인정보 규칙: 아이 이름은 애칭 `찌니`만 사용하고, 실명·연락처·계정 정보는 넣지 않습니다.
