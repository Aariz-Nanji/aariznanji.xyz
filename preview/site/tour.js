// The Murmur tour. One pinned stage; the page scrolls natively and the scroll
// position drives a CSS 3D phone. No library, no wheel handling. Used by
// /preview/site/ and /preview/3d-test/.
(function () {
  'use strict';

  /* ================= TUNABLE NUMBERS ================= */
  var TUNE = {
    beatLen: 0.85,        // scroll per beat, in window heights (wide screens)
    beatLenPhone: 0.6,    // and on narrow screens (a shorter pin)
    smooth: 90,           // ms the phone takes to catch up with the scroll (0 = none)
    tilt: 1,              // multiplies every rotation except the full turn (wide)
    tiltPhone: 0.55,      // same, narrow screens
    zoom: 1,              // multiplies how far the phone moves closer / further (wide)
    zoomPhone: 0.45,      // same, narrow screens
    size: 0.6,            // phone height as a share of the stage height (wide)
    sizePhone: 0.8,       // same, narrow screens
    capFade: 0.2          // share of a beat a caption spends fading in or out
  };
  // The camera path. One row per stop: where in the tour (in beats), then the
  // phone's turn (ry), nod (rx), lean (rz) in degrees, its scale, and its shift
  // across and down as a share of the stage. "spin" is whole turns; it is not
  // scaled by tilt.
  var PATH = [
    //  at    ry   rx   rz   scale    x      y    spin
    [ -0.6,  -40,  12,  -5,  0.84,   0,    .05,   0 ],
    [  0.5,  -20,   7,  -2,  1.00,   0,    0,     0 ],   // 1 library
    [  1.5,   12,  -9,   2,  1.20,  -.04, -.09,   0 ],   // 2 closer, on Record
    [  2.5,   18,   5,   0,  1.04,   0,    0,     0 ],   // 3 recording
    [  3.5,  -10,  40,   9,  0.94,   0,    .02,   0 ],   // 4 laid back, locked
    [  4.0,  -10,  14,   3,  0.90,   0,    0,     .5 ],  //   the back, between two captions
    [  4.5,   -9,   5,   0,  1.02,   0,    0,     1 ],   // 5 transcribed
    [  5.5,  -15,   4,   0,  1.08,   0,    0,     1 ],   // 6 notes
    [  6.5,   12,   3,   0,  1.12,   0,    0,     1 ],   // 7 transcript
    [  7.4,    6,   2,   0,  1.04,   0,    0,     1 ]
  ];
  // Which screen is showing, from which beat position on. The change at 4.0
  // happens while the phone's back is towards the reader.
  var SCREENS = [[-9, 'library'], [1.86, 'recording'], [3.02, 'lock'], [4.0, 'processing'], [5.02, 'note'], [6.02, 'transcript']];
  var TAP = [1.15, 1.72, 1.86];   // ring from, pressed from, gone at
  var BEATS = 7;
  var SS = 1.25;                  // the phone is laid out this much larger and scaled back, so its screen stays sharp up close
  var RATIO = 20.86;              // the phone's height in em (its width is 10em); matches tour.css
  // Buttons: side, top and length as shares of the phone's height.
  var BUTTONS = [
    ['r', 0.262, 0.118, ''],          // side button
    ['r', 0.598, 0.092, 'is-flush'],  // Camera Control, flush with the edge
    ['l', 0.176, 0.046, ''],          // Action button
    ['l', 0.258, 0.074, ''],          // volume up
    ['l', 0.352, 0.074, '']           // volume down
  ];
  /* =================================================== */

  var root = document.documentElement;
  var rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(rm && rm.matches) || root.classList.contains('t3-static'); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ss(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var tour = document.getElementById('tour');
  var stage = document.getElementById('t3-stage');
  var phone = document.getElementById('p3d');
  if (!tour || !stage || !phone) return;
  var pin = tour.querySelector('.t3-pin');
  var front = phone.querySelector('.p3d-front'), back = phone.querySelector('.p3d-back'), isFront = null;
  var screen = document.getElementById('p3d-screen');
  var shadow = document.getElementById('t3-shadow');
  var sheen = document.getElementById('p3d-sheen');
  var tap = document.getElementById('p3d-tap');
  var caps = Array.prototype.slice.call(document.querySelectorAll('#t3-caps .t3-cap'));
  var nEl = document.getElementById('t3-n');
  var bar = document.getElementById('t3-bar');
  var layers = Array.prototype.slice.call(phone.querySelectorAll('[data-s]'));

  /* ---- Build the body: a stack of rounded slices for the corners (the outer
     few drawn in a touch, so the edge is eased, not a hard box), four flat
     walls for the straight edges, and the buttons. ---- */
  (function () {
    var N = 32, EASE = 3, frag = document.createDocumentFragment(), i, d, k;
    for (i = 0; i < N; i++) {
      d = document.createElement('div');
      k = Math.min(i, N - 1 - i);                       // 0 at either face
      d.className = 'p3d-slice' + (k === 0 ? ' is-lip' : k < EASE ? ' is-rim' : '');
      if (k < EASE) d.style.setProperty('--in', (0.06 * (1 - Math.sqrt(1 - Math.pow(1 - k / EASE, 2)))).toFixed(3) + 'em');
      d.style.transform = 'translateZ(calc(var(--t) * ' + ((i / (N - 1)) - 0.5).toFixed(4) + '))';
      frag.appendChild(d);
    }
    ['l', 'r', 't', 'b'].forEach(function (s) {
      d = document.createElement('div'); d.className = 'p3d-wall p3d-wall--' + s; frag.appendChild(d);
    });
    BUTTONS.forEach(function (b) {
      d = document.createElement('div');
      d.className = 'p3d-btn is-' + b[0] + (b[3] ? ' ' + b[3] : '');
      d.style.setProperty('--y', (b[1] * 100).toFixed(1) + '%');
      d.style.setProperty('--len', (b[2] * 100).toFixed(1) + '%');
      frag.appendChild(d);
      if (b[3]) return;
      d = document.createElement('div');
      d.className = 'p3d-nub is-' + b[0];
      d.style.setProperty('--y', (b[1] * 100).toFixed(1) + '%');
      d.style.setProperty('--len', (b[2] * 100).toFixed(1) + '%');
      frag.appendChild(d);
    });
    phone.insertBefore(frag, phone.firstChild);
  })();

  /* ---- Waveform bars. Heights are fixed per bar, so it looks the same each visit. ---- */
  Array.prototype.forEach.call(phone.querySelectorAll('.p3d-wave'), function (w) {
    var n = parseInt(w.getAttribute('data-bars'), 10) || 36, i, h = '';
    for (i = 0; i < n; i++) {
      var a = 0.18 + 0.3 * Math.abs(Math.sin(i * 1.7)), top = 0.5 + 0.5 * Math.abs(Math.sin(i * 0.9 + 1));
      h += '<i style="--a:' + a.toFixed(2) + ';--b:' + top.toFixed(2) + ';animation-duration:' + (0.7 + (i * 37 % 60) / 100).toFixed(2) + 's;animation-delay:-' + ((i * 53 % 90) / 100).toFixed(2) + 's"></i>';
    }
    w.innerHTML = h;
  });

  var narrow = false, navH = 64, vh = 800, stageW = 0, stageH = 0, range = 1;
  function layout() {
    narrow = window.matchMedia ? window.matchMedia('(max-width: 899.98px)').matches : window.innerWidth < 900;   // same test as tour.css
    vh = window.innerHeight || root.clientHeight;
    navH = parseFloat(getComputedStyle(pin).top) || 0;
    var len = (narrow ? TUNE.beatLenPhone : TUNE.beatLen) * vh * BEATS;
    tour.style.height = reduced() ? '' : Math.round(pin.offsetHeight + len) + 'px';
    stageW = stage.clientWidth; stageH = stage.clientHeight;
    // Phone size: by height, but never wider than the stage allows.
    var hPx = stageH * (narrow ? TUNE.sizePhone : TUNE.size);
    var wPx = Math.min(hPx * 10 / RATIO, stageW * (narrow ? 0.56 : 0.6));
    phone.style.fontSize = (wPx * SS / 10).toFixed(2) + 'px';
    range = Math.max(1, tour.offsetHeight - pin.offsetHeight);
  }

  function pose(u) {
    var a = PATH[0], b = PATH[PATH.length - 1], i;
    if (u <= a[0]) b = a;
    else if (u >= b[0]) a = b;
    else for (i = 0; i < PATH.length - 1; i++) if (u >= PATH[i][0] && u <= PATH[i + 1][0]) { a = PATH[i]; b = PATH[i + 1]; break; }
    var t = a === b ? 0 : ss((u - a[0]) / (b[0] - a[0]));
    var k = narrow ? TUNE.tiltPhone : TUNE.tilt, z = narrow ? TUNE.zoomPhone : TUNE.zoom;
    function m(j) { return a[j] + (b[j] - a[j]) * t; }
    return {
      ry: m(1) * k + m(7) * 360, rx: m(2) * k, rz: m(3) * k,
      s: 1 + (m(4) - 1) * z, x: m(5) * z, y: m(6) * z
    };
  }

  var cur = null, want = null, raf = 0, lastT = 0, uNow = 0, shown = '', beatShown = -1;
  function progress() {
    var top = tour.getBoundingClientRect().top;
    return (navH - top) / range * BEATS;     // in beats; below 0 before the pin, above BEATS after
  }
  function paint(p) {
    phone.style.transform = 'translate3d(' + (p.x * stageW).toFixed(1) + 'px,' + (p.y * stageH).toFixed(1) + 'px,0) scale(' + (p.s / SS).toFixed(4) + ') rotateZ(' + p.rz.toFixed(2) + 'deg) rotateX(' + p.rx.toFixed(2) + 'deg) rotateY(' + p.ry.toFixed(2) + 'deg)';
    var rad = p.ry * Math.PI / 180, c = Math.abs(Math.cos(rad));
    // Which face is towards the viewer. Set by hand so it never depends on how
    // a browser sorts 3D layers.
    var facing = Math.cos(rad) * Math.cos(p.rx * Math.PI / 180) >= 0;
    if (facing !== isFront) {
      isFront = facing;
      front.style.visibility = facing ? '' : 'hidden';
      if (back) back.style.visibility = facing ? 'hidden' : '';
    }
    if (sheen) {
      sheen.style.opacity = (0.04 + 0.2 * Math.abs(Math.sin(rad))).toFixed(3);
      sheen.style.transform = 'translateX(' + (Math.sin(rad) * 30).toFixed(1) + '%)';
    }
    if (shadow) {
      shadow.style.transform = 'translateX(' + (p.x * stageW).toFixed(1) + 'px) scale(' + ((0.35 + 0.65 * c) * p.s).toFixed(3) + ',' + (1 + Math.sin(Math.abs(p.rx) * Math.PI / 180) * 2).toFixed(3) + ')';
      shadow.style.opacity = (0.55 + 0.45 * c).toFixed(3);
    }
  }
  // Everything that is not the phone's own movement follows the scroll exactly.
  function direct(u) {
    var name = SCREENS[0][1], i;
    for (i = 0; i < SCREENS.length; i++) if (u >= SCREENS[i][0]) name = SCREENS[i][1];
    if (name !== shown) {
      shown = name;
      layers.forEach(function (l) { l.classList.toggle('is-on', l.getAttribute('data-s') === name); });
      if (screen) screen.setAttribute('data-on', name);
    }
    if (tap) {
      tap.classList.toggle('is-on', u >= TAP[0] && u < TAP[1]);
      tap.classList.toggle('is-down', u >= TAP[1] && u < TAP[2]);
    }
    var f = TUNE.capFade, beat = clamp(Math.floor(u), 0, BEATS - 1);
    caps.forEach(function (c, j) {
      var t = u - j;
      var inn = j === 0 ? 1 : ss(t / f), out = j === BEATS - 1 ? 1 : ss((1 - t) / f);
      var o = inn * out;
      c.style.opacity = o.toFixed(3);
      c.style.transform = o >= 1 || o <= 0 ? '' : 'translateY(' + ((1 - inn) * 14 - (1 - out) * 14).toFixed(1) + 'px)';
      c.style.visibility = o <= 0 ? 'hidden' : '';
    });
    if (beat !== beatShown) { beatShown = beat; if (nEl) nEl.textContent = ('0' + (beat + 1)).slice(-2); }
    if (bar) bar.style.transform = 'scaleX(' + clamp(u / BEATS, 0, 1).toFixed(4) + ')';
  }
  function frame(t) {
    raf = 0;
    var dt = lastT ? clamp(t - lastT, 1, 50) : 16; lastT = t;
    uNow = progress();
    direct(uNow);
    want = pose(uNow);
    if (!cur || !TUNE.smooth) cur = want;
    else {
      var k = 1 - Math.exp(-dt / TUNE.smooth), moving = false, key;
      var next = {};
      for (key in want) {
        next[key] = cur[key] + (want[key] - cur[key]) * k;
        if (Math.abs(want[key] - next[key]) < 0.002) next[key] = want[key]; else moving = true;
      }
      cur = next;
      if (moving) ask();
    }
    paint(cur);
    if (!raf) lastT = 0;
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }

  function start() {
    layout();
    if (reduced()) return;
    cur = null; ask();
  }
  window.addEventListener('scroll', function () { if (!reduced()) ask(); }, { passive: true });
  window.addEventListener('resize', start);
  window.addEventListener('load', start);
  if (rm && rm.addEventListener) rm.addEventListener('change', start);
  // The stage can change size without the window doing so (fonts, the nav, a
  // late viewport unit): measure again whenever it does.
  if ('ResizeObserver' in window) {
    var seenW = 0, seenH = 0;
    new ResizeObserver(function () {
      if (stage.clientWidth === seenW && stage.clientHeight === seenH) return;
      seenW = stage.clientWidth; seenH = stage.clientHeight;
      start();
    }).observe(stage);
  }
  start();

  // For the test scripts.
  window.T3 = { state: function () { return { u: uNow, cur: cur, want: want, screen: shown, beat: beatShown, narrow: narrow, tune: TUNE }; }, pose: pose };
})();
