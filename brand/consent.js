/* الشروط والموافقة على الإحصاءات. Terms notice and analytics consent: window.MTConsent. Styles: brand/auth.css
   <link rel="stylesheet" href="{rel}brand/auth.css"> <script src="{rel}brand/consent.js" defer></script>
   MTConsent.init({ analytics: false })   // once per page. true only when a real analytics backend is connected.
   Analytics is OFF by default: track() sends nothing unless analytics===true AND the learner said yes to this version
   AND a sender is connected (MTAuth connects one for signed-in users). While it is not true the question is not shown.
   Stored in this browser under "mt-consent": { v:1, seen, terms:{v,at}|null, analytics:{v,granted,at}|null } */
(function () {
  'use strict';
  var me = document.currentScript, ROOT = new URL('../', me && me.src || location.href).href;
  var KEY = 'mt-consent', TERMS = '2026-12-26', ANALYTICS = '2026-12-26';       // raise the date when the text changes: people are then asked again
  var EVENTS = ['app_open', 'section_switch', 'lesson_start', 'lesson_done', 'test_start', 'test_done', 'exam_start', 'exam_done'];   // same list as supabase/schema.sql
  var on = false, sender = null, bar = null, dlg = null, listeners = [], nQ = 0, watch = null;

  var STR = {
    ar: { title: 'قبل أن تبدأ', info: 'هذا تطبيق للتدريب، ولا يتبع CBR. باستعماله تنطبق ', terms: 'شروط الاستعمال', and: '. كيف نحفظ بياناتك: ', privacy: 'الخصوصية', dot: '.', ok: 'فهمت', go: 'متابعة',
      ask: 'أوافق على إحصاءات استعمال التطبيق', why: 'اختياري. نحفظ اسم الخطوة واليوم فقط، مثل «بدأ اختباراً»، وفقط إذا كان لديك حساب. التطبيق يعمل كاملاً بدونها.',
      manage: 'خيارات الخصوصية', tYes: 'وافقت على الشروط في ', tNo: 'الموافقة على الشروط مطلوبة فقط عند إنشاء حساب.', aOff: 'لا نجمع أي إحصاءات الآن، لذلك لا يوجد ما تختاره.', save: 'احفظ', close: 'إغلاق', saved: 'حُفظ اختيارك.' },
    tr: { title: 'Başlamadan önce', info: 'Bu bir alıştırma uygulamasıdır ve CBR’ye bağlı değildir. Kullanırken ', terms: 'kullanım koşulları', and: ' geçerlidir. Verilerini nasıl sakladığımız: ', privacy: 'Gizlilik', dot: '.', ok: 'Anladım', go: 'Devam et',
      ask: 'Uygulama kullanım istatistiklerini kabul ediyorum', why: 'İsteğe bağlı. Yalnızca “teste başladı” gibi adımın adını ve günü saklarız, o da yalnızca hesabın varsa. Uygulama bunsuz da tam çalışır.',
      manage: 'Gizlilik tercihleri', tYes: 'Koşulları kabul ettiğin tarih: ', tNo: 'Koşulları kabul etmek yalnızca hesap açarken gerekir.', aOff: 'Şu anda istatistik toplamıyoruz; bu yüzden seçilecek bir şey yok.', save: 'Kaydet', close: 'Kapat', saved: 'Seçimin kaydedildi.' },
    nl: { title: 'Voor je begint', info: 'Dit is een oefenapp en hoort niet bij het CBR. Als je de app gebruikt, gelden de ', terms: 'voorwaarden', and: '. Hoe we je gegevens bewaren: ', privacy: 'Privacy', dot: '.', ok: 'Begrepen', go: 'Verder',
      ask: 'Ik vind gebruiksstatistieken van de app goed', why: 'Niet verplicht. We bewaren alleen de naam van de stap en de dag, zoals ‘toets gestart’, en alleen als je een account hebt. Zonder werkt de app volledig.',
      manage: 'Privacykeuzes', tYes: 'Je ging akkoord met de voorwaarden op ', tNo: 'Akkoord gaan met de voorwaarden is alleen nodig als je een account maakt.', aOff: 'We verzamelen nu geen statistieken, dus er valt niets te kiezen.', save: 'Opslaan', close: 'Sluiten', saved: 'Je keuze is bewaard.' }
  };
  function lang() { var l = (document.documentElement.lang || 'ar').slice(0, 2); return Object.prototype.hasOwnProperty.call(STR, l) ? l : 'ar'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function link(page, text) { var a = el('a', '', text); a.href = ROOT + page + '#' + lang(); return a; }

  /* ---------- the record: read again each time, only known fields of the right type ---------- */
  function date(x) { return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : ''; }
  function time(x) { return typeof x === 'string' && x.length < 40 && isFinite(Date.parse(x)) ? x : ''; }
  function read() {
    var o = null; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!o || typeof o !== 'object' || o.v !== 1) o = {};
    var t = o.terms, a = o.analytics;
    return { v: 1, seen: date(o.seen),
      terms: t && date(t.v) && time(t.at) ? { v: t.v, at: t.at } : null,
      analytics: a && date(a.v) && time(a.at) && typeof a.granted === 'boolean' ? { v: a.v, granted: a.granted, at: a.at } : null };
  }
  function write(change) {
    var o = Object.assign(read(), change);
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    listeners.forEach(function (f) { try { f(o); } catch (e) {} });
  }
  function granted() { var a = read().analytics; return !!(on && a && a.v === ANALYTICS && a.granted === true); }
  function setAnalytics(yes) { if (on) write({ analytics: { v: ANALYTICS, granted: yes === true, at: new Date().toISOString() } }); }
  function termsAccepted() { var t = read().terms; return !!(t && t.v === TERMS); }
  function acceptTerms() { write({ seen: TERMS, terms: { v: TERMS, at: new Date().toISOString() } }); }

  /* ---------- pieces ---------- */
  function infoLine(S) { var p = el('p'); p.append(S.info, link('terms.html', S.terms), S.and, link('privacy.html', S.privacy), S.dot); return p; }
  function question(S, checked) {
    var box = el('div', 'ma-q'), l = el('label', 'ma-check'), i = el('input'), w = el('p', 'ma-small', S.why);
    i.type = 'checkbox'; i.checked = checked === true; w.id = 'mc-why-' + (++nQ); i.setAttribute('aria-describedby', w.id);
    l.append(i, el('span', '', S.ask)); box.append(l, w); box.input = i; return box;
  }

  /* ---------- first run: a calm bar at the bottom. Not modal, takes no focus, and the page can be scrolled clear of it ---------- */
  function room() { document.body.style.paddingBottom = bar ? bar.offsetHeight + 'px' : ''; }
  function hideBar() { if (!bar) return; bar.remove(); bar = null; room(); window.removeEventListener('resize', room); }
  function firstRun() {
    var r = read(), ask = on && !(r.analytics && r.analytics.v === ANALYTICS);
    if (bar || (r.seen === TERMS && !ask)) return;
    var S = STR[lang()], b = el('button', 'ma-btn ma-main', ask ? S.go : S.ok), q = null;
    bar = el('section', 'ma-bar'); bar.lang = lang(); bar.dir = lang() === 'ar' ? 'rtl' : 'ltr'; bar.setAttribute('aria-label', S.title);
    var text = el('div', 'ma-bar-in'), left = el('div'); left.appendChild(infoLine(S));
    if (ask) { q = question(S, false); left.appendChild(q); }
    b.type = 'button';
    b.addEventListener('click', function () { if (q) setAnalytics(q.input.checked); write({ seen: TERMS }); hideBar(); });
    text.append(left, b); bar.appendChild(text); document.body.appendChild(bar); room(); window.addEventListener('resize', room);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(room);
    if (!watch) { watch = new MutationObserver(function () { if (bar) { hideBar(); firstRun(); } }); watch.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); }
  }

  /* ---------- later: change the choice ---------- */
  function open() {
    if (dlg) return;
    var S = STR[lang()], r = read(), h = el('h2', '', S.manage), row = el('div', 'ma-row'), x = el('button', 'ma-btn', S.close), q = null;
    dlg = el('dialog', 'ma'); dlg.lang = lang(); dlg.dir = lang() === 'ar' ? 'rtl' : 'ltr'; h.id = 'mc-t'; h.tabIndex = -1; dlg.setAttribute('aria-labelledby', 'mc-t');
    dlg.append(h, infoLine(S), el('p', 'ma-line', r.terms ? S.tYes + new Date(r.terms.at).toLocaleDateString({ ar: 'ar-u-nu-latn', tr: 'tr', nl: 'nl' }[lang()]) + '.' : S.tNo));
    if (on) { q = question(S, granted()); dlg.appendChild(q); } else dlg.appendChild(el('p', 'ma-line', S.aOff));
    var out = el('p', 'ma-msg'); out.setAttribute('role', 'status');
    x.type = 'button'; x.addEventListener('click', function () { dlg.close(); });
    if (q) { var s = el('button', 'ma-btn ma-main', S.save); s.type = 'button'; s.addEventListener('click', function () { setAnalytics(q.input.checked); write({ seen: TERMS }); hideBar(); out.textContent = S.saved; }); row.appendChild(s); }
    row.appendChild(x); dlg.append(out, row); document.body.appendChild(dlg);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { dlg.remove(); dlg = null; });
    dlg.showModal(); h.focus();
  }

  function track(name) {
    if (!granted() || !sender || EVENTS.indexOf(name) < 0) return false;
    try { sender(name); } catch (e) { return false; }
    return true;
  }
  window.MTConsent = {
    TERMS: TERMS, ANALYTICS: ANALYTICS, EVENTS: EVENTS.slice(),
    init: function (o) {
      on = !!o && o.analytics === true;
      if (!on) console.info('MTConsent: analytics is off (no backend configured). The question is hidden and nothing is sent.');
      if (!o || o.firstRun !== false) firstRun();
    },
    open: open, track: track,
    ask: function () { var a = read().analytics; return on && !(a && a.v === ANALYTICS) ? question(STR[lang()], false) : null; },   // for the sign-in form: an empty, optional box, or null
    forget: function () { write({ terms: null, analytics: null }); }, granted: granted, termsAccepted: termsAccepted, acceptTerms: acceptTerms,
    record: read, setAnalytics: setAnalytics, connect: function (f) { sender = typeof f === 'function' ? f : null; },
    onChange: function (f) { listeners.push(f); }
  };
})();
