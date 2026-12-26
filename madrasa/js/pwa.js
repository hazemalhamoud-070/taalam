/* مدرسة الطريق — PWA glue (owner: PWA role). Loaded on its own from index.html; it does not
   import app.js, so the app keeps working if this file fails.
   - registers sw.js and shows an "update ready" banner when a new version is waiting
   - "install app / ثبّت التطبيق" button (header + settings) when beforeinstallprompt fires
   - iOS: "Share → Add to Home Screen" hint (Safari has no install prompt)
   - Settings card "App & backup": export progress to a JSON file and import it on another device */

/* the saved questions of past exams are checked by the app's own check; without it an import leaves them out */
let cleanHist = () => ({}); import('./store.js').then(m => { cleanHist = m.cleanHist; }, () => {});
const KEY = 'rijbewijs-study-v1';          // same key as js/store.js
const HINT_KEY = 'madrasa-ios-hint-off';   // per-device: iOS hint dismissed
const APP_ID = 'madrasa-altariq';

const STR = {
  ar: {
    card: 'التطبيق والنسخ الاحتياطي', install: 'ثبّت التطبيق', installD: 'ثبّت «مدرسة الطريق» على هاتفك أو حاسوبك: يفتح بسرعة ويعمل بدون إنترنت.',
    installed: 'التطبيق مثبّت على هذا الجهاز', offline: 'يعمل بدون إنترنت بعد أول زيارة.',
    ios: 'على iPhone/iPad: اضغط زر المشاركة في Safari ثم اختر «إضافة إلى الشاشة الرئيسية».',
    iosShort: 'لتثبيت التطبيق: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».',
    backup: 'نقل التقدّم بين الأجهزة', backupD: 'احفظ تقدّمك في ملف، ثم افتحه على جهاز آخر (مثلاً من الهاتف إلى الحاسوب).',
    exp: 'تصدير التقدّم', imp: 'استيراد التقدّم', expOk: 'تم حفظ الملف',
    impAsk: 'سيُستبدل تقدّمك الحالي على هذا الجهاز بالتقدّم الموجود في الملف. متابعة؟', yes: 'نعم، استورد', no: 'إلغاء',
    impBad: 'هذا الملف ليس ملف تقدّم صالحاً من «مدرسة الطريق».', impOk: 'تم الاستيراد جارٍ إعادة التحميل…',
    upd: 'نسخة جديدة من التطبيق جاهزة.', updB: 'حدّث الآن', close: 'إغلاق', none: 'لا يوجد تقدّم محفوظ بعد.'
  },
  tr: {
    card: 'Uygulama ve yedek', install: 'Uygulamayı yükle', installD: '«Yol Okulu»nu telefonuna veya bilgisayarına yükle: hızlı açılır ve internetsiz çalışır.',
    installed: 'Uygulama bu cihazda yüklü', offline: 'İlk ziyaretten sonra internetsiz çalışır.',
    ios: 'iPhone/iPad: Safari’de Paylaş düğmesine dokun, sonra «Ana Ekrana Ekle»yi seç.',
    iosShort: 'Yüklemek için: Paylaş, sonra «Ana Ekrana Ekle».',
    backup: 'İlerlemeyi cihazlar arasında taşı', backupD: 'İlerlemeni bir dosyaya kaydet ve başka bir cihazda aç (ör. telefondan bilgisayara).',
    exp: 'İlerlemeyi dışa aktar', imp: 'İlerlemeyi içe aktar', expOk: 'Dosya kaydedildi',
    impAsk: 'Bu cihazdaki mevcut ilerlemen dosyadaki ilerlemeyle değiştirilecek. Devam edilsin mi?', yes: 'Evet, içe aktar', no: 'İptal',
    impBad: 'Bu dosya geçerli bir ilerleme dosyası değil.', impOk: 'İçe aktarıldı Yeniden yükleniyor…',
    upd: 'Uygulamanın yeni sürümü hazır.', updB: 'Şimdi güncelle', close: 'Kapat', none: 'Henüz kayıtlı ilerleme yok.'
  },
  nl: {
    card: 'App en back-up', install: 'App installeren', installD: 'Installeer de app op je telefoon of computer: opent snel en werkt zonder internet.',
    installed: 'De app is op dit apparaat geïnstalleerd', offline: 'Werkt zonder internet na het eerste bezoek.',
    ios: 'iPhone/iPad: tik in Safari op Delen en kies «Zet op beginscherm».',
    iosShort: 'Installeren: Delen, dan «Zet op beginscherm».',
    backup: 'Voortgang naar een ander apparaat', backupD: 'Sla je voortgang op in een bestand en open het op een ander apparaat (bijv. van telefoon naar laptop).',
    exp: 'Voortgang exporteren', imp: 'Voortgang importeren', expOk: 'Bestand opgeslagen',
    impAsk: 'Je huidige voortgang op dit apparaat wordt vervangen door die uit het bestand. Doorgaan?', yes: 'Ja, importeren', no: 'Annuleren',
    impBad: 'Dit is geen geldig voortgangsbestand van deze app.', impOk: 'Geïmporteerd Opnieuw laden…',
    upd: 'Er is een nieuwe versie van de app.', updB: 'Nu bijwerken', close: 'Sluiten', none: 'Nog geen opgeslagen voortgang.'
  }
};
const lang = () => { const l = (document.documentElement.lang || 'ar').slice(0, 2); return STR[l] ? l : 'ar'; };
const t = k => STR[lang()][k] || STR.ar[k];

