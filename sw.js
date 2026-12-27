/* مدرسة الطريق: العمل بدون إنترنت لقسم اللغة وصفحات الكلمات. Service worker for the root app (language section + kalimat/).
   madrasa/ has its own worker and caches; this one never answers requests under madrasa/ (rijbewijs/ is the old address, the server sends it on).
   Pages, css and js: network first, so an update shows on the next load; the copy is only for offline or a dead-slow network.
   Fonts, icons and pictures in brand/: cache first, per VERSION.
   VERSION = hash of the files in SHELL. If a file in the list changes, change VERSION, so that offline copies are renewed too. */
/* @generated-start */
const VERSION = 'db7f72e946';
const SHELL = [
  './',
  './account.js',
  './manifest.webmanifest',
  './icon.svg',
  './privacy.html',
  './terms.html',
  './brand/auth.css',
  './brand/auth.js',
  './brand/consent.js',
  './brand/fonts.css',
  './brand/icons.js',
  './brand/menu.css',
  './brand/menu.js',
  './brand/notify.js',
  './brand/privacy.js',
  './brand/pwa.js',
  './brand/shell.css',
  './brand/start.css',
  './brand/start.js',
  './brand/terms.js',
  './brand/fonts/alexandria-arabic.woff2',
  './brand/fonts/alexandria-latin.woff2',
  './brand/fonts/plex-arabic-400-arabic.woff2',
  './brand/fonts/plex-arabic-400-latin.woff2',
  './brand/fonts/plex-arabic-600-arabic.woff2',
  './brand/fonts/plex-arabic-600-latin.woff2',
  './kalimat/',
  './kalimat/kalimat.css',
  './kalimat/beleefd/',
  './kalimat/dagen/',
  './kalimat/doc/',
  './kalimat/eten/',
  './kalimat/fam/',
  './kalimat/gem/',
  './kalimat/go/',
  './kalimat/hi/',
  './kalimat/home/',
  './kalimat/kled/',
  './kalimat/kleur/',
  './kalimat/klok/',
  './kalimat/num/',
  './kalimat/shop/',
  './kalimat/tel/',
  './kalimat/time/',
  './kalimat/verb/',
  './kalimat/verl/',
  './kalimat/vraag/',
  './kalimat/weer/',
  './kalimat/work/',
  './brand/art/hero-language-sm.svg',
  './brand/art/hero-language.svg'
];
/* @generated-end */
const CACHE = 'taalam-' + VERSION;
const MUST = ['./', './brand/shell.css', './brand/fonts.css'];   // without these the new version is not installed
const SLOW = 5000;                                             // ms to wait for the network when there is a copy
const ROOT = new URL('./', self.location.href);

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const add = async u => {
      const r = await fetch(new Request(u, { cache: 'reload' }));
      if (!r.ok || r.redirected) throw new Error(u + ' ' + r.status);
      await c.put(u, r);
    };
    await Promise.all(MUST.map(add));
    await Promise.all(SHELL.filter(u => !MUST.includes(u)).map(u => add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('taalam-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

/* one cache key per file: no query string, and /x/index.html is the same page as /x/ */
const keyOf = url => url.origin + url.pathname.replace(/\/index\.html$/, '/');
// a replaced worker that is still finishing a request must not bring its deleted cache back
const store = async () => await caches.has(CACHE) ? caches.open(CACHE) : { match: async () => undefined, put: async () => {} };
const good = r => r.ok && r.type === 'basic' && !r.redirected;

const OFFLINE = () => new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لا يوجد اتصال | مدرسة الطريق</title>'
  + '<body style="margin:0;padding:40px 16px;background:#0a4a9b;color:#fff;font:17px/1.7 system-ui,Tahoma,sans-serif"><h1 style="font-size:30px;line-height:1.3">لا يوجد اتصال بالإنترنت</h1><p>هذه الصفحة غير محفوظة على جهازك.</p>'
  + '<p><a href="' + ROOT.pathname + '" style="display:inline-block;padding:12px 24px;border-radius:6px;background:#fc0;color:#15181d;font-weight:600;text-decoration:none">إلى الصفحة الرئيسية</a></p></body></html>',
  { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } });

async function networkFirst(e, key, page) {
  const c = await store();
  // no-cache: ask the server every time (a 304 costs little), do not trust the browser's 10-minute copy
  const net = fetch(e.request, { cache: 'no-cache' }).then(async r => {
    if (good(r)) await c.put(key, r.clone()).catch(() => {});
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  const hit = await c.match(key);
  try {
    if (!hit) return await net;
    let t;
    const r = await Promise.race([net, new Promise(ok => { t = setTimeout(ok, SLOW, null); })]);
    clearTimeout(t);
    return r && r.status < 500 ? r : hit;
  } catch (err) {
    return hit || (page ? OFFLINE() : Response.error());
  }
}

async function cacheFirst(e, key) {
  const c = await store();
  const hit = await c.match(key);
  if (hit) return hit;
  const r = await fetch(e.request);
  if (good(r)) e.waitUntil(c.put(key, r.clone()).catch(() => {}));
  return r;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const path = url.pathname.slice(ROOT.pathname.length);
  if (/^(madrasa|rijbewijs)(\/|$)/.test(path)) return;
  if (req.mode === 'navigate') { e.respondWith(networkFirst(e, keyOf(url), true)); return; }
  if (/\.(css|js|webmanifest)$/.test(path)) { e.respondWith(networkFirst(e, keyOf(url), false)); return; }
  if (path.startsWith('brand/') || path === 'icon.svg') e.respondWith(cacheFirst(e, keyOf(url)));
  // anything else (audio, data) goes straight to the network
});

/* a tap on a notice from brand/notify.js brings the open app back */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const w = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(c => c.url.startsWith(ROOT.href));
    if (w.length) return w[0].focus();
    return self.clients.openWindow(ROOT.href);
  })());
});
