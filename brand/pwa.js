/* يسجّل sw.js في جذر الموقع. The path is relative to this file, so it works wherever the site is hosted.
   <script src="{rel}brand/pwa.js" defer></script>
   An open page is never reloaded under the user's hands: with data-reload="auto" (pages that only show text) it reloads
   while it is in the background; any other page gets the window event "taalam-update" and may choose its own moment. */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me || !('serviceWorker' in navigator) || !window.isSecureContext) return;
  var auto = me.getAttribute('data-reload') === 'auto', sw = navigator.serviceWorker;
  var had = !!sw.controller, fresh = false, reg = null, last = Date.now();
  sw.addEventListener('controllerchange', function () {
    if (!had) { had = true; return; }            // first install: this page is already the newest
    fresh = true;
    if (auto && document.hidden) { location.reload(); return; }
    try { window.dispatchEvent(new CustomEvent('taalam-update')); } catch (e) {}
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (auto && fresh) location.reload(); return; }
    if (reg && Date.now() - last > 36e5) { last = Date.now(); reg.update().catch(function () {}); }   // installed app left open for hours
  });
  function go() {
    sw.register(new URL('../sw.js', me.src).href).then(function (r) { reg = r; }).catch(function () {});
  }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
