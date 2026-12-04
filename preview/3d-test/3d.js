// 3D phone test (prototype). The tour is the site's ../site/tour.js; this file
// is only the page's theme toggle (same storage key as the site).
(function () {
  'use strict';
  var root = document.documentElement;
  var rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var themeBtn = document.getElementById('theme-btn');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function theme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function syncTheme() {
    var t = theme();
    if (themeMeta) themeMeta.setAttribute('content', t === 'dark' ? '#161514' : '#FDFDFC');
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  syncTheme();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var t = theme() === 'dark' ? 'light' : 'dark';
    var apply = function () { root.setAttribute('data-theme', t); syncTheme(); };
    try { localStorage.setItem('theme', t); } catch (e) {}
    if (document.startViewTransition && !(rm && rm.matches)) document.startViewTransition(apply); else apply();
  });
})();