const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
};
const isStandalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
const ua = navigator.userAgent || '';
const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

let deferred = null;     // saved beforeinstallprompt event
let waitingSW = null;    // a new service worker waiting to take over

/* styles live in css/app.css (.pwa-*) */
const ic = n => window.TI ? window.TI.svg(n) : '';

/* ---------- toast ---------- */
function toast(msg, actionLabel, action, id = 'pwa-toast') {
  document.getElementById(id)?.remove();
  const d = document.createElement('div');
  d.className = 'pwa-toast'; d.id = id; d.setAttribute('role', 'status');
  d.innerHTML = `<p></p>${actionLabel ? '<button class="btn sm" data-a="go"></button>' : ''}<button class="ib" data-a="x">${ic('close')}</button>`;
  d.querySelector('p').textContent = msg;
  d.querySelector('[data-a="x"]').setAttribute('aria-label', t('close'));
  d.querySelector('[data-a="x"]').onclick = () => { d.remove(); if (id === 'pwa-ios') ls.set(HINT_KEY, '1'); };
  if (actionLabel) { const b = d.querySelector('[data-a="go"]'); b.textContent = actionLabel; b.onclick = () => { d.remove(); action(); }; }
  document.body.appendChild(d);
  return d;
}

/* ---------- service worker ---------- */
function showUpdate(sw) {
  waitingSW = sw;
  toast(t('upd'), t('updB'), () => waitingSW && waitingSW.postMessage('SKIP_WAITING'), 'pwa-update');
}
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  let reloading = false;
  // the worker of the language section may hold this page until our own one is there: that change is no update
  const own = new URL('sw.js', document.baseURI).href, ctl = navigator.serviceWorker.controller, hadController = !!ctl && ctl.scriptURL === own;
  const mine = () => { const c = navigator.serviceWorker.controller; return !!c && c.scriptURL === own; };
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;   // first install: no reload needed
    reloading = true; location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(reg => {
      if (reg.waiting && mine()) showUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing; if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && mine()) showUpdate(nw);
        });
      });
      // look for a new version when the app comes back to the front
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
    // make the language section ready too, so that the switch works offline before it was ever opened
    if (!(navigator.connection && navigator.connection.saveData)) {
      const go = () => navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {});
      navigator.serviceWorker.ready.then(() => window.requestIdleCallback ? requestIdleCallback(go, { timeout: 5000 }) : setTimeout(go, 1000));   // after our own files
    }
  });
}

