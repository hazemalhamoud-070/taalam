/* the old address on GitHub Pages sends everyone to the real site */
if (location.hostname === 'hazemalhamoud-070.github.io') location.replace('https://altariq.nl' + location.pathname.replace(/^\/taalam/, '') + location.search + location.hash);
/* القائمة الجانبية المشتركة. Shared side menu: adds a button as the first item of .sh-in and a modal drawer (<dialog>).
   <link rel="stylesheet" href="{rel}brand/menu.css"> <script src="{rel}brand/menu.js" defer></script>
   Before leaving it fires a cancelable window event "mt:navigate" {detail:{href}}: preventDefault() to ask first, then navigate yourself.
   All text comes from the fixed list below and is set with textContent. */
(function () {
  'use strict';
  var me = document.currentScript, bar = document.querySelector('.sh-in');
  if (!me || !bar || !window.HTMLDialogElement) return;
  var ROOT = new URL('../', me.src).href;
  var STR = {
    ar: { menu: 'القائمة', close: 'إغلاق', lang: 'اللغة الهولندية', drive: 'رخصة القيادة', gen: 'عام', lesson: 'درس اليوم', words: 'كل الكلمات', grammar: 'القواعد', tests: 'الاختبارات', games: 'الألعاب', badges: 'الإنجازات', topics: 'كلمات حسب الموضوع', lessons: 'الدروس', exam: 'امتحان تجريبي', smart: 'تدريب ذكي', wrong: 'أخطائي', flash: 'بطاقات', account: 'حسابي', settings: 'الإعدادات', privacy: 'الخصوصية', terms: 'شروط الاستعمال' },
    tr: { menu: 'Menü', close: 'Kapat', lang: 'Hollandaca', drive: 'Ehliyet', gen: 'Genel', lesson: 'Günün dersi', words: 'Tüm kelimeler', grammar: 'Dil bilgisi', tests: 'Testler', games: 'Oyunlar', badges: 'Başarılar', topics: 'Konulara göre kelimeler', lessons: 'Dersler', exam: 'Deneme sınavı', smart: 'Akıllı alıştırma', wrong: 'Yanlışlarım', flash: 'Kartlar', account: 'Hesabım', settings: 'Ayarlar', privacy: 'Gizlilik', terms: 'Kullanım koşulları' },
    nl: { menu: 'Menu', close: 'Sluiten', lang: 'Nederlands', drive: 'Rijbewijs', gen: 'Algemeen', lesson: 'Les van vandaag', words: 'Alle woorden', grammar: 'Grammatica', tests: 'Toetsen', games: 'Spelletjes', badges: 'Prestaties', topics: 'Woorden per onderwerp', lessons: 'Lessen', exam: 'Proefexamen', smart: 'Slim oefenen', wrong: 'Mijn fouten', flash: 'Kaartjes', account: 'Mijn account', settings: 'Instellingen', privacy: 'Privacy', terms: 'Gebruiksvoorwaarden' }
  };
  /* [label, address, icon] */
  var LANG = [['lesson', '#lesson', 'bulb'], ['words', '#words', 'book'], ['grammar', '#grammar', 'list'], ['tests', '#tests', 'exam'], ['games', '#games', 'puzzle'], ['badges', '#badges', 'medal'], ['topics', 'kalimat/', 'search']];
  var DRIVE = [['lessons', 'madrasa/#lessons', 'lessons'], ['exam', 'madrasa/#exam', 'exam'], ['smart', 'madrasa/#smart', 'target'], ['wrong', 'madrasa/#wrong', 'repeat'], ['flash', 'madrasa/#flash', 'cards']];

  function under(u, dir) { return u.indexOf(ROOT + dir) === 0; }
  function driving() {
    if (under(location.href, 'madrasa/')) return true;
    return under(location.href, 'privacy.html') && under(document.referrer, 'madrasa/');
  }
  function t(k) { var l = (document.documentElement.lang || 'ar').slice(0, 2); return (Object.prototype.hasOwnProperty.call(STR, l) ? STR[l] : STR.ar)[k]; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function icon(name) {           // our own constant drawings from brand/icons.js
    var s = el('span', 'mt-i');
    if (window.TI) s.innerHTML = window.TI.svg(name); else s.setAttribute('data-i', name);
    return s;
  }
  function needIcons() {          // pages that do not load icons.js themselves
    if (window.TI || document.getElementById('mt-icons')) return;
    var s = el('script'); s.id = 'mt-icons'; s.src = ROOT + 'brand/icons.js';
    s.onload = function () { if (window.TI) dlg.querySelectorAll('[data-i]').forEach(function (x) { x.innerHTML = window.TI.svg(x.getAttribute('data-i')); }); };
    document.head.appendChild(s);
  }

  var btn = el('button', 'sh-btn mt-open'); btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  function label() { btn.setAttribute('aria-label', t('menu')); }
  label(); new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  bar.insertBefore(btn, bar.firstChild); bar.classList.add('mt-has');

  var dlg = el('dialog', 'mt-menu'); dlg.id = 'mt-menu'; dlg.setAttribute('aria-labelledby', 'mt-menu-t'); document.body.appendChild(dlg);

  function samePage(u) { return u.origin + u.pathname.replace(/index\.html$/, '') === location.origin + location.pathname.replace(/index\.html$/, ''); }
  function group(title, name, rows, cur) {
    var s = el('section'), h = el('h2', '', title); h.id = 'mt-h-' + name; s.setAttribute('aria-labelledby', h.id); s.appendChild(h);
    var ul = el('ul');
    rows.forEach(function (r) {
      var li = el('li'), a = el('a'), u = new URL(r[1], ROOT);
      a.href = u.href; a.appendChild(icon(r[2])); a.appendChild(el('span', '', t(r[0])));
      if (cur && samePage(u) && u.hash === location.hash) a.setAttribute('aria-current', 'page');
      li.appendChild(a); ul.appendChild(li);
    });
    s.appendChild(ul); return s;
  }
  function build() {
    var d = driving(), L = group(t('lang'), 'lang', LANG, true), D = group(t('drive'), 'drive', DRIVE, true);
    var top = el('div', 'mt-top'), h = el('h1', '', t('menu')), x = el('button', 'mt-x'); h.id = 'mt-menu-t';
    x.type = 'button'; x.setAttribute('aria-label', t('close')); x.appendChild(icon('close')); x.addEventListener('click', function () { close(); });
    top.appendChild(h); top.appendChild(x);
    var nav = el('nav'); nav.setAttribute('aria-labelledby', 'mt-menu-t');
    [d ? D : L, d ? L : D, group(t('gen'), 'gen', [['account', '#account', 'user'], ['settings', d ? 'madrasa/#settings' : '#settings', 'settings'], ['privacy', 'privacy.html', 'lock'], ['terms', 'terms.html', 'list']], true)].forEach(function (g) { nav.appendChild(g); });
    dlg.replaceChildren(top, nav);
  }

  /* Back button: browsers with CloseWatcher (Android Chrome) close a <dialog> themselves. Elsewhere one history entry does it,
     and its popstate is kept from the page, whose own view did not change. */
  var own = 'CloseWatcher' in window, entry = false, skip = null;
  window.addEventListener('popstate', function (e) {
    if (skip) { var f = skip; skip = null; e.stopImmediatePropagation(); f(); return; }
    if (entry) { entry = false; e.stopImmediatePropagation(); if (dlg.open) dlg.close(); }
  }, true);
  function open() {
    if (dlg.open) return;
    build(); needIcons(); dlg.showModal(); dlg.scrollTop = 0; dlg.querySelector('.mt-x').focus({ preventScroll: true });
    btn.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('mt-lock');
    if (!own) { history.pushState({ mtMenu: 1 }, ''); entry = true; }
  }
  function close(then) {          // then: runs once the history is as it was before the menu opened
    then = then || function () {};
    if (dlg.open) dlg.close();
    if (entry) { entry = false; skip = then; history.back(); } else then();
  }
  dlg.addEventListener('close', function () {
    btn.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('mt-lock'); btn.focus({ preventScroll: true });
  });
  dlg.addEventListener('cancel', function (e) { if (e.target === dlg) { e.preventDefault(); close(); } });
  dlg.addEventListener('keydown', function (e) {        // keep Tab inside the drawer, also past the browser's own bars
    if (e.key !== 'Tab') return;
    var f = dlg.querySelectorAll('a[href],button'), a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { close(); return; }          // the backdrop
    var a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var u = new URL(a.href);
    close(function () {
      if (!window.dispatchEvent(new CustomEvent('mt:navigate', { cancelable: true, detail: { href: u.href } }))) return;
      if (!samePage(u)) location.assign(u.href);
      else if (u.hash !== location.hash) location.hash = u.hash;
      else if (u.hash) window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL: location.href, newURL: location.href }));   // in the address already, perhaps not on screen
      else window.scrollTo(0, 0);
    });
  });
  btn.addEventListener('click', open);
  window.addEventListener('pageshow', function (e) { if (e.persisted && dlg.open) { entry = false; dlg.close(); } });
})();
