/* =====================================================================
   BTS WORLD TOUR 'ARIRANG' — 오늘의 방탄 포토북
   책장 넘기는 웹 이북 (의존성 없음, 정적 파일만으로 동작)
   데이터: data.js 의 window.ARIRANG_BOOK.shows (시간순 · 뒤에 이어 붙이기)
   ===================================================================== */
(function () {
  'use strict';

  // ---------- 데이터 ----------
  var DATA = window.ARIRANG_BOOK || { shows: [] };
  var ROLE_META = {
    cut1: { label: 'CUT 01', kr: '단체 컷 01', kind: 'cut' },
    cut2: { label: 'CUT 02', kr: '단체 컷 02', kind: 'cut' },
    stage1: { label: 'STAGE 01', kr: '무대 컷 01', kind: 'stage' },
    stage2: { label: 'STAGE 02', kr: '무대 컷 02', kind: 'stage' }
  };
  var PHOTO_ORDER = ['cut1', 'cut2', 'stage1', 'stage2'];

  // 시간순 정렬 (첫 공연 → 최신). 데이터가 이미 정렬돼 있어도 안전하게.
  var shows = (DATA.shows || []).slice().sort(function (a, b) {
    return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
  });
  var N = shows.length;

  // 도시 묶음: 처음 등장한 순서대로 자동 생성
  var cities = [];
  var cityMap = new Map();
  shows.forEach(function (s, i) {
    if (!cityMap.has(s.city_en)) {
      cityMap.set(s.city_en, cities.length);
      cities.push({ en: s.city_en, kr: s.city_kr || s.city_en, country: s.country_kr || '', shows: [] });
    }
    cities[cityMap.get(s.city_en)].shows.push(i);
  });
  var totalCities = cities.length;
  var totalCuts = shows.reduce(function (n, s) {
    return n + ['cut1', 'cut2'].filter(function (r) { return s.photos && s.photos[r]; }).length;
  }, 0);
  // 전체 사진을 책 순서 그대로(공연 날짜순 → 공연 안 PHOTO_ORDER) 이어 붙인 목록.
  // 라이트박스가 한 공연 안에서 멈추지 않고 다음/이전 날짜 사진까지 연속으로 넘어갈 수 있게 한다.
  var ALL_PHOTOS = [];
  shows.forEach(function (s, si) {
    PHOTO_ORDER.forEach(function (role) {
      if (s.photos && s.photos[role]) ALL_PHOTOS.push({ showIdx: si, role: role, src: s.photos[role] });
    });
  });
  var totalPhotos = ALL_PHOTOS.length;

  // 책의 장(leaf): 0 표지 · 1 목차 · 2..N+1 공연 · N+2 마무리
  var COVER = 0, TOC = 1, SHOW0 = 2, END = N + 2;
  var LEAF_COUNT = N + 3;

  // ---------- 유틸 ----------
  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  var WEEK = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  function parseDate(d) { var p = d.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function fmtDot(d) { return d.replace(/-/g, '.'); }
  function fmtShort(d) { var p = d.split('-'); return p[1] + '.' + p[2]; }
  function weekday(d) { return WEEK[parseDate(d).getDay()]; }
  function koDate(d) { var dt = parseDate(d); return dt.getFullYear() + '년 ' + (dt.getMonth() + 1) + '월 ' + dt.getDate() + '일'; }
  function ymd(d) { return d.replace(/-/g, ''); }
  function downloadName(show, role) { return ymd(show.date) + '_' + (show.city_kr || show.city_en) + '_' + role + '.jpg'; }
  function altText(show, role) { return fmtDot(show.date) + ' ' + show.city_kr + ' 공연 · BTS WORLD TOUR ARIRANG 오늘의 방탄 ' + ROLE_META[role].kr; }
  // 화면 표시용 썸네일 경로: photos/20260409_goyang_cut1.jpg -> thumbs/20260409_goyang_cut1.webp
  // (원본 photos/*.jpg 는 사진 저장 버튼에서 그대로 사용하고, 썸네일이 없으면 data-full 원본으로 대체한다)
  function thumbSrc(src) {
    if (!src) return '';
    return String(src).replace(/^photos\//, 'thumbs/').replace(/\.jpe?g$/i, '.webp');
  }

  // ---------- 장(leaf) HTML ----------
  function leafShell(type, inner, pageNo) {
    var back = '<div class="leaf__face leaf__back">' +
      '<span class="leaf__back-mark">✦</span>' +
      (pageNo ? '<span class="leaf__back-no">' + pageNo + '</span>' : '') + '</div>';
    return '<div class="leaf" data-type="' + type + '"><div class="leaf__face leaf__front">' + inner + '</div>' + back + '</div>';
  }

  function coverInner() {
    var first = shows[0], last = shows[N - 1];
    var a = last && last.photos ? (last.photos.cut1 || last.photos.cut2) : '';
    var b = first && first.photos ? (first.photos.cut2 || first.photos.cut1) : '';
    return '' +
      '<section class="spread spread--cover">' +
        '<div class="cover-left">' +
          '<div class="cover-top">' +
            '<div class="cover-eyebrow">BTS WORLD TOUR</div>' +
            '<h1 class="cover-title"><span class="q">‘</span>ARIRANG<span class="q">’</span></h1>' +
            '<div class="cover-sub">오늘의 방탄 <i>포토북</i></div>' +
            '<p class="cover-desc">매 공연이 끝난 뒤 <b>@bts_bighit</b> 계정이 올려준 [#오늘의방탄].<br>그날의 단체 컷 두 장을 한 페이지에 나란히 담았습니다.</p>' +
          '</div>' +
          '<div class="cover-bottom">' +
            '<div class="cover-stats">' +
              '<div class="cover-stat"><b>' + totalCities + '</b><span>CITIES</span></div>' +
              '<div class="cover-stat"><b>' + N + '</b><span>SHOWS</span></div>' +
              '<div class="cover-stat"><b>' + totalCuts + '</b><span>CUTS</span></div>' +
            '</div>' +
            '<div class="cover-period">' + (first ? fmtDot(first.date) : '') + ' — ' + (last ? fmtDot(last.date) : '') + '</div>' +
            '<div class="cover-source">X @bts_bighit [#오늘의방탄] 아카이브</div>' +
            '<button class="cover-open" type="button" data-goto="' + TOC + '">책 펼치기 <span aria-hidden="true">→</span></button>' +
            '<div class="cover-hint">← → 키 · 스와이프로 책장을 넘겨요</div>' +
          '</div>' +
        '</div>' +
        '<div class="cover-right" aria-hidden="true">' +
          (a ? '<figure class="polaroid polaroid--a"><img src="' + esc(thumbSrc(a)) + '" data-full="' + esc(a) + '" loading="eager" fetchpriority="high" decoding="async" alt="" draggable="false"><figcaption>' + fmtDot(last.date) + ' · ' + esc(last.city_en) + '</figcaption></figure>' : '') +
          (b ? '<figure class="polaroid polaroid--b"><img src="' + esc(thumbSrc(b)) + '" data-full="' + esc(b) + '" loading="eager" fetchpriority="high" decoding="async" alt="" draggable="false"><figcaption>' + fmtDot(first.date) + ' · ' + esc(first.city_en) + '</figcaption></figure>' : '') +
          '<span class="cover-spark">✦</span>' +
        '</div>' +
      '</section>';
  }

  function tocInner() {
    var rows = cities.map(function (c, ci) {
      var dates = c.shows.map(function (si) {
        return '<button class="toc-date" type="button" data-goto="' + (si + SHOW0) + '" aria-label="' + esc(shows[si].city_kr + ' ' + fmtDot(shows[si].date) + ' 공연으로 이동') + '">' +
          '<span>' + fmtShort(shows[si].date) + '</span><em>p.' + pad2(si + SHOW0 + 1) + '</em></button>';
      }).join('');
      return '<li class="toc-city">' +
        '<div class="toc-city__head">' +
          '<span class="toc-no">' + pad2(ci + 1) + '</span>' +
          '<span class="toc-kr">' + esc(c.kr) + '</span>' +
          '<span class="toc-en">' + esc(c.en) + '</span>' +
          '<span class="toc-country">' + esc(c.country) + '</span>' +
        '</div>' +
        '<div class="toc-dates">' + dates + '</div>' +
      '</li>';
    }).join('');
    return '' +
      '<section class="spread spread--toc">' +
        '<header class="toc-head">' +
          '<h2 class="toc-title"><small>CONTENTS</small>목차</h2>' +
          '<div class="toc-hint"><span>도시와 날짜를 누르면 해당 공연으로 바로 이동합니다.</span>' +
          '<b>' + totalCities + '</b> CITIES · <b>' + N + '</b> SHOWS · <b>' + totalCuts + '</b> CUTS</div>' +
        '</header>' +
        '<ol class="toc-list">' + rows + '</ol>' +
        '<footer class="toc-foot"><span>' + (N ? fmtDot(shows[0].date) + ' — ' + fmtDot(shows[N - 1].date) : '') + '</span>' +
        '<span>BTS WORLD TOUR ‘ARIRANG’ · 오늘의 방탄 포토북</span></footer>' +
      '</section>';
  }

  function showInner(show, i) {
    var cIdx = cityMap.get(show.city_en);
    var inCity = cities[cIdx].shows.indexOf(i) + 1;
    var inCityTotal = cities[cIdx].shows.length;
    var p = show.photos || {};

    function cutHtml(role) {
      if (!p[role]) return '';
      var src = esc(p[role]);
      var dl = esc(downloadName(show, role));
      var m = ROLE_META[role];
      return '' +
        '<figure class="cut" data-role="' + role + '">' +
          '<div class="cut__frame">' +
            '<button class="cut__open" type="button" data-open="' + role + '" aria-label="' + esc(altText(show, role)) + ' — 크게 보기">' +
              '<img data-src="' + esc(thumbSrc(p[role])) + '" data-full="' + src + '" decoding="async" alt="' + esc(altText(show, role)) + '" draggable="false">' +
            '</button>' +
          '</div>' +
          '<figcaption class="cut__bar">' +
            '<span class="cut__label">' + m.label + '<em>' + m.kr + '</em></span>' +
            '<a class="dl-btn" href="' + src + '" download="' + dl + '" aria-label="' + m.kr + ' 사진 저장">⤓ 저장</a>' +
          '</figcaption>' +
        '</figure>';
    }

    var stages = ['stage1', 'stage2'].filter(function (r) { return p[r]; }).map(function (role) {
      var src = esc(p[role]);
      var dl = esc(downloadName(show, role));
      var m = ROLE_META[role];
      return '' +
        '<figure class="stage-thumb">' +
          '<button class="stage-thumb__open" type="button" data-open="' + role + '" aria-label="' + esc(altText(show, role)) + ' — 크게 보기">' +
            '<img data-src="' + esc(thumbSrc(p[role])) + '" data-full="' + src + '" decoding="async" alt="' + esc(altText(show, role)) + '" draggable="false">' +
          '</button>' +
          '<a class="stage-dl" href="' + src + '" download="' + dl + '" aria-label="' + m.kr + ' 사진 저장" title="' + m.kr + ' 저장">⤓</a>' +
        '</figure>';
    }).join('');

    var longCity = (show.city_kr || '').length >= 6 || (show.city_en || '').length >= 12;
    return '' +
      '<section class="spread spread--show">' +
        '<header class="show-head">' +
          '<div class="show-head__left">' +
            '<div class="show-no">SHOW <b>' + pad2(i + 1) + '</b><i>/ ' + pad2(N) + '</i>' +
              '<span class="show-no__city">' + esc(show.city_en) + ' ' + inCity + ' / ' + inCityTotal + '</span></div>' +
            '<h2 class="show-city' + (longCity ? ' is-long' : '') + '"><span class="show-city__kr">' + esc(show.city_kr) + '</span>' +
              '<span class="show-city__en">' + esc(show.city_en) + '</span>' +
              '<span class="show-city__country">' + esc(show.country_kr) + '</span></h2>' +
          '</div>' +
          '<div class="show-head__right">' +
            '<div class="show-date">' + fmtDot(show.date) + '<span class="show-weekday">' + weekday(show.date) + '</span></div>' +
            '<div class="show-sub">BTS WORLD TOUR ‘ARIRANG’</div>' +
          '</div>' +
        '</header>' +
        '<div class="cuts">' + cutHtml('cut1') + cutHtml('cut2') + '</div>' +
        '<footer class="show-foot">' +
          '<div class="stage-strip">' + (stages ? '<span class="stage-strip__label">STAGE</span>' + stages : '') + '</div>' +
          '<div class="show-foot__right">' +
            '<a class="post-link" href="' + esc(show.post_url || '#') + '" target="_blank" rel="noopener">X 원문 보기 ↗</a>' +
            '<span class="page-no">p. ' + pad2(i + SHOW0 + 1) + '</span>' +
          '</div>' +
        '</footer>' +
      '</section>';
  }

  function endInner() {
    var first = shows[0], last = shows[N - 1];
    var sentence = N
      ? koDate(first.date) + ' ' + first.city_kr + '에서 시작해, ' + koDate(last.date) + ' ' + last.city_kr + '까지 — ' +
        totalCities + '개 도시, ' + N + '번의 공연, ' + totalCuts + '컷의 ‘오늘’.'
      : '';
    return '' +
      '<section class="spread spread--end">' +
        '<div class="end-left">' +
          '<div class="cover-eyebrow">FINALE</div>' +
          '<h2 class="end-title">우리의 ‘오늘’을<br>모아서</h2>' +
          '<p class="end-sentence">' + esc(sentence) + '</p>' +
          '<div class="end-grid">' +
            '<div><b>' + totalCities + '</b><span>CITIES</span></div>' +
            '<div><b>' + N + '</b><span>SHOWS</span></div>' +
            '<div><b>' + totalCuts + '</b><span>CUTS</span></div>' +
            '<div><b>' + totalPhotos + '</b><span>PHOTOS</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="end-right">' +
          '<p class="end-note">수록된 모든 사진은 X <b>@bts_bighit</b>의 [#오늘의방탄] 게시물 원본입니다.</p>' +
          '<p class="end-note">새 공연이 치러지면 <code>data.js</code>의 shows 맨 뒤에 이어 붙이기만 하면 이 책도 자동으로 길어집니다.</p>' +
          '<div class="end-actions">' +
            '<button type="button" class="ghost-btn" data-goto="' + TOC + '">목차 보기</button>' +
            '<button type="button" class="ghost-btn ghost-btn--solid" data-goto="' + COVER + '">표지로 돌아가기</button>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  // ---------- 상태 ----------
  var bookEl = $('book');
  var stageEl = $('stage');
  var leafEls = [];
  var cur = 0;
  var animating = false;
  var justSwiped = false;

  var pageNow = $('pageNow');
  var pageTotal = $('pageTotal');
  var progressFill = $('progressFill');
  var btnPrev = $('btnPrev');
  var btnNext = $('btnNext');
  var btnToc = $('btnToc');
  var brandHome = $('brandHome');

  // ---------- 책 만들기 ----------
  function buildBook() {
    var parts = [];
    parts.push(leafShell('cover', coverInner(), ''));
    parts.push(leafShell('toc', tocInner(), '02'));
    shows.forEach(function (s, i) { parts.push(leafShell('show', showInner(s, i), pad2(i + SHOW0 + 1))); });
    parts.push(leafShell('end', endInner(), pad2(LEAF_COUNT)));
    bookEl.innerHTML = parts.join('');
    leafEls = Array.prototype.slice.call(bookEl.children);
    pageTotal.textContent = pad2(LEAF_COUNT);
  }

  function hydrate(i) {
    var el = leafEls[i];
    if (!el) return;
    var imgs = el.querySelectorAll('img[data-src]');
    for (var k = 0; k < imgs.length; k++) {
      var img = imgs[k];
      if (!img.getAttribute('src')) {
        img.src = img.getAttribute('data-src');
        img.removeAttribute('data-src');
      }
    }
  }

  function applyState() {
    leafEls.forEach(function (el, i) {
      var st = el.style;
      if (i < cur) {
        st.transform = 'rotateY(-180deg)'; st.visibility = 'hidden'; st.zIndex = 0; st.pointerEvents = 'none';
        el.dataset.state = 'passed';
      } else if (i === cur) {
        st.transform = 'rotateY(0deg)'; st.visibility = 'visible'; st.zIndex = 100; st.pointerEvents = 'auto';
        el.dataset.state = 'current';
      } else {
        // 다음 장들은 같은 평면에 겹쳐 두지 않고 숨겨 둔다 (3D z-파이팅 방지).
        // 책장을 넘기는 순간에만 잠깐 보이게 한다.
        st.transform = 'rotateY(0deg)'; st.visibility = 'hidden'; st.zIndex = 50; st.pointerEvents = 'none';
        el.dataset.state = 'upcoming';
      }
    });
    hydrate(cur); hydrate(cur + 1);
    updateChrome();
  }

  function updateChrome() {
    pageNow.textContent = pad2(cur + 1);
    progressFill.style.width = (LEAF_COUNT > 1 ? (cur / (LEAF_COUNT - 1)) * 100 : 100) + '%';
    btnPrev.disabled = cur === 0 || animating;
    btnNext.disabled = cur === LEAF_COUNT - 1 || animating;
    btnToc.classList.toggle('is-active', cur === TOC);
    try { history.replaceState(null, '', '#p=' + (cur + 1)); } catch (e) { /* file:// 등 제한 환경 무시 */ }
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // ---------- 책장 넘기기 ----------
  function flipNext() {
    if (locked || animating || cur >= LEAF_COUNT - 1) return;
    animating = true;
    updateChrome();
    var i = cur;
    var out = leafEls[i];
    var nxt = leafEls[i + 1];
    hydrate(i + 1);
    out.style.visibility = 'visible'; out.style.transform = 'rotateY(0deg)';
    out.style.zIndex = 300; out.style.pointerEvents = 'none';
    nxt.style.visibility = 'visible'; nxt.style.zIndex = 200;

    var done = function () {
      cur = i + 1;
      out.style.transform = 'rotateY(-180deg)'; out.style.visibility = 'hidden'; out.style.zIndex = 0;
      nxt.style.zIndex = 100; nxt.style.pointerEvents = 'auto'; nxt.style.transform = 'rotateY(0deg)';
      animating = false;
      applyState();
    };

    if (reducedMotion() || !out.animate) { done(); return; }
    var anim = out.animate(
      [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }],
      { duration: 820, easing: 'cubic-bezier(.22,.7,.18,1)', fill: 'forwards' }
    );
    anim.onfinish = function () { try { anim.cancel(); } catch (e) {} done(); };
    anim.oncancel = function () { if (animating) done(); };
  }

  function flipPrev() {
    if (locked || animating || cur <= 0) return;
    animating = true;
    updateChrome();
    var i = cur;
    var inEl = leafEls[i - 1];
    var old = leafEls[i];
    hydrate(i - 1);
    inEl.style.visibility = 'visible'; inEl.style.transform = 'rotateY(-180deg)';
    inEl.style.zIndex = 300; inEl.style.pointerEvents = 'none';
    old.style.zIndex = 200;

    var done = function () {
      cur = i - 1;
      inEl.style.transform = 'rotateY(0deg)'; inEl.style.zIndex = 100; inEl.style.pointerEvents = 'auto';
      old.style.zIndex = 50; old.style.pointerEvents = 'none'; old.style.transform = 'rotateY(0deg)';
      animating = false;
      applyState();
    };

    if (reducedMotion() || !inEl.animate) { done(); return; }
    var anim = inEl.animate(
      [{ transform: 'rotateY(-180deg)' }, { transform: 'rotateY(0deg)' }],
      { duration: 820, easing: 'cubic-bezier(.22,.7,.18,1)', fill: 'forwards' }
    );
    anim.onfinish = function () { try { anim.cancel(); } catch (e) {} done(); };
    anim.oncancel = function () { if (animating) done(); };
  }

  function goTo(idx, opts) {
    if (locked) return;
    idx = Math.max(0, Math.min(LEAF_COUNT - 1, idx));
    if (animating) return;
    if (idx === cur) return;
    if (Math.abs(idx - cur) === 1 && !(opts && opts.instant)) {
      if (idx > cur) flipNext(); else flipPrev();
      return;
    }
    // 먼 페이지로 바로 이동 (목차·표지 등): 부드러운 페이드 인
    cur = idx;
    applyState();
    if (!reducedMotion() && leafEls[cur].animate) {
      leafEls[cur].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    }
  }
  function next() { goTo(cur + 1); }
  function prev() { goTo(cur - 1); }

  // ---------- 라이트박스 ----------
  var lightbox = $('lightbox');
  var lbImg = $('lbImg');
  var lbKicker = $('lbKicker');
  var lbTitle = $('lbTitle');
  var lbDownload = $('lbDownload');
  var lbCount = $('lbCount');
  var lbPrev = $('lbPrev');
  var lbNext = $('lbNext');
  var lbClose = $('lbClose');
  var lbView = lightbox.querySelector('.lightbox__view');
  var lbState = null; // { idx: ALL_PHOTOS 안에서의 현재 위치 (전체 공연 연속)}
  var lbLoadToken = 0;

  function findPhotoIndex(showIdx, role) {
    for (var i = 0; i < ALL_PHOTOS.length; i++) {
      if (ALL_PHOTOS[i].showIdx === showIdx && ALL_PHOTOS[i].role === role) return i;
    }
    // 역할이 없으면 같은 공연의 첫 사진으로
    for (var j = 0; j < ALL_PHOTOS.length; j++) {
      if (ALL_PHOTOS[j].showIdx === showIdx) return j;
    }
    return -1;
  }

  function openLightbox(showIdx, role) {
    if (!shows[showIdx] || !shows[showIdx].photos) return;
    var idx = findPhotoIndex(showIdx, role);
    if (idx < 0) return;
    lbState = { idx: idx };
    renderLightbox();
    lightbox.hidden = false;
    requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
    document.body.classList.add('lb-open');
    try { lbClose.focus({ preventScroll: true }); } catch (e) {}
  }

  // 라이트박스에서 보고 있는 공연 날짜로 뒤쪽 책장(펼침면·해시·지연 로딩 hydrate)도 맞춘다.
  function syncBookToShow(showIdx) {
    var leafIdx = showIdx + SHOW0;
    if (leafIdx < SHOW0 || leafIdx > N + 1) return;
    if (cur === leafIdx) return;
    cur = leafIdx;
    applyState();
  }

  // 다음/이전 사진의 썸네일을 미리 받아 두어 날짜를 넘길 때 매끄럽게 뜨게 한다.
  function preloadNeighborThumbs(idx) {
    [idx - 1, idx + 1].forEach(function (n) {
      if (n < 0 || n >= ALL_PHOTOS.length) return;
      var im = new Image();
      im.src = thumbSrc(ALL_PHOTOS[n].src);
    });
  }

  function renderLightbox() {
    if (!lbState) return;
    var photo = ALL_PHOTOS[lbState.idx];
    if (!photo) return;
    var show = shows[photo.showIdx];
    var role = photo.role;
    var m = ROLE_META[role] || { label: role, kr: role };
    var src = photo.src;
    var showRoles = PHOTO_ORDER.filter(function (r) { return show.photos && show.photos[r]; });
    var posInShow = showRoles.indexOf(role);
    if (posInShow < 0) posInShow = 0;
    var total = ALL_PHOTOS.length;

    // 라이트박스에는 썸네일을 먼저 보여 주고, 원본 고화질은 백그라운드로 받아 다 받으면 교체한다.
    lbImg.src = thumbSrc(src);
    lbImg.alt = altText(show, role);
    lbKicker.textContent = fmtDot(show.date) + ' · ' + show.city_en + ' · ' + m.label;
    lbTitle.textContent = show.city_kr + ' · ' + m.kr + ' · SHOW ' + pad2(photo.showIdx + 1) + ' / ' + pad2(N);
    lbDownload.href = src;
    var dlName = downloadName(show, role);
    lbDownload.setAttribute('download', dlName);
    lbDownload.title = dlName;
    lbCount.textContent = (lbState.idx + 1) + ' / ' + total + ' · 이 공연 ' + (posInShow + 1) + ' / ' + showRoles.length;
    lbPrev.disabled = lbState.idx === 0;
    lbNext.disabled = lbState.idx === total - 1;
    syncBookToShow(photo.showIdx);
    preloadNeighborThumbs(lbState.idx);

    var token = ++lbLoadToken;
    var full = new Image();
    full.onload = function () {
      if (token !== lbLoadToken || !lbState) return;
      var curPhoto = ALL_PHOTOS[lbState.idx];
      if (!curPhoto || curPhoto.src !== src) return;
      lbImg.src = src;
    };
    full.src = src;
    if (!reducedMotion() && lbImg.animate) {
      lbImg.animate([{ opacity: 0.25, transform: 'scale(.985)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' });
    }
  }

  function stepLightbox(delta) {
    if (!lbState) return;
    var nextIdx = lbState.idx + delta;
    if (nextIdx < 0 || nextIdx >= ALL_PHOTOS.length) return;
    lbState.idx = nextIdx;
    renderLightbox();
  }

  function closeLightbox() {
    if (!lbState) return;
    var photo = ALL_PHOTOS[lbState.idx];
    if (photo) syncBookToShow(photo.showIdx);
    lightbox.classList.remove('is-open');
    document.body.classList.remove('lb-open');
    lbState = null;
    setTimeout(function () { if (!lbState) lightbox.hidden = true; }, 220);
  }

  // ---------- 토스트 ----------
  var toastEl = $('toast');
  var toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2400);
  }

  // ---------- 비밀번호 잠금 ----------
  // 비밀번호 평문은 소스에 두지 않고, 입력값의 SHA-256 해시를 상수 해시와 비교한다.
  // crypto.subtle 은 file://·비보안 컨텍스트에서 없을 수 있어 순수 JS 로 동기 계산한다.
  var LOCK_HASH = '7b55daf9dfc6646eba69ef4d431a20c58ee679c47e291076e460a8ab48af4889';
  var LOCK_KEY = 'arirang_ebook_unlocked';
  var LOCK_VALUE = '1';
  var lockScreen = $('lockScreen');
  var lockCard = $('lockCard');
  var lockForm = $('lockForm');
  var lockInput = $('lockInput');
  var lockError = $('lockError');
  var buttonLock = $('btnLock');
  var locked = true;
  var lockShakeTimer = null;
  var lockLeavingTimer = null;

  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

  function sha256Hex(str) {
    var bytes = [], i, c, c2, cp;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        c2 = str.charCodeAt(++i);
        cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else {
        bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
    }
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    var hi = Math.floor(bitLen / 0x100000000);
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
    bytes.push((bitLen >>> 24) & 255, (bitLen >>> 16) & 255, (bitLen >>> 8) & 255, bitLen & 255);

    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Array(64), off, j;

    for (off = 0; off < bytes.length; off += 64) {
      for (j = 0; j < 16; j++) {
        w[j] = ((bytes[off + j * 4] << 24) | (bytes[off + j * 4 + 1] << 16) | (bytes[off + j * 4 + 2] << 8) | bytes[off + j * 4 + 3]) | 0;
      }
      for (j = 16; j < 64; j++) {
        var x = w[j - 15], y = w[j - 2];
        var s0 = (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) | 0;
        var s1 = (rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10)) | 0;
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], cc = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (j = 0; j < 64; j++) {
        var S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) | 0;
        var ch = ((e & f) ^ (~e & g)) | 0;
        var t1 = (h + S1 + ch + K[j] + w[j]) | 0;
        var S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) | 0;
        var maj = ((a & b) ^ (a & cc) ^ (b & cc)) | 0;
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = cc; cc = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + cc) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = '';
    for (i = 0; i < 8; i++) out += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return out;
  }

  function storageGet() { try { return window.localStorage.getItem(LOCK_KEY); } catch (e) { return null; } }
  function storageSet(v) {
    try { if (v == null) window.localStorage.removeItem(LOCK_KEY); else window.localStorage.setItem(LOCK_KEY, v); }
    catch (e) { /* 저장이 막힌 환경에서는 이번 방문 동안만 기억한다 */ }
  }

  function setLocked(next, opts) {
    opts = opts || {};
    locked = !!next;
    clearTimeout(lockLeavingTimer);
    lockCard.classList.remove('is-shake');
    if (locked) {
      document.body.classList.add('is-locked');
      lockScreen.hidden = false;
      lockScreen.classList.remove('is-leaving');
      lockScreen.setAttribute('aria-hidden', 'false');
      if (lbState) closeLightbox();
      lockInput.value = '';
      lockError.textContent = '';
      if (opts.forget) storageSet(null);
      setTimeout(function () { if (locked) { try { lockInput.focus({ preventScroll: true }); } catch (e) {} } }, 60);
    } else {
      document.body.classList.remove('is-locked');
      lockScreen.setAttribute('aria-hidden', 'true');
      lockScreen.classList.add('is-leaving');
      lockInput.value = '';
      lockError.textContent = '';
      storageSet(LOCK_VALUE);
      if (opts.instant || reducedMotion()) {
        lockScreen.hidden = true;
      } else {
        lockLeavingTimer = setTimeout(function () { if (!locked) lockScreen.hidden = true; }, 360);
      }
      requestAnimationFrame(function () { if (!locked) layout(); });
    }
  }

  function initLock() {
    if (storageGet() === LOCK_VALUE) {
      locked = false;
      document.body.classList.remove('is-locked');
      lockScreen.hidden = true;
      lockScreen.classList.remove('is-leaving');
      lockScreen.setAttribute('aria-hidden', 'true');
      return;
    }
    setLocked(true);
  }

  function tryUnlock(value) {
    if (!locked) return;
    if (sha256Hex(value) === LOCK_HASH) { setLocked(false); return; }
    lockError.textContent = '비밀번호가 맞지 않아요. 다시 입력해 주세요.';
    lockCard.classList.remove('is-shake');
    void lockCard.offsetWidth; // 애니메이션 재시작
    lockCard.classList.add('is-shake');
    clearTimeout(lockShakeTimer);
    lockShakeTimer = setTimeout(function () { lockCard.classList.remove('is-shake'); }, 560);
    lockInput.value = '';
    try { lockInput.focus({ preventScroll: true }); } catch (e) {}
  }

  // ---------- 이벤트 ----------
  function bindEvents() {
    btnPrev.addEventListener('click', prev);
    btnNext.addEventListener('click', next);
    btnToc.addEventListener('click', function () { goTo(TOC); });
    brandHome.addEventListener('click', function () { goTo(COVER); });
    buttonLock.addEventListener('click', function () { setLocked(true, { forget: true }); });

    lockForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (locked) tryUnlock(lockInput.value.trim());
    });
    lockInput.addEventListener('input', function () {
      if (!locked) return;
      var digits = lockInput.value.replace(/[^0-9]/g, '').slice(0, 4);
      if (digits !== lockInput.value) lockInput.value = digits;
      if (lockError.textContent) lockError.textContent = '';
      if (digits.length === 4) tryUnlock(digits);
    });

    bookEl.addEventListener('error', function (e) {
      // 썸네일이 아직 없는 사진(예: add_show 직후)은 원본으로 대체해서 표시한다.
      var img = e.target;
      if (img && img.tagName === 'IMG' && img.getAttribute('data-full') && !img.dataset.fallback) {
        img.dataset.fallback = '1';
        img.src = img.getAttribute('data-full');
      }
    }, true);

    bookEl.addEventListener('click', function (e) {
      var openBtn = e.target.closest('[data-open]');
      if (openBtn) {
        if (justSwiped) return;
        var leaf = openBtn.closest('.leaf');
        var leafIdx = leafEls.indexOf(leaf);
        if (leafIdx >= SHOW0 && leafIdx <= N + 1) {
          openLightbox(leafIdx - SHOW0, openBtn.getAttribute('data-open'));
        }
        return;
      }
      var goBtn = e.target.closest('[data-goto]');
      if (goBtn) { goTo(Number(goBtn.getAttribute('data-goto'))); return; }
    });

    // 사진 저장 클릭 → 토스트
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a.dl-btn, a.stage-dl');
      if (!a) return;
      showToast('⤓ 사진 저장을 시작했어요 · ' + (a.getAttribute('download') || ''));
    });

    // 라이트박스
    lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) {
      if (e.target.getAttribute('data-close')) closeLightbox();
    });
    lbPrev.addEventListener('click', function (e) { e.stopPropagation(); stepLightbox(-1); });
    lbNext.addEventListener('click', function (e) { e.stopPropagation(); stepLightbox(1); });

    // 라이트박스 스와이프 (터치·마우스 드래그) — 날짜 경계를 넘어서도 이전/다음 사진으로
    var lpx = 0, lpy = 0, lpid = null;
    if (lbView) {
      lbView.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest && e.target.closest('button, a')) return;
        lpx = e.clientX; lpy = e.clientY; lpid = e.pointerId;
      });
      lbView.addEventListener('pointerup', function (e) {
        if (lpid === null || e.pointerId !== lpid) return;
        lpid = null;
        var dx = e.clientX - lpx, dy = e.clientY - lpy;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          if (dx < 0) stepLightbox(1); else stepLightbox(-1);
        }
      });
      lbView.addEventListener('pointercancel', function () { lpid = null; });
    }

    // 키보드
    document.addEventListener('keydown', function (e) {
      if (locked) return; // 잠금 중에는 책장 넘김·라이트박스 단축키를 막는다
      if (e.key === 'Escape') {
        if (lbState) { closeLightbox(); e.preventDefault(); }
        return;
      }
      if (lbState) {
        if (e.key === 'ArrowLeft') { stepLightbox(-1); e.preventDefault(); }
        else if (e.key === 'ArrowRight') { stepLightbox(1); e.preventDefault(); }
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { next(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { prev(); e.preventDefault(); }
      else if (e.key === ' ') { if (e.target === document.body || e.target === btnNext || e.target === btnPrev) { next(); e.preventDefault(); } }
      else if (e.key === 'Home') { goTo(COVER); e.preventDefault(); }
      else if (e.key === 'End') { goTo(LEAF_COUNT - 1); e.preventDefault(); }
      else if (e.key === 't' || e.key === 'T' || e.key === 'ㅌ') { goTo(TOC); }
    });

    // 스와이프 (터치·마우스 드래그)
    var px = 0, py = 0, pid = null;
    bookEl.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      px = e.clientX; py = e.clientY; pid = e.pointerId;
    });
    bookEl.addEventListener('pointerup', function (e) {
      if (pid === null || e.pointerId !== pid) return;
      pid = null;
      var dx = e.clientX - px, dy = e.clientY - py;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        justSwiped = true;
        setTimeout(function () { justSwiped = false; }, 60);
        if (dx < 0) next(); else prev();
      }
    });
    bookEl.addEventListener('pointercancel', function () { pid = null; });

    // 해시로 진입 (#p=3)
    window.addEventListener('hashchange', function () {
      var m = /p=(\d+)/.exec(location.hash);
      if (m) goTo(Number(m[1]) - 1, { instant: true });
    });

    window.addEventListener('resize', debounce(layout, 100));
  }

  function debounce(fn, ms) {
    var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  }

  // ---------- 크기 계산 ----------
  function layout() {
    var availW = Math.max(240, stageEl.clientWidth - 16);
    var availH = Math.max(240, stageEl.clientHeight - 6);
    var compact = window.innerWidth < 760 || availW < 640;
    var bw, bh;
    if (compact) {
      bw = Math.min(availW, 620);
      bh = Math.min(availH, Math.max(bw * 1.22, 380));
    } else {
      bw = Math.floor(Math.min(availW, availH * 1.6, 1560));
      bh = Math.round(bw / 1.6);
      if (bh > availH) { bh = Math.floor(availH); bw = Math.round(bh * 1.6); }
    }
    bookEl.style.width = bw + 'px';
    bookEl.style.height = bh + 'px';
    bookEl.style.setProperty('--u', (bw / 100) + 'px');
    bookEl.style.setProperty('--uh', (bh / 100) + 'px');
    bookEl.dataset.mode = compact ? 'compact' : 'wide';
    bookEl.style.perspective = Math.round(bw * 1.9) + 'px';
  }

  // ---------- 시작 ----------
  function init() {
    buildBook();
    bindEvents();
    layout();
    var m = /p=(\d+)/.exec(location.hash);
    if (m) cur = Math.max(0, Math.min(LEAF_COUNT - 1, Number(m[1]) - 1));
    applyState();
    initLock();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