/* ---------- install ---------- */
async function doInstall() {
  if (!deferred) return;
  const ev = deferred; deferred = null;
  try { ev.prompt(); await ev.userChoice; } catch (e) {}
  refreshInstallUI();
}
function headerButton() {
  let b = document.getElementById('pwa-hdr-install');
  const show = !!deferred && !isStandalone();
  if (!show) { b?.remove(); return; }
  if (b) { b.setAttribute('aria-label', t('install')); b.title = t('install'); return; }
  const anchor = document.getElementById('hdr-set');
  if (!anchor) return;
  b = document.createElement('button');
  b.className = 'sh-btn'; b.id = 'pwa-hdr-install'; b.innerHTML = ic('download');
  b.setAttribute('aria-label', t('install')); b.title = t('install');
  b.onclick = doInstall;
  anchor.parentNode.insertBefore(b, anchor);
}
function refreshInstallUI() {
  headerButton();
  const card = document.getElementById('pwa-card');
  if (card) fillCard(card);
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; refreshInstallUI(); });
window.addEventListener('appinstalled', () => { deferred = null; refreshInstallUI(); });

/* iOS Safari: no install prompt, so show the Add-to-Home-Screen hint once (dismissible) */
/* only for someone who has already practised: a first visitor should see the lesson, not an install notice */
const practised = () => { try { return Object.keys(JSON.parse(ls.get(KEY)).seen).length > 0; } catch (e) { return false; } };
if (isIOS && !isStandalone() && !ls.get(HINT_KEY) && practised()) {
  setTimeout(() => { if (!document.getElementById('pwa-update')) toast(t('iosShort'), '', null, 'pwa-ios'); }, 4000);
}

