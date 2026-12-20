/* 찌니 방학 EBS — 오프라인 캐시 (서비스 워커)
   같은 주소(github.io)의 정적 파일만 캐시합니다. EBS 공식 사이트 등 외부 주소는 그대로 네트워크로 보냅니다. */
var CACHE = 'jjini-ebs-v1';

var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './assets/fonts/NanumSquareRound.woff2',
  './assets/fonts/NanumSquareRoundB.woff',
  './assets/fonts/NanumSquareRoundEB.woff',
  './assets/fonts/GmarketSansBold.woff',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // 브라우저 HTTP 캐시에 남은 옛 파일을 받지 않도록 버전 쿼리를 붙여 새로 받습니다.
      return Promise.all(ASSETS.map(function (p) {
        var url = p + (p.indexOf('?') === -1 ? '?' : '&') + 'v=' + CACHE;
        return cache.add(new Request(url, { cache: 'reload' })).catch(function () { /* 한 파일이 없어도 설치는 계속 */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE) return caches.delete(key);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // EBS 공식 사이트 등은 서비스 워커가 건드리지 않음

  // 페이지(HTML)는 네트워크 우선 → 새 버전이 바로 보이고, 오프라인일 때 캐시로 대신 엽니다.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html', { ignoreSearch: true }).then(function (hit) {
          return hit || new Response('', { status: 504, statusText: 'offline' });
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return new Response('', { status: 504, statusText: 'offline' });
      });
    })
  );
});
