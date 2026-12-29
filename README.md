# 💜 BTS WORLD TOUR 'ARIRANG' — 오늘의 방탄 포토북

X(트위터) `@bts_bighit` 계정이 각 공연이 끝난 뒤 올린 **`[#오늘의방탄]` 투어 단체사진**을
책장 넘기는 웹 이북(정적 웹앱)으로 엮은 포토북입니다.

- **수록**: 2026.04.09 고양 → 2026.12.29 자카르타 · 30개 도시 · 77회 공연 · 308장(단체 컷 154 + 무대 컷 154)
- **별도 서버·빌드 없음**: `index.html` 을 열기만 하면 됩니다. (로컬 `file://` 에서도 화면은 동작 — 단, 브라우저의 `file://` 글꼴 제한으로 웹폰트 대신 시스템 글꼴로 보일 수 있음)
- **외부 라이브러리 없음**: HTML + CSS + Vanilla JS, 폰트 2개(woff2)를 `assets/fonts/` 에 내장

---

## 파일 구성

```
arirang-ebook/
├── index.html          # 화면 뼈대 (상단 바 · 책 무대 · 컨트롤 · 라이트박스)
├── styles.css          # 디자인 전체 (표지/목차/펼침면/라이트박스/모바일)
├── app.js              # 책장 넘김·라이트박스·다운로드·키보드·스와이프
├── data.js             # ★ 공연 목록 데이터 (window.ARIRANG_BOOK) — 새 공연은 여기 맨 뒤에 추가
├── posts.json          # data.js 와 같은 내용의 순수 JSON 사본
├── robots.txt          # 검색엔진 수집 차단 (Disallow: /)
├── photos/             # 공연별 사진 4장 × 77회 = 308개 (약 176MB) — 원본 고화질, '사진 저장' 용
│   └── 20260409_goyang_cut1.jpg / _cut2.jpg / _stage1.jpg / _stage2.jpg …
├── thumbs/             # 화면 표시용 썸네일 308개 (약 19.5MB, WebP — 긴 변 cut 1000px·q75 / stage 800px·q72)
│   └── 20260409_goyang_cut1.webp / _cut2.webp / _stage1.webp / _stage2.webp …
├── assets/fonts.css    # 글꼴 @font-face 선언만 담은 가벼운 CSS (약 0.4KB, assets/fonts/*.woff2 참조)
├── assets/fonts/       # BookSerif.woff2 (Noto Serif KR 부분집합) · BookSans.woff2 (Pretendard 부분집합)
└── .nojekyll           # GitHub Pages 용
```

### 사진 역할 (게시물 4장 구성)

| 게시물 순서 | 역할 키 | 내용 |
|---|---|---|
| 1번째 사진 | `cut1` | 단체 컷 ① (의상 A) — 펼침면 **왼쪽** |
| 2번째 사진 | `stage1` | 무대·공연장 컷 ① — 하단 STAGE 썸네일 |
| 3번째 사진 | `stage2` | 무대·공연장 컷 ② — 하단 STAGE 썸네일 |
| 4번째 사진 | `cut2` | 단체 컷 ② (의상 B) — 펼침면 **오른쪽** |

> 77회 게시물 모두 4장 구성(단체 2컷 + 무대 2컷)임을 확인했습니다.  
> 사진은 게시물 원본(`pbs.twimg.com … ?name=orig`)을 받아 웹용으로만 다시 압축했습니다.  
> (단체 컷: 장변 2400px·품질 87 / 무대 컷: 장변 1500px·품질 80, 원본이 더 작으면 원본 유지)

---

## 사용법

