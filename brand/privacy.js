/* صفحة الخصوصية: تبديل اللغة وزر الحذف. For privacy.html only. */
(function () {
  'use strict';
  var H = document.documentElement;
  var KEYS = ['nl-ar-a0-v1', 'nl-ar-a0-ui', 'nl-ar-games', 'taalam-trial-start', 'rijbewijs-study-v1', 'madrasa-ios-hint-off', 'mt-notify', 'mt-consent', 'mt-sync', 'mt-kept', 'mt-start', 'mt-auth-code', 'madrasa-exam-v1'];
  var OURS = /^sb-.+-auth-token/;                 // sign-in of the account service, if it is ever switched on
  var STR = {
    ar: { doc: 'الخصوصية | مدرسة الطريق', brand: 'مدرسة الطريق', sw: 'أقسام التطبيق', a: 'اللغة الهولندية', b: 'رخصة القيادة', q: 'حذف كل بياناتك؟', d: 'سيُحذف تقدّمك في القسمين من هذا المتصفح. لا يمكن التراجع.', yes: 'نعم، احذف', no: 'إلغاء', ok: 'حُذفت البيانات من هذا المتصفح.', bad: 'تعذّر الحذف. احذف بيانات الموقع من إعدادات المتصفح.' },
    tr: { doc: 'Gizlilik | Yol Okulu', brand: 'Yol Okulu', sw: 'Uygulama bölümleri', a: 'Hollandaca', b: 'Ehliyet', q: 'Tüm verilerin silinsin mi?', d: 'İki bölümdeki ilerlemen bu tarayıcıdan silinir. Geri alınamaz.', yes: 'Evet, sil', no: 'İptal', ok: 'Veriler bu tarayıcıdan silindi.', bad: 'Silinemedi. Site verilerini tarayıcı ayarlarından sil.' },
    nl: { doc: 'Privacy | Wegschool', brand: 'Wegschool', sw: 'Onderdelen van de app', a: 'Nederlands', b: 'Rijbewijs', q: 'Al je gegevens wissen?', d: 'Je voortgang in beide onderdelen verdwijnt uit deze browser. Dit kan niet ongedaan worden gemaakt.', yes: 'Ja, wissen', no: 'Annuleren', ok: 'De gegevens zijn uit deze browser gewist.', bad: 'Wissen is niet gelukt. Wis de sitegegevens in de instellingen van je browser.' }
  };
  var LANGS = Object.keys(STR), cur = 'ar';
  function show(l) {
    if (LANGS.indexOf(l) < 0) l = 'ar';
    cur = l; H.lang = l; H.dir = l === 'ar' ? 'rtl' : 'ltr'; H.classList.add('one');
    document.title = STR[l].doc; document.getElementById('brand-name').textContent = STR[l].brand;
    var nav = document.querySelector('.sw'), s = nav.querySelectorAll('span'); nav.setAttribute('aria-label', STR[l].sw); s[0].textContent = STR[l].a; s[1].textContent = STR[l].b;
    document.querySelectorAll('.p-langs a').forEach(function (a) { if (a.lang === l) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  function fromHash() { var h = location.hash.slice(1); if (LANGS.indexOf(h) >= 0) { show(h); window.scrollTo(0, 0); return true; } return false; }
  if (!fromHash()) {                              // the language chosen in the driving section
    var l = 'ar';
    try { l = JSON.parse(localStorage.getItem('rijbewijs-study-v1') || '{}').set.lang; } catch (e) {}
    show(l);
  }
  window.addEventListener('hashchange', fromHash);

  async function wipe() {
    try { ['mt-auth-return', 'mt-sync-reload', 'mt-app-open'].forEach(function (k) { sessionStorage.removeItem(k); }); } catch (e) {}
    KEYS.forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(localStorage).forEach(function (k) { if (OURS.test(k)) localStorage.removeItem(k); });
    if ('caches' in window) for (var k of await caches.keys()) if (/^(taalam|madrasa)-/.test(k)) await caches.delete(k);
    if ('serviceWorker' in navigator) {
      var root = new URL('./', location.href).href;
      for (var r of await navigator.serviceWorker.getRegistrations()) if (r.scope === root || r.scope === root + 'madrasa/') await r.unregister();
    }
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function ask(btn) {
    var S = STR[cur], d = el('dialog', 'mt-sheet'), h = el('h2', '', S.q), p = el('p', '', S.d), row = el('div', 'mt-row'), y = el('button', 'mt-go p-bad', S.yes), n = el('button', 'mt-no', S.no);
    h.id = 'p-q'; p.id = 'p-d'; d.setAttribute('aria-labelledby', 'p-q'); d.setAttribute('aria-describedby', 'p-d'); y.type = n.type = 'button';
    row.append(y, n); d.append(h, p, row); document.body.appendChild(d);
    var out = btn.parentNode.querySelector('[role="status"]'); out.textContent = '';
    d.addEventListener('close', function () { d.remove(); btn.focus(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    n.addEventListener('click', function () { d.close(); });
    y.addEventListener('click', function () { d.close(); wipe().then(function () { out.textContent = S.ok; }, function () { out.textContent = S.bad; }); });
    d.showModal(); n.focus();
  }
  document.querySelectorAll('.p-wipe').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { ask(b); }); });
})();
