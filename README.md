# 🏠 통합 포털 홈 (leedongx3-commits.github.io)

북마크 하나로 모든 웹앱과 대시보드로 바로 들어가는 **개인 시작 페이지**입니다.
서버 없이 GitHub Pages 무료 호스팅(사용자 사이트 저장소)으로 동작하며, 서버비는 0원입니다.

- **포털 주소**: https://leedongx3-commits.github.io/
- **저장소**: https://github.com/leedongx3-commits/leedongx3-commits.github.io

> ⚠️ 공개 저장소입니다. 개인정보·실명·계좌·비밀키는 담지 않았습니다.
> 빠른 메모와 북마크 링크는 서버로 보내지지 않고 그 브라우저의 `localStorage`에만 저장됩니다.

## 화면 구성

| 구역 | 내용 |
|---|---|
| 오늘의 시장 미니 티커 | 같은 오리진의 `/kr-stock-brief/data/latest.json`을 읽어 코스피·코스닥·원/달러·외국인/기관 수급(코스피)을 표시. 실패하면 조용히 숨김 |
| 내 웹앱 6개 | 🤖 AI 비서실 · 🗂 내 보드 · 📊 한국 주식 시황·수급 대시보드 · 🧾 엔젤투자 절세 계산기 · 💼 연금·담보비율 시뮬레이터 · ✨ Grok 스튜디오 바로가기 |
| 빠른 메모 | 자동 저장 textarea (입력 후 0.3초 디바운스, 두 번 눌러 지우기) |
| 북마크 링크 | 이름·주소를 추가해 새 탭으로 열기, 삭제, 최대 30개 |

- PC·모바일 반응형, 라이트/다크 모드(OS 설정 자동 인식 + 우측 상단 토글)
- 서드파티 라이브러리·빌드 도구 없음 (바닐라 HTML/CSS/JS)

## 연결된 웹앱

| 앱 | 주소 |
|---|---|
| AI 비서실 | https://leedongx3-commits.github.io/ai-office-web/ |
| 내 보드 | https://leedongx3-commits.github.io/my-boards-web/ |
| 한국 주식 시황·수급 대시보드 | https://leedongx3-commits.github.io/kr-stock-brief/ |
| 🧾 엔젤투자 절세 계산기 | https://leedongx3-commits.github.io/angel-tax-web/ |
| 연금·담보비율 시뮬레이터 | https://leedongx3-commits.github.io/pension-sim-web/ |
| Grok 스튜디오 (이미지·사진 수정·영상) | https://leedongx3-commits.github.io/grok-video-web/ |

## 파일 구성

```
index.html   화면 골격
styles.css   반응형 · 라이트/다크 테마
app.js       티커 fetch · 메모/북마크(localStorage) · 테마
.nojekyll    Jekyll 처리 건너뛰기
README.md
```

## 로컬에서 열기

```bash
python3 -m http.server 8080
# http://localhost:8080
```

티커 데이터는 루트 기준 `/kr-stock-brief/data/latest.json` 경로를 읽으므로, 로컬에서는 해당 경로에 파일이 없으면 티커만 조용히 숨겨집니다.
