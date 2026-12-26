/* بطاقة «احفظ تقدّمك» في الصفحة الرئيسية. The calm card "save your progress". account.js loads this file, and only while accounts are on:
   a page needs no script tag, only an empty <div id="mt-start"></div> on its home view (it may be drawn again at any time).
   Shown to a learner without an account, after the first finished lesson or practice. "Not now" hides it for 14 days ("mt-start" in this browser). */
(function () {
  'use strict';
  if (window.MTStart) return;
  var me = document.currentScript, CSS = new URL('start.css', me && me.src || location.href).href, KEY = 'mt-start', REST = 14 * 864e5, hidden = 0, queued = false;
  var STR = {
    ar: { t: 'احفظ تقدّمك', p: 'تقدّمك الآن على هذا الجهاز فقط. مع حساب مجاني تجده على أي هاتف، ولا يضيع إذا غيّرت هاتفك.', go: 'أنشئ حساباً أو ادخل', no: 'ليس الآن' },
    tr: { t: 'İlerlemeni kaydet', p: 'İlerlemen şimdi yalnızca bu cihazda. Ücretsiz bir hesapla onu her telefonda bulursun ve telefon değiştirince kaybolmaz.', go: 'Hesap aç veya giriş yap', no: 'Şimdi değil' },
    nl: { t: 'Bewaar je voortgang', p: 'Je voortgang staat nu alleen op dit apparaat. Met een gratis account vind je die op elke telefoon en raak je niets kwijt als je een nieuwe hebt.', go: 'Account maken of inloggen', no: 'Nu niet' }
  };
  function lang() { var l = (document.documentElement.lang || 'ar').slice(0, 2); return Object.prototype.hasOwnProperty.call(STR, l) ? l : 'ar'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function read(k) { try { var o = JSON.parse(localStorage.getItem(k) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function sum(o) { return o && typeof o === 'object' ? Object.keys(o).reduce(function (n, k) { return n + (o[k] > 0 ? +o[k] : 0); }, 0) : 0; }
  /* one finished lesson, test or exam, or as many answers as one practice has */
  function practised() {
    var l = read('nl-ar-a0-v1'), g = read('nl-ar-games'), d = read('rijbewijs-study-v1'), seen = {};
    Object.keys(l.w || {}).forEach(function (k) { seen[k] = l.w[k] && l.w[k].seen; });
    return !!(l.day && l.day.done > 0) || sum(seen) >= 6 || Object.keys(g.tests || {}).length > 0 || Array.isArray(d.exams) && d.exams.length > 0 || sum(d.seen) >= (d.set && d.set.len > 0 ? d.set.len : 15);
  }
  function resting() { var t = hidden; try { t = Math.max(t, +localStorage.getItem(KEY) || 0); } catch (e) {} return t > 0 && t <= Date.now() + 1000 && Date.now() - t < REST; }
  function wanted() { var A = window.MTAuth; return !!(window.Taalam && window.Taalam.online && A && A.configured() && A.settled() && !A.user()) && !resting() && practised(); }

  function draw() {
    queued = false;
    var host = document.getElementById('mt-start'); if (!host) return;
    if (!wanted()) { if (host.firstChild) host.replaceChildren(); return; }
    var l = lang(); if (host.firstChild && host.firstChild.lang === l) return;
    var s = STR[l], box = el('section', 'mts'), h = el('h2', '', s.t), row = el('div', 'mts-row'), go = el('button', 'mts-go', s.go), no = el('button', 'mts-no', s.no);
    box.lang = l; box.dir = l === 'ar' ? 'rtl' : 'ltr'; h.id = 'mts-t'; box.setAttribute('aria-labelledby', h.id); go.type = no.type = 'button';
    if (host.getBoundingClientRect().width > document.documentElement.clientWidth - 16) box.classList.add('edge');   // the page gives this place no side margin
    go.addEventListener('click', function () { window.MTAuth.open(); });
    no.addEventListener('click', function () {
      hidden = Date.now(); try { localStorage.setItem(KEY, String(hidden)); } catch (e) {}
      host.replaceChildren(); var m = document.querySelector('main'); if (m) { if (!m.hasAttribute('tabindex')) m.tabIndex = -1; m.focus({ preventScroll: true }); }
    });
    row.append(go, no); box.append(h, el('p', '', s.p), row); host.replaceChildren(box);
  }
  function look() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  var css = el('link'); css.rel = 'stylesheet'; css.href = CSS; css.onload = css.onerror = function () {
    new MutationObserver(look).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang'] });   // the home view is drawn again and again
    window.MTAuth.onChange(look); window.addEventListener('storage', look); look();
  };
  document.head.appendChild(css);
  window.MTStart = { refresh: look };
})();
