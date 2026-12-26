/* Taalam accounts: a free launch period (launchFree), later a 7-day trial, then an account (e-mail + password) and a 5 €/month subscription.
   Shared by index.html (Dutch language) and rijbewijs/index.html. Arabic UI in فصحى مبسّطة.
   Backend: Supabase (free). Until TAALAM_CONFIG has a project URL and its public (anon) key, the page runs in
   "local" mode: the trial is counted in this browser and sign-up shows that accounts open soon.
   Security notes: only the PUBLIC anon key may ever be written here. Access to the database is limited by
   row-level security (see supabase/schema.sql). The subscription date (paid_until) can only be changed by the server. */
(function () {
  'use strict';
  var TAALAM_CONFIG = {
    url: '',      // e.g. https://abcd1234.supabase.co   (filled in after Hazem creates the project)
    anonKey: '',  // the project's public "anon" / "publishable" key — never the service_role key
    launchFree: true,  // free launch period: no countdown and no price anywhere. false = the trial and subscription below
    trialDays: 7,
    priceText: '5 يورو في الشهر'
  };
  var SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  var TRIAL_KEY = 'taalam-trial-start', DAY = 864e5;
  var online = !!(TAALAM_CONFIG.url && TAALAM_CONFIG.anonKey);
  var FREE = TAALAM_CONFIG.launchFree === true, FREE_TEXT = 'التطبيق مجاني خلال فترة الإطلاق';
  var sb = null, user = null, profile = null, ready = false, listeners = [];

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

  /* ---------- styles: tokens from brand/shell.css, with the older page tokens (rijbewijs/) as fallback ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.tl-bg,.tl-bar{--t-g:var(--ground,var(--card,#fff));--t-f:var(--field,var(--bg,#f1f0ec));--t-a:var(--action,var(--blue,#0a4a9b));--t-y:var(--yellow,#fc0)}',
    '.tl-bg{position:fixed;inset:0;z-index:40;background:rgba(10,14,20,.7);display:grid;place-items:center;padding:16px;padding-top:max(16px,env(safe-area-inset-top,0px));overflow:auto;overscroll-behavior:contain}',
    '.tl-box{background:var(--t-g);color:var(--ink);border-radius:10px;padding:24px;max-width:440px;width:100%;line-height:1.65}',
    '.tl-box h2{font-family:var(--f-display,inherit);font-weight:700;font-size:1.4em;line-height:1.4;margin:0 0 8px}',
    '.tl-box p{margin:0 0 16px;color:var(--muted)}',
    '.tl-tabs{display:grid;grid-template-columns:1fr 1fr;margin:8px 0 20px;border-bottom:1px solid var(--line)}',
    '.tl-tabs button{border:0;border-bottom:4px solid transparent;background:none;color:var(--muted);font:inherit;font-weight:600;padding:8px;cursor:pointer;min-height:48px}',
    '.tl-tabs button[aria-selected="true"]{color:var(--ink);border-color:var(--t-a)}',
    '.tl-f{display:grid;gap:6px;margin-bottom:16px}.tl-f label{font-weight:600}',
    '.tl-in{width:100%;font:inherit;padding:10px 14px;border:2px solid var(--muted);border-radius:6px;background:var(--t-g);color:var(--ink);min-height:52px}',
    '.tl-bg :focus-visible,.tl-bar :focus-visible{outline:3px solid var(--t-a);outline-offset:2px}',
    '.tl-pw{position:relative}.tl-pw .tl-in{padding-right:56px}',
    '.tl-eye{position:absolute;right:4px;left:auto;top:4px;width:44px;height:44px;border:0;background:none;color:var(--muted);border-radius:6px;display:grid;place-items:center;cursor:pointer;padding:0}',
    '.tl-eye:hover{color:var(--ink);background:var(--t-f)}',
    '.tl-hint{font-size:.88em;color:var(--muted)}.tl-hint.bad{color:var(--bad)}.tl-hint.ok{color:var(--ok)}',
    '.tl-chk{display:flex;gap:12px;align-items:flex-start;font-size:.92em;margin:8px 0 20px}.tl-chk input{flex:none;width:24px;height:24px;margin:2px 0 0;accent-color:var(--t-a)}',
    '.tl-btn{width:100%;background:var(--t-y);color:#15181d;border:2px solid transparent;border-radius:6px;padding:10px 16px;font:inherit;font-weight:600;cursor:pointer;min-height:52px;transition:background-color .14s}',
    '.tl-btn:hover:not([disabled]){background:#ffd940}.tl-btn:active:not([disabled]){transform:translateY(1px)}',
    '.tl-btn[disabled]{background:var(--t-f);color:var(--muted);cursor:default}',
    '.tl-btn.ghost{background:none;color:var(--t-a);border-color:var(--t-a);margin-top:8px}.tl-btn.ghost:hover{background:var(--t-f)}',
    '.tl-link{background:none;border:0;color:var(--t-a);font:inherit;font-weight:600;cursor:pointer;padding:8px 0;text-decoration:underline;text-underline-offset:4px;min-height:48px}',
    '.tl-msg{border-radius:6px;padding:12px 14px;margin-bottom:16px;color:var(--ink)}.tl-msg.err{background:var(--bad-soft)}.tl-msg.ok{background:var(--ok-soft)}',
    '.tl-close{float:inline-end;display:grid;place-items:center;border:0;background:none;color:var(--ink);border-radius:6px;width:48px;height:48px;margin:-12px;margin-inline-start:8px;cursor:pointer;padding:0}.tl-close:hover{background:var(--t-f)}',
    '.tl-bg svg{width:24px;height:24px;flex:none}',
    '.tl-plan{background:var(--t-f);border-radius:10px;padding:16px;margin:8px 0 20px}.tl-plan b{font-size:1.5em;font-family:var(--f-display,inherit)}',
    '.tl-plan ul{margin:8px 0 0;padding-inline-start:20px}',
    /* the trial note is a plain line of text: it never competes with the main action of the page */
    '.tl-bar{display:flex;gap:4px 16px;align-items:center;flex-wrap:wrap;color:var(--muted);font-size:.92em;line-height:1.6}',
    '.tl-bar button{background:none;color:var(--t-a);border:0;padding:8px 0;font:inherit;font-weight:600;cursor:pointer;min-height:44px;text-decoration:underline;text-underline-offset:4px}',
    '.tl-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;padding:12px 0;border-bottom:1px solid var(--line)}.tl-row b{overflow-wrap:anywhere}',
    '.tl-ic{display:block;width:44px;height:44px;margin-bottom:12px;color:var(--ok)}.tl-ic svg{width:44px;height:44px}.tl-ic.wait{color:var(--t-a)}',
    '.tl-list{list-style:none;padding:0;margin:0 0 20px}.tl-list li{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)}.tl-list svg{margin-top:2px;color:var(--ok)}.tl-list .w svg{color:var(--t-a)}',
    '@media (prefers-reduced-motion:reduce){.tl-btn{transition:none}}'
  ].join('\n');
  document.head.appendChild(css);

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
  function msg(box, text, kind) { var m = box.querySelector('.tl-msg'); if (!m) { m = document.createElement('div'); box.querySelector('form,.tl-body').prepend(m) } m.className = 'tl-msg ' + (kind || 'err'); m.setAttribute('role', kind === 'ok' ? 'status' : 'alert'); m.textContent = text }
  var EYE_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>', EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.1 6.1C3.6 7.8 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function pwField(id, label, auto) {
    return '<div class="tl-f"><label for="' + id + '">' + label + '</label><div class="tl-pw"><input class="tl-in" id="' + id + '" type="password" autocomplete="' + auto + '" required minlength="8" dir="ltr">' +
      '<button class="tl-eye" type="button" data-for="' + id + '" aria-label="إظهار كلمة السر" aria-pressed="false">' + EYE_ON + '</button></div></div>';
  }
  function wireEyes(box) {
    box.querySelectorAll('.tl-eye').forEach(function (b) {
      b.onclick = function () { var i = box.querySelector('#' + b.dataset.for); var show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.innerHTML = show ? EYE_OFF : EYE_ON; b.setAttribute('aria-pressed', show ? 'true' : 'false'); b.setAttribute('aria-label', show ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'); i.focus() };
    });
  }
  function strength(pw) {
    if (pw.length < 8) return ['قصيرة: 8 أحرف على الأقل', 'bad'];
    var k = 0; if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) k++; if (/\d/.test(pw)) k++; if (/[^A-Za-z0-9]/.test(pw)) k++; if (pw.length >= 12) k++;
    return k >= 3 ? ['قوية', 'ok'] : k >= 1 ? ['مقبولة. أضف رقماً أو رمزاً لتصبح أقوى.', ''] : ['ضعيفة: أضف أرقاماً وحروفاً كبيرة.', 'bad'];
  }
  function trErr(e) {
    var m = (e && (e.message || e.error_description || '')) + '';
    if (/Invalid login credentials/i.test(m)) return 'البريد الإلكتروني أو كلمة السر غير صحيحة.';
    if (/Email not confirmed/i.test(m)) return 'لم تؤكّد بريدك بعد. افتح الرسالة التي أرسلناها واضغط رابط التأكيد.';
    if (/already registered|already exists/i.test(m)) return 'يوجد حساب بهذا البريد. سجّل الدخول، أو اضغط «نسيت كلمة السر؟».';
    if (/rate limit|too many/i.test(m)) return 'محاولات كثيرة. انتظر دقيقة ثم حاول مرة أخرى.';
    if (/password/i.test(m)) return 'كلمة السر غير مقبولة. استعمل 8 أحرف على الأقل.';
    if (/network|fetch/i.test(m)) return 'لا يوجد اتصال بالإنترنت. تأكّد من الاتصال وحاول مرة أخرى.';
    return 'حدث خطأ. حاول مرة أخرى بعد قليل.';
  }

  /* ---------- screens ---------- */
  function authScreen(tab, note) {
    if (!online) return soonScreen();
    tab = tab || 'up';
    var head = note ? '<div class="tl-msg ' + (note.kind || 'ok') + '" role="status">' + esc(note.text) + '</div>' : '';
    var box = open(
      '<h2>' + (tab === 'up' ? 'أنشئ حسابك' : 'سجّل الدخول') + '</h2>' +
      '<p>' + (tab === 'up' ? 'حسابك يحفظ تقدّمك على كل أجهزتك' + (FREE ? '.' : '، ويفعّل اشتراكك.') : 'أهلاً بعودتك! تابع من حيث توقّفت.') + '</p>' +
      '<div class="tl-tabs" role="tablist"><button type="button" role="tab" data-t="up" aria-selected="' + (tab === 'up') + '">حساب جديد</button><button type="button" role="tab" data-t="in" aria-selected="' + (tab === 'in') + '">تسجيل الدخول</button></div>' +
      '<form novalidate>' + head +
      '<div class="tl-f"><label for="tl-mail">البريد الإلكتروني</label><input class="tl-in" id="tl-mail" type="email" autocomplete="email" inputmode="email" required dir="ltr" placeholder="name@example.com"></div>' +
      pwField('tl-pw', 'كلمة السر', tab === 'up' ? 'new-password' : 'current-password') +
      (tab === 'up' ? '<div class="tl-hint" id="tl-str" aria-live="polite">8 أحرف على الأقل</div><label class="tl-chk"><input type="checkbox" id="tl-ok" required><span>أوافق على شروط الاستعمال وسياسة الخصوصية. نحفظ بريدك وتقدّمك فقط، ولا نشاركهما مع أحد.</span></label>' : '') +
      '<button class="tl-btn" type="submit">' + (tab === 'up' ? 'أنشئ الحساب' : 'دخول') + '</button>' +
      (tab === 'in' ? '<button class="tl-link" type="button" id="tl-forgot">نسيت كلمة السر؟</button>' : '') +
      '</form>');
    wireEyes(box);
    box.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { authScreen(b.dataset.t) } });
    var pw = box.querySelector('#tl-pw'), st = box.querySelector('#tl-str');
    if (st) pw.oninput = function () { var r = strength(pw.value); st.textContent = r[0]; st.className = 'tl-hint ' + r[1] };
    var fg = box.querySelector('#tl-forgot'); if (fg) fg.onclick = function () { forgotScreen(box.querySelector('#tl-mail').value) };
    box.querySelector('form').onsubmit = function (e) {
      e.preventDefault();
      var mail = box.querySelector('#tl-mail').value.trim(), pass = pw.value, btn = box.querySelector('.tl-btn');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return msg(box, 'اكتب بريداً إلكترونياً صحيحاً، مثل name@example.com.');
      if (pass.length < 8) return msg(box, 'كلمة السر قصيرة: 8 أحرف على الأقل.');
      if (tab === 'up' && !box.querySelector('#tl-ok').checked) return msg(box, 'وافق على الشروط أولاً لإنشاء الحساب.');
      if (!online) return msg(box, 'الحسابات ستفتح قريباً. يمكنك الآن متابعة التعلّم، وتقدّمك محفوظ في هذا المتصفح.', 'ok');
      btn.disabled = true; btn.textContent = 'لحظة…';
      var p = tab === 'up'
        ? sb.auth.signUp({ email: mail, password: pass, options: { emailRedirectTo: location.origin + location.pathname } })
        : sb.auth.signInWithPassword({ email: mail, password: pass });
      p.then(function (r) {
        btn.disabled = false; btn.textContent = tab === 'up' ? 'أنشئ الحساب' : 'دخول';
        if (r.error) return msg(box, trErr(r.error));
        if (tab === 'up' && !r.data.session) return done(IC.mail, 'تحقّق من بريدك', 'أرسلنا رسالة إلى <b dir="ltr">' + esc(mail) + '</b>. افتحها واضغط «تأكيد البريد»، ثم ارجع وسجّل الدخول. لم تصلك؟ انظر في مجلد Spam.', 'حسناً، إلى تسجيل الدخول', function () { authScreen('in') }, true);
        done(IC.check, tab === 'up' ? 'أُنشئ حسابك' : 'أهلاً بعودتك', tab === 'up' ? 'تقدّمك سيُحفظ في حسابك من الآن.' : 'سجّلت الدخول، وتقدّمك محفوظ في حسابك.', 'متابعة التعلّم');
      });
    };
  }
  function forgotScreen(mail) {
    var box = open('<h2>نسيت كلمة السر؟</h2><p>اكتب بريدك، ونرسل لك رابطاً لاختيار كلمة سر جديدة.</p><form novalidate><div class="tl-f"><label for="tl-fm">البريد الإلكتروني</label><input class="tl-in" id="tl-fm" type="email" autocomplete="email" dir="ltr" required value="' + esc(mail || '') + '"></div><button class="tl-btn" type="submit">أرسل الرابط</button><button class="tl-link" type="button" id="tl-back">رجوع إلى تسجيل الدخول</button></form>');
    box.querySelector('#tl-back').onclick = function () { authScreen('in') };
    box.querySelector('form').onsubmit = function (e) {
      e.preventDefault(); var m = box.querySelector('#tl-fm').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return msg(box, 'اكتب بريداً إلكترونياً صحيحاً.');
      if (!online) return msg(box, 'الحسابات ستفتح قريباً.', 'ok');
      sb.auth.resetPasswordForEmail(m, { redirectTo: location.origin + location.pathname }).then(function (r) {
        /* same answer whether the address exists or not, so nobody can test which e-mails have accounts */
        if (r.error && /rate|network|fetch/i.test(r.error.message || '')) return msg(box, trErr(r.error));
        done(IC.mail, 'افتح بريدك', 'إن كان لهذا البريد حساب، فستصلك رسالة خلال دقائق. اضغط الرابط فيها لتختار كلمة سر جديدة.', 'حسناً', null, true);
      });
    };
  }
  function newPasswordScreen() {
    var box = open('<h2>اختر كلمة سر جديدة</h2><form novalidate>' + pwField('tl-np', 'كلمة السر الجديدة', 'new-password') + '<div class="tl-hint" id="tl-str2">8 أحرف على الأقل</div><button class="tl-btn" type="submit" style="margin-top:12px">احفظ كلمة السر</button></form>', { locked: true });
    wireEyes(box); var i = box.querySelector('#tl-np'), h = box.querySelector('#tl-str2');
    i.oninput = function () { var r = strength(i.value); h.textContent = r[0]; h.className = 'tl-hint ' + r[1] };
    box.querySelector('form').onsubmit = function (e) {
      e.preventDefault(); if (i.value.length < 8) return msg(box, 'كلمة السر قصيرة: 8 أحرف على الأقل.');
      sb.auth.updateUser({ password: i.value }).then(function (r) {
        if (r.error) return msg(box, trErr(r.error)); locked = false;
        done(IC.check, 'غيّرنا كلمة السر', 'أنت الآن مسجّل الدخول.', 'متابعة التعلّم');
      });
    };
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
    if (u) u.onclick = function () { locked = false; authScreen('up') };
    if (i) i.onclick = function () { locked = false; authScreen('in') };
    if (p) p.onclick = function () { locked = false; done(IC.clock, 'الدفع يفتح قريباً', 'الدفع عبر iDEAL غير جاهز بعد. يمكنك متابعة التعلّم الآن.', 'متابعة التعلّم', null, true) };
  }
  function accountScreen() {
    if (!user) return authScreen('in');
    var box = open('<div class="tl-body"><h2>حسابي</h2>' +
      '<div class="tl-row"><span>البريد</span><b dir="ltr">' + esc(user.email) + '</b></div>' +
      '<div class="tl-row"><span>الحالة</span><b>' + (isPaid() ? 'مشترك حتى ' + new Date(Date.parse(profile.paid_until)).toLocaleDateString('ar') : FREE ? FREE_TEXT : hasAccess() ? 'تجربة مجانية: بقي ' + dayWord(daysLeft()) : 'انتهت التجربة') + '</b></div>' +
      '<div class="tl-row"><span>تقدّمك</span><b>محفوظ في حسابك</b></div>' +
      (isPaid() || FREE ? '' : '<button class="tl-btn" type="button" id="tl-sub" style="margin-top:14px">الاشتراك (' + esc(TAALAM_CONFIG.priceText) + ')</button>') +
      '<button class="tl-btn ghost" type="button" id="tl-out">تسجيل الخروج</button></div>');
    var s = box.querySelector('#tl-sub'); if (s) s.onclick = function () { planScreen(false) };
    box.querySelector('#tl-out').onclick = function () { sb.auth.signOut().then(function () { user = null; profile = null; close(); emit() }) };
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
  function enforce() { if (online && ready && !hasAccess()) planScreen(true) }

  /* ---------- progress sync (one JSON row per user) ---------- */
  var KEYS = ['nl-ar-a0-v1', 'rijbewijs-study-v1'];
  function pushProgress() {
    if (!online || !user) return;
    var data = {}; KEYS.forEach(function (k) { var v = lsGet(k); if (v) data[k] = v });
    sb.from('progress').upsert({ user_id: user.id, data: data, updated_at: new Date().toISOString() }).then(function () {});
  }
  function pullProgress() {
    return sb.from('progress').select('data').eq('user_id', user.id).maybeSingle().then(function (r) {
      var remote = r.data && r.data.data; if (!remote) return pushProgress();
      var changed = false;
      KEYS.forEach(function (k) { var here = lsGet(k) || '', there = remote[k] || ''; if (there.length > here.length) { lsSet(k, there); changed = true } });
      if (changed) location.reload(); else pushProgress();
    });
  }

  function emit() { listeners.forEach(function (f) { try { f() } catch (e) {} }) }
  function loadProfile() {
    return sb.from('profiles').select('trial_ends_at,paid_until').eq('id', user.id).maybeSingle().then(function (r) { profile = r.data || null });
  }
  function boot() {
    if (!online) { ready = true; emit(); enforce(); return }
    var s = document.createElement('script'); s.src = SDK; s.async = true; s.integrity = 'sha384-GFr3yTh5lJznCbZfpTtXnwboFsxqtTQoeTZCRHhE0579KrRmlCzen5AA8ohaB5ug'; s.crossOrigin = 'anonymous'; s.referrerPolicy = 'no-referrer';
    s.onerror = function () { ready = true; emit() };
    s.onload = function () {
      sb = window.supabase.createClient(TAALAM_CONFIG.url, TAALAM_CONFIG.anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      sb.auth.onAuthStateChange(function (ev, session) {
        if (ev === 'PASSWORD_RECOVERY') { user = session && session.user; return newPasswordScreen() }
        var was = user && user.id; user = session ? session.user : null;
        if (user && user.id !== was) loadProfile().then(function () { emit(); pullProgress(); enforce() });
        else if (!user) { profile = null; emit() }
      });
      sb.auth.getSession().then(function (r) {
        user = r.data.session ? r.data.session.user : null;
        (user ? loadProfile() : Promise.resolve()).then(function () { ready = true; emit(); enforce(); if (user) pullProgress() });
      });
    };
    document.head.appendChild(s);
  }
  window.addEventListener('pagehide', pushProgress);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') pushProgress() });

  window.Taalam = {
    online: online, onChange: function (f) { listeners.push(f) },
    user: function () { return user }, banner: banner, daysLeft: daysLeft, hasAccess: hasAccess, isPaid: isPaid,
    signup: function () { authScreen('up') }, login: function () { authScreen('in') },
    account: function () { !online ? soonScreen() : user ? accountScreen() : authScreen('in') }, plans: function () { planScreen(false) }
  };
  /* buttons in the trial banner use data-tl instead of inline onclick (allowed by a strict CSP) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tl]');
    if (b && (b.dataset.tl === 'plans' || b.dataset.tl === 'signup')) window.Taalam[b.dataset.tl]();
  });
  boot();
})();