### 잠금 화면 · 검색엔진 차단
- 처음 열면 전체 화면 비밀번호 잠금이 먼저 뜨고, 비밀번호 4자리를 입력해야 책이 보입니다.
- 한 번 풀면 이 기기(브라우저 `localStorage`)에 기억되어 다음 방문부터는 바로 열립니다.
- 상단 바의 `🔒` 버튼을 누르면 기억을 지우고 다시 잠급니다.
- 비밀번호 평문은 소스에 두지 않고 SHA-256 해시로 비교합니다(순수 JS 구현, `file://`에서도 동작).
- 검색엔진에는 `<meta name="robots" content="noindex, nofollow, noarchive">` 와 `robots.txt`(`Disallow: /`)로 노출되지 않게 했습니다.
  (정적 파일 안의 클라이언트 잠금이라 파일을 직접 아는 사람에게는 비밀번호 없이도 열람 가능한 수준의 가림입니다.)

### 책장 넘기기
- **버튼**: 하단 `‹` / `›`
- **키보드**: `←` `→` (또는 `PageUp` `PageDown`), `Space` 다음, `Home` 표지, `End` 마무리, `T` 목차
- **스와이프**: 좌우로 터치/드래그 (모바일·데스크톱 모두)
- **목차 점프**: 상단 `목차` 버튼 → 도시·날짜 칩을 누르면 해당 공연으로 바로 이동
- **주소 해시**: `#p=45` 처럼 페이지 번호로 바로 열 수 있음 (뒤로 가기·공유에도 유지)

### 사진 크게 보기 · 저장
- 펼침면의 사진을 **탭/클릭** → 라이트박스(확대). `←` `→` · 좌우 버튼 · 스와이프로 한 공연의 4장(단체 2 + 무대 2)을 넘어 **전체 308장을 다음/이전 날짜까지 연속으로** 돌아보고 `Esc` 로 닫기
  - 맨 첫 사진에서는 `‹` 버튼이, 맨 마지막 사진에서는 `›` 버튼이 비활성화됩니다.
  - 다른 날짜로 넘어가면 상단 캡션(날짜·도시·컷)과 카운터가 갱신되고, 닫으면 보던 날짜의 펼침면으로 책장이 맞춰집니다.
  - 다음/이전 사진의 썸네일을 미리 받아 두어 날짜를 넘길 때도 빠르게 뜹니다.
- **사진 저장 버튼**
  - 각 컷 아래 `⤓ 저장`, 무대 썸네일 우상단 `⤓`, 라이트박스 상단 `⤓ 사진 저장`
  - 파일명은 `YYYYMMDD_도시_역할.jpg` (예: `20260409_고양_cut1.jpg`)
  - 같은 출처(`photos/`)의 **원본 고화질 파일**을 `<a download>` 로 바로 내려받습니다 (모바일·데스크톱 동일).

### 로딩 최적화 (썸네일 · 글꼴)
- **화면 표시용 썸네일**: 표지·펼침면·무대 썸네일은 `thumbs/*.webp` 를 씁니다(원본 174MB → 썸네일 19.2MB, 장당 평균 63KB). `photos/*.jpg` 원본은 한 장도 건드리지 않고 **사진 저장 버튼 전용**으로 그대로 보존합니다.
- **라이트박스**: 열 때 썸네일을 먼저 즉시 보여 주고, 원본 `photos/*.jpg` 은 백그라운드로 받아 다 받으면 교체합니다. `⤓ 사진 저장` 링크(`#lbDownload`)는 항상 원본 `photos/...` 를 가리킵니다.
- **썸네일 대체**: 썸네일이 아직 없는 사진(예: 새 공연 직후)은 `data-full` 원본으로 자동 대체되어 표시됩니다.
- **글꼴**: `assets/fonts.css` 는 @font-face 선언만 담은 0.4KB 파일이고(이전 228KB data URI 내장 → 렌더링 블로킹 제거), `index.html` 에서 `assets/fonts/*.woff2` 2개를 `preload` 한 뒤 `media="print" onload` 로 비동기 적용하며 `font-display: swap` 을 씁니다.
- **이미지 순서**: 표지 사진은 `loading="eager" fetchpriority="high"`, 공연 페이지 사진은 현재 페이지와 앞뒤 한 장만 필요할 때 `src` 를 붙이는 방식(`data-src` → hydrate)입니다.

