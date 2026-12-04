// PROTOTYPE ONLY: smoother scrolling, to compare against the live site.
// Nothing here is on the live site. Modes are chosen in proto-config.js.
(function () {
  'use strict';

  /* ================= TUNABLE NUMBERS ================= */
  var TUNE = {
    // Eased wheel / trackpad. ease = how long the page takes to catch up with
    // the wheel (ms, bigger = floatier). wheel = distance per notch (1 = normal).
    ease: {
      light:  { ease: 90,  wheel: 1 },
      medium: { ease: 160, wheel: 1 },     // about the same as Lenis's default
      heavy:  { ease: 260, wheel: 0.9 }
    },
    // Reference style: blocks rise as they are scrolled into view.
    scrubStart: 0.96,   // a block starts rising when its top is this far down the window
    scrubSpan: 0.28,    // and has finished after this much more scrolling (share of window height)
    scrubRise: 22,      // how far it rises, px
    scrubLag: 110,      // glide after the scroll stops, ms (the reference uses about this)
    scrubStagger: 0.05, // columns that arrive side by side follow one another by this share of the window
    // Reference style: a held section slows down instead of stopping dead.
    holdSpeed: 0.1,     // speed while held, as a share of normal scroll (the reference uses 0.1)
    holdRamp: 60        // px of scroll, inside the hold, spent slowing down and speeding up
  };
  /* =================================================== */

  var PROTO = window.PROTO || { mode: 'current', current: true };
  var root = document.documentElement;
  var rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(rm && rm.matches); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function scrollY() { return window.pageYOffset || root.scrollTop || 0; }
  function maxY() { return Math.max(root.scrollHeight, document.body.scrollHeight) - (window.innerHeight || root.clientHeight); }

  /* ---- Eased wheel. The real scroll position is still the browser's, so
     sticky sections, anchors, the scrollbar and find-in-page all keep working.
     Touch and keyboard are left alone. ---- */
  var strength = PROTO.strength || 'medium';
  if (PROTO.ease && !reduced()) {
    var target = null, cur = 0, raf = 0, lastT = 0;
    var stop = function () { target = null; if (raf) { cancelAnimationFrame(raf); raf = 0; } };
    var jump = function (y) {
      try { window.scrollTo({ top: y, left: window.pageXOffset || 0, behavior: 'instant' }); }
      catch (e) { window.scrollTo(window.pageXOffset || 0, y); }
    };
    // A scrolling box under the pointer (a demo screen) keeps its own scrolling
    // until it reaches its end in that direction.
    var innerTakes = function (node, dy) {
      while (node && node !== document.body && node !== root && node.nodeType === 1) {
        var cs = window.getComputedStyle(node);
        if (/(auto|scroll)/.test(cs.overflowY) && node.scrollHeight > node.clientHeight + 1) {
          if (dy > 0 ? node.scrollTop + node.clientHeight < node.scrollHeight - 1 : node.scrollTop > 0) return true;
        }
        node = node.parentNode;
      }
      return false;
    };
    var frame = function (t) {
      raf = 0;
      if (target === null) return;
      var dt = Math.min(50, Math.max(1, t - lastT));
      lastT = t;
      if (Math.abs(scrollY() - cur) > 3) { stop(); return; }   // something else moved the page: step aside
      var k = 1 - Math.exp(-dt / TUNE.ease[strength].ease);
      cur += (target - cur) * k;
      if (Math.abs(target - cur) < 0.4) cur = target;
      jump(cur);
      var real = scrollY();
      if (Math.abs(real - cur) >= 1.5) cur = real;
      if (cur !== target) raf = requestAnimationFrame(frame); else target = null;
    };
    window.addEventListener('wheel', function (e) {
      if (reduced() || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 18; else if (e.deltaMode === 2) dy *= (window.innerHeight || 800);
      if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
      if (innerTakes(e.target, dy)) { stop(); return; }
      e.preventDefault();
      if (target === null) { cur = scrollY(); target = cur; lastT = performance.now(); }
      target = clamp(target + dy * TUNE.ease[strength].wheel, 0, maxY());
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: false });
    window.addEventListener('keydown', function (e) {
      if (target !== null && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/.test(e.key)) stop();
    });
    document.addEventListener('click', function (e) {
      if (target !== null && e.target.closest && e.target.closest('a[href^="#"]')) stop();
    }, true);
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('mousedown', stop, { passive: true });
  }

  /* ---- Reference style, part 1: blocks rise with the scroll itself, then
     glide the last little bit. Play-once: a block never sinks back. ---- */
  var scrubs = [];
  if (PROTO.scrub && !reduced() && window.PROTO_SCRUB) {
    window.PROTO_SCRUB.forEach(function (el) {
      var col = 0, prev = el.previousElementSibling, top = el.getBoundingClientRect().top;
      while (prev && Math.abs(prev.getBoundingClientRect().top - top) < 2) { col += 1; prev = prev.previousElementSibling; }
      var counts = Array.prototype.slice.call(el.querySelectorAll('[data-count]'));
      counts.forEach(function (n) {
        var end = parseInt(n.getAttribute('data-count'), 10);
        if (!isNaN(end)) n.textContent = String(end - 36);
      });
      el.style.opacity = '0';
      el.style.translate = '0 ' + TUNE.scrubRise + 'px';
      el.style.willChange = 'opacity, translate';
      scrubs.push({ el: el, s: 0, peak: 0, shift: TUNE.scrubRise, col: col, counts: counts, counted: false });
    });
  }

  /* ---- Reference style, part 2: holds that slow down rather than stop.
     The block is still position: sticky; this only adds a small offset so its
     speed ramps down to holdSpeed, stays there, and ramps back up. ---- */
  function holdOffset(s, R) {
    var KS = TUNE.holdSpeed, b = Math.min(TUNE.holdRamp, R / 4);
    var a = b + KS * R / (1 - KS), Z = a + b, Hd = R - 2 * b;
    var x = s + a;
    if (x <= 0 || x >= 2 * Z + Hd) return 0;
    var sticky = s < 0 ? x : s <= R ? a : a + (s - R);
    var want;
    if (x <= Z) want = x - (1 - KS) * x * x / (2 * Z);
    else if (x <= Z + Hd) want = Z * (1 + KS) / 2 + KS * (x - Z);
    else { var u = x - Z - Hd; want = Z * (1 + KS) / 2 + KS * Hd + KS * u + (1 - KS) * u * u / (2 * Z); }
    return sticky - want;
  }
  function softHolds() {
    var pins = document.querySelectorAll('.hold.is-held > .hold-pin, #demo .demo-pin');
    Array.prototype.forEach.call(pins, function (pin) {
      var wrap = pin.classList.contains('demo-pin') ? pin.closest('#demo') : pin.parentNode;
      var cs = window.getComputedStyle(pin);
      if (!wrap || cs.position !== 'sticky') { if (pin.style.translate) pin.style.translate = ''; return; }
      var R = wrap.offsetHeight - pin.offsetHeight;
      if (R < 40) { if (pin.style.translate) pin.style.translate = ''; return; }
      var s = (parseFloat(cs.top) || 0) - wrap.getBoundingClientRect().top;
      var o = holdOffset(s, R);
      pin.style.translate = Math.abs(o) < 0.05 ? '' : '0 ' + o.toFixed(1) + 'px';
    });
  }

  var tick = 0, lastTick = 0;
  function drive(t) {
    tick = 0;
    var dt = lastTick ? Math.min(50, Math.max(1, t - lastTick)) : 16;
    lastTick = t;
    var vh = window.innerHeight || root.clientHeight, moving = false;
    softHolds();
    if (scrubs.length) {
      var left = Math.max(0, maxY() - scrollY());
      var k = 1 - Math.exp(-dt / TUNE.scrubLag);
      // Read every position first, then write.
      var tops = scrubs.map(function (u) { return u.el.getBoundingClientRect().top - u.shift; });
      scrubs = scrubs.filter(function (u, i) {
        var top = tops[i], start = vh * (TUNE.scrubStart - u.col * TUNE.scrubStagger), span = vh * TUNE.scrubSpan;
        // Near the end of the page a block may never climb that far: use the room there is.
        if (top - left > start - span) span = Math.max(1, start - (top - left));
        var e = top >= vh ? 0 : (left <= 4 || start - (top - left) <= 0) ? 1 : clamp((start - top) / span, 0, 1);
        e = 1 - Math.pow(1 - e, 3);
        if (e > u.peak) u.peak = e;
        u.s += (u.peak - u.s) * k;
        if (u.peak - u.s < 0.002) u.s = u.peak;
        if (!u.counted && u.s > 0.3 && u.counts.length) {
          u.counted = true;
          u.counts.forEach(function (n) { n.setAttribute('data-counting', '1'); if (window.PROTO_countUp) window.PROTO_countUp(n); });
        }
        if (u.s >= 1) {
          u.el.style.opacity = ''; u.el.style.translate = ''; u.el.style.willChange = '';
          return false;
        }
        u.shift = (1 - u.s) * TUNE.scrubRise;
        u.el.style.opacity = u.s.toFixed(3);
        u.el.style.translate = '0 ' + u.shift.toFixed(1) + 'px';
        if (u.s !== u.peak) moving = true;
        return true;
      });
    }
    if (moving) ask(); else lastTick = 0;
  }
  function ask() { if (!tick) tick = requestAnimationFrame(drive); }
  if (PROTO.scrub && !reduced()) {
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    window.addEventListener('load', ask);
    ask();
  }

  /* ---- The comparison control (prototype only). ---- */
  var MODES = [['plain', 'Plain'], ['current', 'Current'], ['ref', 'Like the reference'], ['ease', 'Eased wheel'], ['both', 'Both']];
  var NOTES = {
    plain: 'Normal scrolling, nothing pinned or slowed. Timed reveals as before.',
    current: 'Live site: speed cap, "Slow down" pill, hard holds.',
    ref: 'Normal scrolling. Blocks rise with the scroll; holds slow to ' + Math.round(TUNE.holdSpeed * 100) + '% speed. No cap.',
    ease: 'Wheel and trackpad are eased. No cap; holds as on the live site.',
    both: 'Blocks rise with the scroll, soft holds, and an eased wheel. No cap.'
  };
  var css = document.createElement('style');
  css.textContent =
    '#proto{position:fixed;left:12px;bottom:12px;z-index:9999;width:268px;padding:10px 12px;border-radius:10px;' +
    'background:#161514;color:#F4F2EC;font:12px/1.4 system-ui,sans-serif;box-shadow:0 4px 24px rgba(0,0,0,.35);border:1px solid rgba(244,242,236,.25)}' +
    '#proto b{display:block;margin-bottom:6px;font-weight:600}' +
    '#proto .row{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}' +
    '#proto button{font:inherit;color:inherit;background:transparent;border:1px solid rgba(244,242,236,.4);border-radius:6px;padding:4px 7px;cursor:pointer}' +
    '#proto button[aria-pressed="true"]{background:#9DBDF8;color:#161514;border-color:#9DBDF8}' +
    '#proto p{margin:0;opacity:.8}#proto .x{position:absolute;top:6px;right:8px;border:0;padding:2px 4px;opacity:.7}' +
    '#proto.min{width:auto;padding:4px 6px}#proto.min .x{position:static;opacity:1}#proto.min .row,#proto.min p,#proto.min b{display:none}';
  document.head.appendChild(css);
  var box = document.createElement('div');
  box.id = 'proto';
  var h = '<b>Scroll prototype</b><button class="x" type="button" aria-label="Hide or show this panel">–</button><div class="row" id="proto-modes">';
  MODES.forEach(function (m) { h += '<button type="button" data-mode="' + m[0] + '" aria-pressed="' + (PROTO.mode === m[0]) + '">' + m[1] + '</button>'; });
  h += '</div>';
  if (PROTO.ease) {
    h += '<div class="row" id="proto-str">';
    ['light', 'medium', 'heavy'].forEach(function (s) { h += '<button type="button" data-str="' + s + '" aria-pressed="' + (strength === s) + '">' + s.charAt(0).toUpperCase() + s.slice(1) + '</button>'; });
    h += '</div>';
  }
  h += '<p id="proto-note"></p>';
  box.innerHTML = h;
  document.body.appendChild(box);
  var note = box.querySelector('#proto-note');
  function say() {
    var t = NOTES[PROTO.mode] || '';
    if (PROTO.ease) t += ' Ease ' + TUNE.ease[strength].ease + ' ms, wheel ×' + TUNE.ease[strength].wheel + '.';
    if (reduced() && !PROTO.current && !PROTO.plain) t = 'Reduce Motion is on, so scrolling is left as the browser does it.';
    note.textContent = t;
  }
  say();
  box.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.classList.contains('x')) { box.classList.toggle('min'); b.textContent = box.classList.contains('min') ? 'Scroll prototype +' : '–'; return; }
    if (b.hasAttribute('data-mode')) {
      try { localStorage.setItem('proto-scroll2', b.getAttribute('data-mode')); } catch (err) {}
      // A fresh load, so the play-once animations can be watched again from the top.
      location.href = location.pathname;
      return;
    }
    if (b.hasAttribute('data-str')) {
      strength = b.getAttribute('data-str');
      try { localStorage.setItem('proto-strength', strength); } catch (err) {}
      Array.prototype.forEach.call(box.querySelectorAll('[data-str]'), function (n) { n.setAttribute('aria-pressed', String(n === b)); });
      say();
    }
  });
  window.PROTO_STATE = function () { return { mode: PROTO.mode, strength: strength, scrubsLeft: scrubs.length }; };
})();
