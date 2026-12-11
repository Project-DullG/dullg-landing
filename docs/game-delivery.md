# 게임 첫 화면 자산

- **벽꿍:** 타이틀과 첫 장면은 원본 해상도의 WebP, 투명 이펙트는 무손실 WebP입니다. PNG와 폰트, 게임 규칙은 보존합니다. 새 게임 빌드를 복사한 뒤 저장소 루트에서 `node scripts/tune-game-delivery.mjs --wallbreak`를 실행합니다. 대상 파일명이 바뀌면 스크립트가 멈추므로 새 빌드의 자산 목록부터 확인합니다.
- **울릉마블:** 소개 페이지의 한 차례 체험 지도만 화면 가까이 왔을 때 불러옵니다. `#try` 바로가기, 키보드 버튼과 IntersectionObserver가 없는 브라우저도 지원합니다. 실제 게임판, 영상 조작, 저장 방식은 바꾸지 않습니다. `import-ulleung-marble.py`가 반입 후 이 최적화와 파일 해시를 반영합니다.
- **회귀 검사:** `npm run build` 후 `node scripts/test-site.mjs`를 실행합니다. `SITE_BROWSER_SMOKE=1`이면 로컬 빌드에서 모바일 크기의 문의 접수(가상 응답), 게임 시작과 체험, 자바스크립트 없는 메일 안내도 확인합니다. 시스템 Edge를 쓰려면 `PW_CHANNEL=msedge`를 함께 설정합니다. 이 시험은 실제 고객 문의나 메일을 만들지 않습니다.