### 화면
- 데스크톱(가로): 펼친 책처럼 좌우 2컷이 나란히, 페이지 넘김은 3D 책장 넘김 애니메이션
- 모바일(세로): 같은 2컷 좌우 배치를 유지한 컴팩트 레이아웃, 목차는 세로 스크롤
- 경로: 표지 → 목차 → 공연 펼침면 77장 → 마무리(뒷표지). 하단에 `03 / 80` 진행률

---

## 새 공연 이어 붙이기 (도시 추가)

### 방법 1 — `data.js` 에 항목 하나만 추가 (수동)

`data.js` 의 `shows` 배열 **맨 뒤**에 아래처럼 한 덩어리를 추가하고 사진을 `photos/` 에 넣습니다.  
표지 통계, 목차, 페이지 번호, 전체 페이지 수(80 → 81…), 진행률은 모두 `shows` 배열 길이에서 자동 계산되므로 **HTML/JS는 손대지 않아도 됩니다.**  
(정렬은 `app.js` 가 `date` 오름차순으로 한 번 더 보정합니다.)
사진을 넣은 뒤 `python3 work/bts-arirang-ebook/build_thumbs.py` 를 실행하면 표시용 썸네일이 함께 생깁니다(썸네일이 없어도 원본으로 표시됩니다).

```js
{
  "date": "2026-12-20",                 // 공연 날짜 YYYY-MM-DD
  "city_en": "SINGAPORE",               // 영문 도시명 (대문자)
  "city_kr": "싱가포르",                 // 한글 도시명
  "country_kr": "싱가포르",               // 한글 국가명
  "post_url": "https://x.com/bts_bighit/status/…",
  "photos": {
    "cut1": "photos/20261220_singapore_cut1.jpg",     // 왼쪽 컷 (게시물 1번째 사진)
    "cut2": "photos/20261220_singapore_cut2.jpg",     // 오른쪽 컷 (게시물 4번째 사진)
    "stage1": "photos/20261220_singapore_stage1.jpg", // (선택) 게시물 2번째 사진
    "stage2": "photos/20261220_singapore_stage2.jpg"  // (선택) 게시물 3번째 사진
  }
}
```

### 방법 2 — 원클릭 도우미 (권장)

게시물 URL만 넘기면 사진 다운로드·압축·`data.js` 추가·아카이브 갱신까지 자동으로 합니다.

```bash
python3 work/bts-arirang-ebook/add_show.py https://x.com/bts_bighit/status/<게시물ID>
# 새 도시라면: --city-en "SAPPORO" --city-kr "삿포로" --country-kr "일본"
```

추가 후 새 글자가 폰트 부분집합에 없을 수 있으니 아래를 다시 실행하고 검증합니다.

```bash
python3 work/bts-arirang-ebook/build_fonts.py     # 사용 글자 woff2 부분집합 재생성
python3 work/bts-arirang-ebook/build_thumbs.py    # 표시용 썸네일(thumbs/*.webp) 생성 (add_show.py 가 자동 호출)
python3 work/bts-arirang-ebook/validate_data.py   # 데이터·사진·썸네일 파일 검증
python3 work/bts-arirang-ebook/test_ebook.py      # Playwright 점검(데스크톱·모바일)
```

---

## GitHub Pages 로 올리기 (선택)

이 폴더 내용을 그대로 저장소 루트(또는 `docs/` 폴더)에 올리고 **Settings → Pages → Deploy from a branch** 로 지정하면 끝입니다.  
(빌드 과정 없음, `.nojekyll` 포함. 폴더 크기 약 193MB = 원본 사진 174MB + 썸네일 19MB — 첫 배포 시 업로드 시간이 조금 걸립니다.)

---

## 수집·제작 스크립트 (`work/bts-arirang-ebook/`)

