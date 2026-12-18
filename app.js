/* ============================================================
   통합 포털 홈 — app.js
   - 오늘의 시장 미니 티커 (/kr-stock-brief/data/latest.json)
   - 빠른 메모 · 북마크 링크 (localStorage)
   - 라이트/다크 테마
   순수 바닐라 JS · 서드파티 없음
   ============================================================ */
(function () {
  'use strict';

  var LATEST_URL = '/kr-stock-brief/data/latest.json';
  var THEME_KEY = 'hub-portal-theme';
  var MEMO_KEY = 'hub-portal-memo-v1';
  var LINKS_KEY = 'hub-portal-links-v1';
  var MAX_LINKS = 30;
  var TILE_COLORS = ['#6366f1', '#0ea5a4', '#d97706', '#db2777', '#2563eb', '#059669', '#7c3aed', '#ea580c', '#0891b2', '#4f46e5'];

  function $(sel) { return document.querySelector(sel); }
  function isNum(v) { return typeof v === 'number' && isFinite(v); }

  function fmtNum(v, digits) {
    if (!isNum(v)) return '—';
    return v.toLocaleString('ko-KR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }
  function fmtRate(v, digits) {
    if (!isNum(v)) return '—';
    var d = digits == null ? 2 : digits;
    var s = v > 0 ? '+' : v < 0 ? '−' : '';
    return s + Math.abs(v).toFixed(d) + '%';
  }
  function fmtEok(v) {
    if (!isNum(v)) return '—';
    var sign = v > 0 ? '+' : v < 0 ? '−' : '';
    var a = Math.abs(v);
    if (a >= 1e12) return sign + (a / 1e12).toFixed(1) + '조';
    if (a >= 1e8) return sign + Math.round(a / 1e8).toLocaleString('ko-KR') + '억';
    if (a >= 1e4) return sign + Math.round(a / 1e4).toLocaleString('ko-KR') + '만';
    return sign + Math.round(a).toLocaleString('ko-KR') + '원';
  }
  function dirClass(v) {
    if (!isNum(v) || v === 0) return 'flat';
    return v > 0 ? 'up' : 'down';
  }
  function arrow(v) {
    if (!isNum(v) || v === 0) return '';
    return v > 0 ? '▲ ' : '▼ ';
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }

  /* ---------- theme ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var icon = $('#theme-icon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0e14' : '#f2f5fa');
  }
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light'));
    var btn = $('#theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      });
    }
  }

  /* ---------- hero date / clock (Asia/Seoul) ---------- */
  function renderClock() {
    var el = $('#hero-date');
    if (!el) return;
    var now = new Date();
    try {
      var d = new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
      }).format(now);
      var t = new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false
      }).format(now);
      el.textContent = d + ' · ' + t;
    } catch (e) {
      el.textContent = now.toLocaleString('ko-KR');
    }
  }

  /* ---------- 오늘의 시장 미니 티커 ---------- */
  function addTickerItem(container, name, valueText, chgText, dir) {
    var item = document.createElement('span');
    item.className = 'tk-item';
    var n = document.createElement('span');
    n.className = 'tk-name';
    n.textContent = name;
    var v = document.createElement('span');
    v.className = 'tk-val';
    v.textContent = valueText;
    item.appendChild(n);
    item.appendChild(v);
    if (chgText) {
      var c = document.createElement('span');
      c.className = 'tk-chg ' + dir;
      c.textContent = chgText;
      item.appendChild(c);
    }
    container.appendChild(item);
  }
  function addSeparator(container) {
    var sep = document.createElement('span');
    sep.className = 'tk-sep';
    sep.setAttribute('aria-hidden', 'true');
    container.appendChild(sep);
  }

  function renderTicker(data) {
    var wrap = $('#ticker-wrap');
    var items = $('#ticker-items');
    var meta = $('#ticker-meta');
    if (!wrap || !items || !data || typeof data !== 'object') return;

    var entries = [];
    var idx = data.indices || {};
    ['KOSPI', 'KOSDAQ'].forEach(function (code) {
      var it = idx[code];
      if (it && isNum(it.close)) {
        entries.push({
          name: it.name || code,
          value: fmtNum(it.close, 2),
          chg: arrow(it.changeRate) + fmtRate(it.changeRate, 2),
          dir: dirClass(it.changeRate)
        });
      }
    });
    var fx = data.fx || {};
    if (fx.USDKRW && isNum(fx.USDKRW.value)) {
      entries.push({
        name: '원/달러',
        value: fmtNum(fx.USDKRW.value, 2) + '원',
        chg: fmtRate(fx.USDKRW.changeRate, 2),
        dir: dirClass(fx.USDKRW.changeRate)
      });
    }
    var flow = (data.flows && data.flows.KOSPI) || null;
    if (flow) {
      if (isNum(flow.foreign)) {
        entries.push({ name: '외국인(코스피)', value: fmtEok(flow.foreign), chg: '', dir: dirClass(flow.foreign) });
      }
      if (isNum(flow.institution)) {
        entries.push({ name: '기관(코스피)', value: fmtEok(flow.institution), chg: '', dir: dirClass(flow.institution) });
      }
    }

    if (!entries.length) { wrap.hidden = true; return; }

    items.textContent = '';
    entries.forEach(function (e, i) {
      if (i > 0) addSeparator(items);
      addTickerItem(items, e.name, e.value, e.chg, e.dir);
    });

    var metaText = '';
    if (data.marketDate) {
      var md = String(data.marketDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(md)) md = md.slice(5);
      metaText = md + (data.generatedAtText && data.generatedAtText.length >= 16 ? ' ' + data.generatedAtText.substring(11, 16) : '') + ' 기준';
    }
    meta.textContent = metaText;
    wrap.hidden = false;
  }

  function loadTicker() {
    // 실패하면 조용히 숨김 (에러 표시 없음)
    if (typeof fetch !== 'function') return;
    fetch(LATEST_URL, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) { renderTicker(data); })
      .catch(function () { /* 조용히 폴백 */ });
  }

  /* ---------- 빠른 메모 ---------- */
  var memoValue = '';
  var memoTimer = null;
  var memoRevertTimer = null;

  function fmtClockShort(ts) {
    try {
      var parts = new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date(ts));
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      return map.month + '-' + map.day + ' ' + map.hour + ':' + map.minute;
    } catch (e) {
      var d = new Date(ts);
      return (d.getMonth() + 1) + '-' + d.getDate() + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    }
  }

  function setMemoStatus(text, saved) {
    var el = $('#memo-status');
    if (!el) return;
    el.textContent = text;
    el.className = 'save-status' + (saved ? ' is-saved' : '');
  }

  function loadMemo() {
    var text = '';
    var updatedAt = null;
    try {
      var raw = JSON.parse(localStorage.getItem(MEMO_KEY) || 'null');
      if (raw && typeof raw === 'object' && typeof raw.text === 'string') {
        text = raw.text;
        updatedAt = isNum(raw.updatedAt) ? raw.updatedAt : null;
      }
    } catch (e) {}
    memoValue = text;
    var input = $('#memo-input');
    if (input) input.value = text;
    updateMemoCount();
    if (text && updatedAt) setMemoStatus('자동 저장됨 · ' + fmtClockShort(updatedAt), true);
    else setMemoStatus(text ? '저장됨' : '저장된 메모 없음', !!text);
  }

  function saveMemo(silent) {
    try {
      localStorage.setItem(MEMO_KEY, JSON.stringify({ text: memoValue, updatedAt: Date.now() }));
      var now = Date.now();
      setMemoStatus(memoValue ? '자동 저장됨 · ' + fmtClockShort(now) : '저장된 메모 없음', !!memoValue);
      if (!silent) { /* 상태 표시로 충분 */ }
    } catch (e) {
      setMemoStatus('저장할 수 없습니다 (저장 공간 확인)', false);
    }
  }

  function updateMemoCount() {
    var el = $('#memo-count');
    if (el) el.textContent = memoValue.length.toLocaleString('ko-KR') + '자';
  }

  function resetMemoClearBtn() {
    var btn = $('#memo-clear');
    if (!btn) return;
    btn.classList.remove('is-confirm');
    btn.textContent = '메모 지우기';
    clearTimeout(memoRevertTimer);
  }

  function bindMemo() {
    var input = $('#memo-input');
    var btn = $('#memo-clear');
    if (!input) return;
    input.addEventListener('input', function () {
      memoValue = input.value;
      updateMemoCount();
      resetMemoClearBtn();
      setMemoStatus('저장 중…', false);
      clearTimeout(memoTimer);
      memoTimer = setTimeout(function () { saveMemo(); }, 300);
    });
    if (btn) {
      btn.addEventListener('click', function () {
        if (!btn.classList.contains('is-confirm')) {
          if (!memoValue) { toast('지울 메모가 없습니다'); return; }
          btn.classList.add('is-confirm');
          btn.textContent = '한 번 더 누르면 지워집니다';
          clearTimeout(memoRevertTimer);
          memoRevertTimer = setTimeout(resetMemoClearBtn, 3500);
          return;
        }
        clearTimeout(memoTimer);
        memoValue = '';
        input.value = '';
        updateMemoCount();
        resetMemoClearBtn();
        saveMemo();
        setMemoStatus('메모를 지웠습니다', false);
        toast('메모를 지웠습니다');
        input.focus();
      });
    }
  }

  /* ---------- 북마크 링크 ---------- */
  var links = [];

  function loadLinks() {
    links = [];
    try {
      var raw = JSON.parse(localStorage.getItem(LINKS_KEY) || 'null');
      if (Array.isArray(raw)) {
        links = raw.filter(function (l) {
          return l && typeof l === 'object' && typeof l.url === 'string' && /^https?:\/\//i.test(l.url);
        }).slice(0, MAX_LINKS).map(function (l, i) {
          return {
            id: String(l.id || ('l' + i)),
            name: String(l.name || '').slice(0, 40) || hostOf(l.url),
            url: l.url,
            addedAt: isNum(l.addedAt) ? l.addedAt : 0
          };
        });
      }
    } catch (e) { links = []; }
  }
  function saveLinks() {
    try { localStorage.setItem(LINKS_KEY, JSON.stringify(links)); } catch (e) {}
  }
  function hostOf(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; }
  }
  function hashColor(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return TILE_COLORS[h % TILE_COLORS.length];
  }
  function showLinkError(msg) {
    var el = $('#link-error');
    if (!el) return;
    if (!msg) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false;
    el.textContent = msg;
  }

  function renderLinks() {
    var list = $('#link-list');
    var empty = $('#link-empty');
    var count = $('#links-count');
    if (!list) return;
    list.textContent = '';
    if (count) count.textContent = links.length.toLocaleString('ko-KR') + '개';
    if (empty) empty.hidden = links.length > 0;

    links.forEach(function (link) {
      var li = document.createElement('li');
      li.className = 'link-item';

      var tile = document.createElement('span');
      tile.className = 'link-tile';
      tile.style.background = hashColor(link.name + link.url);
      tile.setAttribute('aria-hidden', 'true');
      tile.textContent = (link.name.trim().charAt(0) || '?').toUpperCase();

      var a = document.createElement('a');
      a.className = 'link-anchor';
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      var nm = document.createElement('span');
      nm.className = 'link-name';
      nm.textContent = link.name;
      var host = document.createElement('span');
      host.className = 'link-host';
      host.textContent = hostOf(link.url);
      a.appendChild(nm);
      a.appendChild(host);

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'link-del';
      del.setAttribute('aria-label', link.name + ' 링크 삭제');
      del.title = '삭제';
      del.textContent = '✕';
      del.addEventListener('click', function () {
        var idx = links.indexOf(link);
        if (idx < 0) return;
        links.splice(idx, 1);
        saveLinks();
        renderLinks();
        toast('링크를 삭제했습니다');
      });

      li.appendChild(tile);
      li.appendChild(a);
      li.appendChild(del);
      list.appendChild(li);
    });
  }

  function normalizeUrl(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) s = 'https://' + s;
    var u;
    try { u = new URL(s); } catch (e) { return null; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!u.hostname) return null;
    return u.href;
  }

  function bindLinks() {
    var form = $('#link-form');
    var nameInput = $('#link-name');
    var urlInput = $('#link-url');
    if (!form) return;

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      showLinkError('');
      var name = (nameInput.value || '').trim();
      var url = normalizeUrl(urlInput.value);
      if (!url) {
        showLinkError('주소를 확인해 주세요. http:// 또는 https://로 시작하는 주소만 추가할 수 있습니다.');
        urlInput.focus();
        return;
      }
      if (links.length >= MAX_LINKS) {
        showLinkError('링크는 최대 ' + MAX_LINKS + '개까지 추가할 수 있습니다. 오래된 링크를 정리해 주세요.');
        return;
      }
      if (!name) name = hostOf(url);
      if (name.length > 40) name = name.slice(0, 40);

      links.unshift({
        id: 'l' + Date.now() + Math.floor(Math.random() * 1000),
        name: name,
        url: url,
        addedAt: Date.now()
      });
      saveLinks();
      renderLinks();
      form.reset();
      showLinkError('');
      toast('링크를 추가했습니다');
      nameInput.focus();
    });

    if (nameInput) nameInput.addEventListener('input', function () { showLinkError(''); });
    if (urlInput) urlInput.addEventListener('input', function () { showLinkError(''); });
  }

  /* ---------- 시작 ---------- */
  function init() {
    initTheme();
    renderClock();
    setInterval(renderClock, 30000);

    loadMemo();
    bindMemo();
    resetMemoClearBtn();

    loadLinks();
    bindLinks();
    renderLinks();

    loadTicker();
    setInterval(loadTicker, 300000); // 5분마다 조용히 갱신
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
