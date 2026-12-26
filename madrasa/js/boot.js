/* Runs before the app code (classic script, right after the static first screen in index.html):
   language, direction and text size from the saved settings, so the first paint is already right.
   Reads only; js/store.js owns the saved data. */
(function () {
  'use strict';
  var s = null, d = document, h = d.documentElement;
  try { s = JSON.parse(localStorage.getItem('rijbewijs-study-v1') || 'null'); } catch (e) {}
  var set = s && s.set || {}, l = set.lang;
  function put(id, t) { var e = d.getElementById(id); if (e) e.textContent = t; }
  var X = {
    tr: ['Yol Okulu', 'Hollandaca', 'Ehliyet', 'Teori sınavına hazır mısın?', 'Türkçe açıklamalı 840 soru ve CBR sınavı gibi bir deneme sınavı.', 'İlk derse başla'],
    nl: ['Wegschool', 'Nederlands', 'Rijbewijs', 'Klaar voor het theorie-examen?', '840 vragen met uitleg in het Nederlands, en een proefexamen zoals bij het CBR.', 'Start de eerste les']
  };
  if (X.hasOwnProperty(l)) {
    h.lang = l; h.dir = d.body.dir = 'ltr';
    ['brand-name', 'sw-lang', 'sw-drive', 'b-h', 'b-l', 'm-next'].forEach(function (id, i) { put(id, X[l][i]); });
  }
  if (set.size == 2) d.body.classList.add('sz2');
  if (set.size == 3) d.body.classList.add('sz3');
  if (set.ease) d.body.classList.add('ease');
  // returning learner: the hero shows their own next step, so keep the first-visit text hidden until the app fills it
  if (s && (s.seen && Object.keys(s.seen).length || s.exams && s.exams.length)) h.classList.add('back');
  var b = d.getElementById('m-next');
  if (b) b.onclick = function () { window.__early = 'm-next'; };
})();