| 파일 | 설명 |
|---|---|
| `tour_schedule.json` | 아리랑 투어 도시·회차 일정 기준표 (도시 한글명 매핑) |
| `fetch_search.py` · `fetch_stops.py` | `xsearch` 로 `from:bts_bighit 오늘의방탄` 기간 검색 (`raw/` 에 응답 보관) |
| `collect.py` | 검색 결과를 모아 `posts_found.json` 생성 (72건) |
| `fetch_meta.py` | 게시물별 fxtwitter 메타·사진 URL → `fxtwitter/*.json` |
| `download_orig.py` | 원본 해상도 사진 다운로드 → `orig/` (약 527MB) |
| `build_site_data.py` | `arirang-ebook/photos/` 생성 + `data.js`/`posts.json` 작성 (+ 썸네일) |
| `build_fonts.py` | 사용 글자만 추려 woff2 폰트 부분집합 생성 + 가벼운 `fonts.css` 작성 |
| `build_thumbs.py` | 표시용 썸네일 `thumbs/*.webp` 생성 (원본 `photos/` 는 보존) |
| `export_posts.py` | 원문·좋아요·원본 URL·로컬 파일 매핑을 담은 `posts.json` 아카이브 |
| `add_show.py` | 새 공연 게시물을 뒤에 이어 붙이는 도우미 |
| `validate_data.py` | 일정 대비 누락·중복, 사진 파일 무결성 검증 (+ 썸네일 존재 확인) |
| `measure_load.py` | 라이브/로컬 첫 화면 로딩 시간 측정 (전/후 비교용) |
| `verify_thumb_logic.py` | 썸네일 fallback·라이트박스 썸네일→원본 교체·원본 다운로드 링크 확인 |
| `test_ebook.py` | Playwright 검증 (표지·목차·펼침면·라이트박스·다운로드·스와이프·모바일) |
| `verify_all_leaves.py` | 전체 공연 페이지 전수 순회 (이미지 로드·텍스트·잘림 확인. `--mobile` 지원) |
| `shots/` | 검증 스크린샷 모음 |

### 수집 기준 메모
- 대상: 2026-04-09 고양(Goyang Stadium) 개막 ~ 2026-12-29 자카르타 3회차까지 **77회 공연 = 77개 게시물 1:1 대응**
- 2026-12-20 싱가포르 3회차 게시물(`status/2134666632928858557`, 12-21 00:06 KST 업로드)은 뒤늦게 확인되어 `add_show.py` 로 이어 붙였습니다.  
- 2026-12-22 싱가포르 막공 게시물(`status/2135380215715287044`, 12-22 23:21 KST 업로드)은 `add_show.py` 로 이어 붙였습니다.  
- 2026-12-26 자카르타 1회차 게시물(`status/2136872375115509970`, 12-27 02:10 KST 업로드)은 새 도시 `JAKARTA · 자카르타 · 인도네시아`로 `add_show.py` 로 이어 붙였습니다.  
- 2026-12-27 자카르타 2회차 게시물(`status/2137217238323392594`, 12-28 01:01 KST 업로드)은 `add_show.py` 로 이어 붙였습니다.  
- 2026-12-29 자카르타 3회차(막공) 게시물(`status/2137950987377836255`, 12-30 01:36 KST 업로드)은 `add_show.py` 로 이어 붙였습니다.  
- 게시물 문구의 도시명이 `IN JAPAN`(4/17·4/18)인 2건은 실제 공연지(도쿄 돔)에 맞춰 `TOKYO · 도쿄`로 표기했습니다.
- 2026-05-09 멕시코시티 게시물은 원본 자체가 1024px (X 제공 해상도 한계)로, 다른 회차보다 작습니다.
- 투어 일정 교차 확인: Wikipedia *Arirang World Tour* 투어 날짜표 + 공식 투어 사이트.

### 출처
- 사진·원문: X `@bts_bighit` `[#오늘의방탄]` 게시물 (저작권은 원 권리자 HYBE / BIGHIT MUSIC 에 있음 — 개인 아카이브 용도)
