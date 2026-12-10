/* مدرسة الطريق — service worker (PWA role). Cache-first app shell with a versioned cache.
   Works fully offline after the first visit. To ship an update: run `node tools/sw-update.mjs`
   (refreshes ASSETS and VERSION below), upload, and the app shows an "update" banner. */
/* @generated-start (tools/sw-update.mjs) */
const VERSION = '95a0c0222a';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/data/index.js',
  './js/data/legacy-ids.js',
  './js/data/questions-core.js',
  './js/data/questions-exams.js',
  './js/data/questions-extra.js',
  './js/data/questions-new.js',
  './js/data/topics.js',
  './js/i18n.js',
  './js/pwa.js',
  './js/scenes.js',
  './js/signs.js',
  './js/store.js',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/favicon-32.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-192.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/icon-maskable.svg',
  './assets/icons/icon.svg',
  './assets/img/art.js',
  './assets/img/hero.svg',
  './assets/img/lesson-car.svg',
  './assets/img/lesson-exam.svg',
  './assets/img/lesson-highway.svg',
  './assets/img/lesson-light.svg',
  './assets/img/lesson-overtake.svg',
  './assets/img/lesson-park.svg',
  './assets/img/lesson-police.svg',
  './assets/img/lesson-prio.svg',
  './assets/img/lesson-signs.svg',
  './assets/img/lesson-speed.svg'
];
/* @generated-end */
const SHELL = 'madrasa-shell-' + VERSION;
const FONTS = 'madrasa-fonts-v1';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // fetch fresh copies (bypass HTTP cache); one missing file must not break the install
    await Promise.all(ASSETS.map(u => fetch(new Request(u, { cache: 'reload' }))
      .then(r => { if (r.ok) return c.put(u, r); }).catch(() => {})));
  })());
  // first install activates straight away; an update waits until the page says SKIP_WAITING
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keep = [SHELL, FONTS];
    for (const k of await caches.keys()) if (k.startsWith('madrasa-') && !keep.includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING' || (e.data && e.data.type === 'SKIP_WAITING')) self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // optional Google Fonts: cache-first, never required (system fonts are the fallback)
  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(FONTS);
      const hit = await c.match(req);
      if (hit) return hit;
      try { const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }
      catch { return new Response('', { status: 503, statusText: 'offline' }); }
    })());
    return;
  }
  if (url.origin !== self.location.origin) return;

  // page navigations → the cached app shell (query strings ignored)
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const hit = await c.match('./index.html') || await c.match('./');
      if (hit) return hit;
      try { return await fetch(req); }
      catch { return new Response('<!doctype html><meta charset="utf-8"><p dir="rtl">لا يوجد اتصال بالإنترنت. · Offline.</p>', { headers: { 'content-type': 'text/html; charset=utf-8' } }); }
    })());
    return;
  }

  // same-origin files: cache-first; files not in the list are cached the first time they load
  e.respondWith((async () => {
    const c = await caches.open(SHELL);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r.ok && r.type === 'basic') c.put(req, r.clone());
      return r;
    } catch { return new Response('', { status: 504, statusText: 'offline' }); }
  })());
});