/* ---------- export / import ---------- */
function exportProgress(msgEl) {
  const raw = ls.get(KEY);
  let data = null; try { data = JSON.parse(raw || 'null'); } catch (e) {}
  if (!data || typeof data !== 'object') { setMsg(msgEl, t('none'), true); return; }
  const payload = { app: APP_ID, kind: 'progress', key: KEY, exported: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `madrasa-progress-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  setMsg(msgEl, t('expOk'));
}

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
/* Accept our export file (or a raw saved state); keep only known fields with sane types. */
function cleanState(j) {
  const s = isObj(j) && j.app === APP_ID && isObj(j.data) ? j.data : j;
  if (!isObj(s)) return null;
  const maps = ['box', 'seen', 'wrong', 'due'];
  if (!maps.some(k => isObj(s[k])) && !Array.isArray(s.exams)) return null;
  const out = {};
  for (const k of maps) {
    if (s[k] == null) continue;
    if (!isObj(s[k])) return null;
    out[k] = {};
    for (const [id, v] of Object.entries(s[k])) {
      if (typeof v === 'number' && isFinite(v) && String(id).length < 64) out[k][id] = v;
    }
  }
  if (Array.isArray(s.exams)) out.exams = s.exams.filter(x => isObj(x) && typeof x.s === 'number' && isFinite(x.s) && typeof x.n === 'number' && isFinite(x.n)).slice(-200).map(x => ({ s: x.s, n: x.n, d: typeof x.d === 'number' && isFinite(x.d) ? x.d : 0 }));  // SECURITY: numbers only (rendered on home)
  if (out.exams) out.hist = cleanHist(s.hist, out.exams);
  if (Array.isArray(s.log)) out.log = s.log.filter(x => typeof x === 'string' && /^\w{1,63}:[01]$/.test(x)).slice(-60);  // SECURITY: 'id:0' or 'id:1' only
  if (Array.isArray(s.les)) out.les = s.les.filter(x => typeof x === 'string' && /^[a-z]{1,12}$/.test(x)).slice(0, 50);  // js/store.js keeps only real lessons
  if (Array.isArray(s.rec)) out.rec = s.rec.filter(x => typeof x === 'string' && /^\w{1,63}:\d{1,15}$/.test(x)).slice(-120);  // SECURITY: 'id:time' only
  if (s.lv === 0 || s.lv === 1) out.lv = s.lv;  // unfinished rounds (s.run) belong to the device they run on and are not imported
  if (s.z === 1) out.z = 1;                    // days in the file are local days (js/store.js)
  if (isObj(s.day) && typeof s.day.d === 'string') out.day = { d: s.day.d.slice(0, 10), n: +s.day.n || 0 };
  if (isObj(s.streak) && typeof s.streak.last === 'string') out.streak = { last: s.streak.last.slice(0, 10), n: +s.streak.n || 0 };
  if (isObj(s.set)) {
    out.set = {};
    for (const [k, v] of Object.entries(s.set)) if (/^[a-z]{1,12}$/i.test(k) && ((typeof v === 'number' && isFinite(v)) || (typeof v === 'string' && /^(|ar|tr|nl)$/.test(v)))) out.set[k] = v;  // SECURITY: no free text
  }
  out.v = typeof s.v === 'number' ? s.v : 2;   // exports always use stable ids
  return out;
}
function confirmBox(msg, yes) {
  const d = document.createElement('div');
  d.className = 'askbg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = '<div class="askbox"><p></p><div class="row"><button class="btn ghost" data-a="0"></button><button class="btn" data-a="1"></button></div></div>';
  d.querySelector('p').textContent = msg;
  d.querySelector('[data-a="0"]').textContent = t('no');
  d.querySelector('[data-a="1"]').textContent = t('yes');
  const close = () => { d.remove(); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); };
  d.onclick = e => { if (e.target === d) close(); };
  d.querySelector('[data-a="0"]').onclick = close;
  d.querySelector('[data-a="1"]').onclick = () => { close(); yes(); };
  document.addEventListener('keydown', esc);
  document.body.appendChild(d); d.querySelector('[data-a="1"]').focus();
}
function importFile(file, msgEl) {
  if (!file) return;
  if (file.size > 5e6) { setMsg(msgEl, t('impBad'), true); return; }
  const r = new FileReader();
  r.onerror = () => setMsg(msgEl, t('impBad'), true);
  r.onload = () => {
    let j = null; try { j = JSON.parse(String(r.result)); } catch (e) {}
    const s = cleanState(j);
    if (!s) { setMsg(msgEl, t('impBad'), true); return; }
    confirmBox(t('impAsk'), () => {
      if (!ls.set(KEY, JSON.stringify(s))) { setMsg(msgEl, t('impBad'), true); return; }
      setMsg(msgEl, t('impOk'));
      setTimeout(() => location.reload(), 600);
    });
  };
  r.readAsText(file);
}
function setMsg(el, text, bad) { if (!el) return; el.textContent = text; el.classList.toggle('bad', !!bad); }

/* ---------- settings card (injected when the settings view renders) ---------- */
function fillCard(card) {
  const inst = isStandalone()
    ? `<p class="d">${t('installed')}</p>`
    : deferred
      ? `<p class="d">${t('installD')}</p><div class="row"><button class="btn sm" id="pwa-install">${ic('download')} ${t('install')}</button></div>`
      : isIOS ? `<p class="d">${t('installD')}</p><div class="pwa-ios">${t('ios')}</div>` : `<p class="d">${t('offline')}</p>`;
  card.innerHTML = `<strong>${t('card')}</strong>${inst}
    <div class="pwa-sub"><strong>${t('backup')}</strong><p class="d">${t('backupD')}</p>
    <div class="row"><button class="btn ghost sm" id="pwa-export">${ic('download')} ${t('exp')}</button>
    <button class="btn ghost sm" id="pwa-import">${ic('share')} ${t('imp')}</button>
    <input type="file" id="pwa-file" accept="application/json,.json" hidden></div>
    <p class="pwa-msg" id="pwa-msg" aria-live="polite"></p></div>`;
  const msg = card.querySelector('#pwa-msg'), file = card.querySelector('#pwa-file');
  card.querySelector('#pwa-install')?.addEventListener('click', doInstall);
  card.querySelector('#pwa-export').onclick = () => exportProgress(msg);
  card.querySelector('#pwa-import').onclick = () => { file.value = ''; file.click(); };
  file.onchange = () => importFile(file.files[0], msg);
}
function inject() {
  const app = document.getElementById('app');
  if (!app) return;
  const sec = app.querySelector('section');
  if (!sec || !sec.querySelector('.set') || sec.querySelector('#pwa-card')) { headerButton(); return; }
  const card = document.createElement('div');
  card.className = 'set pwa-card'; card.id = 'pwa-card';
  fillCard(card);
  const row = [...sec.children].reverse().find(el => el.classList.contains('row'));
  sec.insertBefore(card, row || null);
  headerButton();
}
const startObserver = () => {
  const app = document.getElementById('app');
  if (!app) return;
  new MutationObserver(inject).observe(app, { childList: true });
  inject();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startObserver); else startObserver();

export { cleanState };
