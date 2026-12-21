/* ============================================================
   보험사 상품 종합 비교 — app.js
   외부 라이브러리 없음 · 모든 저장은 localStorage(이 기기 전용)
   ============================================================ */
(function () {
  'use strict';

  // 콘솔 오류 수집(검증용) — 화면에는 표시하지 않음
  window.__insErrors = window.__insErrors || [];
  window.addEventListener('error', function (e) { window.__insErrors.push(String((e && e.message) || e)); });
  window.addEventListener('unhandledrejection', function (e) { window.__insErrors.push('rejection: ' + ((e && e.reason) || '')); });

  var D = window.INS_DATA;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var LS = {
    theme: 'ins-compare-web:theme',
    quotes: 'ins-compare-web:quotes-v1',
    checklist: 'ins-compare-web:checklist-v1',
    ic: 'ins-compare-web:comparator-v1'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function num(n, d) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return Number(n).toLocaleString('ko-KR', { maximumFractionDigits: d === undefined ? 0 : d });
  }
  function won(n) { return num(Math.round(n)) + '원'; }
  function pct(n) { return (Math.round(n * 10) / 10).toLocaleString('ko-KR') + '%'; }
  function uid() { return 'id' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
  function loadJSON(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function sourceLabel(srcId) {
    var s = D.sources[srcId];
    return s ? s.name : (srcId || '');
  }
  function sourceLink(srcId) {
    var s = D.sources[srcId];
    if (!s) return esc(srcId || '');
    return '<a href="' + esc(encodeURI(s.url)) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>';
  }
  function companyById(id) { for (var i = 0; i < D.companies.length; i++) if (D.companies[i].id === id) return D.companies[i]; return null; }
  function companyByName(name) { for (var i = 0; i < D.companies.length; i++) if (D.companies[i].name === name) return D.companies[i]; return null; }

  /* ============================================================
     테마
     ============================================================ */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var icon = $('#theme-icon'); if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0e14' : '#f2f5fa');
  }
  function initTheme() {
    var saved = null; try { saved = localStorage.getItem(LS.theme); } catch (e) {}
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
    var btn = $('#theme-toggle');
    if (btn) btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(LS.theme, next); } catch (e) {}
    });
  }

  /* ============================================================
     모달
     ============================================================ */
  function openModal(title, html) {
    $('#modal-title').textContent = title;
    $('#modal-body').innerHTML = html;
    $('#modal').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modal-close').focus();
  }
  function closeModal() {
    $('#modal').hidden = true;
    document.body.style.overflow = '';
    $('#modal-body').innerHTML = '';
  }
  function initModal() {
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal').addEventListener('click', function (e) { if (e.target && e.target.getAttribute('data-close') === '1') closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
  }

  /* ============================================================
     1) ⚡ 나이·성별 즉시 비교기
     ============================================================ */
  var icState = loadJSON(LS.ic, null) || { age: 40, gender: 'M', uw: 'health', group: 'all' };
  if (!icState.age || icState.age < 20 || icState.age > 75) icState.age = 40;
  if (['M', 'F'].indexOf(icState.gender) < 0) icState.gender = 'M';
  if (['health', 'simple', 'both'].indexOf(icState.uw) < 0) icState.uw = 'health';
  if (['all', 'silson', 'cancer', 'health', 'auto'].indexOf(icState.group) < 0) icState.group = 'all';

  var SIMPLE_NAMES = {
    nhfire: 'NH농협손해보험', shinhanEZ: '신한EZ손해보험', nhli: 'NH농협생명', lotteins: '롯데손해보험',
    heungkukfire: '흥국화재', samsunglife: '삼성생명', meritzfire: '메리츠화재', hyundai: '현대해상',
    hanwhafire: '한화손해보험', kb: 'KB손해보험', db: 'DB손해보험', samsungfire: '삼성화재',
    shinhanlife: '신한라이프', miraeasset: '미래에셋생명', hanwhalife: '한화생명', kyobolifeplanet: '교보라이프플래닛생명', dongyang: '동양생명'
  };

  /* ---- 확률·추정 도우미 (모두 '참고 범위(추정)' 배지로 표시) ---- */
  var CANCER_AGE_ANCHORS = [[20, 0.55], [30, 0.74], [40, 1], [50, 1.55], [60, 2.4], [70, 3.6], [75, 4.4]];
  function interpAnchors(anchors, x) {
    if (x <= anchors[0][0]) {
      var a0 = anchors[0], a1 = anchors[1];
      return Math.max(0.05, a0[1] + (x - a0[0]) * (a1[1] - a0[1]) / (a1[0] - a0[0]));
    }
    var last = anchors[anchors.length - 1];
    if (x >= last[0]) {
      var p0 = anchors[anchors.length - 2], p1 = last;
      return p1[1] + (x - p1[0]) * (p1[1] - p0[1]) / (p1[0] - p0[0]);
    }
    for (var i = 0; i < anchors.length - 1; i++) {
      var lo = anchors[i], hi = anchors[i + 1];
      if (x >= lo[0] && x <= hi[0]) return lo[1] + (x - lo[0]) * (hi[1] - lo[1]) / (hi[0] - lo[0]);
    }
    return 1;
  }
  function cancerAgeFactor(age) { return interpAnchors(CANCER_AGE_ANCHORS, age); }
  function cancerGenderFactor(g) { return g === 'F' ? 1.7 : 1; }

  /* 5세대 실손 공시 범위(연령·성별) — 보간/외삽 */
  function silson5Range(age, gender) {
    var g = gender;
    var a = D.silson5Ranges;
    var ages = [30, 40, 50, 60];
    var loAnchors = ages.map(function (x) { return [x, a[x][g][0]]; });
    var hiAnchors = ages.map(function (x) { return [x, a[x][g][1]]; });
    var lo = interpAnchors(loAnchors, age);
    var hi = interpAnchors(hiAnchors, age);
    var exact = !!a[age] && !a[age].est;
    return { lo: Math.round(lo), hi: Math.round(hi), exactRange: exact };
  }

  /* 유병력자 실손 rank (40세 평균 기준) → 5세대 미공시 회사 위치 추정용 */
  function simplePercentile(companyId, gender) {
    var ids = Object.keys(D.simpleSilson).filter(function (id) { return D.simpleSilson[id][40]; });
    var vals = ids.map(function (id) {
      var r = D.simpleSilson[id][40][gender] || D.simpleSilson[id][40].M;
      return { id: id, v: (r[0] + r[1]) / 2 };
    }).sort(function (x, y) { return x.v - y.v; });
    var idx = -1; for (var i = 0; i < vals.length; i++) if (vals[i].id === companyId) idx = i;
    if (idx < 0) return 0.5;
    return vals.length > 1 ? idx / (vals.length - 1) : 0.5;
  }

  function actualQuotesStore() {
    var s = loadJSON(LS.quotes, null);
    return s && s.cases ? s : null;
  }
  function parseProfile(profile) {
    var out = { age: null, gender: null };
    var m = /(\d{2})\s*세/.exec(profile || '');
    if (m) out.age = parseInt(m[1], 10);
    if (/여/.test(profile || '')) out.gender = 'F';
    else if (/남/.test(profile || '')) out.gender = 'M';
    return out;
  }
  function uwKindOf(uw) { return /^유병력자/.test(uw || '') ? 'simple' : 'health'; }

  function findActualQuote(companyName, groupKey, age, gender, uwKind) {
    var store = actualQuotesStore(); if (!store) return null;
    var groupMap = { silson: '실손', cancer: '암', health: '건강·종합', auto: '자동차' };
    var wantGroup = groupMap[groupKey];
    var hits = [];
    (store.cases || []).forEach(function (c) {
      if (c.isSample) return; // 예시 데이터는 '실제 입력'으로 쓰지 않음
      if (wantGroup && c.group !== wantGroup) return;
      var pp = parseProfile(c.profile);
      var rAge = null, rGen = null;
      (c.rows || []).forEach(function (r) {
        if (r.company !== companyName) return;
        if (uwKindOf(r.uw) !== uwKind) return;
        var a = r.age || pp.age, g = r.gender || pp.gender;
        if (age && a && a !== age) return;
        if (gender && g && g !== gender) return;
        if (!r.premium) return;
        hits.push({ row: r, caseName: c.name });
      });
    });
    if (!hits.length) return null;
    hits.sort(function (a, b) { return a.row.premium - b.row.premium; });
    return hits[0];
  }

  /* ---- 금액 객체 만들기: {tier, display, value, lo, hi, basis, source, product} ---- */
  function actualAmount(hit, unit) {
    var v = hit.row.premium;
    return {
      tier: 'actual', value: v, lo: v, hi: v, unit: unit || '원',
      display: (unit === '%' ? v + '%' : won(v)),
      basis: '내가 입력한 실제 견적 · ' + hit.caseName + (hit.row.product ? ' · ' + hit.row.product : ''),
      source: 'local'
    };
  }
  function officialAmount(v, unit, basis, source, product) {
    return { tier: 'official', value: v, lo: v, hi: v, unit: unit || '원', display: unit === '%' ? pct(v) : won(v), basis: basis, source: source, product: product };
  }
  function officialRangeAmount(lo, hi, basis, source, product) {
    if (lo === hi) return officialAmount(lo, '원', basis, source, product);
    return {
      tier: 'official', value: (lo + hi) / 2, lo: lo, hi: hi, unit: '원',
      display: won(lo) + '~' + won(hi), basis: basis, source: source, product: product
    };
  }
  function estAmount(lo, hi, unit, basis, product) {
    lo = Math.round(lo); hi = Math.round(hi);
    if (lo > hi) { var t = lo; lo = hi; hi = t; }
    var mid = (lo + hi) / 2;
    return {
      tier: 'est', value: mid, lo: lo, hi: hi, unit: unit || '원',
      display: unit === '%' ? ('약 ' + pct(lo) + '~' + pct(hi)) : ('약 ' + won(lo) + '~' + won(hi)),
      basis: basis, source: '', product: product
    };
  }

  /* ---- 실손: 건강체(5세대) ---- */
  function silsonHealthAmount(company, age, gender) {
    var compId = company.id;
    var hit = findActualQuote(company.name, 'silson', age, gender, 'health');
    if (hit) return actualAmount(hit);
    var ex = D.silson5_40[compId];
    if (age === 40 && ex && ex[gender]) {
      return officialAmount(ex[gender], '원',
        ex.cond + ' · ' + ex.date + ' · ' + sourceLabel(ex.src), ex.src, '5세대 실손의료보험(기본+특약1+2)');
    }
    var rng = silson5Range(age, gender);
    var p = simplePercentile(compId, gender);
    var mid = rng.lo + p * (rng.hi - rng.lo);
    var bandLo = Math.max(rng.lo * 0.6, mid * 0.9), bandHi = Math.min(rng.hi * 1.4, mid * 1.1);
    return estAmount(bandLo, bandHi, '원',
      '공시 범위(' + won(rng.lo) + '~' + won(rng.hi) + ')에 이 회사 유병력자 40세 위치를 적용한 추정 · 보험다모아/설계 전산 확인',
      '5세대 실손의료보험(기본+특약1+2)');
  }

  /* ---- 실손: 유병력자 ---- */
  function simpleSilsonAmount(company, age, gender) {
    var compId = company.id;
    var hit = findActualQuote(company.name, 'silson', age, gender, 'simple');
    if (hit) return actualAmount(hit);
    var data = D.simpleSilson[compId];
    if (!data) return null;
    var anchorsLo = [], anchorsHi = [];
    [30, 40, 50].forEach(function (a) {
      var r = data[a][gender] || data[a].M;
      anchorsLo.push([a, r[0]]); anchorsHi.push([a, r[1]]);
    });
    var lo = interpAnchors(anchorsLo, age), hi = interpAnchors(anchorsHi, age);
    if (data[age] && data[age][gender]) {
      var r = data[age][gender];
      return officialRangeAmount(r[0], r[1],
        '유병력자 실손 공시(금융위 실손보험정보, 기준일 2026-07-01) · ' + age + '세 ' + (gender === 'M' ? '남' : '여') + (r[0] === r[1] ? '' : ' · 다이렉트~일반 범위'),
        'kcdSimple', '유병력자 실손의료보험(간편심사)');
    }
    return estAmount(lo * 0.92, hi * 1.08, '원',
      '유병력자 실손 30·40·50세 공시 보간/외삽(±8%) 추정 · 보험다모아/설계 전산 확인',
      '유병력자 실손의료보험(간편심사)');
  }

  /* 유병력자 실손 30/40/50 정확값을 숫자 range로 (테이블·비교용) */
  function simpleSilsonAt(companyId, age, gender) {
    var data = D.simpleSilson[companyId]; if (!data) return null;
    if (data[age] && data[age][gender]) return data[age][gender];
    var loA = [], hiA = [];
    [30, 40, 50].forEach(function (a) { var r = data[a][gender] || data[a].M; loA.push([a, r[0]]); hiA.push([a, r[1]]); });
    return [Math.round(interpAnchors(loA, age)), Math.round(interpAnchors(hiA, age))];
  }

  /* ---- 암 ---- */
  function cancerHealthAmount(company, age, gender) {
    var compId = company.id;
    var hit = findActualQuote(company.name, 'cancer', age, gender, 'health');
    if (hit) return actualAmount(hit);
    var ex = D.cancerDisclosure40M[compId];
    if (age === 40 && gender === 'M' && ex) {
      return officialAmount(ex.premium, '원',
        '보험다모아 2026-11-14 조회 · 남 40세 · 비갱신 80세만기·20년납·일반암 1,000만원 · ' + ex.product, ex.src, ex.product);
    }
    var f = cancerAgeFactor(age) * cancerGenderFactor(gender);
    if (ex) {
      var v = ex.premium * f;
      return estAmount(v * 0.88, v * 1.12, '원',
        '보험다모아 공시(40세 남 ' + won(ex.premium) + ')의 연령·성별 환산 추정 · 보험다모아 확인',
        ex.product);
    }
    var r = D.cancerRange40M;
    return estAmount(r.lo * f, r.hi * f, '원',
      '보험다모아 40세 남 공시 범위(' + won(r.lo) + '~' + won(r.hi) + ')의 연령·성별 환산 추정 · 보험다모아/공시실 확인',
      '암보험(일반암 진단비 1,000만 기준)');
  }
  function cancerSimpleAmount(company, age, gender, healthAmt) {
    var compId = company.id;
    var hit = findActualQuote(company.name, 'cancer', age, gender, 'simple');
    if (hit) return actualAmount(hit);
    if (age === 40 && compId === 'hanainsure' && D.cancerExamples) {
      var o = gender === 'M' ? { v: 15140, p: '하나더스마트 바로받는 3.5.5 간편 암보험(2604)' } : { v: 23254, p: '하나더스마트 바로받는 3.5.5 간편 암보험(2604)' };
      return officialAmount(o.v, '원',
        '공시 예시(서민머니 2026-06-15) · 40세 ' + (gender === 'M' ? '남' : '여') + ' · 3.5.5 간편 · 상품·보장 상이', 'seominCancer', o.p);
    }
    var lo = healthAmt.lo * 1.15, hi = healthAmt.hi * 1.45;
    return estAmount(lo, hi, '원',
      '건강체 기준 × 유병자 할증 11~45% 공개 사례 적용 추정(뱅크샐러드·금감원) · 보험사 공시 없음',
      '암보험(간편심사 3.2.5~3.5.5)');
  }

  /* ---- 건강·종합 (업권 공개 사례 기반 추정) ---- */
  function healthAmount(company, age, gender, uwKind) {
    var hit = findActualQuote(company.name, 'health', age, gender, uwKind);
    if (hit) return actualAmount(hit);
    var base50M = uwKind === 'simple' ? 96550 : 66800;
    var f = cancerAgeFactor(age) / cancerAgeFactor(50) * (gender === 'F' ? 1.6 : 1);
    var c = base50M * f;
    return estAmount(c * 0.85, c * 1.15, '원',
      (uwKind === 'simple' ? '금감원 공개 사례(50세 남 간편 96,550원)' : '금감원 공개 사례(50세 남 일반 66,800원)') + ' 연령·성별 환산 광범위 참고치 · 회사별 공시 없음 → 설계 조회 필요',
      (company.health && company.health.product) || '건강·종합보험');
  }

  /* ---- 자동차 참고 (대면 대비 다이렉트 절감률) ---- */
  function autoAmount(company) {
    var hit = findActualQuote(company.name, 'auto', null, null, 'health');
    if (hit) return actualAmount(hit, '%');
    if (!company.auto || !company.auto.name || /미취급/.test(company.auto.name)) return null;
    if (company.auto.cmSaving) {
      return officialAmount(company.auto.cmSaving, '%',
        '회사 안내 기준 자사 오프라인 대비 다이렉트 절감률 · 주행거리 최대 할인 ' + (company.auto.mileageMax ? company.auto.mileageMax + '%' : '공시 확인 필요') + ' · 실보험료는 보험다모아 조회',
        'kpubTerms', company.auto.name);
    }
    return estAmount(16.8, 22.3, '%',
      '업계 평균 다이렉트 절감률 16.8~22.3%(약 19%) · 회사 공시 없음 → 견적 조회 필요',
      company.auto.name);
  }

  function silsonSellers() {
    return D.companies.filter(function (c) { return c.silson5 || D.simpleSilson[c.id]; });
  }

  function buildGroupRows(group, uw) {
    var rows = [];
    if (group === 'silson') {
      var list = silsonSellers();
      if (uw === 'simple' || uw === 'both') list = list.filter(function (c) { return !!D.simpleSilson[c.id]; });
      list.forEach(function (c) {
        var aH = (uw === 'health' || uw === 'both') ? silsonHealthAmount(c, icState.age, icState.gender) : null;
        var aS = (uw === 'simple' || uw === 'both') ? simpleSilsonAmount(c, icState.age, icState.gender) : null;
        if (!aH && !aS) return;
        rows.push({
          companyId: c.id, companyName: c.name, type: c.type,
          product: (uw === 'simple' ? '유병력자 실손(간편심사)' : '5세대 실손(기본+특약1+2)'),
          health: aH, simple: aS,
          note: (uw === 'simple' ? '유병력자 실손 — 자기부담·한도 일반 실손과 상이' : (uw === 'health' ? c.silsonNote : ''))
        });
      });
    } else if (group === 'cancer') {
      D.companies.forEach(function (c) {
        var aH = (uw === 'health' || uw === 'both') ? cancerHealthAmount(c, icState.age, icState.gender) : null;
        var aS = (uw === 'simple' || uw === 'both') ? cancerSimpleAmount(c, icState.age, icState.gender, aH || cancerHealthAmount(c, icState.age, icState.gender)) : null;
        rows.push({
          companyId: c.id, companyName: c.name, type: c.type,
          product: (c.cancer && c.cancer.product) || '암보험',
          health: aH, simple: aS,
          note: (c.cancer && c.cancer.note) || ''
        });
      });
    } else if (group === 'health') {
      D.companies.forEach(function (c) {
        var aH = (uw === 'health' || uw === 'both') ? healthAmount(c, icState.age, icState.gender, 'health') : null;
        var aS = (uw === 'simple' || uw === 'both') ? healthAmount(c, icState.age, icState.gender, 'simple') : null;
        rows.push({
          companyId: c.id, companyName: c.name, type: c.type,
          product: (c.health && c.health.product) || '건강·종합보험',
          health: aH, simple: aS,
          note: (c.health && c.health.note) || ''
        });
      });
    } else if (group === 'auto') {
      D.companies.forEach(function (c) {
        if (c.type !== '손보') return;
        var a = autoAmount(c);
        if (!a) return;
        rows.push({ companyId: c.id, companyName: c.name, type: c.type, product: (c.auto && c.auto.name) || '자동차보험', health: a, simple: null, note: (c.auto && c.auto.summary) || '' });
      });
    }
    return rows;
  }

  function rowSortValue(r, uw) {
    var a = uw === 'simple' ? r.simple : (uw === 'both' ? (r.health || r.simple) : r.health);
    if (!a) a = r.health || r.simple;
    return a ? a.value : Infinity;
  }

  function amountCell(a, uwKind, rowMeta) {
    if (!a) return '<span class="muted">—</span>';
    var badge = a.tier === 'actual' ? '<span class="badge badge-actual">🟢 실제 입력</span>'
      : a.tier === 'official' ? '<span class="badge badge-official">🔵 공시 기준</span>'
      : '<span class="badge badge-est">🟡 참고 범위(추정)</span>';
    var valCls = a.tier === 'est' ? 'amt-est' : 'amt-val';
    var diffNote = '';
    if (uwKind === 'simple' && rowMeta && rowMeta.health && rowMeta.health.value) {
      var p = (a.value - rowMeta.health.value) / rowMeta.health.value * 100;
      if (isFinite(p) && p > 0) diffNote = '<span class="amt-sub">건강체 대비 +' + num(a.value - rowMeta.health.value) + '원 (+' + pct(p) + ')</span>';
    }
    return '<div class="amt-line">' + badge + '</div>' +
      '<div class="' + valCls + '">' + esc(a.display) + '</div>' +
      (a.tier === 'est' ? '<span class="amt-sub">추정 참고 구간 · 확정 아님</span>' : '') + diffNote;
  }

  function renderInstant() {
    var age = icState.age, gender = icState.gender, uw = icState.uw, group = icState.group;
    var genderKo = gender === 'M' ? '남성' : '여성';
    var uwKo = uw === 'health' ? '건강체(표준체)' : uw === 'simple' ? '유병력자(간편)' : '건강체 vs 유병력자 나란히';
    var groupList = group === 'all' ? ['silson', 'cancer', 'health', 'auto'] : [group];
    var groupTitles = {
      silson: '🩺 실손의료보험 (5세대 / 유병력자 실손)',
      cancer: '🎗️ 암보험 (일반암 진단비 1,000만·비갱신 80세만기·20년납 기준)',
      health: '💊 건강·종합보험 (업권 공개 사례 환산 참고 범위)',
      auto: '🚗 자동차보험 다이렉트 참고 (대면 대비 절감률)'
    };

    $('#ic-age-num').value = age;
    $('#ic-age-range').value = age;
    $$('#ic-age-chips .chip').forEach(function (b) { b.classList.toggle('is-active', +b.dataset.age === age); });
    $$('#ic-gender .seg').forEach(function (b) { var on = b.dataset.gender === gender; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    $$('#ic-uw .seg').forEach(function (b) { var on = b.dataset.uw === uw; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    $$('#ic-group .seg').forEach(function (b) { var on = b.dataset.group === group; b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });

    $('#ic-meta').textContent = '기준일 ' + D.asOf + ' · 공시·보도자료 확인값만 표기';
    $('#ic-cond').textContent = '선택 조건: 만 ' + age + '세 · ' + genderKo + ' · ' + uwKo + ' · ' + (group === 'all' ? '전체 상품군' : groupTitles[group].split(' ')[1] || group);

    var wrap = $('#ic-table-wrap');
    var chart = $('#ic-chart');
    var summary = $('#ic-summary');
    wrap.innerHTML = '';
    chart.innerHTML = '';
    summary.innerHTML = '';
    var any = false;

    groupList.forEach(function (g) {
      var rows = buildGroupRows(g, uw);
      if (!rows.length) return;
      any = true;
      rows.sort(function (a, b) { return rowSortValue(a, uw) - rowSortValue(b, uw); });
      var expandedMap = icState.expanded || {};
      var collapsed = (group === 'all' && !expandedMap[g] && rows.length > 8);
      var shown = collapsed ? rows.slice(0, 8) : rows;

      // heading
      var head = document.createElement('div');
      head.className = 'section-head';
      head.style.marginTop = '16px';
      head.innerHTML = '<h3 class="sub-h" style="margin:0">' + groupTitles[g] + '</h3><span class="section-note">' +
        (g === 'silson' ? (uw === 'simple' ? '유병력자 실손 30·40·50세 공시' : '5세대 실손 공시') : g === 'cancer' ? '보험다모아 2026-11-14 조회' : g === 'health' ? '금감원 공개 사례 환산' : '보험사 안내·업계 공시') + '</span>';
      wrap.appendChild(head);

      var tw = document.createElement('div');
      tw.className = 'table-wrap';
      var showBoth = (uw === 'both' && g !== 'auto');
      var html = '<table class="data-table ic-table" aria-label="' + esc(groupTitles[g]) + ' 즉시 비교"><thead><tr>' +
        '<th class="rank">#</th><th>보험사</th><th>대표 상품</th>' +
        (showBoth ? '<th>건강체(표준체)</th><th>유병력자(간편)</th>' : '<th>' + (g === 'auto' ? '다이렉트 절감 참고' : '월 보험료') + '</th>') +
        '<th>기준·근거</th><th>액션</th></tr></thead><tbody>';

      function primaryOf(r) { return (uw === 'simple' ? r.simple : (uw === 'both' ? (r.health || r.simple) : r.health)) || r.health || r.simple; }
      var firstOfficial = -1;
      for (var fi = 0; fi < shown.length; fi++) { if (primaryOf(shown[fi]) && primaryOf(shown[fi]).tier !== 'est') { firstOfficial = fi; break; } }
      var chartItems = [];
      shown.forEach(function (r, idx) {
        var comp = companyById(r.companyId);
        var primary = primaryOf(r);
        var basis = primary ? primary.basis : '';
        var actBtn = '<button type="button" class="btn btn-ghost btn-sm js-actual" data-company="' + esc(r.companyName) + '" data-group="' + g + '" data-uw="' + (uw === 'both' ? 'health' : uw) + '">실제 금액 입력</button>';
        var linkBtn = comp && comp.official && comp.official.home ? '<a class="icon-link" href="' + esc(comp.official.home) + '" target="_blank" rel="noopener">공시실/홈</a>' : '';
        html += '<tr class="' + (idx === firstOfficial ? 'is-first' : '') + '">' +
          '<td class="rank">' + (idx === firstOfficial ? '🥇' : (primary && primary.tier === 'est' ? '≈' : idx + 1)) + '</td>' +
          '<td><span class="co-name">' + esc(r.companyName) + '</span><span class="sub">' + esc(r.type) + '</span></td>' +
          '<td>' + esc(r.product) + (r.note ? '<span class="sub">' + esc(String(r.note).slice(0, 110)) + (String(r.note).length > 110 ? '…' : '') + '</span>' : '') + '</td>' +
          (showBoth ? '<td class="amt-cell">' + amountCell(r.health, 'health', r) + '</td><td class="amt-cell">' + amountCell(r.simple, 'simple', r) + '</td>'
            : '<td class="amt-cell">' + amountCell(primary, uw === 'simple' ? 'simple' : 'health', r) + '</td>') +
          '<td><span class="table-note">' + esc(basis) + '</span></td>' +
          '<td class="actions">' + actBtn + '<br>' + linkBtn + '</td></tr>';
        if (showBoth) {
          if (r.health) chartItems.push({ name: r.companyName + ' · 건강체', a: r.health, cls: 'health' });
          if (r.simple) chartItems.push({ name: r.companyName + ' · 간편', a: r.simple, cls: 'est' });
        } else {
          chartItems.push({ name: r.companyName, a: primary, cls: (primary.tier === 'actual' ? 'actual' : primary.tier === 'official' ? 'official' : 'est') });
        }
      });
      html += '</tbody></table>';
      tw.innerHTML = html;
      wrap.appendChild(tw);
      if (group === 'all' && rows.length > 8) {
        var expBtn = document.createElement('button');
        expBtn.type = 'button';
        expBtn.className = 'btn btn-ghost btn-sm';
        expBtn.style.marginTop = '8px';
        expBtn.textContent = collapsed ? ('이 그룹 전체 보기 (' + rows.length + '개사) ▾') : '접기 ▴';
        expBtn.addEventListener('click', function () {
          icState.expanded = icState.expanded || {};
          icState.expanded[g] = !expandedMap[g];
          renderInstant();
        });
        wrap.appendChild(expBtn);
      }

      // chart for this group
      var maxV = 0; chartItems.forEach(function (it) { if (it.a) maxV = Math.max(maxV, it.a.value); });
      var chartWrap = document.createElement('div');
      chartWrap.className = 'chart-card';
      chartWrap.innerHTML = '<div class="chart-head"><h3>' + groupTitles[g].replace(/^[^ ]+ /, '') + ' 순위 막대차트</h3><span class="muted">' +
        (g === 'auto' ? '대면 대비 절감률(%)' : '월 보험료(원) · 막대가 짧을수록 저렴') + '</span></div><div class="bar-list"></div>';
      var bl = chartWrap.querySelector('.bar-list');
      chartItems.sort(function (a, b) { return a.a.value - b.a.value; }).slice(0, group === 'all' && collapsed ? 8 : 16).forEach(function (it) {
        var w = maxV ? Math.max(3, it.a.value / maxV * 100) : 3;
        var rowEl = document.createElement('div');
        rowEl.className = 'bar-row';
        rowEl.innerHTML = '<span class="bar-label" title="' + esc(it.name) + '">' + esc(it.name) + '</span>' +
          '<span class="bar-track"><span class="bar-fill ' + it.cls + '" style="width:' + w.toFixed(1) + '%"></span></span>' +
          '<span class="bar-value">' + esc(it.a.tier === 'est' ? it.a.display : it.a.display) + '</span>';
        bl.appendChild(rowEl);
      });
      chart.appendChild(chartWrap);

      // summary card for this group: cheapest official/actual & top est
      var officialRows = rows.filter(function (r) { return ((uw === 'simple' ? r.simple : r.health) || r.health || r.simple).tier !== 'est'; });
      var pick = officialRows[0] || rows[0];
      var pa = pick ? ((uw === 'simple' ? pick.simple : pick.health) || pick.health || pick.simple) : null;
      if (pick && pa) {
        var sc = document.createElement('div');
        sc.className = 'sum-card';
        var shortG = { silson: '실손', cancer: '암보험', health: '건강·종합', auto: '자동차 참고' }[g];
        sc.innerHTML = '<span class="muted">' + shortG + ' ' + (pa.tier === 'est' ? '참고 최저' : '공시·실제 입력 최저') + '</span> <b>' + esc(pick.companyName) + '</b> ' + esc(pa.display) +
          ' <span class="badge ' + (pa.tier === 'actual' ? 'badge-actual' : pa.tier === 'official' ? 'badge-official' : 'badge-est') + '">' + (pa.tier === 'actual' ? '🟢 실제 입력' : pa.tier === 'official' ? '🔵 공시 기준' : '🟡 추정') + '</span>';
        summary.appendChild(sc);
      }
    });

    $('#ic-empty').hidden = any;
    if (!any) $('#ic-empty').textContent = '선택한 조건에 표시할 수 있는 데이터가 없습니다.';

    // method note
    var m = $('#ic-method');
    m.innerHTML = '<b>금액 3단계 배지</b><ul>' +
      '<li><b>🟢 실제 입력</b>: 이 기기 <code>금액 비교</code> 보드에 저장한 내 견적 중 (회사·나이·성별·심사유형·상품군)이 일치하는 금액. 가장 우선 표시.</li>' +
      '<li><b>🔵 공시 기준</b>: 웹 검색으로 확인한 실제 공시/보도자료 금액. 조건(나이·성별·납기·보장·기준일·출처)이 정확히 맞는 칸에만 표시.<br>· 5세대 실손: 40세 남 기준 일부 회사(삼성 14,828·메리츠 13,350·한화 13,807·흥국 16,613·농협 11,171·롯데 23,321원)만 확인됨. 40세 여는 농협·롯데만, 40세 남도 현대·DB·KB 등은 공시 금액 미확인.<br>· 유병력자 실손: 30·40·50세 남/여 12개사 금융위 실손보험정보(2026-07-01).<br>· 암: 40세 남 비갱신 80세만기·20년납·일반암 1,000만 기준 보험다모아(2026-11-14) 6개사.</li>' +
      '<li><b>🟡 참고 범위(추정)</b>: 공시 금액이 없는 연령/성별/회사. 확정 금액이 아니므로 <b>범위(최저~최고)</b>로만 표시. 5세대 실손은 생·손보협회 공시 연령·성별 범위(30~60세)를 보간/외삽하고 회사별 유병력자 실손 40세 위치를 적용, 암은 보험다모아 40세 남 범위에 연령·성별 계수(여성 1.7배) 적용, 건강·종합은 금감원 공개 사례(50세 남 5,000만 일반 66,800원·간편 96,550원)를 환산, 자동차는 업계 평균 절감률 16.8~22.3%.</li>' +
      '</ul>' +
      '<b>한계</b>: 보험사 실시간 전산(본인인증·캡차)에는 접속할 수 없어 실제 견적을 대신 조회하지 않습니다. 회사별 요율·인수심사·특약에 따라 실제 금액은 달라지므로 반드시 <a href="https://e-insmarket.or.kr/" target="_blank" rel="noopener">보험다모아</a> 또는 각 사 다이렉트/설계 화면에서 확인하세요.';

    try { localStorage.setItem(LS.ic, JSON.stringify(icState)); } catch (e) {}
  }

  /* ---- 즉시 비교기 이벤트 ---- */
  function initInstant() {
    var ageNum = $('#ic-age-num'), ageRange = $('#ic-age-range');
    function setAge(raw) {
      var a = parseInt(raw, 10);
      if (isNaN(a)) return;
      a = Math.max(20, Math.min(75, a));
      icState.age = a; renderInstant();
    }
    ageNum.addEventListener('input', function () { if (ageNum.value !== '') setAge(ageNum.value); });
    ageNum.addEventListener('change', function () { setAge(ageNum.value || 40); });
    ageRange.addEventListener('input', function () { setAge(ageRange.value); });
    $$('#ic-age-chips .chip').forEach(function (b) { b.addEventListener('click', function () { setAge(b.dataset.age); }); });
    $$('#ic-gender .seg').forEach(function (b) { b.addEventListener('click', function () { icState.gender = b.dataset.gender; renderInstant(); }); });
    $$('#ic-uw .seg').forEach(function (b) { b.addEventListener('click', function () { icState.uw = b.dataset.uw; renderInstant(); }); });
    $$('#ic-group .seg').forEach(function (b) { b.addEventListener('click', function () { icState.group = b.dataset.group; renderInstant(); }); });

    $('#ic-table-wrap').addEventListener('click', function (e) {
      var btn = e.target.closest('.js-actual'); if (!btn) return;
      openQuickQuote(btn.dataset.company, btn.dataset.group, btn.dataset.uw);
    });
    renderInstant();
  }

  /* ---- 실제 금액 입력 모달 ---- */
  function openQuickQuote(companyName, group, uwKind) {
    var comp = companyByName(companyName);
    var gLabel = { silson: '실손', cancer: '암', health: '건강·종합', auto: '자동차' }[group] || '기타';
    var defaultProduct = '';
    if (comp) {
      if (group === 'silson') defaultProduct = uwKind === 'simple' ? '유병력자 실손의료보험' : '5세대 실손(기본+특약1+2)';
      else if (group === 'cancer') defaultProduct = (comp.cancer && comp.cancer.product) || '암보험';
      else if (group === 'health') defaultProduct = (comp.health && comp.health.product) || '건강·종합보험';
      else if (group === 'auto') defaultProduct = (comp.auto && comp.auto.name) || '자동차보험';
    }
    var genderKo = icState.gender === 'M' ? '남성' : '여성';
    var defaultUw = uwKind === 'simple' ? (group === 'silson' ? '유병력자 실손' : '유병력자 3.5.5') : '건강체(표준체)';
    var uwOptions = ['건강체(표준체)', '건강우량(건강할인)', '유병력자 3.10.10', '유병력자 3.5.5', '유병력자 3.3.5', '유병력자 3.2.5', '유병력자 3.1.5', '유병력자 3.0.5', '유병력자(기타)', '유병력자 실손'];
    var html = '<form class="quick-form" id="quick-form" autocomplete="off">' +
      '<input type="hidden" id="qq-company" value="' + esc(companyName) + '" />' +
      '<input type="hidden" id="qq-group" value="' + esc(gLabel) + '" />' +
      '<p class="muted" style="margin:0 0 10px">' + esc(companyName) + ' · ' + icState.age + '세 ' + genderKo + ' · ' + esc(gLabel) + ' — 아래에 실제 설계·견적 금액을 입력하면 즉시 비교표에 <b>🟢 실제 입력</b>으로 반영되고 <b>금액 비교</b> 보드에 저장됩니다. 이 기기 브라우저에만 저장됩니다.</p>' +
      '<label class="field"><span>보험사</span><input type="text" id="qq-company-text" value="' + esc(companyName) + '" /></label>' +
      '<label class="field"><span>상품명</span><input type="text" id="qq-product" value="' + esc(defaultProduct) + '" /></label>' +
      '<label class="field"><span>만 나이·성별</span><input type="number" id="qq-age" min="20" max="75" value="' + icState.age + '" style="max-width:80px" /><select id="qq-gender" style="max-width:110px"><option value="M"' + (icState.gender === 'M' ? ' selected' : '') + '>남성</option><option value="F"' + (icState.gender === 'F' ? ' selected' : '') + '>여성</option></select></label>' +
      '<label class="field"><span>심사·가입 유형</span><select id="qq-uw">' + uwOptions.map(function (u) { return '<option value="' + esc(u) + '"' + (u === defaultUw ? ' selected' : '') + '>' + esc(u) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>' + (group === 'auto' ? '절감률(%)' : '월 보험료(원)') + '</span><input type="number" id="qq-premium" min="0" step="100" inputmode="numeric" placeholder="' + (group === 'auto' ? '예: 21.1' : '예: 14828') + '" required /><em>' + (group === 'auto' ? '%' : '원') + '</em></label>' +
      '<label class="field"><span>' + (group === 'auto' ? '납입기간(년)' : '납입기간(년)') + '</span><input type="number" id="qq-pay" min="0" max="100" value="' + (group === 'silson' ? 1 : 20) + '" /><em>년</em></label>' +
      '<label class="field"><span>보장만기</span><input type="text" id="qq-term" value="' + (group === 'silson' ? '1년 갱신' : group === 'auto' ? '1년' : '80세') + '" /></label>' +
      '<label class="field"><span>갱신 구조</span><select id="qq-renew"><option>비갱신형</option><option' + (group === 'silson' ? ' selected' : '') + '>갱신형</option><option>무해지</option><option' + (uwKind === 'simple' ? ' selected' : '') + '>간편</option></select></label>' +
      '<label class="field"><span>핵심 보장·메모</span><input type="text" id="qq-note" placeholder="예: 기준+특약1+2, 표준체 할인 반영 전" /></label>' +
      '<div class="quick-actions"><button type="button" class="btn btn-ghost" id="qq-cancel">취소</button><button type="submit" class="btn btn-primary">저장하고 즉시 반영</button></div></form>';
    openModal('실제 견적 금액 입력 — ' + companyName, html);
    $('#qq-cancel').addEventListener('click', closeModal);
    $('#quick-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var premium = parseFloat($('#qq-premium').value);
      if (!(premium > 0)) { toast('월 보험료를 입력해 주세요.'); return; }
      var age = parseInt($('#qq-age').value, 10) || icState.age;
      var gender = $('#qq-gender').value;
      var uw = $('#qq-uw').value;
      var group = $('#qq-group').value;
      var row = {
        id: uid(), company: ($('#qq-company-text').value || '').trim() || companyName,
        product: ($('#qq-product').value || '').trim(), premium: group === '자동차' ? premium : Math.round(premium),
        payYears: parseInt($('#qq-pay').value, 10) || 0, term: ($('#qq-term').value || '').trim(),
        renew: $('#qq-renew').value, uw: uw, coverage: '',
        note: ($('#qq-note').value || '').trim(), age: age, gender: gender, savedAt: new Date().toISOString().slice(0, 10)
      };
      addRowToAutoCase(row, group, age, gender);
      closeModal();
      renderInstant();
      renderQuoteBoard();
      toast('저장했습니다. 즉시 비교표에 🟢 실제 입력으로 반영됐습니다.');
    });
  }

  function addRowToAutoCase(row, group, age, gender) {
    var store = getQuoteStore();
    var genderKo = gender === 'M' ? '남성' : '여성';
    var caseName = '즉시비교 · ' + age + '세 ' + genderKo + ' · ' + group;
    var c = null;
    for (var i = 0; i < store.cases.length; i++) {
      if (store.cases[i].autoInstant && store.cases[i].group === group && store.cases[i].profile === (age + '세 ' + genderKo) && store.cases[i].name.indexOf('즉시비교') === 0) { c = store.cases[i]; break; }
    }
    if (!c) {
      c = { id: uid(), name: caseName, group: group, profile: age + '세 ' + genderKo, memo: '즉시 비교기에서 입력한 실제 견적', isSample: false, autoInstant: true, rows: [] };
      store.cases.push(c);
    }
    c.rows.push(row);
    store.activeId = c.id;
    saveQuoteStore(store);
  }

  /* ============================================================
     2) 🏢 회사별 비교
     ============================================================ */
  var companyState = { type: 'all', search: '', view: 'cards', picked: [] };

  function companySellsSilsonText(c) {
    if (c.silson5) return '✅ 판매(5세대)';
    if (c.id === 'hanainsure' || c.id === 'axa' || c.id === 'carrot' || c.id === 'shinhanlife' || c.id === 'kblife' || c.id === 'kyobolifeplanet') return '— 미판매(명단 외)';
    return c.silson5 === false ? '— 미판매' : '—';
  }
  function companyAutoText(c) {
    if (c.type !== '손보') return '— (생보)';
    if (!c.auto || /미취급/.test(c.auto.name || '')) return '— 미취급';
    return (c.auto.name || '자동차보험') + (c.auto.mileageMax ? ' · 마일리지 최대 ' + c.auto.mileageMax + '%' : '');
  }

  function getCompanyQuotes(companyName) {
    var store = getQuoteStore(); var out = [];
    store.cases.forEach(function (c) {
      (c.rows || []).forEach(function (r) { if (r.company === companyName) out.push({ caseName: c.name, caseId: c.id, group: c.group, row: r }); });
    });
    return out;
  }

  function renderCompanies() {
    var q = companyState.search.trim().toLowerCase();
    var list = D.companies.filter(function (c) {
      if (companyState.type !== 'all' && c.type !== companyState.type) return false;
      if (!q) return true;
      var hay = [c.name, c.short, c.type, c.cancer && c.cancer.product, c.health && c.health.product, c.simple, c.silsonNote, c.auto && c.auto.name].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    $('#company-count').textContent = list.length + '개사 · 손보 ' + D.companies.filter(function (c) { return c.type === '손보'; }).length + ' / 생보 ' + D.companies.filter(function (c) { return c.type === '생보'; }).length;

    // cards
    var cards = $('#company-cards');
    cards.innerHTML = list.map(function (c) {
      var picked = companyState.picked.indexOf(c.id) >= 0;
      var quotes = getCompanyQuotes(c.name);
      var qNote = quotes.length ? '<span class="tag-chip" style="background:var(--actual-bg);border-color:var(--actual-border);color:var(--actual-text)">내 견적 ' + quotes.length + '건</span>' : '';
      return '<article class="company-card' + (picked ? ' is-picked' : '') + '" data-id="' + c.id + '">' +
        '<div class="cc-head"><span class="cc-mark" style="background:' + c.color + '">' + esc(c.short) + '</span>' +
        '<div class="cc-title"><span class="cc-name">' + esc(c.name) + '</span><span class="cc-type">' + c.type + ' · ' + (c.silson5 ? '5세대 실손 판매' : '5세대 실손 미판매/제한') + '</span></div>' +
        '<label class="cc-pick"><input type="checkbox" class="js-pick" data-id="' + c.id + '"' + (picked ? ' checked' : '') + (picked ? '' : '') + ' />비교</label></div>' +
        '<div class="cc-row"><b>암보험</b>' + esc(c.cancer ? c.cancer.product : '공시 확인 필요') + '</div>' +
        '<div class="cc-row"><b>건강·종합</b>' + esc(c.health ? c.health.product : '공시 확인 필요') + '</div>' +
        '<div class="cc-row"><b>간편심사</b>' + esc(c.simple) + '</div>' +
        '<div class="cc-row"><b>자동차</b>' + esc(companyAutoText(c)) + '</div>' +
        '<div class="cc-foot">' + qNote + '<span class="tag-chip">' + (c.silson5 ? '실손 5세대' : '실손 —') + '</span><span class="tag-chip">' + c.type + '</span></div>' +
        '<div class="cc-btns"><button type="button" class="btn btn-ghost js-detail" data-id="' + c.id + '">상세 보기</button>' +
        '<button type="button" class="btn btn-primary js-c-quote" data-id="' + c.id + '">견적 입력</button></div></article>';
    }).join('');
    $('#company-empty').hidden = list.length > 0;

    // matrix
    var m = $('#company-matrix');
    m.innerHTML = '<thead><tr><th>보험사</th><th>업권</th><th>5세대 실손</th><th>대표 암보험 (2026)</th><th>대표 건강·종합</th><th>간편심사(유병자)</th><th>자동차 CM 핵심 할인</th><th>공식 링크</th></tr></thead><tbody>' +
      list.map(function (c) {
        var links = '';
        if (c.official && c.official.home) links += '<a href="' + esc(c.official.home) + '" target="_blank" rel="noopener">홈</a>';
        if (c.official && c.official.direct) links += (links ? ' · ' : '') + '<a href="' + esc(c.official.direct) + '" target="_blank" rel="noopener">다이렉트</a>';
        return '<tr><td><span class="co-name">' + esc(c.name) + '</span></td><td>' + c.type + '</td>' +
          '<td>' + (c.silson5 ? '✅ 판매' : '—') + '<span class="sub">' + esc((c.silsonNote || '').slice(0, 55)) + '</span></td>' +
          '<td>' + esc(c.cancer ? c.cancer.product : '—') + '</td><td>' + esc(c.health ? c.health.product : '—') + '</td>' +
          '<td>' + esc(c.simple) + '</td><td>' + esc(companyAutoText(c)) + '</td>' +
          '<td>' + (links || '—') + '</td></tr>';
      }).join('') + '</tbody>';

    renderCompanyCompareBar();
  }

  function renderCompanyCompareBar() {
    var bar = $('#company-compare-bar');
    if (!companyState.picked.length) { bar.hidden = true; return; }
    bar.hidden = false;
    var names = companyState.picked.map(function (id) { var c = companyById(id); return c ? c.name : id; });
    $('#company-compare-text').textContent = '비교 선택(' + names.length + '/3): ' + names.join(' · ');
  }

  function togglePick(id, checked) {
    var i = companyState.picked.indexOf(id);
    if (checked) {
      if (i < 0) {
        if (companyState.picked.length >= 3) { toast('최대 3곳까지 비교할 수 있습니다.'); renderCompanies(); return; }
        companyState.picked.push(id);
      }
    } else if (i >= 0) companyState.picked.splice(i, 1);
    renderCompanies();
  }

  function openCompanyCompare() {
    var ids = companyState.picked;
    if (ids.length < 2) { toast('비교할 보험사를 2곳 이상 선택해 주세요.'); return; }
    var cs = ids.map(companyById);
    function row(label, fn) {
      return '<tr><th class="rowhead">' + label + '</th>' + cs.map(function (c) { return '<td>' + fn(c) + '</td>'; }).join('') + '</tr>';
    }
    var html = '<div class="table-wrap"><table class="modal-table"><thead><tr><th></th>' + cs.map(function (c) {
      return '<th><span class="cc-mark" style="display:inline-grid;width:26px;height:26px;font-size:11px;background:' + c.color + ';vertical-align:middle;margin-right:4px">' + esc(c.short) + '</span>' + esc(c.name) + '</th>';
    }).join('') + '</tr></thead><tbody>' +
      row('업권', function (c) { return c.type; }) +
      row('5세대 실손', function (c) { return (c.silson5 ? '✅ 판매' : '— 미판매/제한') + '<br><span class="muted">' + esc(c.silsonNote || '') + '</span>'; }) +
      row('대표 암보험', function (c) { return '<b>' + esc(c.cancer ? c.cancer.product : '공시 확인 필요') + '</b><br><span class="muted">' + esc(c.cancer ? c.cancer.note : '') + '</span>'; }) +
      row('대표 건강·종합', function (c) { return '<b>' + esc(c.health ? c.health.product : '공시 확인 필요') + '</b><br><span class="muted">' + esc(c.health ? c.health.note : '') + '</span>'; }) +
      row('간편심사(유병자)', function (c) { return esc(c.simple); }) +
      row('자동차 CM 할인', function (c) { return esc(companyAutoText(c)) + '<br><span class="muted">' + esc(c.auto ? c.auto.summary : '') + '</span>'; }) +
      row('내 견적 금액 (금액 비교 연동)', function (c) {
        var qs = getCompanyQuotes(c.name);
        if (!qs.length) return '<span class="muted">입력 없음</span>';
        return qs.map(function (q) {
          var k = uwKindOf(q.row.uw);
          return '<span class="badge ' + (k === 'simple' ? 'badge-simple' : 'badge-health') + '">' + (k === 'simple' ? '간편' : '건강체') + '</span> ' + esc(q.row.uw) + ' · ' + won(q.row.premium) + '<br><span class="muted">' + esc(q.row.product + ' · ' + q.caseName) + '</span>';
        }).join('<br>');
      }) +
      row('장점', function (c) { return esc(c.pros || ''); }) +
      row('주의', function (c) { return esc(c.cautions || ''); }) +
      row('공식 링크', function (c) {
        var l = '';
        if (c.official && c.official.home) l += '<a href="' + esc(c.official.home) + '" target="_blank" rel="noopener">홈페이지</a>';
        if (c.official && c.official.direct) l += ' · <a href="' + esc(c.official.direct) + '" target="_blank" rel="noopener">' + esc(c.official.directLabel || '다이렉트') + '</a>';
        return l || '<span class="muted">공시실에서 검색</span>';
      }) +
      '</tbody></table></div>';
    openModal('보험사 나란히 비교 (' + cs.length + '곳)', html);
  }

  function openCompanyDetail(id) {
    var c = companyById(id); if (!c) return;
    var qs = getCompanyQuotes(c.name);
    var html = '<div class="modal-section"><dl class="kv-list">' +
      '<dt>업권</dt><dd>' + c.type + '</dd>' +
      '<dt>5세대 실손</dt><dd>' + (c.silson5 ? '✅ 판매' : '— 미판매/제한') + ' · ' + esc(c.silsonNote || '') + '</dd>' +
      '<dt>대표 암보험</dt><dd><b>' + esc(c.cancer ? c.cancer.product : '공시 확인 필요') + '</b><br>' + esc(c.cancer ? c.cancer.note : '') + '</dd>' +
      '<dt>대표 건강·종합</dt><dd><b>' + esc(c.health ? c.health.product : '공시 확인 필요') + '</b><br>' + esc(c.health ? c.health.note : '') + '</dd>' +
      '<dt>간편심사</dt><dd>' + esc(c.simple) + '</dd>' +
      '<dt>자동차 CM</dt><dd>' + (c.auto && !/미취급/.test(c.auto.name || '') ? '<b>' + esc(c.auto.name) + '</b><br>' + esc(c.auto.summary) : '— 자동차보험 미취급/생보사') + '</dd>' +
      '<dt>장점</dt><dd>' + esc(c.pros || '') + '</dd>' +
      '<dt>주의</dt><dd>' + esc(c.cautions || '') + '</dd>' +
      '<dt>공식 링크</dt><dd>' + (c.official && c.official.home ? '<a href="' + esc(c.official.home) + '" target="_blank" rel="noopener">홈페이지</a>' : '홈페이지 미확인 · 공시실 검색') +
      (c.official && c.official.direct ? ' · <a href="' + esc(c.official.direct) + '" target="_blank" rel="noopener">' + esc(c.official.directLabel || '다이렉트') + '</a>' : '') + '</dd>' +
      '</dl></div>';
    html += '<div class="modal-section"><h4>💰 내가 입력한 ' + esc(c.name) + ' 견적 (' + qs.length + '건)</h4>';
    if (!qs.length) html += '<p class="muted">금액 비교 보드에 이 회사 견적이 아직 없습니다. 아래 버튼으로 바로 입력할 수 있습니다.</p>';
    else html += '<div class="table-wrap"><table class="modal-table"><thead><tr><th>케이스</th><th>상품</th><th>심사·가입 유형</th><th class="num">월 보험료</th><th>납입·구조</th></tr></thead><tbody>' +
      qs.map(function (q) {
        var r = q.row;
        return '<tr><td>' + esc(q.caseName) + '</td><td>' + esc(r.product) + '</td><td><span class="badge ' + (uwKindOf(r.uw) === 'simple' ? 'badge-simple' : 'badge-health') + '">' + esc(r.uw) + '</span></td><td class="num">' + won(r.premium) + '</td><td>' + esc(r.renew + ' · ' + r.payYears + '년납 · ' + (r.term || '-')) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    html += '<div class="quick-actions"><a class="btn btn-ghost" href="' + (c.official && c.official.home ? esc(c.official.home) : 'https://kpub.knia.or.kr/') + '" target="_blank" rel="noopener">공시실/홈페이지</a>' +
      '<button type="button" class="btn btn-primary" id="detail-quote-btn">이 회사 견적 입력 →</button></div></div>';
    openModal(c.name + ' 상세', html);
    var b = $('#detail-quote-btn');
    if (b) b.addEventListener('click', function () { closeModal(); switchTab('quote'); $('#qf-company').value = c.name; $('#qf-company').focus(); toast('아래 견적 입력 폼에서 금액을 입력해 주세요.'); });
  }

  function initCompanyTab() {
    $$('#company-type .seg').forEach(function (b) { b.addEventListener('click', function () {
      companyState.type = b.dataset.type; $$('#company-type .seg').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); renderCompanies();
    }); });
    $('#company-search').addEventListener('input', function (e) { companyState.search = e.target.value; renderCompanies(); });
    $$('#company-view .seg').forEach(function (b) { b.addEventListener('click', function () {
      companyState.view = b.dataset.view; $$('#company-view .seg').forEach(function (x) { x.classList.toggle('is-active', x === b); });
      $('#company-cards').hidden = companyState.view !== 'cards';
      $('#company-matrix-wrap').hidden = companyState.view !== 'matrix';
    }); });
    $('#company-cards').addEventListener('change', function (e) {
      if (e.target.classList.contains('js-pick')) togglePick(e.target.dataset.id, e.target.checked);
    });
    $('#company-cards').addEventListener('click', function (e) {
      var d = e.target.closest('.js-detail'); if (d) { openCompanyDetail(d.dataset.id); return; }
      var q = e.target.closest('.js-c-quote'); if (q) {
        var c = companyById(q.dataset.id); switchTab('quote'); $('#qf-company').value = c.name; $('#qf-company').focus(); toast('견적 입력 폼에 ' + c.name + '을 채웠습니다.'); return;
      }
    });
    $('#company-compare-open').addEventListener('click', openCompanyCompare);
    $('#company-compare-clear').addEventListener('click', function () { companyState.picked = []; renderCompanies(); });
    renderCompanies();
  }

  /* ============================================================
     3) 🩺 실손의료보험 탭
     ============================================================ */
  function renderSilsonTab() {
    // gen table
    var t = $('#silson-gen-table');
    t.innerHTML = '<thead><tr><th>세대</th><th>판매 시기</th><th>급여 자기부담</th><th>비급여 자기부담</th><th>갱신주기</th><th>재가입 주기</th><th>보장한도·특징</th></tr></thead><tbody>' +
      D.silsonGenerations.map(function (g) {
        var cls = g.gen === '5세대' ? ' style="background:var(--accent-soft)"' : '';
        var al = String(g.alias || '').replace(g.gen, '').trim();
        return '<tr' + cls + '><td><b>' + g.gen + '</b>' + (al ? '<span class="sub">' + al + '</span>' : '') + '</td><td>' + g.period + '</td><td>' + g.benefitSelf + '</td><td>' + g.nonBenefitSelf + '</td><td>' + g.renew + '</td><td>' + g.rejoin + '</td>' +
          '<td>' + g.limit + '<span class="sub">할인·할증: ' + g.discount + '</span><span class="sub">' + g.note + '</span></td></tr>';
      }).join('') + '</tbody>';
    $('#silson-gen-source').innerHTML = '출처: 금융위원회(2026-05-06)·생명보험협회 공시실·손사인(금감원 2026-06-03 대조)·금융위(2016-12-20). 4세대 판매 종료: 2026-05-05.';

    // 2026-11 제도
    $('#silson-nov').innerHTML = '<div class="nov-card" style="grid-column:1/-1"><h4>' + D.silson2026Nov.title + '</h4><p><b>대상:</b> ' + D.silson2026Nov.target + '</p></div>' +
      D.silson2026Nov.items.map(function (it) {
        return '<div class="nov-card"><h4>' + it.name + ' <span class="tag">' + it.period + '</span></h4><p>' + it.desc + '</p></div>';
      }).join('');

    // silson5 company table
    var order = ['nhfire', 'samsungfire', 'meritzfire', 'hanwhafire', 'heungkukfire', 'lotteins'];
    var t5 = $('#silson5-table');
    t5.innerHTML = '<thead><tr><th>보험사</th><th class="num">40세 남</th><th class="num">40세 여</th><th>기준일</th><th>비고</th></tr></thead><tbody>' +
      order.map(function (id) {
        var c = companyById(id), e = D.silson5_40[id]; if (!e) return '';
        return '<tr><td><span class="co-name">' + c.name + '</span></td><td class="num"><b>' + (e.M ? won(e.M) : '—') + '</b></td><td class="num"><b>' + (e.F ? won(e.F) : '공시 확인 필요') + '</b></td><td>' + e.date + '</td><td><span class="table-note">' + e.cond + '</span></td></tr>';
      }).join('') +
      '<tr><td colspan="5"><span class="table-note">현대해상·DB손해보험·KB손해보험·농협 외 생보사 등은 5세대 실손을 판매하지만 개별 40세 금액을 공시 보도자료에서 확인하지 못해 <b>공시실/설계 조회 필요</b>로 둡니다. 2026-07-21 기준 10개 손보사 40세 남 최저 농협 11,171원 ~ 최고 롯데 23,321원, 여 최저 농협 11,525원 ~ 최고 롯데 31,697원.</span></td></tr></tbody>';
    $('#silson5-source').innerHTML = '출처: 라온뉴스(2026-07-21, 보험다모아·손보협회 공시) · 신아일보(2026-05-18, 9개 손보사 40세 남 건강체) · 금융위원회(2026-05-06, 4세대 대비 약 30% 인하). 기준일이 다른 금액은 각각 표기.';

    // range table
    var rt = $('#silson-range-table');
    rt.innerHTML = '<thead><tr><th>나이</th><th class="num">남성 월 보험료 범위</th><th class="num">여성 월 보험료 범위</th><th>출처</th></tr></thead><tbody>' +
      [30, 40, 50, 60].map(function (a) {
        var r = D.silson5Ranges[a];
        return '<tr><td><b>' + a + '세</b></td><td class="num">' + won(r.M[0]) + ' ~ ' + won(r.M[1]) + '</td><td class="num">' + won(r.F[0]) + ' ~ ' + won(r.F[1]) + '</td><td>' + (r.est ? '뱅크샐러드 2026-07 시산' : '금융뷰 2026-09-01 공시') + '</td></tr>';
      }).join('') +
      '<tr><td colspan="4"><span class="table-note">40세 남 기본형(급여)만 가입 시 5,691원~14,802원(금융뷰). 5세대 9개 손보사 40세 남 평균 15,277원(4세대 평균 22,917원 대비 33.3%↓, 신아일보 2026-05-18).</span></td></tr></tbody>';

    // simple vs 5세대
    var sc = $('#simple-silson-compare');
    sc.innerHTML = '<thead><tr><th>조건 (같은 회사 예시)</th><th class="num">5세대 실손</th><th class="num">유병력자 실손</th><th class="num">차액(배수)</th></tr></thead><tbody>' +
      D.simpleSilsonCompare.map(function (r) {
        return '<tr><td><b>' + r.who + '</b></td><td class="num">' + won(r.gen5) + '</td><td class="num">' + won(r.simple) + '</td><td class="num"><b>+' + num(r.simple - r.gen5) + '원 (' + (r.simple / r.gen5).toFixed(1) + '배)</b></td></tr>';
      }).join('') + '</tbody>';

    // simple silson 40세 table
    var sst = $('#simple-silson-table');
    var rows40 = Object.keys(D.simpleSilson).map(function (id) {
      var r = D.simpleSilson[id][40];
      return { id: id, name: SIMPLE_NAMES[id] || id, M: r.M[0] === r.M[1] ? won(r.M[0]) : won(r.M[0]) + '~' + won(r.M[1]), F: r.F[0] === r.F[1] ? won(r.F[0]) : won(r.F[0]) + '~' + won(r.F[1]), v: (r.M[0] + r.M[1]) / 2 };
    }).sort(function (a, b) { return a.v - b.v; });
    sst.innerHTML = '<thead><tr><th class="rank">#</th><th>보험사</th><th class="num">40세 남</th><th class="num">40세 여</th></tr></thead><tbody>' +
      rows40.map(function (r, i) {
        return '<tr class="' + (i === 0 ? 'is-first' : '') + '"><td class="rank">' + (i + 1) + '</td><td><span class="co-name">' + esc(r.name) + '</span></td><td class="num">' + r.M + '</td><td class="num">' + r.F + '</td></tr>';
      }).join('') + '</tbody>';

    // company paths table
    var cst = $('#silson-company-table');
    cst.innerHTML = '<thead><tr><th>보험사</th><th>업권</th><th>5세대 실손</th><th>유병력자 실손 40세 남</th><th>비교·가입 경로</th></tr></thead><tbody>' +
      D.companies.filter(function (c) { return c.type === '손보' ? true : true; }).map(function (c) {
        if (c.type === '생보' && !c.silson5 && !D.simpleSilson[c.id]) return '';
        var sArr = D.simpleSilson[c.id] ? D.simpleSilson[c.id][40].M : null;
        var sText = sArr ? (sArr[0] === sArr[1] ? won(sArr[0]) : won(sArr[0]) + '~' + won(sArr[1])) : '—';
        var links = '';
        if (c.official && c.official.home) links += '<a href="' + esc(c.official.home) + '" target="_blank" rel="noopener">홈</a>';
        links += ' · <a href="https://e-insmarket.or.kr/" target="_blank" rel="noopener">보험다모아</a>';
        return '<tr><td><span class="co-name">' + esc(c.name) + '</span></td><td>' + c.type + '</td><td>' + (c.silson5 ? '✅ 판매' : '—') + '</td><td class="num">' + sText + '</td><td>' + links + '</td></tr>';
      }).join('') + '</tbody>';

    // links
    $('#silson-links').innerHTML = [
      { icon: '🛒', name: '보험다모아 — 실손의료보험(5세대) 상품비교', desc: '성별·생년월일 입력 후 회사별 공시 보험료 비교', url: 'https://e-insmarket.or.kr/' },
      { icon: '📑', name: '손해보험협회 공시실', desc: '손보사 실손 상품·약관·사업방법서 공시', url: 'https://kpub.knia.or.kr/' },
      { icon: '📘', name: '생명보험협회 공시실 — 1~4세대 실손 상품별 특징', desc: '생보사 실손 세대별 자기부담·갱신·재가입 비교표', url: 'http://pub.insure.or.kr/compareDis/mdclInsrn/contChange/prod.do' },
      { icon: '📰', name: '금융위원회 — 5세대 실손 보도자료(2026-05-06)', desc: '5세대 구조·보험료 인하·초기 실손 제도 원문', url: 'https://www.fsc.go.kr/no010101/86831' }
    ].map(function (l) {
      return '<a class="link-card" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="ic">' + l.icon + '</span><span><b>' + l.name + '</b><span>' + l.desc + '</span></span></a>';
    }).join('');
  }

  /* ============================================================
     4) 🎗️ 암보험 탭
     ============================================================ */
  var CANCER_PRODUCTS = [
    { id: 'samfire', company: '삼성화재', type: '손보', name: '다이렉트 착!easy 암보험(2601.5)', types: ['갱신', '간편'], coverage: '암 진단비·수술비·입·통원일당·생활자금·중입자방사선 특약', note: '10·15·20년 단위 자동갱신형. 일반고지 40세 남 11,225 / 여 18,895원, 간편고지 13,785 / 22,025원(공시 예시).', price: '40세 남 11,225원~ (갱신·일반고지)', src: 'seominCancer' },
    { id: 'hyundai', company: '현대해상', type: '손보', name: '두배받는암보험(Hi2601) · 케어더블암치매보험', types: ['비갱신', '갱신', '간편'], coverage: '암 진단비(두배 구조), 암주요치료비(상급종합+국립암센터), 전이암, 로봇수술, 방사성의약품', note: '두배받는암보험 40세 남 17,267원(3종)/53,305원(1종). 암주요치료비 선지급 최대 70%. 케어더블암치매는 암·치매 통합(치매 표적약물 최대 1억8천만원).', price: '40세 남 17,267원~', src: 'seominCancer' },
    { id: 'db', company: 'DB손해보험', type: '손보', name: 'New I’mOK 암보험2605 · 참좋은암보험2605(CM)', types: ['비갱신', '갱신', 'CM', '간편'], coverage: '1~7종, 항암방사선·항암약물치료 연 1회 확대, 면역항암제 별도 보장', note: '참좋은암보험2605(CM) 40세 남 7,985 / 여 13,915원. New I’mOK는 1~7종·해약환급금 미지급형·실버형.', price: '40세 남 7,985원~ (CM)', src: 'seominCancer' },
    { id: 'kbfire', company: 'KB손해보험', type: '손보', name: 'KB 9회주는 암보험Plus(26.05) · 다이렉트 내맘대로 암보험(26.01)', types: ['비갱신', 'CM', '간편'], coverage: '암 부위별 최대 9회 반복 진단비, 납입면제, 유사암 별도', note: '다이렉트 내맘대로 40세 남 18,370 / 여 37,610원. KB 실버암 간편건강보험Plus(26.01) 운영.', price: '40세 남 18,370원~ (CM)', src: 'seominCancer' },
    { id: 'meritz', company: '메리츠화재', type: '손보', name: '또 걸려도 또 받는 암보험2601 · 10억주는암정기보험 · 올케어 암보험', types: ['비갱신', '갱신', '무해지', '간편'], coverage: '통합암별 진단, 전이암, 수술·항암·신의료기술, 중입자, 4기 암 최대 10억', note: '세만기형 40세 남 75,886원(1종)/96,727원(2종), 연만기형 16,900원~. 10억주는암정기보험 40세 남 60세만기 전기납 월 30,350원. 암주요치료비 연 4천만·선지급 50%.', price: '40세 남 16,900원~ (연만기)', src: 'seominCancer' },
    { id: 'hanwhafire', company: '한화손해보험', type: '손보', name: '다이렉트 내가고른 암보험 2604 · 100세 암치료보장보험 2604', types: ['비갱신', '갱신', 'CM'], coverage: '암 진단·수술·입원·통원, 100세까지 암 치료 보장', note: '내가고른 암보험 2종 세만기 40세 남 35,573원, 1종 연만기 12,490원. 보험다모아 40세 남 16,012원으로 조회된 상품.', price: '40세 남 12,490원~ (연만기)', src: 'seominCancer' },
    { id: 'heungkukfire', company: '흥국화재', type: '손보', name: '흥Good 모두 담은 암보험 PLUS(26.09)', types: ['비갱신', '갱신', '간편'], coverage: '전이암까지 암진단비, 최대 8회 암진단비, 암주요치료비·생활비', note: '1종 해약환급금지급형 40세 남 120,950원, 2종 30년갱신 미지급 28,690원(공시 예시). 비급여 암주요치료비 특화.', price: '40세 남 28,690원~ (갱신)', src: 'seominCancer' },
    { id: 'lotte', company: '롯데손해보험', type: '손보', name: 'let:care 종합암보험(88플러스원)(2604) · 암보험(2604)', types: ['비갱신', '무해지'], coverage: '종합암 보장, 해약환급금 미지급형Ⅱ', note: 'let:care 종합암보험 40세 남 44,840원(1종)/32,780원(2종), 여 37,020/29,720원. 암주요치료비 선지급 50%.', price: '40세 남 32,780원~ (미지급형Ⅱ)', src: 'seominCancer' },
    { id: 'hana', company: '하나손해보험', type: '손보', name: '하나더퍼스트 암보험(다이렉트)(2601) · 3.5.5/3.2.5 간편 암보험(2604)', types: ['비갱신', 'CM', '간편'], coverage: '암 진단비, 4대 유사암 별도, 3.5.5·3.2.5 간편심사', note: '더퍼스트 다이렉트 40세 남 9,619 / 여 15,689원. 3.5.5 간편 15,140 / 23,254원, 3.2.5 간편 18,809 / 27,125원.', price: '40세 남 9,619원~ (CM)', src: 'seominCancer' },
    { id: 'nhfire', company: 'NH농협손해보험', type: '손보', name: 'NEW든든한암보험2604', types: ['비갱신'], coverage: '세만기형, 일반심사형', note: '40세 남 184,602원(공시 예시 — 고보장·환급형 성격).', price: '40세 남 184,602원', src: 'seominCancer' },
    { id: 'samsunglife', company: '삼성생명', type: '생보', name: '삼성 인터넷 비갱신암보험 · New올인원 암보험(2404) · 암치료플러스종신보험', types: ['비갱신', '무해지', '간편'], coverage: '일반암·고액암, 암주요치료비, 항암중입자방사선 특약(업계 최초)', note: '인터넷 비갱신암보험 40세 남 45,900원(90세·20년·600만 기준). 암치료플러스종신은 사망보장+암 치료 결합.', price: '40세 남 45,900원 (공시)', src: 'insjSep' },
    { id: 'hanwhalife', company: '한화생명', type: '생보', name: '한화생명 e암보험 · 시그니처 암보험 3.0 · Need AI 암보험 · 간편가입 시그니처 3.0(325)', types: ['비갱신', '무해지', '간편'], coverage: '일반암+특정 고액치료비, 중입자, 선별급여 암주요치료', note: 'e암보험(비갱신·비흡연체형) 40세 남 10,360원(보험다모아 2026-11-14). 간편심사형 암주요치료비 보험료 남녀 최저.', price: '40세 남 10,360원 (보험다모아)', src: 'moneymentor' },
    { id: 'kyobo', company: '교보생명', type: '생보', name: '교보통합암보험 · 교보마이플랜건강보험 · 교보간편가입암보험', types: ['비갱신', '간편'], coverage: '11개 부위별 최대 11회 반복 보장, 암주요치료비 일반·유사암 각 4,000만(최고)', note: '마이플랜건강보험 항암호르몬·국립암 보장 없음. 교보밸런스건강보험(2026-06)도 운영.', price: '공시실/설계 조회 필요', src: 'insjSep' },
    { id: 'shinhanlife', company: '신한라이프', type: '생보', name: '신한SOL암보험 · 케어받는 암보험', types: ['비갱신', '무해지', '갱신'], coverage: '암진단급여금, 여성유방암·전립선암 300만, 소액암 100만, 중입자', note: '신한SOL암보험(해약환급금 미지급형) 40세 남 9,590원 — 보험다모아 조회 15건 중 최저.', price: '40세 남 9,590원 (보험다모아)', src: 'moneymentor' },
    { id: 'heungkuklife', company: '흥국생명', type: '생보', name: '다(多)사랑암보험(해약환급금미지급형V2) · 언제나안심암보험2602', types: ['비갱신', '무해지'], coverage: '최대 3회 암진단비, 종합병원 일반암주요치료비, 항암약물·방사선', note: '다(多)사랑암보험은 비갱신 종신만기. 언제나안심암보험2602 40세 남 123,300 / 여 88,800원(주계약 600만 예시).', price: '공시실/설계 조회 필요', src: 'seominCancer' },
    { id: 'kblife', company: 'KB라이프생명', type: '생보', name: 'KB 착한암보험 · 딱좋은 요즘 건강보험', types: ['비갱신', '간편'], coverage: '암주요치료비(일반 2,000만/유사암 400만), 중입자, 항암호르몬 포함', note: '착한암보험 40세 남 27,600원(90세·20년·600만). 여성 암주요치료비 16,790원(최저) but 감액 1년.', price: '40세 남 27,600원 (공시)', src: 'insjSep' },
    { id: 'miraeasset', company: '미래에셋생명', type: '생보', name: '온라인 암보험 · 온라인 더 잘고른 미니암보험', types: ['비갱신', '무해지'], coverage: '일반암 진단비, 암주요치료비', note: '온라인 암보험(해약환급금 없는 유형) 40세 남 10,150원(보험다모아 2026-11-14).', price: '40세 남 10,150원 (보험다모아)', src: 'moneymentor' },
    { id: 'nhli', company: 'NH농협생명', type: '생보', name: '369새로나온NH암보험 · NHe편한암보험 · 행복두배NH통합암보험', types: ['비갱신', '갱신'], coverage: '암주요치료비, 치료비안심해 2NH(암 진단 후 100세까지 매년 지급)', note: '369새로나온NH암보험 40세 남 60,000원(방카, 90세·20년·600만).', price: '40세 남 60,000원 (공시)', src: 'insjSep' },
    { id: 'dongyang', company: '동양생명', type: '생보', name: '우리WON하는암보험 · 우리WON하는실속하나로암보험', types: ['비갱신', '무해지'], coverage: '검사(CT·PET·MRI)부터 표적·면역항암까지 통합치료비, 암주요치료비', note: '실속하나로암보험 40세 남 14,400원(보험다모아). 남성 암주요치료비 합산 보험료 최저(20,021원, 2026-09).', price: '40세 남 14,400원 (보험다모아)', src: 'moneymentor' },
    { id: 'dblife', company: 'DB생명', type: '생보', name: 'AI 라이프케어 암보험 · 내가고른 건강보험', types: ['비갱신', '갱신', '간편'], coverage: '암주요치료비 선지급 70%·최대 700만원(생보 최고), 3.5.5·3.10.5 간편', note: 'AI 라이프케어 암보험 40세 남 28,800원(90세·20년·600만).', price: '40세 남 28,800원 (공시)', src: 'insjSep' },
    { id: 'kyobolp', company: '교보라이프플래닛생명', type: '생보', name: '비갱신암보험(해약환급금 미지급형, 슈퍼건강체)', types: ['비갱신', '무해지'], coverage: '암 진단비, 슈퍼건강체 할인', note: '보험다모아 2026-11-14: 40세 남 슈퍼건강체 10,800원 / 표준체 12,960원(1,000만·80세만기·20년납). 교보생명 합병 추진(2027-04 목표).', price: '40세 남 10,800원 (슈퍼건강체)', src: 'moneymentor' }
  ];

  var cancerState = { ctype: 'all', renew: 'all', search: '', picked: [] };

  function cancerCardHtml(p) {
    var picked = cancerState.picked.indexOf(p.id) >= 0;
    return '<article class="company-card' + (picked ? ' is-picked' : '') + '" data-id="' + p.id + '">' +
      '<div class="cc-head"><span class="cc-mark" style="background:' + (p.type === '손보' ? '#2563eb' : '#7c3aed') + '">' + esc(p.type === '손보' ? '손' : '생') + '</span>' +
      '<div class="cc-title"><span class="cc-name">' + esc(p.company) + '</span><span class="cc-type">' + p.type + ' · ' + esc(p.types.join(' / ')) + '</span></div>' +
      '<label class="cc-pick"><input type="checkbox" class="js-cpick" data-id="' + p.id + '"' + (picked ? ' checked' : '') + ' />비교</label></div>' +
      '<div class="cc-row"><b>상품</b>' + esc(p.name) + '</div>' +
      '<div class="cc-row"><b>핵심 보장</b>' + esc(p.coverage) + '</div>' +
      '<div class="cc-row"><b>공시 예시</b>' + esc(p.price) + '</div>' +
      '<div class="cc-row muted">' + esc(p.note) + '</div>' +
      '<div class="cc-foot">' + p.types.map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="cc-btns"><button type="button" class="btn btn-ghost js-cupdate" data-company="' + esc(p.company) + '">금액 비교에 추가</button></div></article>';
  }

  function renderCancer() {
    var q = cancerState.search.trim().toLowerCase();
    var list = CANCER_PRODUCTS.filter(function (p) {
      if (cancerState.ctype !== 'all' && p.type !== cancerState.ctype) return false;
      if (cancerState.renew !== 'all' && p.types.indexOf(cancerState.renew) < 0) return false;
      if (q && (p.company + ' ' + p.name + ' ' + p.coverage + ' ' + p.note).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    $('#cancer-count').textContent = list.length + '개 상품 · ' + D.companies.length + '개사';
    $('#cancer-cards').innerHTML = list.map(cancerCardHtml).join('');
    $('#cancer-empty').hidden = list.length > 0;
    var bar = $('#cancer-compare-bar');
    bar.hidden = cancerState.picked.length === 0;
    if (cancerState.picked.length) {
      var names = cancerState.picked.map(function (id) { var p = CANCER_PRODUCTS.filter(function (x) { return x.id === id; })[0]; return p ? p.company : id; });
      $('#cancer-compare-text').textContent = '비교 선택(' + names.length + '/3): ' + names.join(' · ');
    }
  }

  function openCancerCompare() {
    if (cancerState.picked.length < 2) { toast('비교할 상품을 2개 이상 선택해 주세요.'); return; }
    var ps = cancerState.picked.map(function (id) { return CANCER_PRODUCTS.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    function row(label, fn) {
      return '<tr><th class="rowhead">' + label + '</th>' + ps.map(function (p) { return '<td>' + fn(p) + '</td>'; }).join('') + '</tr>';
    }
    var html = '<div class="table-wrap"><table class="modal-table"><thead><tr><th></th>' + ps.map(function (p) { return '<th>' + esc(p.company) + '<br><span class="muted">' + p.type + '</span></th>'; }).join('') + '</tr></thead><tbody>' +
      row('상품명', function (p) { return '<b>' + esc(p.name) + '</b>'; }) +
      row('유형', function (p) { return p.types.map(function (t) { return '<span class="tag-chip">' + esc(t) + '</span>'; }).join(' '); }) +
      row('핵심 보장', function (p) { return esc(p.coverage); }) +
      row('공시 예시 금액', function (p) { return '<b>' + esc(p.price) + '</b>'; }) +
      row('특징·메모', function (p) { return esc(p.note); }) +
      row('출처', function (p) { return sourceLink(p.src); }) +
      '</tbody></table></div><p class="muted" style="margin-top:8px">※ 상품마다 보장금액·기간·환급구조가 달라 금액만으로 비교하지 마세요. 실제 보장·보험료는 공식 공시·약관·설계로 확인.</p>';
    openModal('암보험 상품 나란히 비교 (' + ps.length + '개)', html);
  }

  function renderCancerTables() {
    $('#cancer-example-table').innerHTML = '<thead><tr><th>보험사</th><th>상품</th><th>유형</th><th class="num">40세 남</th><th class="num">40세 여</th></tr></thead><tbody>' +
      D.cancerExamples.map(function (r) {
        return '<tr><td><span class="co-name">' + esc(r.company) + '</span></td><td>' + esc(r.product) + '</td><td>' + esc(r.type) + '</td><td class="num">' + won(r.M) + '</td><td class="num">' + (r.F ? won(r.F) : '—') + '</td></tr>';
      }).join('') + '</tbody>';

    $('#cancer-damoa-table').innerHTML = '<thead><tr><th class="rank">#</th><th>보험사·상품</th><th class="num">월 보험료</th></tr></thead><tbody>' +
      Object.keys(D.cancerDisclosure40M).map(function (id) {
        var e = D.cancerDisclosure40M[id];
        return { id: id, e: e };
      }).sort(function (a, b) { return a.e.premium - b.e.premium; }).map(function (x, i) {
        return '<tr class="' + (i === 0 ? 'is-first' : '') + '"><td class="rank">' + (i + 1) + '</td><td><span class="co-name">' + esc(SIMPLE_NAMES[x.id] || x.id) + '</span><span class="sub">' + esc(x.e.product) + '</span></td><td class="num"><b>' + won(x.e.premium) + '</b></td></tr>';
      }).join('') +
      '<tr><td colspan="3"><span class="table-note">조회 15건 중 14건 온라인 가입 상품 · 최저 9,590원 ~ 최고 16,012원(1.67배). 가격지수는 남 40세·10년만기·전기납 기준이라 이 보험료와 직접 비교 불가. 교보라이프플래닛은 같은 상품에서 표준체 12,960원(슈퍼건강체 10,800원).</span></td></tr></tbody>';

    var tr = D.cancerTreatmentExamples;
    $('#cancer-treatment-table').innerHTML = '<thead><tr><th>보험사</th><th>상품(추정)</th><th class="num">일반암 연 한도</th><th class="num">유사암 연 한도</th><th class="num">남 일반심사</th><th class="num">여 일반심사</th><th>메모</th></tr></thead><tbody>' +
      tr.map(function (r) {
        return '<tr><td><span class="co-name">' + esc(r.company) + '</span></td><td>' + esc(r.product) + '</td><td class="num">' + num(r.general) + '만</td><td class="num">' + num(r.minor) + '만</td><td class="num">' + (r.M ? won(r.M) : '—') + '</td><td class="num">' + (r.F ? won(r.F) : '—') + '</td><td><span class="table-note">' + esc(r.note) + '</span></td></tr>';
      }).join('') + '</tbody>';

    $('#cancer-structure-table').innerHTML = '<thead><tr><th>구분</th><th>보험료 변화</th><th>환급금</th><th>장점</th><th>주의</th><th>대표 예시</th></tr></thead><tbody>' +
      '<tr><td><b>비갱신형</b></td><td>가입 시 고정, 납입기간 동안 그대로</td><td>일반형·무해지형 선택</td><td>노후 보험료 부담 예측 가능, 장기 유지 유리</td><td>초기 월 보험료가 갱신형보다 높음</td><td>한화생명 e암보험, 신한SOL암보험, KB 9회주는 암보험Plus</td></tr>' +
      '<tr><td><b>갱신형</b></td><td>갱신 주기(10·15·20년 등)마다 재산정 → 인상 가능</td><td>해지 시 환급금 있음(상품별)</td><td>초기 보험료 부담이 적음</td><td>나이 들수록 보험료 급증, 갱신 거절·인상 리스크</td><td>삼성화재 다이렉트 착!easy(10·15·20년 자동갱신), 메리츠 연만기형</td></tr>' +
      '<tr><td><b>무해지(저해지) 환급형</b></td><td>비갱신·갱신 구조 위에 해약환급금을 최소화</td><td>납입 중 해지 시 0원, 납입 후 일부(50% 등)</td><td>같은 보장 대비 보험료 20~40% 저렴</td><td>중도 해지 시 원금 손실 큼 → 장기 유지 전제</td><td>교보라이프플래닛 비갱신암보험(미지급형), DB New I’mOK 미지급형</td></tr>' +
      '<tr><td><b>간편심사형</b></td><td>표준체 대비 할증(공개 사례 11.2~44.6%↑)</td><td>상품별</td><td>유병력자·고령자도 가입 가능(3.2.5~3.10.5)</td><td>감액기간(1~2년)·높은 보험료, 보장 제한 가능</td><td>하나 3.5.5/3.2.5 간편 암보험, 한화생명 간편가입 시그니처 3.0(325)</td></tr>' +
      '</tbody>';
  }

  function initCancerTab() {
    $$('#cancer-type-filter .seg').forEach(function (b) { b.addEventListener('click', function () {
      cancerState.ctype = b.dataset.ctype; $$('#cancer-type-filter .seg').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); renderCancer();
    }); });
    $$('#cancer-renew-filter .seg').forEach(function (b) { b.addEventListener('click', function () {
      cancerState.renew = b.dataset.renew; $$('#cancer-renew-filter .seg').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); renderCancer();
    }); });
    $('#cancer-search').addEventListener('input', function (e) { cancerState.search = e.target.value; renderCancer(); });
    $('#cancer-cards').addEventListener('change', function (e) {
      if (!e.target.classList.contains('js-cpick')) return;
      var id = e.target.dataset.id;
      var i = cancerState.picked.indexOf(id);
      if (e.target.checked) {
        if (i < 0) { if (cancerState.picked.length >= 3) { toast('최대 3개까지 비교할 수 있습니다.'); renderCancer(); return; } cancerState.picked.push(id); }
      } else if (i >= 0) cancerState.picked.splice(i, 1);
      renderCancer();
    });
    $('#cancer-cards').addEventListener('click', function (e) {
      var b = e.target.closest('.js-cupdate'); if (!b) return;
      switchTab('quote'); $('#qf-company').value = b.dataset.company; $('#qf-company').focus(); toast('금액 비교 보드에서 ' + b.dataset.company + ' 견적을 입력하세요.');
    });
    $('#cancer-compare-open').addEventListener('click', openCancerCompare);
    $('#cancer-compare-clear').addEventListener('click', function () { cancerState.picked = []; renderCancer(); });
    renderCancer();
    renderCancerTables();
  }

  /* ============================================================
     5) 💊 건강·종합보험 탭
     ============================================================ */
  function renderHealthTab() {
    $('#two-major-table').innerHTML = '<thead><tr><th>보험사</th><th>상품</th><th>보장질병 기준</th><th>특정급여치료</th><th class="num">일반병원 한도</th><th class="num">상급종합 한도</th><th>감액기간</th></tr></thead><tbody>' +
      D.twoMajorDisease.map(function (r) {
        return '<tr><td><span class="co-name">' + esc(r.company) + '</span></td><td>' + esc(r.product) + '</td><td>' + esc(r.basis) + '</td><td>' + esc(r.special) + '</td><td class="num">' + num(r.generalLimit) + '만</td><td class="num">' + num(r.hospLimit) + '만</td><td>' + esc(r.reduction) + '</td></tr>';
      }).join('') + '<tr><td colspan="7"><span class="table-note">출처: 보험저널(2026-01-15). 보장기간 10년·연 1회 지급형. 일반병원과 상급종합병원 한도는 합산 적용. 권역심뇌센터는 메리츠·한화만 보장.</span></td></tr></tbody>';

    $('#surgery-table').innerHTML = '<thead><tr><th>구분</th><th>분류 방식</th><th>특징</th><th>확인 포인트</th></tr></thead><tbody>' +
      '<tr><td><b>1~5종 수술비</b></td><td>수술 방법·부위로 1~5종 분류</td><td>질병/상해 구분, 종별 차등 지급(1종 최고~5종 최저)</td><td>1종·2종 지급률이 보험료를 좌우. 같은 수술도 회사별 종 분류가 다를 수 있음</td></tr>' +
      '<tr><td><b>1~7종(1~8종) 수술비</b></td><td>수술코드 기준 7~8종</td><td>최근 상품 다수가 1~7종. 수술코드 기준이라 세분화</td><td>증권의 특약 이름이 1~5종인지 1~7종인지 확인</td></tr>' +
      '<tr><td><b>N대 질병수술비</b></td><td>116대·131대 등 질병 수술을 묶음</td><td>한 번에 여러 질병 수술을 포괄</td><td>포괄 범위가 넓은 대신 보험료·보장 금액 비교 필요</td></tr>' +
      '<tr><td><b>5대질환 관혈수술비</b></td><td>5대질환(암·뇌·심장 등) 관혈수술</td><td>연 1회 한도, 고액(예: 1,000만원)</td><td>관혈(개복·개흉) 기준 — 내시경·로봇수술 제외 여부 확인</td></tr>' +
      '<tr><td><b>질병 vs 상해</b></td><td>질병수술비 / 상해수술비 계약 분리</td><td>상해는 사고, 질병은 병으로 인한 수술</td><td>질병수술비(질병)가 보험료 비중 큼. 상해는 상대적으로 저렴</td></tr>' +
      '</tbody><tr><td colspan="4"><span class="table-note">공시 기준 지급사유: 손해보험협회·생명보험협회 2026-10-28 수집(32개사 380개 상품, 손사인).</span></td></tr>';

    $('#simple-type-table').innerHTML = '<thead><tr><th>유형</th><th>구분</th><th>최근 3개월</th><th>입원·수술 고지</th><th>중대질병 고지</th><th>보험료 수준</th><th>특징</th></tr></thead><tbody>' +
      D.simpleIssueTypes.map(function (r) {
        return '<tr><td><b>' + esc(r.code) + '</b></td><td>' + esc(r.label) + '</td><td>' + esc(r.q1) + '</td><td>' + esc(r.q2) + '</td><td>' + esc(r.q3) + '</td><td>' + esc(r.level) + '</td><td>' + esc(r.desc) + '</td></tr>';
      }).join('') + '</tbody>';

    $('#simple-premium-table').innerHTML = '<thead><tr><th>조건</th><th class="num">건강체(일반심사)</th><th class="num">유병력자(간편심사)</th><th class="num">차이</th><th>출처·비고</th></tr></thead><tbody>' +
      D.simpleIssuePremiums.map(function (r) {
        return '<tr><td>' + esc(r.cond) + '</td><td class="num">' + won(r.general) + '</td><td class="num"><b>' + won(r.simple) + '</b></td><td class="num"><b>+' + num(r.simple - r.general) + '원 (' + pct((r.simple / r.general - 1) * 100) + ')</b></td><td><span class="table-note">' + esc(r.note || '') + ' · ' + esc(r.date) + '</span></td></tr>';
      }).join('') +
      D.simpleSilsonCompare.map(function (r) {
        return '<tr><td>' + esc(r.who) + ' · 5세대 실손 vs 유병력자 실손</td><td class="num">' + won(r.gen5) + '</td><td class="num"><b>' + won(r.simple) + '</b></td><td class="num"><b>+' + num(r.simple - r.gen5) + '원 (' + pct((r.simple / r.gen5 - 1) * 100) + ')</b></td><td><span class="table-note">복함노트 · 같은 회사 예시</span></td></tr>';
      }).join('') + '</tbody>';

    $('#handling-diff-table').innerHTML = '<thead><tr><th>구분</th><th>손해보험사</th><th>생명보험사</th></tr></thead><tbody>' +
      '<tr><td><b>주력</b></td><td>실손·자동차·상해·일반 건강보험, 다이렉트 채널</td><td>종신·연금·저축성 + 암보험·건강보험, 전속 설계사·방카</td></tr>' +
      '<tr><td><b>암보험</b></td><td>진단비 중심 + 암주요치료비 반복·선지급(현대 70%, 메리츠·한화·DB·KB 50%)</td><td>비갱신 종신·고액암·중입자·전이 반복 보장 강점</td></tr>' +
      '<tr><td><b>암주요치료비</b></td><td>일반 5천/상급 6백(삼성화재) ~ 2천/4백, 연 3~4천만원, 선지급 폭넓음</td><td>한화 3천/6백, 교보 4천/4천(최고), 삼성 1천/2백, 10년 갱신형 다수</td></tr>' +
      '<tr><td><b>건강·종합</b></td><td>2대 주요치료비·수술비·간편심사(3.0.5~3.10.5) 상품 다수, 세만기·갱신형 모두</td><td>치료비·간병·치매 특화, 고령자 가입 넓음(최대 89세)</td></tr>' +
      '<tr><td><b>실손</b></td><td>9개사 5세대 실손 판매(보험료 최저 농협, 최고 롯데)</td><td>7개사 5세대 실손 판매(삼성생명·교보·한화생명·흥국생명·NH농협생명·동양생명·미래에셋생명), 신한라이프·KB라이프 미판매</td></tr>' +
      '<tr><td><b>자동차보험</b></td><td>손보사 10개사 다이렉트 CM 운영</td><td>취급 안 함</td></tr>' +
      '<tr><td><b>유병력자 간편심사</b></td><td>3.0.5~3.10.5 폭넓음(KB 3N5, 메리츠 통합간편, 현대 35유형)</td><td>3.2.5·3.5.5 등 운영, 상품별 차이</td></tr>' +
      '<tr><td><b>채널·가격</b></td><td>다이렉트(CM)로 대면보다 평균 약 19% 저렴(자동차)</td><td>온라인 전용(신한SOL·미래에셋·한화 e암보험 등)이 저렴</td></tr>' +
      '<tr><td><b>상담 전 확인</b></td><td>보장 범위(질병군)·선지급·갱신 구조</td><td>환급 구조·감액 기간·납입면제·중입자 보장 한도</td></tr></tbody>';
  }

  /* ============================================================
     6) 🚗 자동차보험 다이렉트 탭
     ============================================================ */
  var autoState = { filter: 'all', search: '' };

  function renderAutoTab() {
    // notes
    $('#auto-notes').innerHTML = D.autoNotes.cmVsFace.rows.map(function (r) {
      return '<div class="note-item"><b>' + esc(r[0]) + '</b>' + esc(r[1]) + '</div>';
    }).join('');

    // filter buttons
    var fwrap = $('#auto-filter');
    if (!fwrap.dataset.built) {
      fwrap.innerHTML = D.autoNotes.filters.map(function (f) { return '<button type="button" class="seg' + (f.id === 'all' ? ' is-active' : '') + '" data-af="' + f.id + '" role="radio" aria-checked="' + (f.id === 'all') + '">' + esc(f.label) + '</button>'; }).join('');
      fwrap.dataset.built = '1';
      $$('#auto-filter .seg').forEach(function (b) { b.addEventListener('click', function () {
        autoState.filter = b.dataset.af; $$('#auto-filter .seg').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-checked', x === b ? 'true' : 'false'); }); renderAutoTable();
      }); });
      $('#auto-search').addEventListener('input', function (e) { autoState.search = e.target.value; renderAutoTable(); });
    }
    renderAutoTable();

    // site table
    $('#auto-site-table').innerHTML = '<thead><tr><th>보험사</th><th>다이렉트 사이트</th><th>공식 주소</th><th>특징·메모</th></tr></thead><tbody>' +
      D.autoCompanies.map(function (a) {
        return '<tr><td><span class="co-name">' + esc(a.name) + '</span></td><td>' + esc(a.site) + '</td><td><a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.url.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</a></td><td><span class="table-note">' + esc(a.extra) + '</span></td></tr>';
      }).join('') + '</tbody>';

    $('#auto-links').innerHTML = [
      { icon: '🛒', name: '보험다모아 — 개인용 자동차보험료 비교', desc: '10개 손보사 견적 비교(간편인증). 20년 초과·업무용·영업용 제한', url: 'https://e-insmarket.or.kr/' },
      { icon: '📑', name: '손해보험협회 공시실', desc: '자동차보험 보장·보험료 공시, 온라인(CM) 보험료 공시', url: 'https://kpub.knia.or.kr/' },
      { icon: '🚦', name: '손해보험협회 — 할인형 특별약관 조회', desc: '보험사별 할인 특약 가입조건·할인율 원문 조회', url: 'https://kpub.knia.or.kr/carInsuranceDisc/specialTerms/specialTerms.do' }
    ].map(function (l) {
      return '<a class="link-card" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="ic">' + l.icon + '</span><span><b>' + l.name + '</b><span>' + l.desc + '</span></span></a>';
    }).join('');
  }

  function autoFilteredSorted() {
    var q = autoState.search.trim().toLowerCase();
    var list = D.autoCompanies.filter(function (a) { return !q || (a.name + ' ' + a.site + ' ' + a.extra).toLowerCase().indexOf(q) >= 0; });
    function v(x) { return x == null ? -1 : x; }
    if (autoState.filter === 'short') list.sort(function (a, b) { return v(b.mileageMax) - v(a.mileageMax); });
    else if (autoState.filter === 'noClaim') list.sort(function (a, b) { return v(b.noClaimMax) - v(a.noClaimMax); });
    else if (autoState.filter === 'child') list.sort(function (a, b) { return v(b.childMax) - v(a.childMax); });
    else if (autoState.filter === 'ubi') list.sort(function (a, b) { return v(b.ubiMax) - v(a.ubiMax); });
    else if (autoState.filter === 'device') list.sort(function (a, b) { return v(b.deviceMax) - v(a.deviceMax); });
    return list;
  }

  function renderAutoTable() {
    var list = autoFilteredSorted();
    var filterLabel = { all: '전체', short: '주행거리 짧은 운전자', noClaim: '무사고 3년+', child: '자녀·신혼부부', ubi: '커넥티드·내비 안전운전', device: '블랙박스·첨단안전장치' }[autoState.filter];
    $('#auto-table').innerHTML = '<thead><tr><th>보험사 · 사이트</th><th>주행거리(마일리지)</th><th>무사고(3년)</th><th>안전운전(티맵·내비·커넥티드)</th><th>자녀 할인</th><th>블랙박스·첨단안전장치</th><th>공식 링크</th></tr></thead><tbody>' +
      list.map(function (a) {
        function cell(v) { return v ? esc(v) : '<span class="muted">공시 확인 필요</span>'; }
        return '<tr><td><span class="co-name">' + esc(a.name) + '</span><span class="sub">' + esc(a.site) + '</span></td>' +
          '<td>' + cell(a.mileage) + '</td><td>' + cell(a.noClaim) + '</td><td>' + cell(a.ubi) + '</td><td>' + cell(a.child) + '</td><td>' + cell(a.device) + '</td>' +
          '<td><a href="' + esc(a.url) + '" target="_blank" rel="noopener">바로가기</a></td></tr>';
      }).join('') +
      '<tr><td colspan="7"><span class="table-note">현재 정렬·필터: <b>' + filterLabel + '</b> · 빈칸은 공시 확인 필요(임의 수치 없음). 할인율은 최대 조건 기준이며 차종·연령·운전자 범위·보험 시작일에 따라 달라집니다. 같은 평가 대상(티맵·네이버·커넥티드카 등) 특약은 택 1, 주행거리·자녀·장치 특약은 중복 가능.</span></td></tr></tbody>';

    $('#auto-cards').innerHTML = list.map(function (a) {
      return '<article class="company-card"><div class="cc-head"><span class="cc-mark" style="background:#0f766e">🚗</span><div class="cc-title"><span class="cc-name">' + esc(a.name) + '</span><span class="cc-type">' + esc(a.site) + '</span></div></div>' +
        '<div class="cc-row"><b>주행거리</b>' + cellTxt(a.mileage) + '</div>' +
        '<div class="cc-row"><b>무사고</b>' + cellTxt(a.noClaim) + '</div>' +
        '<div class="cc-row"><b>안전운전</b>' + cellTxt(a.ubi) + '</div>' +
        '<div class="cc-row"><b>자녀</b>' + cellTxt(a.child) + '</div>' +
        '<div class="cc-row"><b>장치</b>' + cellTxt(a.device) + '</div>' +
        '<div class="cc-row muted">' + esc(a.extra) + '</div>' +
        '<div class="cc-btns"><a class="btn btn-primary" href="' + esc(a.url) + '" target="_blank" rel="noopener">공식 사이트</a></div></article>';
    }).join('');
  }
  function cellTxt(v) { return v ? esc(v) : '<span class="muted">공시 확인 필요</span>'; }

  /* ============================================================
     7) 📈 갱신 vs 비갱신 계산기
     ============================================================ */
  function calcRead() {
    return {
      age: Math.max(0, parseInt($('#calc-age').value, 10) || 40),
      years: Math.max(5, Math.min(60, parseInt($('#calc-years').value, 10) || 30)),
      rPremium: Math.max(0, parseFloat($('#calc-r-premium').value) || 0),
      rCycle: Math.max(1, parseInt($('#calc-r-cycle').value, 10) || 1),
      rRate: Math.max(0, parseFloat($('#calc-r-rate').value) || 0),
      nPremium: Math.max(0, parseFloat($('#calc-n-premium').value) || 0),
      nPay: Math.max(1, parseInt($('#calc-n-pay').value, 10) || 20),
      nUntil: Math.max(40, parseInt($('#calc-n-until').value, 10) || 100)
    };
  }

  function computeCalc(c) {
    var out = { rows: [], cumR: 0, cumN: 0, crossover: null, totalR: 0, totalN: 0 };
    var cumR = 0, cumN = 0;
    for (var y = 1; y <= c.years; y++) {
      var cycleIdx = Math.floor((y - 1) / c.rCycle);
      var rMonthly = c.rPremium * Math.pow(1 + c.rRate / 100, cycleIdx);
      var rYear = rMonthly * 12;
      var ageAt = c.age + y - 1;
      var nYear = (y <= c.nPay && ageAt < c.nUntil) ? c.nPremium * 12 : 0;
      cumR += rYear; cumN += nYear;
      var row = { year: y, age: ageAt, rMonthly: rMonthly, rYear: rYear, nYear: nYear, cumR: cumR, cumN: cumN, cross: false };
      if (!out.crossover && cumR > cumN && y > 1) { out.crossover = row; row.cross = true; }
      out.rows.push(row);
    }
    out.totalR = cumR; out.totalN = cumN;
    return out;
  }

  function svgCumChart(res, c) {
    var W = 640, H = 270, padL = 56, padR = 14, padT = 14, padB = 34;
    var rows = res.rows;
    var maxY = Math.max(res.totalR, res.totalN, 1);
    // nice max
    var mag = Math.pow(10, Math.floor(Math.log10(maxY)));
    var niceMax = Math.ceil(maxY / mag) * mag;
    function x(i) { return padL + (W - padL - padR) * (i / Math.max(1, rows.length - 1)); }
    function y(v) { return padT + (H - padT - padB) * (1 - v / niceMax); }
    var ptsR = rows.map(function (r, i) { return x(i).toFixed(1) + ',' + y(r.cumR).toFixed(1); }).join(' ');
    var ptsN = rows.map(function (r, i) { return x(i).toFixed(1) + ',' + y(r.cumN).toFixed(1); }).join(' ');
    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var val = niceMax * g / 4;
      var gy = y(val);
      grid += '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + gy + '" y2="' + gy + '" stroke="currentColor" stroke-opacity="0.12" />' +
        '<text x="' + (padL - 6) + '" y="' + (gy + 4) + '" font-size="10" text-anchor="end" fill="currentColor" fill-opacity="0.6">' + (val / 10000 >= 1 ? num(Math.round(val / 10000)) + '만' : num(Math.round(val / 1000)) + '천') + '</text>';
    }
    var xLabels = '';
    var step = Math.max(1, Math.ceil(rows.length / 6));
    rows.forEach(function (r, i) {
      if (i === 0 || i === rows.length - 1 || (i + 1) % step === 0) {
        xLabels += '<text x="' + x(i) + '" y="' + (H - 12) + '" font-size="10" text-anchor="middle" fill="currentColor" fill-opacity="0.6">' + (i === 0 ? '1년·' + r.age + '세' : (i + 1) + '년') + '</text>';
      }
    });
    var crossMark = '';
    if (res.crossover) {
      var idx = res.crossover.year - 1;
      var cx = x(idx), cy = y(res.crossover.cumR);
      crossMark = '<line x1="' + cx + '" x2="' + cx + '" y1="' + padT + '" y2="' + (H - padB) + '" stroke="#f59e0b" stroke-dasharray="4 4" stroke-width="1.5" />' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#f59e0b" />' +
        '<text x="' + Math.min(cx + 6, W - 110) + '" y="' + Math.max(cy - 8, 14) + '" font-size="10.5" font-weight="700" fill="#b45309">역전 ' + res.crossover.year + '년차(' + res.crossover.age + '세)</text>';
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="갱신형과 비갱신형 누적 납입 보험료 추이">' +
      grid + xLabels +
      '<polyline fill="none" stroke="' + (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#2563eb') + '" stroke-width="2.5" points="' + ptsR + '" />' +
      '<polyline fill="none" stroke="' + (getComputedStyle(document.documentElement).getPropertyValue('--teal').trim() || '#0d9488') + '" stroke-width="2.5" points="' + ptsN + '" />' +
      crossMark + '</svg>';
  }

  function renderCalc() {
    var c = calcRead(); if (!(c.rPremium > 0) || !(c.nPremium > 0)) return;
    var res = computeCalc(c);
    var last = res.rows[res.rows.length - 1];
    var diff = res.totalR - res.totalN;
    var cross = res.crossover;
    var kpis = '';
    kpis += '<div class="kpi"><span class="k-label">' + c.years + '년 누적 · 갱신형</span><span class="k-val">' + won(res.totalR) + '</span><span class="k-sub">마지막 해 월 ' + won(last.rMonthly) + ' · 초기 ' + won(c.rPremium) + '</span></div>';
    kpis += '<div class="kpi"><span class="k-label">' + c.years + '년 누적 · 비갱신형</span><span class="k-val">' + won(res.totalN) + '</span><span class="k-sub">' + c.nPay + '년납 · 월 ' + won(c.nPremium) + ' 고정</span></div>';
    kpis += '<div class="kpi ' + (diff > 0 ? 'is-warn' : 'is-good') + '"><span class="k-label">' + c.years + '년 총 차이 (갱신 − 비갱신)</span><span class="k-val">' + (diff > 0 ? '+' : '') + won(diff) + '</span><span class="k-sub">' + (diff > 0 ? '비갱신형이 ' + won(diff) + ' 유리' : '갱신형이 ' + won(-diff) + ' 유리') + '</span></div>';
    kpis += '<div class="kpi ' + (cross ? 'is-warn' : 'is-good') + '"><span class="k-label">누적 역전 시점 (갱신형이 비갱신형을 넘어서는 해)</span><span class="k-val">' + (cross ? cross.year + '년차 · ' + cross.age + '세' : '비교 기간 내 없음') + '</span><span class="k-sub">' + (cross ? '이 해부터 갱신형 누적이 더 커짐' : '갱신형이 더 저렴하게 유지') + '</span></div>';
    $('#calc-kpis').innerHTML = kpis;
    $('#calc-chart').innerHTML = svgCumChart(res, c);

    var html = '<thead><tr><th>연차</th><th>나이</th><th class="num">갱신형 월 보험료</th><th class="num">갱신형 연 납입</th><th class="num">갱신형 누적</th><th class="num">비갱신형 연 납입</th><th class="num">비갱신형 누적</th></tr></thead><tbody>';
    res.rows.forEach(function (r) {
      if (r.year === 1 || r.year % 5 === 0 || r.year === res.rows.length || r.cross || (r.year > 1 && (r.year - 1) % c.rCycle === 0)) {
        html += '<tr class="' + (r.cross ? 'is-first' : '') + '"><td><b>' + r.year + '년차</b>' + (r.cross ? ' <span class="badge badge-est">역전</span>' : '') + '</td><td>' + r.age + '세</td><td class="num">' + won(r.rMonthly) + '</td><td class="num">' + won(r.rYear) + '</td><td class="num">' + won(r.cumR) + '</td><td class="num">' + won(r.nYear) + '</td><td class="num">' + won(r.cumN) + '</td></tr>';
      }
    });
    html += '</tbody>';
    $('#calc-table').innerHTML = html;
    $('#calc-note').textContent = '갱신형은 ' + c.rCycle + '년마다 월 보험료가 ' + c.rRate + '%씩 인상되고, 비갱신형은 ' + c.nPay + '년 동안 월 ' + won(c.nPremium) + '을 납입한 뒤 ' + c.nUntil + '세까지 보장이 유지된다는 단순 가정입니다. 실제 보험료는 나이·성별·보장·회사 갱신 인상률에 따라 달라지며, 갱신형도 갱신 시점에 인상률이 바뀔 수 있습니다. 역전 시점은 갱신형 누적 납입액이 비갱신형 누적 납입액을 처음 넘어서는 해입니다.';
  }

  function initCalc() {
    ['calc-age', 'calc-years', 'calc-r-premium', 'calc-r-cycle', 'calc-r-rate', 'calc-n-premium', 'calc-n-pay', 'calc-n-until'].forEach(function (id) {
      var el = $('#' + id); el.addEventListener('input', renderCalc); el.addEventListener('change', renderCalc);
    });
    $$('[data-r-rate]').forEach(function (b) { b.addEventListener('click', function () { $('#calc-r-rate').value = b.dataset.rRate; $$('[data-r-rate]').forEach(function (x) { x.classList.toggle('is-active', x === b); }); renderCalc(); }); });
    renderCalc();
  }

  /* ============================================================
     8) 💰 금액 비교 보드 (케이스 · 견적 행 · 건강체/유병자)
     ============================================================ */
  function sampleCase() {
    return {
      id: 'sample-silson-40m', name: '[예시 데이터] 40세 남 · 5세대 실손 vs 유병력자 실손', group: '실손', profile: '40세 남성 · 5세대 실손(기본+특약1+2) vs 유병력자 실손 · 공시 기준 예시',
      memo: '예시 데이터입니다. 실제 견적을 입력하면 즉시 비교표(🟢 실제 입력)에도 반영됩니다.', isSample: true, rows: [
        { id: uid(), company: 'NH농협손해보험', product: '5세대 실손(기본+특약1+2)', premium: 11171, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '건강체(표준체)', coverage: '급여 20%·중증/비중증 비급여 분리(5세대 표준)', note: '공시 기준 · 2026-07-21 · 40세 남 · 10개 손보사 최저', age: 40, gender: 'M' },
        { id: uid(), company: '메리츠화재', product: '5세대 실손(기본+특약1+2)', premium: 13350, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '건강체(표준체)', coverage: '5세대 표준', note: '공시 기준 · 2026-05-18 · 40세 남', age: 40, gender: 'M' },
        { id: uid(), company: '한화손해보험', product: '5세대 실손(기본+특약1+2)', premium: 13807, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '건강체(표준체)', coverage: '5세대 표준', note: '공시 기준 · 2026-05-18 · 40세 남', age: 40, gender: 'M' },
        { id: uid(), company: '삼성화재', product: '5세대 실손(기본+특약1+2)', premium: 14828, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '건강체(표준체)', coverage: '5세대 표준', note: '공시 기준 · 2026-05-18 · 40세 남', age: 40, gender: 'M' },
        { id: uid(), company: '흥국화재', product: '5세대 실손(기본+특약1+2)', premium: 16613, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '건강체(표준체)', coverage: '5세대 표준', note: '공시 기준 · 2026-05-18 · 40세 남', age: 40, gender: 'M' },
        { id: uid(), company: '롯데손해보험', product: '5세대 실손(기본+특약1+2)', premium: 23321, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '건강체(표준체)', coverage: '5세대 표준', note: '공시 기준 · 2026-07-21 · 40세 남 · 10개사 최고', age: 40, gender: 'M' },
        { id: uid(), company: 'NH농협손해보험', product: '간편가입헤아림 실손(유병력자)', premium: 19561, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '유병력자 실손', coverage: '유병력자 실손(간편심사)', note: '공시 기준 · 2026-07-01 · 40세 남 · 유병력자 최저', age: 40, gender: 'M' },
        { id: uid(), company: '신한EZ손해보험', product: '신한 이지로운 유병력자 실손', premium: 22486, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '유병력자 실손', coverage: '유병력자 실손(간편심사)', note: '공시 기준 · 2026-07-01 · 40세 남', age: 40, gender: 'M' },
        { id: uid(), company: '삼성화재', product: '다이렉트 유병력자 실손의료비보험', premium: 40682, payYears: 1, term: '1년 갱신', renew: '갱신형', uw: '유병력자 3.5.5', coverage: '유병력자 실손(간편심사)', note: '공시 기준 · 2026-07-01 · 40세 남 · 다이렉트', age: 40, gender: 'M' }
      ]
    };
  }

  function defaultQuoteStore() {
    return { activeId: 'sample-silson-40m', cases: [sampleCase()], filter: 'all' };
  }
  function getQuoteStore() {
    var s = loadJSON(LS.quotes, null);
    if (!s || !s.cases || !s.cases.length) { s = defaultQuoteStore(); saveJSON(LS.quotes, s); }
    if (!s.activeId || !s.cases.some(function (c) { return c.id === s.activeId; })) s.activeId = s.cases[0].id;
    return s;
  }
  function saveQuoteStore(s) { saveJSON(LS.quotes, s); }
  function activeCase(store) { for (var i = 0; i < store.cases.length; i++) if (store.cases[i].id === store.activeId) return store.cases[i]; return store.cases[0]; }

  var editingRowId = null;

  function qbFilterRows(rows, filter) {
    if (filter === 'all') return rows;
    return rows.filter(function (r) { return uwKindOf(r.uw) === filter; });
  }

  function renderQuoteBoard() {
    var store = getQuoteStore();
    var c = activeCase(store);

    // case select
    $('#qb-case-select').innerHTML = store.cases.map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === c.id ? ' selected' : '') + '>' + esc(x.name) + '</option>';
    }).join('');
    $('#qb-case-name').value = c.name;
    $('#qb-case-group').value = c.group || '실손';
    $('#qb-case-profile').value = c.profile || '';
    $('#qb-case-memo').value = c.memo || '';
    $('#qb-sample-flag').hidden = !c.isSample;
    $('#qb-sample-flag').textContent = '[예시 데이터 — 실제 견적으로 수정하세요]';

    // filter state
    $$('#qb-filter .seg').forEach(function (b) { var on = b.dataset.qf === (store.filter || 'all'); b.classList.toggle('is-active', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });

    var rows = qbFilterRows(c.rows || [], store.filter || 'all');
    rows = rows.slice().sort(function (a, b) { return (a.premium || 0) - (b.premium || 0); });

    // summary: lowest, total, health vs simple
    var all = c.rows || [];
    var filteredAll = qbFilterRows(all, store.filter || 'all');
    var low = null; filteredAll.forEach(function (r) { if (r.premium > 0 && (!low || r.premium < low.premium)) low = r; });
    var health = all.filter(function (r) { return uwKindOf(r.uw) === 'health' && r.premium > 0; });
    var simple = all.filter(function (r) { return uwKindOf(r.uw) === 'simple' && r.premium > 0; });
    function minOf(arr) { return arr.length ? Math.min.apply(null, arr.map(function (r) { return r.premium; })) : null; }
    function avgOf(arr) { return arr.length ? arr.reduce(function (s, r) { return s + r.premium; }, 0) / arr.length : null; }
    var hMin = minOf(health), hAvg = avgOf(health), sMin = minOf(simple), sAvg = avgOf(simple);
    var sum = '';
    if (low) sum += '<div class="sum-card"><span class="muted">현재 필터 최저가 (1위)</span><b>' + won(low.premium) + '</b>' + esc(low.company) + ' · ' + esc(low.product) + '</div>';
    if (hMin !== null && sMin !== null) {
      sum += '<div class="sum-card warn"><span class="muted">유병력자 최저 − 건강체 최저</span><b>+' + won(sMin - hMin) + ' (+' + pct((sMin - hMin) / hMin * 100) + ')</b>건강체 ' + won(hMin) + ' vs 간편 ' + won(sMin) + '</div>';
      sum += '<div class="sum-card warn"><span class="muted">유병력자 평균 − 건강체 평균</span><b>+' + won(sAvg - hAvg) + ' (+' + pct((sAvg - hAvg) / hAvg * 100) + ')</b>건강체 평균 ' + won(hAvg) + ' vs 간편 평균 ' + won(sAvg) + '</div>';
    }
    sum += '<div class="sum-card"><span class="muted">표시 행</span><b>' + filteredAll.length + '건</b>전체 ' + all.length + '건</div>';
    $('#qb-summary').innerHTML = sum;

    // table
    var t = $('#qb-table');
    var html = '<thead><tr><th class="rank">#</th><th>보험사</th><th>상품</th><th>심사·가입 유형</th><th class="num">월 보험료</th><th class="num">최저가 대비</th><th class="num">총 납입 예정액</th><th>납입·만기·구조</th><th>핵심 보장·비고</th><th class="bar-cell">막대</th><th class="actions">관리</th></tr></thead><tbody>';
    var maxP = rows.length ? Math.max.apply(null, rows.map(function (r) { return r.premium || 0; })) : 0;
    rows.forEach(function (r, idx) {
      var kind = uwKindOf(r.uw);
      var diff = low ? r.premium - low.premium : 0;
      var diffPct = low && low.premium ? diff / low.premium * 100 : 0;
      var total = (r.premium || 0) * 12 * (r.payYears || 0);
      var w = maxP ? Math.max(3, (r.premium || 0) / maxP * 100) : 3;
      html += '<tr class="' + (idx === 0 ? 'is-first' : '') + (editingRowId === r.id ? ' is-editing' : '') + '">' +
        '<td class="rank">' + (idx === 0 ? '🥇' : idx + 1) + '</td>' +
        '<td><span class="co-name">' + esc(r.company || '—') + '</span>' + ((r.age && r.gender) ? '<span class="sub">' + r.age + '세 ' + (r.gender === 'M' ? '남' : '여') + '</span>' : '') + '</td>' +
        '<td>' + esc(r.product || '—') + '</td>' +
        '<td><span class="badge ' + (kind === 'simple' ? 'badge-simple' : 'badge-health') + '">' + (kind === 'simple' ? '간편' : '건강체') + '</span><span class="sub">' + esc(r.uw) + '</span></td>' +
        '<td class="num"><span class="price">' + won(r.premium) + '</span></td>' +
        '<td class="num">' + (idx === 0 ? '<b>최저</b>' : '<b>+' + num(diff) + '원</b><span class="sub">+' + pct(diffPct) + '</span>') + '</td>' +
        '<td class="num">' + (total ? won(total) : '<span class="muted">—</span>') + '<span class="sub">' + (r.payYears || 0) + '년납 기준</span></td>' +
        '<td>' + esc(r.renew || '—') + '<span class="sub">' + esc((r.payYears || 0) + '년납 · ' + (r.term || '만기 미입력')) + '</span></td>' +
        '<td>' + esc(r.coverage || '—') + (r.note ? '<span class="sub">' + esc(r.note) + '</span>' : '') + '</td>' +
        '<td class="bar-cell"><div class="qbar-track"><div class="qbar-fill ' + kind + '" style="width:' + w.toFixed(1) + '%"></div></div></td>' +
        '<td class="actions"><button type="button" class="btn btn-ghost js-qedit" data-id="' + r.id + '">수정</button><button type="button" class="btn btn-ghost js-qdel" data-id="' + r.id + '">삭제</button></td></tr>';
    });
    html += '</tbody>';
    t.innerHTML = html;
    $('#qb-empty').hidden = rows.length > 0;

    // bar chart
    var chart = $('#qb-chart');
    if (!rows.length) chart.innerHTML = '<p class="muted">표시할 견적이 없습니다.</p>';
    else {
      chart.innerHTML = rows.slice(0, 20).map(function (r) {
        var kind = uwKindOf(r.uw);
        var w = maxP ? Math.max(3, (r.premium || 0) / maxP * 100) : 3;
        return '<div class="bar-row"><span class="bar-label" title="' + esc(r.company + ' · ' + r.uw) + '">' + esc(r.company || '—') + ' <small>(' + (kind === 'simple' ? '간편' : '건강체') + ')</small></span>' +
          '<span class="bar-track"><span class="bar-fill ' + kind + '" style="width:' + w.toFixed(1) + '%"></span></span>' +
          '<span class="bar-value">' + won(r.premium) + '</span></div>';
      }).join('');
    }
  }

  function clearQuoteForm() {
    editingRowId = null;
    ['qf-company', 'qf-product', 'qf-premium', 'qf-term', 'qf-coverage', 'qf-note'].forEach(function (id) { $('#' + id).value = ''; });
    $('#qf-pay').value = 20; $('#qf-renew').value = '비갱신형'; $('#qf-uw').value = '건강체(표준체)';
    $('#qf-add').textContent = '견적 행 추가';
    $('#qf-cancel').hidden = true;
  }

  function fillQuoteForm(r) {
    editingRowId = r.id;
    $('#qf-company').value = r.company || ''; $('#qf-product').value = r.product || ''; $('#qf-premium').value = r.premium || '';
    $('#qf-pay').value = r.payYears == null ? '' : r.payYears; $('#qf-term').value = r.term || '';
    $('#qf-renew').value = r.renew || '비갱신형'; $('#qf-uw').value = r.uw || '건강체(표준체)';
    $('#qf-coverage').value = r.coverage || ''; $('#qf-note').value = r.note || '';
    $('#qf-add').textContent = '수정 저장'; $('#qf-cancel').hidden = false;
    $('#qf-company').focus();
  }

  function initQuoteBoard() {
    // company datalist
    $('#company-list').innerHTML = D.companies.map(function (c) { return '<option value="' + esc(c.name) + '"></option>'; }).join('') + '<option value="신한EZ손해보험"></option>';

    // case meta change
    function updateCaseField(field, val) {
      var store = getQuoteStore(); var c = activeCase(store); c[field] = val;
      if (field === 'name' && c.isSample) c.isSample = false; // editing sample renames it
      saveQuoteStore(store); renderQuoteBoard(); renderCompanies();
    }
    $('#qb-case-name').addEventListener('change', function (e) { updateCaseField('name', e.target.value.trim() || '이름 없는 케이스'); });
    $('#qb-case-group').addEventListener('change', function (e) { updateCaseField('group', e.target.value); });
    $('#qb-case-profile').addEventListener('change', function (e) { updateCaseField('profile', e.target.value); });
    $('#qb-case-memo').addEventListener('change', function (e) { updateCaseField('memo', e.target.value); });

    $('#qb-case-select').addEventListener('change', function (e) { var s = getQuoteStore(); s.activeId = e.target.value; saveQuoteStore(s); clearQuoteForm(); renderQuoteBoard(); });
    $('#qb-case-add').addEventListener('click', function () {
      var s = getQuoteStore();
      var c = { id: uid(), name: '새 상담 케이스 ' + (s.cases.length + 1), group: '암', profile: '', memo: '', isSample: false, rows: [] };
      s.cases.push(c); s.activeId = c.id; saveQuoteStore(s); clearQuoteForm(); renderQuoteBoard(); toast('새 케이스를 만들었습니다.');
    });
    $('#qb-case-rename').addEventListener('click', function () { $('#qb-case-name').focus(); $('#qb-case-name').select(); toast('케이스 이름을 입력한 뒤 Enter 또는 바깥을 눌러 저장하세요.'); });
    $('#qb-case-delete').addEventListener('click', function () {
      var s = getQuoteStore(); if (s.cases.length <= 1) { toast('케이스가 하나뿐이라 삭제할 수 없습니다. 새 케이스를 먼저 만드세요.'); return; }
      var c = activeCase(s);
      if (!confirm('[' + c.name + '] 케이스를 삭제할까요? (이 기기에만 저장된 데이터)')) return;
      s.cases = s.cases.filter(function (x) { return x.id !== c.id; });
      s.activeId = s.cases[0].id; saveQuoteStore(s); renderQuoteBoard(); renderInstant(); toast('케이스를 삭제했습니다.');
    });

    // filter
    $$('#qb-filter .seg').forEach(function (b) { b.addEventListener('click', function () { var s = getQuoteStore(); s.filter = b.dataset.qf; saveQuoteStore(s); renderQuoteBoard(); }); });

    // add row
    $('#qf-add').addEventListener('click', function () {
      var company = $('#qf-company').value.trim(); var product = $('#qf-product').value.trim();
      var premium = parseFloat($('#qf-premium').value);
      if (!company) { toast('보험사를 입력해 주세요.'); $('#qf-company').focus(); return; }
      if (!(premium > 0)) { toast('월 보험료를 입력해 주세요.'); $('#qf-premium').focus(); return; }
      var s = getQuoteStore(); var c = activeCase(s);
      if (c.isSample) { c.isSample = false; }
      var r = {
        id: editingRowId || uid(), company: company, product: product || '상품명 미입력', premium: Math.round(premium),
        payYears: parseInt($('#qf-pay').value, 10) || 0, term: $('#qf-term').value.trim(), renew: $('#qf-renew').value, uw: $('#qf-uw').value,
        coverage: $('#qf-coverage').value.trim(), note: $('#qf-note').value.trim()
      };
      if (editingRowId) {
        c.rows = c.rows.map(function (x) { return x.id === editingRowId ? Object.assign({}, x, r) : x; });
        toast('견적 행을 수정했습니다.');
      } else {
        var pp = parseProfile(c.profile);
        r.age = pp.age; r.gender = pp.gender;
        c.rows.push(r); toast('견적 행을 추가했습니다.');
      }
      saveQuoteStore(s); clearQuoteForm(); renderQuoteBoard(); renderInstant();
    });
    $('#qf-cancel').addEventListener('click', function () { clearQuoteForm(); });
    $('#qb-sample').addEventListener('click', function () {
      var s = getQuoteStore();
      var ex = sampleCase(); ex.id = uid(); ex.name = '[예시 데이터] 40세 남 · 실손 5세대 vs 유병력자';
      s.cases.push(ex); s.activeId = ex.id; saveQuoteStore(s); clearQuoteForm(); renderQuoteBoard(); renderInstant(); toast('예시 데이터를 새 케이스로 불러왔습니다. 금액을 실제 견적으로 수정하세요.');
    });

    // table actions
    $('#qb-table').addEventListener('click', function (e) {
      var ed = e.target.closest('.js-qedit'); var dl = e.target.closest('.js-qdel');
      var s = getQuoteStore(); var c = activeCase(s);
      if (ed) {
        var r = c.rows.filter(function (x) { return x.id === ed.dataset.id; })[0]; if (r) { fillQuoteForm(r); window.scrollTo({ top: $('#qf-company').getBoundingClientRect().top + window.scrollY - 160, behavior: 'smooth' }); }
      } else if (dl) {
        var row = c.rows.filter(function (x) { return x.id === dl.dataset.id; })[0];
        if (!row) return;
        if (!confirm('이 견적 행을 삭제할까요? (' + row.company + ' · ' + won(row.premium) + ')')) return;
        c.rows = c.rows.filter(function (x) { return x.id !== row.id; });
        saveQuoteStore(s); if (editingRowId === row.id) clearQuoteForm(); renderQuoteBoard(); renderInstant(); toast('삭제했습니다.');
      }
    });

    // export / import
    $('#qb-export').addEventListener('click', function () {
      var data = { app: 'ins-compare-web', kind: 'quotes', version: 1, exportedAt: new Date().toISOString(), data: getQuoteStore() };
      downloadJSON(data, 'ins-compare-quotes-' + new Date().toISOString().slice(0, 10) + '.json');
    });
    $('#qb-import-btn').addEventListener('click', function () { $('#qb-import-file').click(); });
    $('#qb-import-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      readJSONFile(f, function (obj) {
        var s = obj && obj.data && obj.data.cases ? obj.data : (obj && obj.cases ? obj : null);
        if (!s) { toast('올바른 견적 JSON 파일이 아닙니다.'); return; }
        if (!s.cases.length) { toast('케이스가 비어 있습니다.'); return; }
        if (!confirm('현재 견적 데이터를 불러온 파일로 바꿀까요? (' + s.cases.length + '개 케이스)')) return;
        if (!s.activeId || !s.cases.some(function (c) { return c.id === s.activeId; })) s.activeId = s.cases[0].id;
        saveQuoteStore(s); clearQuoteForm(); renderQuoteBoard(); renderInstant(); toast('견적 데이터를 불러왔습니다.');
      });
      e.target.value = '';
    });

    // print
    $('#qb-print').addEventListener('click', function () { printQuote(); });

    // checklist
    initChecklist();
    clearQuoteForm();
    renderQuoteBoard();
  }

  function downloadJSON(obj, filename) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  function readJSONFile(file, cb) {
    var fr = new FileReader();
    fr.onload = function () { try { cb(JSON.parse(fr.result)); } catch (e) { toast('JSON을 읽을 수 없습니다.'); } };
    fr.readAsText(file);
  }

  function printQuote() {
    document.body.classList.remove('print-all', 'print-checklist');
    document.body.classList.add('print-quote');
    var store = getQuoteStore(); var c = activeCase(store);
    var ph = document.querySelector('.print-header');
    if (!ph) { ph = document.createElement('div'); ph.className = 'print-header'; document.body.appendChild(ph); }
    ph.innerHTML = '<b>보험사 상품 종합 비교 — 상담 견적 비교표</b> · 케이스: ' + esc(c.name) + ' · 기준일 ' + D.asOf + ' · 입력값은 이 기기 브라우저에만 저장된 상담용 메모입니다.';
    setTimeout(function () { window.print(); }, 60);
    window.addEventListener('afterprint', function once() { document.body.classList.remove('print-quote'); window.removeEventListener('afterprint', once); }, { once: true });
  }

  /* ---------- 상담 체크리스트 ---------- */
  var CHECKLIST = [
    { group: '① 가입 전 — 실손 세대·중복 확인', items: [
      { id: 'c1', t: '보험증권에서 실손 최초 가입일 확인 — 1세대 ~2009.9 / 2세대 2009.10~2017.3 / 3세대 2017.4~2021.6 / 4세대 2021.7~2026.5.5 / 5세대 2026.5.6~' },
      { id: 'c2', t: '재가입(약관변경) 이력 확인 — 2013.4 이후 가입분은 15년(3세대)·5년(4세대) 주기로 전환. 2013.3 이전 계약은 재가입 조항 없음(선택형 할인·계약전환 할인 대상)' },
      { id: 'c3', t: '이미 가입한 실손이 있는지 확인 — 실손은 여러 개라도 실제 의료비를 넘어 받을 수 없음' },
      { id: 'c4', t: '보험다모아·손해보험협회·생명보험협회 공시실에서 같은 조건(나이·성별·세대)으로 비교' }
    ] },
    { group: '② 보장 — 면책·감액·유사암·한도', items: [
      { id: 'c5', t: '면책기간(암 90일 등)·감액기간(1년 50%, 2년 등) 확인 — 간편심사는 감액기간이 더 길 수 있음' },
      { id: 'c6', t: '유사암(갑상선암·제자리암·경계성종양·기타피부암) 한도 확인 — 일반암의 10~20%가 보통' },
      { id: 'c7', t: '암 분류 확인 — 일반암·소액암(유방·전립선 등 회사별)·고액암·전이암·재진단암 지급 구조' },
      { id: 'c8', t: '암주요치료비 — 일반암/유사암 연간 한도, 연간 지급 횟수, 선지급 비율(50~70%), 병원 범위(종합·상급종합·국립암·원자력·지역암)' },
      { id: 'c9', t: '실손 5세대 — 급여 통원 Max[건보 본인부담률, 20%, 1·2만원], 중증 비급여 30%/5,000만, 비중증 비급여 50%/1,000만(통원 Max[50%, 5만원])' },
      { id: 'c10', t: '2대질환 — 뇌혈관(뇌출혈·뇌경색 등)과 허혈성심장(급성심근경색·협심증 등) 약관 분류표 확인. 회사별 질병군 기준(뇌·허혈성/심뇌혈관/순환계/특정순환계) 차이' },
      { id: 'c11', t: '수술비 — 1~5종 vs 1~7종, 질병/상해 구분, 관혈수술 여부, 연간 1회 한도' }
    ] },
    { group: '③ 갱신·비갱신·환급 구조', items: [
      { id: 'c12', t: '갱신형 — 갱신 주기(10·15·20년·1년)와 갱신 시 인상 가능성, 갱신 거절 조건 확인' },
      { id: 'c13', t: '비갱신형 — 월 보험료 고정·납입기간·만기 확인. “갱신 vs 비갱신” 계산기로 누적 납입·역전 시점 비교' },
      { id: 'c14', t: '무해지(저해지) 환급형 — 납입 중 해지 시 환급금 0원(또는 납입 후 50%) 여부. 장기 유지 전제인지 확인' },
      { id: 'c15', t: '납입면제 — 암(유사암 제외)·뇌졸중·급성심근경색 진단 시 보험료 납입면제 조건 확인' }
    ] },
    { group: '④ 고지의무·심사 유형', items: [
      { id: 'c16', t: '일반심사 고지 — 최근 3개월 진단·의심·치료·입원·수술·투약, 1년 추가검사, 5년 입원·수술·7일 치료·30일 투약·10대 질병' },
      { id: 'c17', t: '유병력자 간편심사 — 3.N.5 숫자의 의미(3개월 입원·수술·추가검사 소견 / N년 입원·수술 / 5년 중대질병) 확인 후 가장 유리한 유형 선택(3.10.5→3.5.5→3.2.5 순)' },
      { id: 'c18', t: '간편심사 보험료 할증 확인 — 표준체 대비 공개 사례 11~45%↑(50세 남 5,000만·20년·전기납 일반 66,800원·간편 96,550원 = 1.45배)' },
      { id: 'c19', t: '유병력자 실손 — 일반 실손 가입이 어려울 때만 검토. 5세대 실손 대비 약 1.6~2.0배, 자기부담·한도 확인' },
      { id: 'c20', t: '5세대 전환 — 전환 후 6개월 이내 무사고 시 기존 계약 복귀 가능(3개월 내 청약 철회). 선택형 할인·계약전환 할인 2026-11 시행' }
    ] },
    { group: '⑤ 상담 마무리·자동차', items: [
      { id: 'c21', t: '총 납입 예정액(월 보험료 × 12 × 납입기간)과 해약환급금, 보장 공백(유사암·비급여·간병) 비교표에 정리' },
      { id: 'c22', t: '자동차보험 — 마일리지 가입 시 계기판 사진(누적 km) 등록, 만기 전후 30일 이내(KB 전 45일~후 30일) 최종 사진 제출' },
      { id: 'c23', t: '자동차보험 할인 — 무사고 3년·안전운전 점수(티맵·네이버·커넥티드 중 택1)·자녀 할인(만 나이 기준)·블랙박스/첨단안전장치(출고 시 장착) 확인' },
      { id: 'c24', t: '보험다모아 제한 확인 — 개인용 10인승 이하·20년 이하 차량만 조회 가능. 업무용·영업용·20년 초과는 보험사 직접 조회. 서민우대할인은 대면 8% vs 다이렉트 1~5%' }
    ] }
  ];

  function getChecklistState() {
    var s = loadJSON(LS.checklist, null);
    if (!s) s = { done: {}, memo: '' };
    return s;
  }
  function renderChecklist() {
    var st = getChecklistState();
    var total = 0, doneCount = 0;
    $('#cl-groups').innerHTML = CHECKLIST.map(function (g) {
      return '<div class="cl-group"><h4>' + esc(g.group) + '</h4>' + g.items.map(function (it) {
        total++; var done = !!st.done[it.id]; if (done) doneCount++;
        return '<label class="cl-item' + (done ? ' is-done' : '') + '"><input type="checkbox" data-cid="' + it.id + '"' + (done ? ' checked' : '') + ' /><span>' + esc(it.t) + '</span></label>';
      }).join('') + '</div>';
    }).join('');
    $('#cl-progress').textContent = doneCount + ' / ' + total + ' 완료';
    $('#cl-memo').value = st.memo || '';
  }
  function initChecklist() {
    renderChecklist();
    $('#cl-groups').addEventListener('change', function (e) {
      if (!e.target.dataset.cid) return;
      var st = getChecklistState(); if (e.target.checked) st.done[e.target.dataset.cid] = true; else delete st.done[e.target.dataset.cid];
      saveJSON(LS.checklist, st); renderChecklist();
    });
    $('#cl-memo').addEventListener('input', function (e) { var st = getChecklistState(); st.memo = e.target.value; saveJSON(LS.checklist, st); });
    $('#cl-reset').addEventListener('click', function () {
      if (!confirm('체크리스트 체크와 메모를 모두 초기화할까요?')) return;
      saveJSON(LS.checklist, { done: {}, memo: '' }); renderChecklist(); toast('체크리스트를 초기화했습니다.');
    });
    $('#cl-export').addEventListener('click', function () {
      downloadJSON({ app: 'ins-compare-web', kind: 'checklist', version: 1, exportedAt: new Date().toISOString(), data: getChecklistState() }, 'ins-compare-checklist-' + new Date().toISOString().slice(0, 10) + '.json');
    });
    $('#cl-import-btn').addEventListener('click', function () { $('#cl-import-file').click(); });
    $('#cl-import-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      readJSONFile(f, function (obj) {
        var st = obj && obj.data && obj.data.done ? obj.data : (obj && obj.done ? obj : null);
        if (!st) { toast('올바른 체크리스트 JSON이 아닙니다.'); return; }
        saveJSON(LS.checklist, { done: st.done || {}, memo: st.memo || '' }); renderChecklist(); toast('체크리스트를 불러왔습니다.');
      });
      e.target.value = '';
    });
    $('#cl-print').addEventListener('click', function () {
      document.body.classList.remove('print-all', 'print-quote');
      document.body.classList.add('print-checklist');
      var ph = document.querySelector('.print-header');
      if (!ph) { ph = document.createElement('div'); ph.className = 'print-header'; document.body.appendChild(ph); }
      ph.innerHTML = '<b>보험사 상품 종합 비교 — 고객 상담 체크리스트</b> · 기준일 ' + D.asOf + ' · 공시·상품구조 참고용이며 보험 모집·중개·권유가 아닙니다.';
      window.addEventListener('afterprint', function once() { document.body.classList.remove('print-checklist'); window.removeEventListener('afterprint', once); }, { once: true });
      setTimeout(function () { window.print(); }, 40);
    });
  }

  /* ============================================================
     탭 전환
     ============================================================ */
  function switchTab(tab) {
    $$('#tabs .tab').forEach(function (b) {
      var on = b.dataset.tab === tab; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.panel-view').forEach(function (p) { p.classList.toggle('is-active', p.id === 'panel-' + tab); });
    if (tab === 'calc') renderCalc();
    if (tab === 'quote') renderQuoteBoard();
    if (tab === 'company') renderCompanies();
    try { history.replaceState(null, '', '#' + tab); } catch (e) {}
  }
  function initTabs() {
    $$('#tabs .tab').forEach(function (b) { b.addEventListener('click', function () { switchTab(b.dataset.tab); }); });
    var hash = (location.hash || '').replace('#', '');
    if (['company', 'silson', 'cancer', 'health', 'auto', 'calc', 'quote'].indexOf(hash) >= 0) switchTab(hash);
  }

  /* ============================================================
     정적 섹션: 기준일 · 공식 링크 · 출처
     ============================================================ */
  function renderStatics() {
    $('#hero-date').textContent = '기준일 ' + D.asOf + ' · 2026년 12월 현행 공시·보도자료 반영';
    $('#official-links').innerHTML = D.officialLinks.map(function (l) {
      return '<a class="link-card" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="ic">' + l.icon + '</span><span><b>' + esc(l.name) + '</b><span>' + esc(l.desc) + '</span></span></a>';
    }).join('');
    var keys = Object.keys(D.sources);
    $('#source-list').innerHTML = keys.map(function (k) {
      var s = D.sources[k];
      return '<li><a href="' + esc(encodeURI(s.url)) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a> <span class="src-date">(' + esc(s.date || '') + ')</span></li>';
    }).join('');
  }

  /* ============================================================
     초기화
     ============================================================ */
  function init() {
    initTheme();
    initModal();
    renderStatics();
    initInstant();
    initTabs();
    initCompanyTab();
    renderSilsonTab();
    initCancerTab();
    renderHealthTab();
    renderAutoTab();
    initCalc();
    initQuoteBoard();
    // 인쇄 후 상태 정리
    window.addEventListener('beforeprint', function () {
      if (!document.body.classList.contains('print-quote') && !document.body.classList.contains('print-checklist')) document.body.classList.add('print-all');
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('print-all', 'print-quote', 'print-checklist'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
