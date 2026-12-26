/* صفحة الشروط: تبديل اللغة. Language switch for terms.html (same behaviour as privacy.html). */
(function () {
  'use strict';
  var H = document.documentElement;
  var STR = {
    ar: { doc: 'شروط الاستعمال | مدرسة الطريق', brand: 'مدرسة الطريق', sw: 'أقسام التطبيق', a: 'اللغة الهولندية', b: 'رخصة القيادة' },
    tr: { doc: 'Kullanım koşulları | Yol Okulu', brand: 'Yol Okulu', sw: 'Uygulama bölümleri', a: 'Hollandaca', b: 'Ehliyet' },
    nl: { doc: 'Voorwaarden | Wegschool', brand: 'Wegschool', sw: 'Onderdelen van de app', a: 'Nederlands', b: 'Rijbewijs' }
  };
  var LANGS = Object.keys(STR);
  function show(l) {
    if (LANGS.indexOf(l) < 0) l = 'ar';
    H.lang = l; H.dir = l === 'ar' ? 'rtl' : 'ltr'; H.classList.add('one');
    document.title = STR[l].doc; document.getElementById('brand-name').textContent = STR[l].brand;
    var nav = document.querySelector('.sw'), s = nav.querySelectorAll('span'); nav.setAttribute('aria-label', STR[l].sw); s[0].textContent = STR[l].a; s[1].textContent = STR[l].b;
    document.querySelectorAll('.p-langs a').forEach(function (a) { if (a.lang === l) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  function fromHash() { var h = location.hash.slice(1); if (LANGS.indexOf(h) < 0) return false; show(h); window.scrollTo(0, 0); return true; }
  if (!fromHash()) {                              // the language chosen in the driving section
    var l = 'ar'; try { l = JSON.parse(localStorage.getItem('rijbewijs-study-v1') || '{}').set.lang; } catch (e) {}
    show(l);
  }
  window.addEventListener('hashchange', fromHash);
})();
