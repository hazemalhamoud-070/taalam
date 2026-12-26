/* أزرار الاستماع في صفحات الكلمات. Adds a listen button to every word on the topic pages (browser voice, no files loaded).
   Without this script the pages stay complete; the button only appears when the browser can speak. */
(function () {
  'use strict';
  var S = window.speechSynthesis;
  if (!S || !window.SpeechSynthesisUtterance) return;
  var SPK = '<svg class="ti ti-speaker" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 9.5v5h3.5L12 19V5L6.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18.3 6a8.5 8.5 0 0 1 0 12"/></svg>';
  var KEY = 'nl-voice-told', told = false;                    // the same memory as index.html: once per visit
  try { told = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  function voice() {
    var v = S.getVoices().filter(function (x) { return /^nl/i.test(x.lang); });
    return v.filter(function (x) { return /natural|online|google/i.test(x.name); })[0] || v[0] || null;
  }
  voice();                                                    // some browsers load the list only after the first question
  function say(text, btn) {
    var v = voice(), u = new SpeechSynthesisUtterance(text);
    S.cancel(); u.lang = 'nl-NL'; u.rate = .85; if (v) u.voice = v; S.speak(u);
    if (v || told) return;
    told = true; try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    var p = document.createElement('p'); p.className = 'k-novoice'; p.setAttribute('role', 'status');
    btn.closest('li').appendChild(p);
    p.textContent = 'لا يوجد صوت هولندي على جهازك، فقد لا تسمع شيئاً أو تسمع نطقاً غير صحيح. أضف صوتاً هولندياً (Nederlands) من إعدادات الصوت أو تسهيلات الاستخدام في جهازك، أو افتح الموقع في متصفح Edge على الكمبيوتر.';
  }
  [].forEach.call(document.querySelectorAll('.words .w'), function (w) {
    var nl = w.querySelector('.nl'); if (!nl) return;
    var text = nl.textContent.replace(/\s+/g, ' ').trim(), b = document.createElement('button');
    b.type = 'button'; b.className = 'k-say'; b.innerHTML = SPK;
    b.setAttribute('aria-label', 'اسمع: ' + text);
    b.addEventListener('click', function () { say(text, b); });
    w.appendChild(b);
  });
})();
