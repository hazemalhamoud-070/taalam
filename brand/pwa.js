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
    /* the driving section has its own worker: make it ready too, so that the switch works offline before it was ever opened */
    if (navigator.connection && navigator.connection.saveData) return;
    var more = function () { sw.register(new URL('../madrasa/sw.js', me.src).href).catch(function () {}); };
    sw.ready.then(function () { if (window.requestIdleCallback) requestIdleCallback(more, { timeout: 5000 }); else setTimeout(more, 1000); });   // after this section's own files
  }
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
