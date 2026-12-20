/* 찌니 방학 EBS — 오늘 본 편 체크 + 누적 횟수 (기기 localStorage 저장)
   저장 키:
     - 완료 상태: ebs_done_YYYY-MM-DD_{id}  ('1' = 봤어요, '0' = 아직)
     - 누적 횟수: ebs_count_{id}            (정수 문자열)
   체크할 때 횟수 +1, 체크를 풀면 -1 (0 아래로는 내려가지 않음). */
(function () {
  'use strict';

  var DONE_PREFIX = 'ebs_done_';
  var COUNT_PREFIX = 'ebs_count_';
  var MAIN_TOTAL = 5;
  var WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function dateKeyOf(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function formatDateKo(d) {
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEKDAYS[d.getDay()];
  }

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* 저장소가 막혀 있어도 화면은 동작 */ }
  }

  function readDone(dateKey, id) {
    var v = safeGet(DONE_PREFIX + dateKey + '_' + id);
    return v === '1' || v === 'true';
  }

  function writeDone(dateKey, id, done) {
    safeSet(DONE_PREFIX + dateKey + '_' + id, done ? '1' : '0');
  }

  function readCount(id) {
    var n = parseInt(safeGet(COUNT_PREFIX + id), 10);
    return (isNaN(n) || n < 0) ? 0 : n;
  }

  function writeCount(id, n) {
    safeSet(COUNT_PREFIX + id, String(Math.max(0, n)));
  }

  var checks = Array.prototype.slice.call(document.querySelectorAll('.done-check'));
  var mainChecks = checks.filter(function (c) { return c.getAttribute('data-extra') !== 'true'; });
  var todayEl = document.getElementById('today-date');
  var countEl = document.getElementById('today-count');
  var heroCountEl = document.querySelector('.hero-count');
  var dots = Array.prototype.slice.call(document.querySelectorAll('#hero-dots i'));
  var currentDateKey = dateKeyOf(new Date());

  function refreshCounts() {
    checks.forEach(function (input) {
      var id = input.getAttribute('data-id');
      var card = input.closest ? input.closest('.card') : null;
      var b = document.querySelector('[data-count="' + id + '"]');
      if (b) b.textContent = String(readCount(id));
      if (card) card.classList.toggle('is-done', input.checked);
    });
  }

  function refreshHero() {
    var done = mainChecks.filter(function (c) { return c.checked; }).length;
    if (countEl) countEl.textContent = String(done);
    if (todayEl) todayEl.textContent = formatDateKo(new Date());
    dots.forEach(function (dot, i) { dot.classList.toggle('is-done', i < done); });
    if (heroCountEl) {
      heroCountEl.setAttribute('aria-label', '오늘 본 편 수 ' + done + ' / ' + MAIN_TOTAL);
    }
  }

  function applyDate(force) {
    var nowKey = dateKeyOf(new Date());
    if (!force && nowKey === currentDateKey) return;
    currentDateKey = nowKey;
    checks.forEach(function (input) {
      input.checked = readDone(currentDateKey, input.getAttribute('data-id'));
    });
    refreshCounts();
    refreshHero();
  }

  checks.forEach(function (input) {
    input.addEventListener('change', function () {
      var id = input.getAttribute('data-id');
      var isDone = input.checked;

      writeDone(currentDateKey, id, isDone);

      var count = readCount(id);
      count = isDone ? count + 1 : Math.max(0, count - 1);
      writeCount(id, count);

      refreshCounts();
      refreshHero();

      var card = input.closest ? input.closest('.card') : null;
      if (card && isDone) {
        card.classList.remove('just-checked');
        void card.offsetWidth;
        card.classList.add('just-checked');
      }
    });
  });

  // 첫 렌더: 오늘 날짜 기준으로 저장된 체크·카운트 복원
  applyDate(true);

  // 자정이 지나거나 다른 탭에서 날짜가 바뀌면 오늘 기준으로 다시 표시 (누적 횟수는 그대로)
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) applyDate(false);
  });
  window.addEventListener('focus', function () { applyDate(false); });
  window.setInterval(function () { applyDate(false); }, 30000);

  // PWA 서비스 워커 등록
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* 등록 실패해도 페이지는 정상 동작 */ });
    });
  }
})();
