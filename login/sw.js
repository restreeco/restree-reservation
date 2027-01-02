/* 레스트리 요양원 ERP 통합 접속 창 — 서비스 워커 (오프라인 안내 전용)
 *
 * 원칙
 *  1) 캐시하는 것은 이 앱의 정적 껍데기(오프라인 안내 · manifest · 아이콘 · 이 접속 창 화면)뿐이다.
 *  2) 로그인 · 암호문(게이트 payload) · 업무 데이터 · 클라우드(외부 도메인: Google Apps Script,
 *     문자 발송 대행 등) 요청은 절대 캐시하지 않는다 → 가로채지 않고 그대로 network-only 로 보낸다.
 *  3) 화면(HTML) 요청은 항상 네트워크 우선이며, 성공한 응답을 캐시에 저장하지 않는다.
 *  4) 이 앱 폴더(scope) 바깥의 요청과 GET 이외의 요청(POST 등)은 건드리지 않는다.
 *
 * ※ 정적 껍데기가 바뀌면 아래 CACHE 이름의 버전을 올린다.
 */
'use strict';

var CACHE = 'restree-portal-shell-v1';
var CACHE_PREFIX = 'restree-portal-shell-';
var SCOPE = new URL('./', self.location.href).pathname;      /* 이 서비스 워커가 놓인 폴더 = 이 앱의 범위 */
var OFFLINE_URL = './offline.html';
var INDEX_ENABLED = true;   /* true = 이 앱의 공개 정적 화면(앱 셸)만 예외적으로 오프라인 제공 */
/* 캐시해도 되는 정적 파일(이 목록에 없는 것은 절대 캐시하지 않는다) */
var STATIC_URLS = [
  './offline.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

function keyOf(u) { return new URL(u, self.location.href).href; }
function pathOf(u) { return new URL(u, self.location.href).pathname; }

var STATIC_KEYS = STATIC_URLS.map(keyOf);
var STATIC_PATHS = STATIC_URLS.map(pathOf);
var INDEX_KEY = keyOf('./');
var INDEX_PATHS = [SCOPE, SCOPE + 'index.html'];

self.addEventListener('install', function (event) {
  var list = STATIC_URLS.slice();
  if (INDEX_ENABLED) list.push('./');
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(list.map(function (u) {
        /* cache: 'reload' — 설치 시점의 최신 정적 파일로 채운다 */
        return cache.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        /* 같은 오리진의 다른 앱 캐시는 건드리지 않고, 이 앱의 옛 버전 캐시만 지운다 */
        return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function offlineResponse() {
  return caches.open(CACHE).then(function (cache) {
    return cache.match(keyOf(OFFLINE_URL));
  }).then(function (hit) {
    if (hit) return hit;
    return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><title>오프라인</title>' +
      '<p>인터넷에 연결되어 있지 않습니다. 연결 후 다시 시도해 주세요.</p></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  /* GET 이외(POST 등 — 로그인·전송)는 절대 가로채지 않는다 */
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  /* 다른 도메인(클라우드·문자 대행·CDN)은 network-only — 캐시하지 않는다 */
  if (url.origin !== self.location.origin) return;
  /* 이 앱 폴더 바깥은 건드리지 않는다 */
  if (url.pathname.indexOf(SCOPE) !== 0) return;
  /* 자격증명·부분 요청은 network-only */
  if (req.headers && (req.headers.has('authorization') || req.headers.has('range'))) return;

  if (req.mode === 'navigate') {
    /* 화면은 항상 네트워크 우선(브라우저 HTTP 캐시도 쓰지 않는다: cache 'no-store').
       성공 응답은 캐시에 저장하지 않는다(암호문·업무 데이터 무캐시). */
    event.respondWith(
      fetch(req, { cache: 'no-store' }).catch(function () {
        return caches.open(CACHE).then(function (cache) {
          if (INDEX_ENABLED && INDEX_PATHS.indexOf(url.pathname) !== -1) {
            return cache.match(INDEX_KEY).then(function (hit) { return hit || cache.match(keyOf(OFFLINE_URL)); });
          }
          return cache.match(keyOf(OFFLINE_URL));
        }).then(function (hit) { return hit || offlineResponse(); });
      })
    );
    return;
  }

  /* 정적 껍데기(아이콘·manifest·오프라인 안내)만 캐시 우선으로 응답 */
  if (STATIC_PATHS.indexOf(url.pathname) !== -1) {
    event.respondWith(caches.open(CACHE).then(function (cache) {
      return cache.match(keyOf(url.pathname)).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok && res.type === 'basic' && url.search === '') {
            cache.put(keyOf(url.pathname), res.clone());
          }
          return res;
        });
      });
    }));
    return;
  }

  /* 그 밖의 모든 요청(로그인·암호문·데이터·API 등)은 가로채지 않는다 = network-only, 캐시 없음 */
});
