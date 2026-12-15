# kiwiiyum

kiwiiyum (music producer) 아케이드 게임 컨셉 포트폴리오 사이트

- 조작: ← → 이동 / ↑ ↓ 사다리 / ↓ 몸 숙이기·파이프 들어가기 / SPACE 점프 / ↓+SPACE 발판 아래로 / M 소리 on-off
- 키보드 전용 (터치 조작 없음)
- 실행: `index.html` 을 브라우저로 열면 됩니다 (빌드 과정 없음)
- 파이프로 내려가면 새 맵(ABOUT / PORTFOLIO / CONTACT / ???)으로 이동합니다
- 맵 구성: `js/world.js` (main = 첫 화면, 섹션 맵은 `defineSection`)
- 파이프 색(구역별): `js/world.js` 의 `pipe(...)` 색 인자
- 캐릭터: `js/player.js`
