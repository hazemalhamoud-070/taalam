/* مدرسة الطريق — service worker (PWA role). Cache-first app shell with a versioned cache.
   Works fully offline after the first visit. Also holds the shared ../brand files (same origin). To ship an update: run `node tools/sw-update.mjs`
   (refreshes ASSETS and VERSION below), upload, and the app shows an "update" banner. */
/* @generated-start (tools/sw-update.mjs) */
const VERSION = '730bb710ca';
const ASSETS = [
  './',
  './index.html',
  '../manifest.webmanifest',
  '../brand/shell.css',
  '../brand/fonts.css',
  '../brand/icons.js',
  '../brand/menu.css',
  '../brand/menu.js',
  '../brand/notify.js',
  '../brand/auth.css',
  '../account.js',
  '../brand/auth.js',
  '../brand/consent.js',
  '../brand/start.js',
  '../brand/start.css',
  '../brand/fonts/alexandria-arabic.woff2',
  '../brand/fonts/alexandria-latin-ext.woff2',
  '../brand/fonts/alexandria-latin.woff2',
  '../brand/fonts/plex-arabic-400-arabic.woff2',
  '../brand/fonts/plex-arabic-400-latin-ext.woff2',
  '../brand/fonts/plex-arabic-400-latin.woff2',
  '../brand/fonts/plex-arabic-600-arabic.woff2',
  '../brand/fonts/plex-arabic-600-latin-ext.woff2',
  '../brand/fonts/plex-arabic-600-latin.woff2',
  '../brand/art/hero-driving-sm.svg',
  '../brand/art/hero-driving.svg',
  './css/app.css',
  './js/app.js',
  './js/data/index.js',
  './js/data/lazy.js',
  './js/data/legacy-ids.js',
  './js/data/meta.js',
  './js/data/near.js',
  './js/data/pics.js',
  './js/data/questions-core.js',
  './js/data/questions-exams.js',
  './js/data/questions-extra.js',
  './js/data/questions-new.js',
  './js/data/sims.js',
  './js/data/topics.js',
  './js/i18n.js',
  './js/pics.js',
  './js/pwa.js',
  './js/rules.js',
  './js/scenes.js',
  './js/signs.js',
  './js/sim.js',
  './js/store.js',
  '../icon.svg',
  '../brand/app-icons/icon-192.png',
  '../brand/app-icons/favicon-32.png',
  '../brand/app-icons/apple-touch-180.png'
];
/* @generated-end */
const SHELL = 'madrasa-shell-' + VERSION;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // always revalidate with the server (304 = no second download); one missing file must not break the install
    await Promise.all(ASSETS.map(u => fetch(new Request(u, { cache: 'no-cache' }))
      .then(r => { if (r.ok && !(/\.(js|css)$/.test(new URL(r.url).pathname) && /html/.test(r.headers.get('content-type') || ''))) return c.put(u, r); }).catch(() => {})));
  })());
  // first install activates straight away; an update waits until the page says SKIP_WAITING
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('madrasa-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING' || (e.data && e.data.type === 'SKIP_WAITING')) self.skipWaiting();
});

/* tapping an exam notice (brand/notify.js) brings the open app back to the front */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow('./');
  }));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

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
      if (r.ok && r.type === 'basic' && !(/\.(js|css)$/.test(new URL(r.url).pathname) && /html/.test(r.headers.get('content-type') || ''))) c.put(req, r.clone());
      return r;
    } catch { return new Response('', { status: 504, statusText: 'offline' }); }
  })());
});
