/* Taalam accounts: a free launch period (launchFree), later a 7-day trial, then an account (e-mail + password) and a 5 €/month subscription.
   Shared by index.html (Dutch language) and rijbewijs/index.html. Arabic UI in فصحى مبسّطة.
   Backend: Supabase; sign-in, account and sync are in brand/auth.js, consent in brand/consent.js, set-up in supabase/SETUP.md
   (supabase/connect.mjs fills in the config below). Until TAALAM_CONFIG has a project URL and its public (anon) key, the page runs in
   "local" mode: the trial is counted in this browser and sign-up shows that accounts open soon.
   Security notes: only the PUBLIC anon key may ever be written here. Access to the database is limited by
   row-level security (see supabase/schema.sql). The subscription date (paid_until) can only be changed by the server. */
(function () {
  'use strict';
  var TAALAM_CONFIG = {
    url: '',      // e.g. https://abcd1234.supabase.co   (filled in after the owner creates the project)
    anonKey: '',  // the project's public "anon" / "publishable" key — never the service_role key
    providers: [],       // 'google', 'azure' (Microsoft), 'apple', 'email': only those switched on in Supabase; 'email' needs an own SMTP server
    analytics: false,    // true only after privacy.html explains it; asks each person first (brand/consent.js)
    termsNotice: false,  // true = a small bar about the terms on the first visit, also without accounts
    launchFree: true,  // free launch period: no countdown and no price anywhere. false = the trial and subscription below
    trialDays: 7,
    priceText: '5 يورو في الشهر'
  };
  var SDK = 'brand/vendor/supabase-js-2.120.0.umd.js';
  var me = document.currentScript, BASE = new URL('./', me && me.src || location.href).href;
  var LOCK = !(me && me.getAttribute('data-lock') === 'off');   // madrasa/: only sign-in and sync, no note and no lock
  var TRIAL_KEY = 'taalam-trial-start', DAY = 864e5;
  var online = !!(TAALAM_CONFIG.url && TAALAM_CONFIG.anonKey);
  var FREE = TAALAM_CONFIG.launchFree === true, FREE_TEXT = 'التطبيق مجاني خلال فترة الإطلاق';
  var sb = null, user = null, profile = null, ready = false, listeners = [], loading = null;   // loading: the sign-in files are on their way

  function lsGet(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
  function lsSet(k, v) { try { localStorage.setItem(k, v) } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }

  /* ---------- trial (counted from the first visit in this browser) ---------- */
  var start = +lsGet(TRIAL_KEY);
  if (!start) { start = Date.now(); if (!FREE) lsSet(TRIAL_KEY, String(start)) }  // the trial does not start during the free period
  function localTrialEnd() { return start + TAALAM_CONFIG.trialDays * DAY }
  function accessUntil() {
    var t = localTrialEnd();
    if (profile) {
      var a = Date.parse(profile.trial_ends_at || '') || 0, b = Date.parse(profile.paid_until || '') || 0;
      t = Math.max(t, a, b);
    }
    return t;
  }
  function daysLeft() { return Math.max(0, Math.ceil((accessUntil() - Date.now()) / DAY)) }
  function isPaid() { return !!(profile && Date.parse(profile.paid_until || '') > Date.now()) }
  function hasAccess() { return FREE || accessUntil() > Date.now() }
  function dayWord(n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : (n >= 3 && n <= 10) ? n + ' أيام' : n + ' يوماً' }

  /* ---------- styles: the .tl- part of brand/auth.css (a file, so a strict CSP allows it) ---------- */
  function needCss() {
    var href = BASE + 'brand/auth.css';
    if ([].some.call(document.querySelectorAll('link[rel="stylesheet"]'), function (l) { return l.href === href })) return;
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
  }
  if (LOCK) needCss();

  /* ---------- icons: the same drawings as brand/icons.js, copied because rijbewijs/ does not load that file ---------- */
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>' }
  var IC = {
    close: svg('<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>'),
    check: svg('<path stroke-width="2.5" d="M4.5 12.5l5 5 10-11"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
    mail: svg('<path d="M3 5.5h18v13H3zM3.5 6.5L12 13l8.5-6.5"/>')
  };

  /* ---------- dialog shell ---------- */
  var bg = null, lastFocus = null, locked = false;
  function close() { if (!bg || locked) return; bg.remove(); bg = null; document.removeEventListener('keydown', onKey); if (lastFocus && lastFocus.focus) lastFocus.focus() }
  function onKey(e) {
    if (e.key === 'Escape') return close();
    if (e.key !== 'Tab' || !bg) return;
    /* keep the focus inside the dialog */
    var f = [].filter.call(bg.querySelectorAll('button,input,a[href]'), function (x) { return !x.disabled }), a = f[0], z = f[f.length - 1], c = document.activeElement;
    if (!a) return;
    if (!bg.contains(c) || (e.shiftKey ? c === a : c === z)) { e.preventDefault(); (e.shiftKey ? z : a).focus() }
  }
  function open(html, opts) {
    opts = opts || {}; locked = !!opts.locked;
    if (!bg) {
      lastFocus = document.activeElement;
      bg = document.createElement('div'); bg.className = 'tl-bg'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-modal', 'true');
      bg.addEventListener('click', function (e) { if (e.target === bg) close() });
      document.addEventListener('keydown', onKey); document.body.appendChild(bg);
    }
    bg.innerHTML = '<div class="tl-box" dir="rtl" lang="ar">' + (locked ? '' : '<button class="tl-close" type="button" aria-label="إغلاق">' + IC.close + '</button>') + html + '</div>';
    var c = bg.querySelector('.tl-close'); if (c) c.onclick = close;
    var h = bg.querySelector('h2'); if (h) { h.id = 'tl-title'; bg.setAttribute('aria-labelledby', 'tl-title') }
    var f = bg.querySelector('input,button.tl-btn'); if (f) setTimeout(function () { f.focus() }, 30);
    return bg.querySelector('.tl-box');
  }
  function done(icon, title, text, btnLabel, then, wait) {
    var b = open('<div class="tl-body tl-done" role="status"><div class="tl-ic' + (wait ? ' wait' : '') + '" aria-hidden="true">' + icon + '</div><h2>' + title + '</h2><p>' + text + '</p><button class="tl-btn" type="button" id="tl-k">' + btnLabel + '</button></div>');
    b.querySelector('#tl-k').onclick = then || close; return b;
  }
  function soonScreen() {
    var b = open('<div class="tl-body tl-done"><div class="tl-ic wait" aria-hidden="true">' + IC.clock + '</div><h2>الحسابات تفتح قريباً</h2>' +
      '<p>نجهّز الآن الحسابات. لم يُنشأ أي حساب بعد، ولا نحتاج بريدك الآن.</p>' +
      '<ul class="tl-list"><li>' + IC.check + '<span>يمكنك التعلّم الآن كما تريد.</span></li><li>' + IC.check + '<span>تقدّمك محفوظ في هذا الجهاز وهذا المتصفح.</span></li><li class="w">' + IC.clock + '<span>عند افتتاح الحسابات تنقل تقدّمك إلى حسابك بضغطة واحدة.</span></li></ul>' +
      '<button class="tl-btn" type="button" id="tl-k">متابعة التعلّم</button></div>');
    b.querySelector('#tl-k').onclick = close;
  }
  /* ---------- screens ---------- */
  /* sign-in, sign-up and the account itself live in brand/auth.js */
  function authScreen() {
    if (!online) return soonScreen();
    if (window.MTAuth && MTAuth.configured()) { if (bg) { locked = false; close() } return MTAuth.open() }
    if (loading) { done(IC.clock, 'لحظة…', 'نفتح صفحة الدخول.', 'متابعة التعلّم', null, true); var shown = bg; return void loading.then(function () { if (bg === shown && bg) authScreen() }) }
    done(IC.clock, 'تعذّر فتح الحسابات', 'تأكّد من الاتصال بالإنترنت، ثم أعد تحميل الصفحة. يمكنك متابعة التعلّم الآن.', 'متابعة التعلّم', null, true);
  }
  function planScreen(lockedNow) {
    if (FREE) return done(IC.check, FREE_TEXT, 'كل الدروس والتمارين مفتوحة لك.', 'متابعة التعلّم');
    var box = open(
      '<div class="tl-body"><h2>' + (lockedNow ? 'انتهت التجربة المجانية' : 'الاشتراك') + '</h2>' +
      '<p>' + (lockedNow ? 'نتمنّى أن الأسبوع أفادك! لتتابع التعلّم، اشترك بمبلغ رمزي يساعدنا على الاستمرار.' : 'جرّبت الموقع، والآن تابع بلا انقطاع.') + '</p>' +
      '<div class="tl-plan"><b>' + esc(TAALAM_CONFIG.priceText) + '</b><ul><li>كل دروس الهولندية والمراجعة الذكية</li><li>تحضير امتحان القيادة النظري بالعربية</li><li>تقدّمك محفوظ على كل أجهزتك</li><li>يمكنك الإلغاء في أي وقت</li></ul></div>' +
      (user ? '<button class="tl-btn" type="button" id="tl-pay">اشترك الآن</button>' : '<button class="tl-btn" type="button" id="tl-up">أنشئ حساباً للاشتراك</button><button class="tl-btn ghost" type="button" id="tl-in">لدي حساب: تسجيل الدخول</button>') +
      '</div>', { locked: !!lockedNow });
    var u = box.querySelector('#tl-up'), i = box.querySelector('#tl-in'), p = box.querySelector('#tl-pay');
    if (u) u.onclick = function () { locked = false; authScreen() };
    if (i) i.onclick = function () { locked = false; authScreen() };
    if (p) p.onclick = function () { locked = false; done(IC.clock, 'الدفع يفتح قريباً', 'الدفع عبر iDEAL غير جاهز بعد. يمكنك متابعة التعلّم الآن.', 'متابعة التعلّم', null, true) };
  }
  /* ---------- trial banner + lock ---------- */
  function banner() {
    if (isPaid()) return '';
    if (FREE) return '<div class="tl-bar"><span>' + FREE_TEXT + '.</span></div>';
    var n = daysLeft();
    if (!hasAccess()) return online ? '' : '<div class="tl-bar"><span>انتهت أيام التجربة. الاشتراك لم يُفتح بعد، ويمكنك المتابعة مجاناً حتى ذلك الوقت.</span></div>';
    if (!online) return '<div class="tl-bar"><span>تجربة مجانية: بقي ' + dayWord(n) + '. الاشتراك لم يُفتح بعد، ويمكنك المتابعة مجاناً حتى ذلك الوقت.</span></div>';
    return '<div class="tl-bar"><span>تجربة مجانية: بقي ' + dayWord(n) + (user ? '' : '. مع الحساب يُحفظ تقدّمك على كل أجهزتك') + '.</span><button type="button" data-tl="' + (user ? 'plans' : 'signup') + '">' + (user ? 'اشترك' : 'أنشئ حساباً') + '</button></div>';
  }
  /* lock only when accounts and payment really work; before that nobody may be locked out */
  function enforce() { if (LOCK && online && ready && !hasAccess()) planScreen(true) }

  function emit() { listeners.forEach(function (f) { try { f() } catch (e) {} }) }
  function loadProfile() {
    var id = user.id;
    return sb.from('profiles').select('trial_ends_at,paid_until').eq('id', id).maybeSingle().then(function (r) { if (user && user.id === id) profile = r.data || null }, function () {});
  }
  function load(file) {
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = BASE + file; s.async = false; s.onload = ok; s.onerror = no; document.head.appendChild(s) });
  }
  function boot() {
    if (!online) {
      ready = true; emit(); enforce();
      if (TAALAM_CONFIG.termsNotice) { needCss(); load('brand/consent.js').then(function () { MTConsent.init({ analytics: false }) }, function () {}) }
      return;
    }
    needCss();
    /* our own copy of the SDK (brand/vendor/VERSIONS.md), then consent and sign-in; the order is kept */
    loading = Promise.all([load(SDK), load('brand/consent.js'), load('brand/auth.js')]).then(function () {
      MTConsent.init({ analytics: TAALAM_CONFIG.analytics === true, firstRun: TAALAM_CONFIG.termsNotice });
      sb = window.supabase.createClient(TAALAM_CONFIG.url, TAALAM_CONFIG.anonKey, MTAuth.clientOptions);
      MTAuth.onChange(function (u) {               // also called for every sync step: only a change of person matters here
        if ((u && u.id) === (user && user.id)) return;
        user = u; profile = null;
        (user ? loadProfile() : Promise.resolve()).then(function () { emit(); enforce() });
      });
      MTAuth.init({ client: sb, providers: TAALAM_CONFIG.providers });
      load('brand/start.js').catch(function () {});   // the card "save your progress"; only ever loaded while accounts are on
      sb.auth.getSession().then(function () { return user ? loadProfile() : null }).then(function () { ready = true; emit(); enforce() }, function () {});
    }).catch(function () { emit() }).then(function () { loading = null });              // no connection: nobody is locked out
  }

  window.Taalam = {
    online: online, onChange: function (f) { listeners.push(f) },
    user: function () { return user }, banner: banner, daysLeft: daysLeft, hasAccess: hasAccess, isPaid: isPaid,
    signup: authScreen, login: authScreen,
    account: authScreen, plans: function () { planScreen(false) }
  };
  /* buttons in the trial banner use data-tl instead of inline onclick (allowed by a strict CSP) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tl]');
    if (b && (b.dataset.tl === 'plans' || b.dataset.tl === 'signup')) window.Taalam[b.dataset.tl]();
  });
  boot();
})();
