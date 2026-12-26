/* الرسائل والتنبيهات. window.MTNotify = { notice, examIntro, system }. Styles: brand/menu.css. Load: <script src="{rel}brand/notify.js" defer></script>
   There is no server and no push: a system notice only comes from a page that is still running. Text is set with textContent only. */
(function () {
  'use strict';
  var KEY = 'mt-notify', me = document.currentScript, ROOT = me ? new URL('../', me.src).href : './';
  var STR = {
    ar: { start: 'ابدأ', cancel: 'إلغاء', opt: 'نبّهني إذا بقي 5 دقائق وأنا خارج التطبيق', hint: 'يسألك المتصفح عن الإذن أولاً. قد لا يصل التنبيه إذا أوقف هاتفك التطبيق في الخلفية.', wait: 'اختر جوابك في رسالة المتصفح، ثم يبدأ الاختبار. أو اضغط الزر مرة ثانية لتبدأ الآن.' },
    tr: { start: 'Başla', cancel: 'İptal', opt: 'Uygulama dışındayken 5 dakika kalınca bana haber ver', hint: 'Önce tarayıcı izin ister. Telefonun uygulamayı arka planda durdurursa bildirim gelmeyebilir.', wait: 'Tarayıcının sorusunu yanıtla, sonra test başlar. Hemen başlamak için düğmeye tekrar bas.' },
    nl: { start: 'Start', cancel: 'Annuleren', opt: 'Waarschuw me als er nog 5 minuten over zijn en ik buiten de app ben', hint: 'De browser vraagt eerst om toestemming. De melding komt misschien niet als je telefoon de app op de achtergrond stopt.', wait: 'Beantwoord de vraag van de browser, dan begint de toets. Of tik nog een keer om nu te starten.' }
  };
  function t(k) { var l = (document.documentElement.lang || 'ar').slice(0, 2); return (Object.prototype.hasOwnProperty.call(STR, l) ? STR[l] : STR.ar)[k]; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; }
  function get() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function set(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  function perm() { try { return 'Notification' in window && 'serviceWorker' in navigator && window.isSecureContext ? Notification.permission : 'none'; } catch (e) { return 'none'; } }

  /* the live region is on the page before its text, so that screen readers announce it */
  var box = el('div', 'mt-notice'), timer = 0; box.setAttribute('role', 'status'); document.body.appendChild(box);
  function covers() {
    var r = box.getBoundingClientRect(), hit = false;
    document.querySelectorAll('a[href],button,input,select,textarea,[role="button"]').forEach(function (e) {
      if (hit || box.contains(e) || e.closest('.sh')) return;
      var q = e.getBoundingClientRect();
      hit = q.width > 0 && q.bottom > r.top && q.top < r.bottom && q.right > r.left && q.left < r.right;
    });
    return hit;
  }
  function notice(text, o) {
    var h = document.querySelector('.sh'), y = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0;
    clearTimeout(timer); box.classList.remove('low'); box.style.top = (y + 8) + 'px'; box.textContent = String(text); box.classList.add('on');
    if (covers()) { box.classList.add('low'); if (covers()) box.classList.remove('low'); }   // taps always pass through it
    timer = setTimeout(function () { box.classList.remove('on'); box.textContent = ''; }, o && o.ms > 0 ? o.ms : 4500);
  }

  var n = 0;
  function examIntro(o) {
    o = o || {};
    var d = el('dialog', 'mt-sheet'), id = 'mt-s' + (++n), back = document.activeElement, over = false, waiting = false, box5 = null;
    var h = el('h2', '', o.title || ''); h.id = id; h.tabIndex = -1; d.setAttribute('aria-labelledby', id); d.appendChild(h);
    if (o.facts && o.facts.length) {
      var ul = el('ul', 'mt-facts'); ul.id = id + 'f'; d.setAttribute('aria-describedby', ul.id);
      o.facts.forEach(function (f) { ul.appendChild(el('li', '', f)); }); d.appendChild(ul);
    }
    var p = perm();
    if (o.timed !== false && (p === 'default' || p === 'granted')) {
      var l = el('label', 'mt-opt'), s = el('span'), hint = el('small', '', t('hint'));
      box5 = el('input'); box5.type = 'checkbox'; box5.checked = p === 'granted' && get();   // only pre-ticked when the learner chose it before
      hint.id = id + 'h'; box5.setAttribute('aria-describedby', hint.id); s.appendChild(el('span', '', t('opt')));
      l.appendChild(box5); l.appendChild(s); d.appendChild(l); d.appendChild(hint);
    }
    var msg = el('p', 'mt-wait'); msg.setAttribute('role', 'status'); d.appendChild(msg);
    var row = el('div', 'mt-row'), go = el('button', 'mt-go', o.startLabel || t('start')), no = el('button', 'mt-no', t('cancel'));
    go.type = no.type = 'button'; row.appendChild(go); row.appendChild(no); d.appendChild(row);
    function end(fn) {
      if (over) return; over = true; if (d.open) d.close(); d.remove(); document.documentElement.classList.remove('mt-lock');
      if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
      if (typeof fn === 'function') fn();
    }
    function start() { end(o.onStart); }
    go.addEventListener('click', function () {
      if (waiting || !box5) return start();
      set(box5.checked);
      if (!box5.checked || perm() !== 'default') return start();
      waiting = true; msg.textContent = t('wait');       // the clock does not run behind the browser's question
      var done = function (r) { if (r !== 'granted') set(false); start(); };
      try { var q = Notification.requestPermission(done); if (q && q.then) q.then(done, function () { done('denied'); }); } catch (e) { done('denied'); }
      setTimeout(start, 15000);                          // a question nobody answers must not block the test
    });
    no.addEventListener('click', function () { end(o.onCancel); });
    d.addEventListener('cancel', function (e) { e.preventDefault(); end(o.onCancel); });
    d.addEventListener('close', function () { end(o.onCancel); });
    d.addEventListener('click', function (e) { if (e.target === d) end(o.onCancel); });
    document.body.appendChild(d); document.documentElement.classList.add('mt-lock'); d.showModal(); h.focus({ preventScroll: true });
  }

  function system(title, body, tag) {
    if (perm() !== 'granted' || !get() || !document.hidden) return Promise.resolve(false);
    var H = document.documentElement;
    return navigator.serviceWorker.getRegistration().then(function (r) {
      if (!r || !r.active) return false;
      return r.showNotification(String(title), { body: String(body || ''), tag: String(tag || 'mt'), lang: H.lang || 'ar', dir: H.dir === 'ltr' ? 'ltr' : 'rtl', icon: ROOT + 'brand/app-icons/icon-192.png', data: { mt: 1 } }).then(function () { return true; });
    }).catch(function () { return false; });
  }
  window.MTNotify = { notice: notice, examIntro: examIntro, system: system };
})();
