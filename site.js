// Set this to a cal.com or Calendly link to show the "Book a call" button.
var BOOKING_URL = "";

// Motion beats, in milliseconds. Durations live in site.css (:root, --dur-*).
var MOTION = {
  triggerInset: 0.18, // a reveal starts once the element's top is this far above the viewport's bottom edge
  beatRule: 180,      // after a section rule starts, before the next thing
  beatBlock: 150,     // after a heading or block starts, before the next thing
  beatRow: 90,        // between rows and columns that arrive together
  maxLag: 1200,       // nothing waits in the queue longer than this
  countHold: 400,     // a year starts counting this long after its row starts rising
  countDur: 1200,     // how long the count-up runs
  settle: 3400,       // after its delay, an element is returned to plain markup
  fillStart: 0.82,    // About statement starts filling when its top reaches this share of the viewport height
  fillEnd: 0.4        // and is fully inked when its centre reaches this share
};

// Slow scroll. A hard wheel or trackpad flick is held to a calm speed while
// there are animations ahead that have not played yet. Touch, keyboard, the
// scrollbar and link jumps are never slowed, and nothing is slowed while the
// Murmur section is on screen: its tour (tour.js) follows the scroll directly. Set SLOW_SCROLL to false to turn
// the whole thing off (the governor, the short holds and the "Slow down" pill).
var SLOW_SCROLL = true;
var SLOW_SCROLL_CAP = 1.5;        // fastest governed scroll, in viewport heights per second
var SLOW_SCROLL_HOLD_CAP = 0.45;  // and while a held section is still playing

(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var fineMq = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  function reduced() { return !!(reduceMq && reduceMq.matches); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  /* ---- Theme: light or dark.
     The inline script in <head> has already set data-theme before first paint
     (saved choice, otherwise the system setting). Here: the toggle, the saved
     choice, following the system while nothing is saved, and pinning the
     screenshots to the theme on the page rather than the system's. ---- */
  var THEME_KEY = 'theme';
  var THEME_COLOR = { light: '#FDFDFC', dark: '#161514' };
  var darkMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var themeBtn = document.getElementById('theme-btn');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var themeListeners = [];
  var switchTimer = 0;
  function savedTheme() {
    var t = null;
    try { t = localStorage.getItem(THEME_KEY); } catch (e) {}
    return t === 'dark' || t === 'light' ? t : null;
  }
  function currentTheme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function syncTheme() {
    var t = currentTheme();
    if (themeMeta) themeMeta.setAttribute('content', THEME_COLOR[t]);
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    each(document.querySelectorAll('source[data-theme-src]'), function (src) {
      src.media = src.getAttribute('data-theme-src') === t ? 'all' : 'not all';
    });
    themeListeners.forEach(function (fn) { fn(t); });
  }
  function setTheme(t, animate) {
    if (t === currentTheme()) { syncTheme(); return; }
    var apply = function () { root.setAttribute('data-theme', t); syncTheme(); };
    if (!animate || reduced()) { apply(); return; }
    if (document.startViewTransition) { document.startViewTransition(apply); return; }
    root.classList.add('theme-switching');
    void root.offsetWidth;
    apply();
    clearTimeout(switchTimer);
    switchTimer = setTimeout(function () { root.classList.remove('theme-switching'); }, 360);
  }
  syncTheme();
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var t = currentTheme() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
      setTheme(t, true);
    });
  }
  if (darkMq) {
    var onSystemTheme = function (e) { if (!savedTheme()) setTheme(e.matches ? 'dark' : 'light', true); };
    if (darkMq.addEventListener) darkMq.addEventListener('change', onSystemTheme);
    else if (darkMq.addListener) darkMq.addListener(onSystemTheme);
  }
  // Another tab changed the choice.
  window.addEventListener('storage', function (e) {
    if (e.key !== THEME_KEY) return;
    setTheme(savedTheme() || (darkMq && darkMq.matches ? 'dark' : 'light'), false);
  });

  /* ---- Book a call: hidden until a link exists ---- */
  var book = document.getElementById('book-call');
  if (book && BOOKING_URL) {
    book.href = BOOKING_URL;
    book.hidden = false;
  }

  /* ---- Copy email ---- */
  var copyBtn = document.getElementById('copy-email');
  var copyLabel = document.getElementById('copy-label');
  var copyStatus = document.getElementById('copy-status');
  var copyTimer = 0;
  function copyDone(ok) {
    copyLabel.textContent = ok ? 'Copied' : 'Copy failed';
    copyStatus.textContent = ok ? 'Email address copied.' : 'Could not copy. The address is ' + copyBtn.getAttribute('data-email');
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () {
      copyLabel.textContent = 'Copy email';
      copyStatus.textContent = '';
    }, 2000);
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-email');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { copyDone(true); },
          function () { copyDone(legacyCopy(text)); }
        );
      } else {
        copyDone(legacyCopy(text));
      }
    });
  }

  /* ---- Nav: condense after scroll. The bar sits in a fixed-height sticky
     slot, so condensing never changes layout or scroll height. ---- */
  var nav = document.getElementById('nav');
  var navOn = false;
  var navTick = false;
  function updateNav() {
    navTick = false;
    var y = window.pageYOffset || root.scrollTop || 0;
    // Hysteresis: condense past 48px, expand only once back under 24px.
    if (!navOn && y > 48) { navOn = true; nav.classList.add('is-condensed'); }
    else if (navOn && y < 24) { navOn = false; nav.classList.remove('is-condensed'); }
  }
  window.addEventListener('scroll', function () {
    if (!navTick) { navTick = true; requestAnimationFrame(updateNav); }
  }, { passive: true });
  updateNav();

  /* ---- Mobile menu ---- */
  var menuBtn = document.getElementById('menu-btn');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener('resize', function () {
      if (!menu.hidden && window.innerWidth >= 900) setMenu(false);
    });
  }

  /* ---- Count-up for the leadership years ---- */
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(end)) return;
    if (reduced()) { el.textContent = String(end); return; }
    var start = end - 36;
    var dur = MOTION.countDur;
    var t0 = null;
    function frame(t) {
      if (el.getAttribute('data-counting') !== '1') return; // snapped to its end value meanwhile
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = String(Math.round(start + (end - start) * e));
      if (p < 1) requestAnimationFrame(frame); else el.removeAttribute('data-counting');
    }
    requestAnimationFrame(frame);
  }
  function countReset(el) {
    el.removeAttribute('data-counting');
    el.textContent = el.getAttribute('data-count');
  }

  /* ---- Where the two side phones sit.
     From 1024px they stand either side of the live phone, their captions in
     the bar below. Narrower than that there is no room for three, so they
     move into a row of two under the demo, each with its caption. ---- */
  var sideL = document.getElementById('side-left');
  var sideR = document.getElementById('side-right');
  var wideMq = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : null;
  var placeSides = function () {};
  (function () {
    var phonesEl = document.querySelector('.phones');
    var clip = phonesEl ? phonesEl.querySelector('.phone-clip') : null;
    var bar = document.getElementById('phone-bar');
    var mid = bar ? bar.querySelector('.demo-mid') : null;
    var barL = document.getElementById('seq-bar-left'), barR = document.getElementById('seq-bar-right');
    var row = document.getElementById('seq-row');
    var colL = document.getElementById('seq-col-left'), colR = document.getElementById('seq-col-right');
    if (!(sideL && sideR && clip && mid && barL && barR && row && colL && colR)) return;
    placeSides = function () {
      if (!wideMq || wideMq.matches) {
        if (sideL.parentNode !== phonesEl) {
          phonesEl.insertBefore(sideL, clip);
          phonesEl.appendChild(sideR);
          bar.insertBefore(barL, mid);
          bar.appendChild(barR);
        }
        row.hidden = true;
      } else {
        if (sideL.parentNode !== colL) {
          colL.appendChild(sideL); colL.appendChild(barL);
          colR.appendChild(sideR); colR.appendChild(barR);
        }
        row.hidden = false;
      }
    };
    placeSides();
    window.addEventListener('resize', placeSides);
    if (wideMq) {
      if (wideMq.addEventListener) wideMq.addEventListener('change', placeSides);
      else if (wideMq.addListener) wideMq.addListener(placeSides);
    }
  })();


  /* ---- Short holds. A few sections stay put for a little extra scrolling
     while their animation plays: plain position: sticky inside a wrapper that
     is a bit taller than its content, so nothing about scrolling is taken
     over. The animation follows the scroll through the hold as well as the
     clock, whichever is further on, so a fast scroller still passes through
     its start, middle and end. Not in short windows, not when the block is too
     tall to fit, not under reduced motion. ---- */
  var holds = [];
  var revealWithin = function () {};
  var pendingReveals = function () { return 0; };
  var WAVE_TOTAL = 2700;   // the waveform, the gap, three note lines and the caption
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function holdFor(el) {
    for (var i = 0; i < holds.length; i++) if (holds[i].on && !holds[i].done && holds[i].pin.contains(el)) return holds[i];
    return null;
  }
  function holdProgress(h) {
    var room = h.wrap.offsetHeight - h.pin.offsetHeight;
    if (!h.on || room <= 0) return null;
    return (h.top() - h.wrap.getBoundingClientRect().top) / room;   // < 0 before it sticks, > 1 after it lets go
  }
  var holdRaf = 0;
  function driveHolds() {
    holdRaf = 0;
    var now = performance.now(), busy = false;
    holds.forEach(function (h) {
      if (h.done) return;
      var raw = holdProgress(h);
      if (raw === null) return;
      var p = clamp01(raw);
      if (raw >= 0 && !h.stuck) { h.stuck = true; revealWithin(h.pin); }
      if (h.wave) {
        var wp = Math.max(p, clamp01((now - h.wave.t0) / WAVE_TOTAL));
        h.wave.el.style.setProperty('--delay', '-' + Math.round(wp * WAVE_TOTAL) + 'ms');
        if (wp >= 1) { h.wave.end(); h.wave = null; } else busy = true;
      }
      if (h.counts) {
        h.counts = h.counts.filter(function (c) {
          if (c.el.getAttribute('data-counting') !== 'hold') return false;
          var cp = Math.max(p, clamp01((now - c.t0) / MOTION.countDur));
          var e = cp >= 1 ? 1 : 1 - Math.pow(2, -10 * cp);
          c.el.textContent = String(Math.round(c.end - 36 * (1 - e)));
          if (cp >= 1) { c.el.removeAttribute('data-counting'); return false; }
          busy = true;
          return true;
        });
      }
      if (h.isDone ? h.isDone(raw) : (raw >= 1 && !h.wave && !(h.counts && h.counts.length))) h.done = true;
    });
    if (busy) holdRaf = requestAnimationFrame(driveHolds);
  }
  function askHolds() { if (!holdRaf) holdRaf = requestAnimationFrame(driveHolds); }
  function unfinishedHold() {
    for (var i = 0; i < holds.length; i++) {
      var h = holds[i];
      if (h.done || !h.on) continue;
      var raw = holdProgress(h);
      if (raw !== null && raw > -0.02 && raw < 1) return h;
    }
    return null;
  }
  function holdsLeft() {
    for (var i = 0; i < holds.length; i++) if (holds[i].on && !holds[i].done) return true;
    return false;
  }
  (function () {
    if (!SLOW_SCROLL || !('IntersectionObserver' in window)) return;
    var made = [];
    var size = function () {
      var vh = window.innerHeight || root.clientHeight;
      var navH = nav ? nav.offsetHeight : 64;
      var wide = window.innerWidth >= 768;
      made.forEach(function (h) {
        var ht = h.pin.offsetHeight;
        var fits = !reduced() && vh >= 600 && ht > 0 && ht <= vh - navH - 48;
        h.on = fits;
        h.wrap.classList.toggle('is-held', fits);
        if (!fits) return;
        var top = Math.max(navH + 16, Math.round((vh - ht) / 2));
        h.topPx = top;
        h.pin.style.setProperty('--hold-top', top + 'px');
        h.wrap.style.setProperty('--hold-len', Math.round(vh * (wide ? h.share[0] : h.share[1])) + 'px');
      });
    };
    var add = function (el, share) {
      if (!el || !el.parentNode) return;
      var wrap = document.createElement('div');
      wrap.className = 'hold';
      el.parentNode.insertBefore(wrap, el);
      wrap.appendChild(el);
      el.classList.add('hold-pin');
      var h = { wrap: wrap, pin: el, share: share, on: false, done: false, stuck: false, topPx: 0, top: function () { return h.topPx; } };
      made.push(h);
      holds.push(h);
      return h;
    };
    add(document.querySelector('#leadership > .split'), [0.5, 0.3]);
    var ah = add(document.querySelector('#about > .split'), [0.6, 0.3]);
    if (ah) ah.fill = true;
    size();
    window.addEventListener('resize', function () { size(); askHolds(); });
    if (reduceMq) {
      var onRm = function () { size(); };
      if (reduceMq.addEventListener) reduceMq.addEventListener('change', onRm);
      else if (reduceMq.addListener) reduceMq.addListener(onRm);
    }
    window.addEventListener('scroll', askHolds, { passive: true });
    window.addEventListener('load', function () { size(); askHolds(); });
  })();


  /* ---- Slow scroll: the governor and the "Slow down" pill.
     Only wheel and trackpad input is governed, only going down, only into a
     part of the page not reached before, and only while something there has
     not played yet. A hard flick is spread out at a calm top speed with a soft
     landing. Everything else is the browser's own scrolling: touch, keyboard,
     the scrollbar, link jumps, find-in-page, zoom, scrolling back up, and
     scrolling down again through what has been seen. ---- */
  var tryMeShowing = function () { return false; };
  (function () {
    if (!SLOW_SCROLL) return;
    // Never in the Murmur section: the tour there is driven by the scroll
    // itself, and the demos want an unhindered wheel.
    var murmurEl = document.getElementById('murmur');
    var inMurmur = function () {
      if (!murmurEl) return false;
      var r = murmurEl.getBoundingClientRect();
      return r.top < (window.innerHeight || root.clientHeight) && r.bottom > 0;
    };
    var maxSeen = window.pageYOffset || 0;
    var backlog = 0, gy = 0, raf = 0, lastT = 0, clampHits = [];
    var somethingAhead = function () { return pendingReveals() > 0 || holdsLeft(); };
    var canScrollInside = function (node) {
      while (node && node !== document.body && node !== root && node.nodeType === 1) {
        var cs = window.getComputedStyle(node);
        if (/(auto|scroll)/.test(cs.overflowY) && node.scrollHeight > node.clientHeight + 1) return true;
        node = node.parentNode;
      }
      return false;
    };
    var jump = function (y) {
      try { window.scrollTo({ top: y, left: window.pageXOffset || 0, behavior: 'instant' }); }
      catch (e) { window.scrollTo(window.pageXOffset || 0, y); }
    };
    var stop = function () { backlog = 0; if (raf) { cancelAnimationFrame(raf); raf = 0; } };
    var frame = function (t) {
      raf = 0;
      var dt = Math.min(50, Math.max(1, t - lastT));
      lastT = t;
      var y = window.pageYOffset || root.scrollTop || 0;
      if (Math.abs(y - gy) > 3 || inMurmur()) { stop(); return; }   // something else moved the page, or the Murmur section has arrived: step aside
      var vh = window.innerHeight || root.clientHeight;
      var cap = (unfinishedHold() ? SLOW_SCROLL_HOLD_CAP : SLOW_SCROLL_CAP) * vh * dt / 1000;
      var step = Math.min(backlog, cap, Math.max(0.6, backlog * (1 - Math.exp(-dt / 110))));
      var maxY = Math.max(root.scrollHeight, document.body.scrollHeight) - vh;
      gy = Math.min(maxY, gy + step);
      backlog -= step;
      jump(gy);
      gy = Math.abs((window.pageYOffset || 0) - gy) < 1.5 ? gy : (window.pageYOffset || 0);
      if (backlog > 0.5 && gy < maxY - 0.5) raf = requestAnimationFrame(frame); else backlog = 0;
    };
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || root.scrollTop || 0;
      if (y > maxSeen) maxSeen = y;
      watchSpeed(y);
    }, { passive: true });
    window.addEventListener('wheel', function (e) {
      if (reduced() || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 18; else if (e.deltaMode === 2) dy *= (window.innerHeight || 800);
      if (dy <= 0 || Math.abs(e.deltaX) > Math.abs(dy)) { if (backlog) stop(); return; }
      if (inMurmur()) { if (backlog) stop(); return; }
      var y = window.pageYOffset || root.scrollTop || 0;
      var vh = window.innerHeight || root.clientHeight;
      var maxY = Math.max(root.scrollHeight, document.body.scrollHeight) - vh;
      if (y >= maxY - 1) return;
      if (!backlog && (y < maxSeen - 8 || !somethingAhead())) return;   // seen before, or nothing left to play
      if (canScrollInside(e.target)) return;
      e.preventDefault();
      if (!backlog) { gy = y; lastT = performance.now(); }
      backlog += dy;
      var most = vh * 0.9;
      if (backlog > most) {
        backlog = most;
        var now = performance.now();
        clampHits.push(now);
        while (clampHits.length && now - clampHits[0] > 500) clampHits.shift();
        if (clampHits.length >= 6) { clampHits.length = 0; slowDown(); }
      }
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: false });
    window.addEventListener('keydown', function (e) {
      if (backlog && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/.test(e.key)) stop();
    });
    document.addEventListener('click', function (e) {
      if (backlog && e.target.closest && e.target.closest('a[href^="#"]')) stop();
    }, true);
    window.addEventListener('touchstart', function () { if (backlog) stop(); }, { passive: true });

    /* The pill. Shown when someone is racing down past things that have not
       played: on a wheel, when the governor has been holding a flick back; on
       touch, when the page itself is moving fast. Twice a visit at most. */
    var SLOW = { speed: 2.6, forMs: 160, stay: 2500, gap: 8000, most: 2 };
    var pill = null, said = false, shown = 0, lastShown = -1e9, fastSince = 0, lastY = maxSeen, lastAt = performance.now(), pillTimer = 0;
    try { shown = parseInt(sessionStorage.getItem('slow-hints'), 10) || 0; } catch (e) {}
    function overlaps(a, b) { return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom); }
    function slowDown() {
      var now = performance.now();
      if (reduced() || shown >= SLOW.most || now - lastShown < SLOW.gap || tryMeShowing() || inMurmur() || !somethingAhead()) return;
      if (!pill) {
        pill = document.createElement('div');
        pill.className = 'slow-pill';
        pill.setAttribute('aria-hidden', 'true');
        pill.innerHTML = '<b>Slow down</b>There’s more to see';
        document.body.appendChild(pill);
        void pill.offsetWidth;
      }
      // Never over the demo's own controls.
      var pr = pill.getBoundingClientRect(), hit = false;
      each(document.querySelectorAll('#phone-bar, #mac-bar, .demo-tools, .seq-bar'), function (n) {
        var r = n.getBoundingClientRect();
        if (r.width && overlaps(pr, r)) hit = true;
      });
      if (hit) return;
      shown += 1;
      lastShown = now;
      try { sessionStorage.setItem('slow-hints', String(shown)); } catch (e) {}
      pill.classList.add('on');
      clearTimeout(pillTimer);
      pillTimer = setTimeout(function () { pill.classList.remove('on'); }, SLOW.stay);
      if (!said) {
        said = true;
        var live = document.createElement('div');
        live.className = 'sr-only';
        live.setAttribute('role', 'status');
        live.setAttribute('aria-live', 'polite');
        document.body.appendChild(live);
        setTimeout(function () { live.textContent = 'Slow down. There’s more to see.'; }, 60);
      }
    }
    function watchSpeed(y) {
      var now = performance.now();
      var dt = now - lastAt, dy = y - lastY;
      lastAt = now; lastY = y;
      if (backlog || dt <= 0 || dt > 120) { fastSince = 0; return; }      // governed, or not a continuous scroll (a jump)
      var vh = window.innerHeight || root.clientHeight;
      var fast = dy > 0 && y >= maxSeen - 2 && (dy / dt) * 1000 > SLOW.speed * vh && dy < vh * 0.5;
      if (!fast) { fastSince = 0; return; }
      if (!fastSince) fastSince = now;
      else if (now - fastSince >= SLOW.forMs) { fastSince = 0; slowDown(); }
    }
  })();

  /* ---- Play-once reveals.
     Units: each [data-reveal] element, and each child of a [data-reveal-group].
     Only units that start fully below the fold are hidden. A unit plays once its
     top is MOTION.triggerInset of the viewport above the bottom edge, so it
     moves where the eye already is. Units of one section that arrive together
     queue up (rule, heading, rows) instead of all starting at once. Anything
     scrolled past before it could play is simply shown. ---- */
  var units = [];
  each(document.querySelectorAll('[data-reveal], [data-reveal-group]'), function (el) {
    if (el.hasAttribute('data-reveal-group')) {
      each(el.children, function (child) {
        // The centre phone rises inside its clip, so the clip's rule stays put.
        if (child.classList.contains('phone-clip')) {
          each(child.children, function (inner) { units.push({ el: inner, kind: 'rise', beat: MOTION.beatRow }); });
        } else {
          units.push({ el: child, kind: 'rise', beat: MOTION.beatRow });
        }
      });
    } else {
      var kind = el.getAttribute('data-reveal') || 'rise';
      units.push({ el: el, kind: kind, beat: kind === 'rule' ? MOTION.beatRule : MOTION.beatBlock });
    }
  });

  if ('IntersectionObserver' in window && units.length) {
    var vh = window.innerHeight || root.clientHeight;
    var pending = [];
    var queues = [];   // one clock per section: { host, nextAt }
    var byEl = function (el) {
      for (var i = 0; i < pending.length; i++) if (pending[i].el === el) return pending[i];
      return null;
    };
    var drop = function (u) {
      var i = pending.indexOf(u);
      if (i > -1) pending.splice(i, 1);
      io.unobserve(u.el);
    };
    var clockFor = function (el) {
      var host = el.closest ? (el.closest('section, footer') || document.body) : document.body;
      for (var i = 0; i < queues.length; i++) if (queues[i].host === host) return queues[i];
      var q = { host: host, nextAt: 0 };
      queues.push(q);
      return q;
    };
    var settle = function (u) {
      u.el.classList.remove('pre');
      u.el.classList.remove('in');
      u.el.style.removeProperty('--delay');
    };
    // Shown at once, no animation: used when the reader has already scrolled past.
    var snap = function (u) {
      drop(u);
      settle(u);
      u.el.classList.remove('scrub');
      each(u.el.querySelectorAll('[data-count]'), countReset);
    };
    var play = function (u, now) {
      drop(u);
      var q = clockFor(u.el);
      var delay = Math.max(0, Math.min(q.nextAt - now, MOTION.maxLag));
      q.nextAt = now + delay + u.beat;
      if (reduced()) delay = Math.min(delay, 300);
      u.el.style.setProperty('--delay', Math.round(delay) + 'ms');
      var held = reduced() ? null : holdFor(u.el);
      each(u.el.querySelectorAll('[data-count]'), function (n) {
        if (reduced()) return;
        var end = parseInt(n.getAttribute('data-count'), 10);
        if (isNaN(end)) return;
        n.textContent = String(end - 36);
        if (held) {
          // In a hold: the count follows the scroll as well as the clock.
          n.setAttribute('data-counting', 'hold');
          (held.counts = held.counts || []).push({ el: n, end: end, t0: now + delay + MOTION.countHold });
          askHolds();
          return;
        }
        n.setAttribute('data-counting', '1');
        setTimeout(function () { if (n.getAttribute('data-counting') === '1') countUp(n); }, delay + MOTION.countHold);
      });
      if (held && u.kind === 'wave') {
        // In a hold: the drawing is paused and moved along by hand.
        u.el.style.setProperty('--delay', '0ms');
        u.el.classList.add('scrub');
        void u.el.offsetWidth;
        u.el.classList.add('in');
        held.wave = { el: u.el, t0: now + delay, end: function () { u.el.classList.remove('scrub'); settle(u); } };
        askHolds();
        return;
      }
      // Force the hidden state to be committed before switching to the played one.
      void u.el.offsetWidth;
      u.el.classList.add('in');
      setTimeout(function () { settle(u); }, delay + MOTION.settle);
    };
    pendingReveals = function () { return pending.length; };
    // A held block sits in the middle of the screen: its lower parts may be
    // under the trigger line and would wait for the hold to end.
    revealWithin = function (box) {
      var rest = pending.filter(function (u) { return box.contains(u.el); });
      rest.sort(function (a, b) {
        return (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
      });
      var t = performance.now();
      rest.forEach(function (u) { play(u, t); });
    };

    var io = new IntersectionObserver(function (entries) {
      var now = performance.now();
      var hits = [];
      entries.forEach(function (en) {
        var u = byEl(en.target);
        if (!u) return;
        if (en.isIntersecting) hits.push(u);
        else if (en.boundingClientRect.bottom <= 0) snap(u);
      });
      // Document order, so a rule leads its heading and a heading leads its rows.
      hits.sort(function (a, b) {
        return (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
      });
      hits.forEach(function (u) { play(u, now); });
    }, { threshold: 0, rootMargin: '0px 0px -' + Math.round(MOTION.triggerInset * 100) + '% 0px' });

    units.forEach(function (u) {
      // Fully below the fold only: nothing visible at load is ever hidden.
      if (u.el.getBoundingClientRect().top >= vh) {
        u.el.setAttribute('data-rv', u.kind);
        u.el.classList.add('pre');
        pending.push(u);
        io.observe(u.el);
      }
    });

    // A fast flick or a jump (End key, anchor link) can carry an element from
    // below the viewport to above it without the observer ever seeing it.
    var sweepTick = false;
    var sweep = function () {
      sweepTick = false;
      for (var i = pending.length - 1; i >= 0; i--) {
        if (pending[i].el.getBoundingClientRect().bottom <= 0) snap(pending[i]);
      }
      // Some units can never climb to the trigger line: those near the end of
      // the page in a tall window, or everything once the end is reached (or the
      // window holds the whole page). Play those as soon as they are on screen.
      var h = window.innerHeight || root.clientHeight;
      var docH = Math.max(root.scrollHeight, document.body ? document.body.scrollHeight : 0);
      var y = window.pageYOffset || root.scrollTop || 0;
      var left = Math.max(0, docH - h - y);          // scroll distance remaining
      var line = h * (1 - MOTION.triggerInset);      // where the observer fires
      if (pending.length) {
        var rest = pending.filter(function (u) {
          var top = u.el.getBoundingClientRect().top;
          if (top >= h) return false;
          return left <= 4 || (top - left > line - 1 && top < h - 24);
        });
        rest.sort(function (a, b) {
          return (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
        });
        var now = performance.now();
        rest.forEach(function (u) { play(u, now); });
      }
    };
    var onSweep = function () {
      if (pending.length && !sweepTick) { sweepTick = true; requestAnimationFrame(sweep); }
    };
    window.addEventListener('scroll', onSweep, { passive: true });
    window.addEventListener('resize', onSweep);
    window.addEventListener('load', onSweep);
    onSweep();
  }

  /* ---- Scroll-fill on the About statement ---- */
  var fill = document.getElementById('fill');
  if (fill) {
    var words = fill.textContent.trim().split(/\s+/);
    fill.textContent = '';
    words.forEach(function (word, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = word;
      fill.appendChild(s);
      if (i < words.length - 1) fill.appendChild(document.createTextNode(' '));
    });
    var fillWords = fill.querySelectorAll('.w');
    var fillTick = false;
    var updateFill = function () {
      fillTick = false;
      var r = fill.getBoundingClientRect();
      var h = window.innerHeight || root.clientHeight;
      // Starts once the statement is properly in view and finishes as its centre
      // reaches the upper-middle of the viewport.
      var p = (h * MOTION.fillStart - r.top) / (h * (MOTION.fillStart - MOTION.fillEnd) + r.height * 0.5);
      p = Math.max(0, Math.min(1, p));
      // Held: a quarter inks on the way in, the rest as the hold is scrolled.
      var fh = null;
      for (var k = 0; k < holds.length; k++) if (holds[k].fill && holds[k].on) fh = holds[k];
      if (fh) {
        var hp = holdProgress(fh);
        if (hp !== null) p = clamp01(0.25 * p + 0.75 * clamp01(hp / 0.9));
      }
      var on = Math.round(p * fillWords.length);
      for (var i = 0; i < fillWords.length; i++) fillWords[i].classList.toggle('on', i < on);
    };
    var onFillScroll = function () {
      if (!fillTick) { fillTick = true; requestAnimationFrame(updateFill); }
    };
    window.addEventListener('scroll', onFillScroll, { passive: true });
    window.addEventListener('resize', onFillScroll);
    updateFill();
  }

  /* ---- Live demos: the phone and the Mac window.
     Each screen is a screenshot with real buttons laid over the controls drawn
     on it. Boxes are [x, y, width, height] in the screenshot's own points
     (393 x 852 for the phone, 1280 x 800 for the Mac), so they scale with it.
     Every control drawn on a screen gets a button.
     Add ?debug to the address to see the boxes. ---- */
  var VERB = fineMq && fineMq.matches ? 'Click' : 'Tap';
  var DEMO_DEBUG = /[?&]debug\b/.test(location.search);

  /* App overlays are laid out at the screenshot's own 393 x 852 points and
     scaled to the phone, so their measurements read straight off the designs. */
  function fitApp(host) {
    var fit = function () {
      var w = host.clientWidth;
      if (w) host.style.setProperty('--k', ((w + 1) / 393).toFixed(5)); // a hair over, so no edge shows through
    };
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(host);
    window.addEventListener('resize', fit);
    return fit;
  }
  /* The app's own typeface, asked for once, when a phone is near. */
  var appFontState = 0, appFontCbs = [];
  function appFont(cb) {
    if (cb) { if (appFontState === 2) cb(); else appFontCbs.push(cb); }
    if (appFontState) return;
    appFontState = 1;
    var done = function () {
      if (appFontState === 2) return;
      appFontState = 2;
      appFontCbs.splice(0).forEach(function (f) { f(); });
    };
    var fallback = setTimeout(done, 2500);
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@400;500;600;700&display=swap';
    link.addEventListener('error', done);
    link.addEventListener('load', function () {
      if (!(document.fonts && document.fonts.load)) { done(); return; }
      Promise.all([
        document.fonts.load('400 40px "Google Sans Flex"', '23:14'),
        document.fonts.load('500 16px "Google Sans Flex"', 'Marks'),
        document.fonts.load('600 16px "Google Sans Flex"', 'Marked')
      ]).then(function () { clearTimeout(fallback); done(); }, done);
    });
    document.head.appendChild(link);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var BOOKMARK = '<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1.5A1.5 1.5 0 0 1 2.5 0h7A1.5 1.5 0 0 1 11 1.5V14L6 10.5 1 14z" fill="currentColor"/></svg>';

  var BACK = [20.5, 68, 52, 52], MORE = [321.5, 68, 52, 52], SHARE = [259.5, 68, 52, 52];
  var TAB1 = [20.5, 260, 112, 44], TAB2 = [140.5, 260, 113, 44], TAB3 = [261.5, 260, 111, 44];
  var SETBACK = [20.5, 70, 130, 52], WHOLE = [10, 10, 373, 832];

  /* The screens that are still pictures. `r` is the control's own corner
     radius in points, so an outline follows its shape. The Library, Search,
     Folders, New folder and the plain pages are real HTML: murmur-app.js. */
  var PHONE = {
    w: 393, h: 852, iw: 786, ih: 1704, start: 'library',
    screens: {
      recording: {
        src: 'assets/demo-recording.webp', depth: 1, name: 'Recording', hint: '{v} Mark to pin a moment, then Stop.',
        alt: 'Murmur on iPhone: recording a lecture, with a running timer, a waveform, marked moments, and Pause, Mark and Stop buttons',
        hots: [
          { action: 'mark', label: 'Mark this moment', box: [153.5, 654, 88, 88], r: 24, lead: true },
          { action: 'pause', label: 'Pause or resume the recording', box: [38.5, 672, 52, 52], r: 14 },
          { to: 'processing', label: 'Stop recording', box: [303.5, 672, 52, 52], r: 14 },
          { action: 'recMenu', label: 'Recording menu', box: [20.5, 68, 52, 52], r: 14 }
        ]
      },
      processing: {
        src: 'assets/demo-processing.webp', depth: 2, name: 'After you stop', hint: 'The notes are being written. {v} Marks to see yours.',
        alt: 'Murmur on iPhone: a lecture that is saved, transcribed and uploaded, with its notes being written',
        hots: [
          { action: 'lback', label: 'Back', box: BACK, r: 14 },
          { to: 'tmarks', label: 'Marks for this lecture', box: [271, 669, 102, 36], r: 12, lead: true },
          { action: 'menuTh4', label: 'Lecture menu', box: MORE, r: 14 },
          { action: 'readTh4', label: 'Read the whole transcript', box: [20.5, 762, 353, 56], r: 14 }
        ]
      },
      tmarks: {
        src: 'assets/demo-processing.webp', depth: 3, name: 'Your marks', hint: 'Every mark keeps its time. {v} Notes to go back.',
        alt: 'Murmur on iPhone: the marks made during a lecture, listed by time',
        hots: [
          { to: 'processing', label: 'Back', box: BACK, r: 14 },
          { to: 'processing', label: 'Notes', box: TAB1, r: 12, lead: true },
          { action: 'readTh4', label: 'Transcript', box: TAB2, r: 12 },
          { action: 'menuTh4', label: 'Lecture menu', box: MORE, r: 14 }
        ]
      },
      note: {
        src: 'assets/demo-note.webp', depth: 2, name: 'Lecture note', hint: '{v} Transcript or Marks.',
        alt: 'Murmur on iPhone: structured notes for a lecture, with a summary, a marked quote and results',
        hots: [
          { action: 'lback', label: 'Back', box: BACK, r: 14 },
          { to: 'transcript', label: 'Transcript', box: TAB2, r: 12, lead: true },
          { to: 'marks', label: 'Marks', box: TAB3, r: 12 },
          { to: 'transcript', label: 'Go to 27:41 in the transcript', box: [20.5, 489, 353, 140], r: 12 },
          { action: 'exportEig', label: 'Export', box: SHARE, r: 14 },
          { action: 'menuEig', label: 'Lecture menu', box: MORE, r: 14 }
        ]
      },
      transcript: {
        src: 'assets/demo-transcript.webp', depth: 2, name: 'Transcript', hint: '{v} Notes, Marks, or the back arrow.',
        alt: 'Murmur on iPhone: the transcript of a lecture, with a marked passage',
        hots: [
          { action: 'lback', label: 'Back', box: BACK, r: 14 },
          { to: 'note', label: 'Notes', box: TAB1, r: 12, lead: true },
          { to: 'marks', label: 'Marks', box: TAB3, r: 12 },
          { action: 'exportEig', label: 'Export', box: SHARE, r: 14 },
          { action: 'menuEig', label: 'Lecture menu', box: MORE, r: 14 }
        ]
      },
      marks: {
        src: 'assets/demo-note.webp', depth: 2, name: 'Marks', hint: 'One mark, with the quote around it. {v} Notes.',
        alt: 'Murmur on iPhone: the marks made in a lecture, each with the quote around it',
        hots: [
          { action: 'lback', label: 'Back', box: BACK, r: 14 },
          { to: 'note', label: 'Notes', box: TAB1, r: 12, lead: true },
          { to: 'transcript', label: 'Transcript', box: TAB2, r: 12 },
          { to: 'transcript', label: 'Go to 27:41 in the transcript', box: [20, 324, 353, 141], r: 12 },
          { action: 'exportEig', label: 'Export', box: SHARE, r: 14 },
          { action: 'menuEig', label: 'Lecture menu', box: MORE, r: 14 }
        ]
      },
      match: {
        src: 'assets/demo-search-match.webp', depth: 3, name: 'A match in the notes', hint: '{v} the arrows to step through, then Done.',
        alt: 'Murmur on iPhone: a lecture note opened at a search match, with the matching result outlined',
        hots: [
          { action: 'matchBack', label: 'Back to the search', box: BACK, r: 14 },
          { to: 'note', label: 'Done', box: [297.5, 202, 70, 44], r: 12, lead: true },
          { action: 'matchPrev', label: 'Previous match', box: [192.5, 202, 45, 44], r: 12 },
          { action: 'matchNext', label: 'Next match', box: [245, 202, 45, 44], r: 12 },
          { action: 'exportEig', label: 'Export', box: SHARE, r: 14 },
          { action: 'menuEig', label: 'Lecture menu', box: MORE, r: 14 }
        ]
      },
      settings: {
        src: 'assets/demo-settings.webp', depth: 1, name: 'Settings', hint: '{v} any row.',
        alt: 'Murmur on iPhone: settings for privacy, recording, the library and this iPhone',
        hots: [
          { to: 'library', label: 'Back to Lectures', box: SETBACK, r: 14 },
          { to: 'lockset', label: 'Lock Screen and widgets', box: [22.5, 232, 349, 48], r: 12 },
          { action: 'privacy', label: 'How Murmur handles your recordings', box: [22.5, 285, 349, 48], r: 12 },
          { to: 'markset', label: 'Marks', box: [22.5, 385, 349, 48], r: 12 },
          { action: 'model', label: 'Speech model', box: [22.5, 438, 349, 48], r: 12 },
          { to: 'folders', label: 'Folders', box: [22.5, 537, 349, 49], r: 12, lead: true },
          { action: 'server', label: 'Server', box: [22.5, 638, 349, 48], r: 12 },
          { action: 'key', label: 'Device key', box: [22.5, 691, 349, 48], r: 12 }
        ]
      },
      lockset: {
        src: 'assets/demo-lockset.webp', depth: 2, name: 'Lock Screen and widgets', hint: '{v} the switch, or a row under it.',
        alt: 'Murmur on iPhone: the Lock Screen and widgets setting, with a preview of the recording as anyone near the phone sees it',
        hots: [
          { to: 'settings', label: 'Back to Settings', box: [20.5, 70, 126, 52], r: 14, lead: true },
          { to: 'whome', label: 'Home Screen widgets', box: [22.5, 665, 349, 45], r: 12 },
          { to: 'wlock', label: 'Lock Screen widgets', box: [22.5, 713, 349, 45], r: 12 },
          { action: 'standby', label: 'StandBy', box: [22.5, 762, 349, 45], r: 12 }
        ]
      },
      markset: {
        src: 'assets/demo-markset.webp', depth: 2, name: 'Marks setting', hint: '{v} the switch, or Settings to go back.',
        alt: 'Murmur on iPhone: the Marks setting, with a preview of how a mark comes back in the notes',
        hots: [
          { to: 'settings', label: 'Back to Settings', box: [20.5, 70, 126, 52], r: 14, lead: true }
        ]
      },
      whome: {
        src: 'assets/demo-widgets-home.webp', depth: 3, name: 'Home Screen widgets', hint: '{v} a widget, or anywhere else to go back.', bare: true,
        alt: 'Murmur widgets on the Home Screen: a revision widget for Linear Algebra and a recording widget with a Mark button',
        hots: [
          { to: 'lockset', label: 'Back to Lock Screen and widgets', box: WHOLE, r: 46, flat: true },
          { to: 'note', label: 'Open Eigenvalues and eigenvectors', box: [36.5, 149, 157, 104], r: 14 },
          { action: 'libLA', label: 'Linear Algebra lectures', box: [201.5, 149, 157, 104], r: 14 },
          { to: 'note', label: 'Open the practice question’s lecture', box: [36.5, 261, 322, 161], r: 14 },
          { to: 'recording', label: 'Record', box: [306.5, 93, 44, 44], r: 12 },
          { to: 'recording', label: 'Open the recording', box: [28.5, 452, 338, 158], r: 28 },
          { to: 'recording', label: 'Mark', box: [266.5, 468, 84, 126], r: 18 }
        ]
      },
      wlock: {
        src: 'assets/demo-widgets-lock.webp', depth: 3, name: 'Lock Screen widgets', hint: '{v} a widget, or anywhere else to go back.', bare: true,
        alt: 'Murmur widgets on the Lock Screen: a record button, the lecture being written up, and a count of notes that are ready',
        hots: [
          { to: 'lockset', label: 'Back to Lock Screen and widgets', box: WHOLE, r: 46, flat: true },
          { to: 'recording', label: 'Record', box: [33.5, 210, 72, 72], r: 36 },
          { to: 'processing', label: 'Open Thermodynamics 4', box: [117.5, 210, 160, 72], r: 14 },
          { to: 'library', label: 'Open the library', box: [289.5, 210, 72, 72], r: 36 }
        ]
      }
    }
  };

  var MAC = {
    w: 1280, h: 800, iw: 1600, ih: 1000, start: 'library',
    screens: {
      library: {
        src: 'assets/mac-library.webp', srcDark: 'assets/mac-library-dark.webp', depth: 0, name: 'Library on Mac', hint: '{v} Integration by parts.',
        alt: 'Murmur on Mac: the lecture library, with folders in a sidebar and a grid of lecture cards',
        hots: [
          { to: 'note', label: 'Open Integration by parts', box: [264, 270, 241, 124], lead: true },
          { to: 'note', label: 'Calculus folder', box: [13, 222, 208, 34] }
        ]
      },
      note: {
        src: 'assets/mac-note.webp', srcDark: 'assets/mac-note-dark.webp', depth: 1, name: 'Lecture note on Mac', hint: '{v} All lectures to go back.',
        alt: 'Murmur on Mac: a lecture note with folders in a sidebar and a summary, outline and results',
        hots: [
          { to: 'library', label: 'All lectures', box: [13, 102, 208, 35], lead: true }
        ]
      }
    }
  };

  function sessionFlag(key, set) {
    try {
      if (set) sessionStorage.setItem(key, '1');
      return sessionStorage.getItem(key) === '1';
    } catch (e) { return false; }
  }

  /* ---- "This demo is interactive": a small note that sits just above a live
     demo, in the gap over it, so it never covers a control. It arrives when
     the demo comes into view, stays long enough to read, and goes on the first
     use of the demo, on its own close button, or when its time is up. Once a
     visit for each demo; if it was scrolled away before it could be read it
     gets one more go. The words are put in as it shows, so a screen reader
     announces them politely. ---- */
  var NOTE = { settle: 400, stay: 9000, read: 1500, lead: 1600 };
  function makeNote(o) {
    var host = o.host, anchor = o.anchor;
    if (!host || !anchor) return null;
    var done = sessionFlag(o.key);
    var box = document.createElement('div');
    box.className = 'demo-note';
    var text = document.createElement('p');
    text.className = 'demo-note-text';
    text.setAttribute('role', 'status');
    text.setAttribute('aria-live', 'polite');
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'demo-note-x';
    x.setAttribute('aria-label', 'Dismiss this note');
    x.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';
    box.appendChild(text);
    box.appendChild(x);
    host.insertBefore(box, host.firstChild);

    var on = false, shownAt = 0, again = true, waitId = 0, stayId = 0, clearId = 0, held = false, tick = false;
    var finish = function () {
      done = true;
      sessionFlag(o.key, true);
    };
    var hide = function () {
      clearTimeout(stayId);
      stayId = 0;
      if (!on) return;
      var hadFocus = box.contains(document.activeElement);
      on = false;
      box.classList.remove('on');
      clearId = setTimeout(function () { text.textContent = ''; }, 600);
      if (hadFocus && o.returnTo && !o.returnTo.hidden && o.returnTo.offsetParent) o.returnTo.focus({ preventScroll: true });
    };
    var dismiss = function () {
      clearTimeout(waitId);
      waitId = 0;
      finish();
      hide();
    };
    var arm = function () {
      clearTimeout(stayId);
      stayId = setTimeout(function () {
        if (held) { arm(); return; }
        dismiss();
      }, NOTE.stay);
    };
    var inView = function () {
      if (o.live && !o.live()) return false;
      var rv = anchor.closest('.pre');
      if (rv && !rv.classList.contains('in')) return false;
      var h = window.innerHeight || root.clientHeight;
      var r = anchor.getBoundingClientRect();
      var navH = nav ? nav.offsetHeight : 64;
      // Its own slot must be clear of the nav, and enough of the demo on screen to act on.
      return r.height > 0 && r.top - 56 > navH + 4 && r.top + Math.min(200, r.height * 0.3) < h;
    };
    var show = function () {
      waitId = 0;
      if (done || on || !inView() || (o.used && o.used())) return;
      clearTimeout(clearId);
      text.innerHTML = '<b>' + o.title() + '</b> <span>' + VERB + ' around the app</span>';
      on = true;
      shownAt = performance.now();
      sessionFlag(o.key + '-seen', true);
      void box.offsetWidth;
      box.classList.add('on');
      arm();
    };
    var check = function () {
      tick = false;
      if (done) return;
      if (o.used && o.used()) { dismiss(); return; }
      var see = inView();
      if (on) {
        if (see) return;
        // Scrolled away. If there was no time to read it, it may come back once.
        if (again && performance.now() - shownAt < NOTE.read) again = false;
        else finish();
        hide();
        return;
      }
      if (!see) { clearTimeout(waitId); waitId = 0; return; }
      if (!waitId) waitId = setTimeout(show, NOTE.settle);
    };
    var ask = function () {
      if (tick || done) return;
      tick = true;
      requestAnimationFrame(check);
    };
    x.addEventListener('click', dismiss);
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') dismiss(); });
    box.addEventListener('pointerenter', function () { held = true; });
    box.addEventListener('pointerleave', function () { held = false; });
    box.addEventListener('focusin', function () { held = true; });
    box.addEventListener('focusout', function () { held = false; });
    // Any use of the demo, or of the buttons under it, and the note has done its job.
    (o.uses || [anchor]).forEach(function (n) {
      if (!n) return;
      n.addEventListener('pointerdown', dismiss, true);
      n.addEventListener('keydown', function (e) { if (e.key !== 'Tab' && e.key !== 'Shift') dismiss(); }, true);
      n.addEventListener('click', dismiss, true);
    });
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    window.addEventListener('load', ask);
    /* A reveal can finish without a scroll: look again for a while. */
    var looks = 0, lookId = setInterval(function () {
      looks += 1;
      if (done || looks > 40) { clearInterval(lookId); return; }
      ask();
    }, 500);
    ask();
    return {
      showing: function () { return on; },
      /* How long the phone's "Try me" should hold back so the two arrive in turn. */
      lead: function () {
        if (waitId) return NOTE.settle + NOTE.lead;
        return on ? Math.max(0, NOTE.lead - (performance.now() - shownAt)) : 0;
      },
      dismiss: dismiss
    };
  }

  function makeDemo(el, cfg, capEl, opts) {
    opts = opts || {};
    var wrap = document.createElement('div');
    wrap.className = 'demo-screens';
    var nodes = {};
    var current = cfg.start;
    var api = { el: el, used: false };
    var capName = capEl ? capEl.querySelector('.demo-cap-name') : null;
    var capHint = capEl ? capEl.querySelector('.demo-cap-hint') : null;

    function srcFor(id) {
      var sc = cfg.screens[id];
      return currentTheme() === 'dark' && sc.srcDark ? sc.srcDark : sc.src;
    }
    function pct(n, of) { return (n / of * 100).toFixed(3) + '%'; }
    function build(id) {
      if (nodes[id]) return nodes[id];
      var sc = cfg.screens[id];
      var d = document.createElement('div');
      d.className = 'demo-screen';
      d.setAttribute('data-screen', id);
      var img = null;
      var first = id === cfg.start ? el.querySelector('.demo-first') : null;
      if (first) {
        // The picture in the markup becomes the first screen. Its dark source
        // is dropped: from here the image follows the theme on the page.
        img = first.tagName === 'IMG' ? first : first.querySelector('img');
        each(first.querySelectorAll('source'), function (s) { s.parentNode.removeChild(s); });
        first.classList.remove('demo-first');
        d.appendChild(first);
        if (sc.src && img.getAttribute('src') !== srcFor(id)) img.src = srcFor(id);
        if (!sc.src) img = null;
      } else if (sc.src) {
        img = document.createElement('img');
        img.alt = sc.alt;
        img.decoding = 'async';
        img.width = cfg.iw;
        img.height = cfg.ih;
        img.src = srcFor(id);
        d.appendChild(img);
      }
      (sc.hots || []).forEach(function (h) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'hot' + (h.lead ? ' hot--lead' : '') + (h.flat ? ' hot--flat' : '');
        b.style.left = pct(h.box[0], cfg.w);
        b.style.top = pct(h.box[1], cfg.h);
        b.style.width = pct(h.box[2], cfg.w);
        b.style.height = pct(h.box[3], cfg.h);
        if (h.r) b.style.borderRadius = (h.r / cfg.w * 100).toFixed(3) + 'cqw';
        b.setAttribute('aria-label', h.label);
        b.addEventListener('click', function () { act(h); });
        d.appendChild(b);
      });
      if (opts.extra && opts.extra[id]) opts.extra[id](d);
      d.setAttribute('inert', '');
      wrap.appendChild(d);
      nodes[id] = { el: d, img: img };
      return nodes[id];
    }
    function preload(id) {
      (cfg.screens[id].hots || []).forEach(function (h) { if (h.to && cfg.screens[h.to] && cfg.screens[h.to].src) build(h.to); });
    }
    function caption(hint, name) {
      var sc = cfg.screens[current];
      if (capName) capName.textContent = name || sc.name;
      if (capHint) capHint.textContent = (hint || sc.hint).replace('{v}', VERB);
    }
    function focusLead() {
      var n = nodes[current];
      var b = n.el.querySelector('.hot--lead, .tap.lead') || n.el.querySelector('.hot:not(.hot--flat), .tap');
      if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
    }
    function go(id) {
      if (id === current || !cfg.screens[id]) return;
      var keepFocus = el.contains(document.activeElement);
      var from = nodes[current];
      var to = build(id);
      var prev = current;
      var dFrom = cfg.screens[prev].depth, dTo = cfg.screens[id].depth;
      to.el.classList.remove('from-next', 'from-prev');
      if (dTo > dFrom) to.el.classList.add('from-next');
      else if (dTo < dFrom) to.el.classList.add('from-prev');
      void to.el.offsetWidth;
      from.el.classList.remove('is-on', 'cue', 'from-next', 'from-prev');
      to.el.classList.add('is-on', 'cue');
      from.el.setAttribute('inert', '');
      to.el.removeAttribute('inert');
      current = id;
      caption();
      if (opts.onShow) opts.onShow(id, prev);
      if (keepFocus) focusLead();
      setTimeout(function () { preload(id); }, 200);
    }
    function touch() {
      if (api.used) return;
      api.used = true;
      if (opts.onUse) opts.onUse();
    }
    function act(h) {
      touch();
      if (h.action && opts.actions && opts.actions[h.action]) opts.actions[h.action](api);
      if (h.to) go(h.to);
    }
    api.go = go;
    api.caption = caption;
    api.current = function () { return current; };
    api.restart = function () {
      var had = el.contains(document.activeElement) || (opts.restartBtn && document.activeElement === opts.restartBtn);
      if (opts.onRestart) opts.onRestart();
      if (current !== cfg.start) go(cfg.start); else caption();
      if (had) focusLead();
    };
    api.cue = function () {
      var n = nodes[current].el;
      n.classList.remove('cue');
      void n.offsetWidth;
      n.classList.add('cue');
    };
    api.warm = function () { preload(current); };

    var firstNode = build(cfg.start).el;
    firstNode.classList.add('is-on');
    firstNode.removeAttribute('inert');
    el.appendChild(wrap);
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', opts.label || 'Interactive demo');
    if (DEMO_DEBUG) el.classList.add('demo-debug');
    caption();
    // Live only from here on, so the first caption is not read out on load.
    if (capEl) { capEl.setAttribute('aria-live', 'polite'); capEl.setAttribute('aria-atomic', 'true'); }

    el.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (opts.onEscape && opts.onEscape()) { e.preventDefault(); return; }
      if (current !== cfg.start) { e.preventDefault(); api.restart(); focusLead(); }
    });
    // The screens built as HTML carry their own buttons: any of them counts as use.
    el.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.tap, input')) touch();
    });
    if (opts.restartBtn) {
      opts.restartBtn.addEventListener('click', function () {
        api.restart();
        focusLead();
      });
    }
    // Screens with a light and a dark version follow the theme, in place.
    themeListeners.push(function () {
      Object.keys(nodes).forEach(function (id) {
        if (!cfg.screens[id].src) return;
        var want = srcFor(id);
        if (nodes[id].img && cfg.screens[id].src && nodes[id].img.getAttribute('src') !== want) nodes[id].img.src = want;
      });
    });
    return api;
  }

  var phoneEl = document.getElementById('phone-demo');
  var phone = null;
  if (phoneEl) {
    /* Recording: the timer runs on from the screenshot's 23:14, the waveform
       moves, Pause holds both, and Mark adds a chip. All of it is drawn over
       the screenshot in the app's own typeface. */
    var REC_START = 23 * 60 + 14;
    var REC_MARKS = ['12:03', '21:48'];
    var MAX_MARKS = 6;
    var WAVE = [15, 26, 43, 30, 27, 24, 30, 40, 24, 18, 25, 33, 36, 31, 20, 33, 42, 40, 21, 31, 48, 29, 32, 23, 32, 33, 28, 25, 28, 42, 39, 23, 28, 30, 32, 26, 23, 32, 37, 38];
    var recSecs = REC_START;
    var recMarks = REC_MARKS.slice();
    var recTimer = 0, recPaused = false, recStep = 0, recAcc = 0;
    var recEl = null, recTime = null, recCount = null, recList = null, recBars = [];
    var clock = function (s) {
      var m = Math.floor(s / 60), r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    };
    var drawWave = function () {
      recBars.forEach(function (b, i) {
        b.style.height = (WAVE[(i + recStep) % WAVE.length] * 0.25445).toFixed(2) + 'cqw';
      });
    };
    var drawRec = function (fresh) {
      if (!recEl) return;
      recTime.textContent = clock(recSecs);
      recCount.textContent = recMarks.length + (recMarks.length === 1 ? ' mark' : ' marks');
      recList.innerHTML = '';
      recMarks.forEach(function (t, i) {
        var chip = el('span', 'rec-mark' + (fresh && i === recMarks.length - 1 ? ' is-new' : ''));
        chip.innerHTML = BOOKMARK;
        chip.appendChild(document.createTextNode(t));
        recList.appendChild(chip);
      });
      recEl.classList.toggle('is-paused', recPaused);
      drawWave();
    };
    var recReset = function () {
      recSecs = REC_START;
      recMarks = REC_MARKS.slice();
      recPaused = false;
      recStep = 0;
      recAcc = 0;
      drawRec(false);
    };
    var recStop = function () { clearInterval(recTimer); recTimer = 0; };
    var recRun = function () {
      recStop();
      recTimer = setInterval(function () {
        if (recPaused) return;
        recAcc += 110;
        if (!reduced()) { recStep += 1; drawWave(); }
        if (recAcc >= 1000) { recAcc -= 1000; recSecs += 1; if (recTime) recTime.textContent = clock(recSecs); }
      }, 110);
    };

    /* The Marks tab is not a screen in the designs, so it is built here from
       the same parts the note uses: the tab pills and the "You marked this" card. */
    var marksStage = function () {
      var app = el('div', 'app mk');
      var body = el('div', 'mk-body');
      var tabs = el('div', 'mk-tabs');
      var on = el('span', 'on');
      tabs.appendChild(el('span', '', 'Notes'));
      tabs.appendChild(el('span', '', 'Transcript'));
      tabs.appendChild(on);
      var list = el('div', 'mk-list');
      var foot = el('p', 'mk-foot');
      body.appendChild(tabs); body.appendChild(list); body.appendChild(foot);
      app.appendChild(body);
      app.appendChild(el('div', 'mk-home'));
      return {
        el: app,
        render: function (items, note) {
          on.textContent = 'Marks (' + items.length + ')';
          list.innerHTML = '';
          items.forEach(function (it) {
            var card = el('div', 'mk-card');
            var head = el('div', 'mk-h');
            head.innerHTML = BOOKMARK;
            head.appendChild(el('span', '', 'You marked this · ' + it.t));
            card.appendChild(head);
            if (it.q) card.appendChild(el('div', 'mk-q', it.q));
            list.appendChild(card);
          });
          foot.textContent = note || '';
        }
      };
    };
    var tMarks = null, ppPill = null;
    var drawMarksOut = function () {
      if (ppPill) ppPill.textContent = 'Marks (' + recMarks.length + ')';
      if (tMarks) tMarks.render(recMarks.map(function (t) { return { t: t }; }), 'The quote around each mark arrives with the notes.');
    };

    var restartBtn = document.getElementById('phone-restart');
    var showBtn = document.getElementById('phone-show');
    var hint = document.createElement('div');
    hint.className = 'demo-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = '<b>Try me</b><span>' + VERB + ' Record</span>';
    var hintOn = false, hintTimer = 0;
    var hintDone = function () { sessionFlag('demo-used', true); };
    var hideHint = function () {
      clearTimeout(hintTimer);
      hintTimer = 0;
      if (!hintOn) return;
      hintOn = false;
      hint.classList.remove('on', 'bob');
    };

    fitApp(phoneEl);
    var app = window.MurmurApp ? window.MurmurApp({ host: phoneEl, VERB: VERB }) : null;
    if (app) Object.keys(app.screens).forEach(function (id) { PHONE.screens[id] = app.screens[id]; });
    var appExtra = app ? app.extra : {};
    var appActions = app ? app.actions : {};
    phone = makeDemo(phoneEl, PHONE, document.getElementById('phone-cap'), {
      label: 'Murmur on iPhone, an interactive demo',
      restartBtn: restartBtn,
      extra: {
        recording: function (d) {
          recEl = el('div', 'rec');
          recEl.setAttribute('aria-hidden', 'true');
          recTime = el('div', 'rec-timer');
          recCount = el('div', 'rec-count');
          recList = el('div', 'rec-marks');
          var wave = el('div', 'rec-wave');
          WAVE.forEach(function () { var b = el('b'); recBars.push(b); wave.appendChild(b); });
          var pill = el('div', 'rec-pill');
          pill.innerHTML = '<span><i></i>Paused</span>';
          var pause = el('div', 'rec-pause');
          pause.innerHTML = '<span class="rec-pause-tile"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z" fill="currentColor"/></svg></span><span class="rec-pause-label">Resume</span>';
          [recTime, wave, recCount, recList, pill, pause].forEach(function (n) { recEl.appendChild(n); });
          d.insertBefore(recEl, d.querySelector('.hot'));
          if (app) app.recording(d);
          drawRec(false);
          appFont(function () { recEl.classList.add('is-ready'); });
        },
        processing: function (d) {
          var app = el('div', 'app pp');
          app.setAttribute('aria-hidden', 'true');
          ppPill = el('span', 'pp-pill');
          app.appendChild(ppPill);
          d.insertBefore(app, d.querySelector('.hot'));
          drawMarksOut();
        },
        tmarks: function (d) {
          tMarks = marksStage();
          d.insertBefore(tMarks.el, d.querySelector('.hot'));
          drawMarksOut();
        },
        marks: function (d) {
          var m = marksStage();
          m.render([{ t: '27:41', q: '“This exact question, a 2×2 with a repeated root, has been on the paper three years running.”' }]);
          d.insertBefore(m.el, d.querySelector('.hot'));
        },
        library: appExtra.library, search: appExtra.search, lnote: appExtra.lnote, sdetail: appExtra.sdetail,
        folders: appExtra.folders, newfolder: appExtra.newfolder, match: appExtra.match,
        settings: appExtra.settings, lockset: appExtra.lockset, markset: appExtra.markset
      },
      actions: {
        mark: function (demo) {
          if (recMarks.length >= MAX_MARKS) { demo.caption('Six marks is the limit here. {v} Stop.'); return; }
          recMarks.push(clock(recSecs));
          drawRec(true);
          drawMarksOut();
          demo.caption('Marked at ' + clock(recSecs) + '. {v} Stop when done.');
        },
        pause: function (demo) {
          recPaused = !recPaused;
          if (recEl) recEl.classList.toggle('is-paused', recPaused);
          demo.caption(recPaused ? 'Paused at ' + clock(recSecs) + '. {v} Resume to carry on.' : 'Recording again. {v} Mark, or Stop.');
        },
        recMenu: function (demo) {
          appActions.recMenu(demo, function () { recStop(); recReset(); drawMarksOut(); demo.go('library'); });
        },
        lback: appActions.lback, exportEig: appActions.exportEig, menuEig: appActions.menuEig, menuTh4: appActions.menuTh4,
        readTh4: appActions.readTh4, matchPrev: appActions.matchPrev, matchNext: appActions.matchNext, matchBack: appActions.matchBack,
        privacy: appActions.privacy, model: appActions.model, server: appActions.server, key: appActions.key,
        standby: appActions.standby, libLA: appActions.libLA
      },
      onShow: function (id, prev) {
        if (id === 'recording') {
          if (prev === 'library') recReset();
          recRun();
        } else {
          recStop();
        }
        if (id === 'processing' || id === 'tmarks') drawMarksOut();
        phoneEl.classList.toggle('no-clock', !!PHONE.screens[id].bare);
        if (app) app.onShow(id, prev);
      },
      onRestart: function () { recStop(); recReset(); drawMarksOut(); if (app) app.reset(); },
      onEscape: function () { return app ? app.escape() : false; },
      onUse: function () {
        if (restartBtn) restartBtn.hidden = false;
        hintDone();
      }
    });
    phoneEl.appendChild(hint);
    /* The note above the phone. It says the demo is live; "Try me" then points
       at where to start, a beat later, so the two never arrive at once. */
    var phoneNote = makeNote({
      key: 'note-phone',
      host: document.getElementById('demo'),
      anchor: phoneEl,
      uses: [phoneEl, document.getElementById('phone-bar')],
      returnTo: showBtn,
      used: function () { return sessionFlag('demo-used'); },
      title: function () { return 'This demo is interactive'; }
    });
    if (app) {
      app.bind(phone);
      phoneEl.querySelector('.demo-screens').appendChild(app.overlay);
    }
    appFont(function () { phoneEl.classList.add('app-font'); });

    /* The status bar shows the real time, as a phone would. */
    var sbClock = el('div', 'sb-clock');
    sbClock.setAttribute('aria-hidden', 'true');
    var drawClock = function () {
      var d = new Date(), m = d.getMinutes();
      sbClock.textContent = (d.getHours() % 12 || 12) + ':' + (m < 10 ? '0' : '') + m;
    };
    drawClock();
    setInterval(drawClock, 15000);
    phoneEl.querySelector('.demo-screens').appendChild(sbClock);
    appFont(function () { sbClock.classList.add('is-ready'); });

    /* "Show what's tappable": outlines every control, each in its own shape.
       They stay until the reader uses the phone, or presses the button again. */
    if (showBtn) {
      var showing = false;
      var setShow = function (on) {
        showing = on;
        phoneEl.classList.toggle('show-hots', on);
        showBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      };
      showBtn.addEventListener('click', function () {
        setShow(!showing);
        if (showing) phone.caption('Everything outlined does something. {v} any of it.');
        else phone.caption();
      });
      phoneEl.addEventListener('click', function () { if (showing) setShow(false); }, true);
      showBtn.addEventListener('click', function () { hintDone(); });
    }

    /* Load the next screens and play the first cue once the phone is near. */
    var hold = document.getElementById('demo');
    var pin = hold ? hold.querySelector('.demo-pin') : null;
    if ('IntersectionObserver' in window) {
      var warmIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          warmIo.disconnect();
          phone.warm();
          appFont();
        });
      }, { rootMargin: '400px 0px' });
      warmIo.observe(phoneEl);
      var cueIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          cueIo.disconnect();
          if (!phone.used) phone.cue();
        });
      }, { threshold: 0.75 });
      cueIo.observe(phoneEl);
    } else {
      phone.warm();
    }

    /* The "Try me" popup. Once the phone is in view and has settled, a small
       label points at Record and stays there until the reader uses the phone.
       If they scroll away without trying it, it comes back once more, bobs once
       as the phone is about to leave, then gives up. Never after any use. */
    var NUDGE = { settle: 700, heldShare: 0.6, freeShare: 0.28, shows: 2 };
    var hintShows = 0;
    try { hintShows = parseInt(sessionStorage.getItem('demo-hints'), 10) || 0; } catch (e) {}
    var hintOver = sessionFlag('demo-used');
    var rebobbed = false, seenY = null, lastY = window.pageYOffset || 0, nudgeTick = false;
    tryMeShowing = function () { return hintOn; };
    hintDone = function () {
      hintOver = true;
      sessionFlag('demo-used', true);
      hideHint();
    };
    var bob = function () {
      hint.classList.remove('bob');
      void hint.offsetWidth;
      hint.classList.add('bob');
    };
    var showHint = function () {
      hintTimer = 0;
      if (hintOver || phone.used || hintOn || phone.current() !== 'library' || !recordInView()) return;
      var lead = phoneNote ? phoneNote.lead() : 0;
      if (lead > 0) { hintTimer = setTimeout(showHint, lead + 20); return; }
      hintShows += 1;
      try { sessionStorage.setItem('demo-hints', String(hintShows)); } catch (e) {}
      hintOn = true;
      rebobbed = false;
      seenY = window.pageYOffset || root.scrollTop || 0;
      hint.classList.add('on');
      bob();
      phone.cue();
    };
    var settled = function () {
      var rv = phoneEl.closest('.pre');
      return !rv || rv.classList.contains('in');
    };
    var recordInView = function () {
      var h = window.innerHeight || root.clientHeight;
      var r = phoneEl.getBoundingClientRect();
      var navH = nav ? nav.offsetHeight : 64;
      var top = r.top + r.height * 0.80, bottom = r.top + r.height * 0.96;   // the popup and Record
      return r.height > 0 && top > navH + 8 && bottom < h - 4;
    };
    var checkNudge = function () {
      nudgeTick = false;
      var y = window.pageYOffset || root.scrollTop || 0;
      var down = y > lastY;
      lastY = y;
      if (hintOver || phone.used) return;
      var inView = recordInView();
      if (hintOn) {
        if (!inView) { hideHint(); return; }
        if (rebobbed || !down) return;
        // Second nudge: the reader is scrolling on past without having tried it.
        var past = false;
        if (pin && window.getComputedStyle(pin).position === 'sticky') {
          var room = hold.offsetHeight - pin.offsetHeight;
          var stuckAt = parseFloat(window.getComputedStyle(pin).top) || 0;
          past = room > 0 && (stuckAt - hold.getBoundingClientRect().top) / room >= NUDGE.heldShare;
        } else {
          past = y - seenY >= (window.innerHeight || root.clientHeight) * NUDGE.freeShare;
        }
        if (past) { rebobbed = true; bob(); }
        return;
      }
      if (!inView) { clearTimeout(hintTimer); hintTimer = 0; return; }
      if (hintShows >= NUDGE.shows || hintTimer || !settled()) return;
      hintTimer = setTimeout(showHint, NUDGE.settle);
    };
    var askNudge = function () {
      if (hintOver || nudgeTick) return;
      nudgeTick = true;
      requestAnimationFrame(checkNudge);
    };
    window.addEventListener('scroll', askNudge, { passive: true });
    window.addEventListener('resize', askNudge);
    window.addEventListener('load', askNudge);
    /* The reveal can finish without a scroll: look again for a while. */
    var looks = 0, lookId = setInterval(function () {
      looks += 1;
      if (hintOver || looks > 40) { clearInterval(lookId); return; }
      askNudge();
    }, 500);
  }

  /* ---- The two side phones: short sequences that play by themselves once
     they are in view and then loop: play, rest on the last frame, start
     again. One clock drives each: it only advances while the phone is on
     screen and the tab is visible. Under reduced motion they stay on the
     last frame. ---- */
  var SEQ_REST = 1500;   // the pause on the last frame before a sequence starts again
  var seqs = [];
  function makeSeq(o) {
    var s = { state: 'idle', t: 0, idx: 0, raf: 0, last: 0, vis: false, ready: false, built: false, rested: false, loops: 0, host: o.host };
    function cancel() { if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; } }
    function finish() {
      cancel();
      s.state = 'done';
      s.t = o.dur;
      o.final();
      o.host.classList.remove('is-playing');
    }
    function loop(now) {
      s.raf = 0;
      if (s.state !== 'playing') return;
      var dt = now - s.last;
      s.last = now;
      if (dt > 0) s.t += Math.min(dt, 120);
      while (s.idx < o.steps.length && o.steps[s.idx].at <= s.t) { o.steps[s.idx].run(); s.idx += 1; }
      if (s.t < o.dur) { if (o.frame) o.frame(s.t); }
      else if (!s.rested) { s.rested = true; s.loops += 1; o.final(); }
      if (s.t >= o.dur + SEQ_REST) { begin(); }
      s.raf = requestAnimationFrame(loop);
    }
    function resume() {
      if (s.state !== 'playing' || s.raf || !s.vis) return;
      s.last = performance.now();
      s.raf = requestAnimationFrame(loop);
    }
    function begin() {
      s.t = 0;
      s.idx = 0;
      s.rested = false;
      o.reset();
    }
    function start() {
      cancel();
      begin();
      s.state = 'playing';
      o.host.classList.add('is-playing');
      resume();
    }
    s.build = function () {
      if (s.built) return;
      s.built = true;
      o.build(function () {
        s.ready = true;
        o.host.classList.add('is-live');
        if (s.vis) s.setVisible(true);
      });
    };
    s.setVisible = function (v) {
      s.vis = v;
      if (!v) { cancel(); return; }
      if (!s.ready) return;
      // Reduced motion: no autoplay, the last frame is shown.
      if (s.state === 'idle') { if (reduced()) finish(); else start(); }
      else resume();
    };
    s.snapshot = o.snapshot;
    seqs.push(s);
    return s;
  }
  function whenLoaded(srcs, cb) {
    var left = srcs.length, done = false;
    var go = function () { if (!done) { done = true; cb(); } };
    var one = function () { left -= 1; if (left <= 0) go(); };
    srcs.forEach(function (src) {
      var im = new Image();
      im.onload = function () { if (im.decode) im.decode().then(one, one); else one(); };
      im.onerror = one;
      im.src = src;
    });
    setTimeout(go, 4000);
  }

  /* Left: a recording started and marked with the phone locked. The Lock
     Screen is the screenshot; the Live Activity is rebuilt over it so its
     timer, waveform and count can move. */
  if (sideL) {
    (function () {
      var LK = [9, 15, 25, 17, 15, 14, 17, 23, 14, 10, 14, 19, 21, 18, 11, 19, 24, 23, 12, 18, 28, 17, 18, 13, 18, 19, 16, 14, 16, 24, 22, 13, 16, 17, 18, 15];
      var T = { cardIn: 600, rec: 1300, press: 5300, marked: 5480, back: 7980, end: 9600 };
      var app, card, time, count, btn, markedT, bars = [], lastStep = -1, lastSec = -1;
      var setBars = function (step) {
        bars.forEach(function (b, i) {
          var live = step < 0 || (LK.length - 1 - i) < step;
          b.style.height = (live ? LK[(i + Math.max(step, 0)) % LK.length] : 3) + 'px';
          b.style.opacity = live ? '1' : '.4';
        });
      };
      var snap = function (fn) {
        app.classList.add('seq-snap');
        fn();
        void app.offsetWidth;
        app.classList.remove('seq-snap');
      };
      makeSeq({
        host: sideL,
        dur: T.end,
        build: function (ready) {
          fitApp(sideL);
          app = el('div', 'app lk');
          app.setAttribute('aria-hidden', 'true');
          app.appendChild(el('div', 'lk-patch'));
          card = el('div', 'lk-card');
          card.innerHTML =
            '<div class="lk-top"><div class="lk-id"><span class="lk-ico"><svg width="12" height="12" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M5 11a7 7 0 0 0 14 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg></span>' +
            '<span class="lk-name">Murmur</span><span class="lk-rec"><i></i>Recording</span></div><div class="lk-time">00:08</div></div>' +
            '<div class="lk-mid"><div class="lk-wave"></div><div class="lk-marked"><span class="lk-mk-ico">' + BOOKMARK + '</span><span class="lk-mk-t"></span></div></div>' +
            '<div class="lk-bot"><span class="lk-count">1 mark</span><span class="lk-btn">' + BOOKMARK + 'Mark</span></div>';
          app.appendChild(card);
          var wave = card.querySelector('.lk-wave');
          LK.forEach(function () { var b = el('b'); bars.push(b); wave.appendChild(b); });
          time = card.querySelector('.lk-time');
          count = card.querySelector('.lk-count');
          btn = card.querySelector('.lk-btn');
          markedT = card.querySelector('.lk-mk-t');
          setBars(-1);
          sideL.appendChild(app);
          var n = 0, both = function () { n += 1; if (n === 2) ready(); };
          whenLoaded(['assets/murmur-lock.webp'], both);
          appFont(both);
        },
        reset: function () {
          snap(function () {
            card.classList.add('is-off');
            card.classList.remove('is-marked');
            btn.classList.remove('is-down');
            time.textContent = '00:00';
            count.textContent = '0 marks';
            lastStep = -1; lastSec = -1;
            setBars(0);
          });
        },
        steps: [
          { at: T.cardIn, run: function () { card.classList.remove('is-off'); } },
          { at: T.press, run: function () { btn.classList.add('is-down'); } },
          { at: T.marked, run: function () {
            btn.classList.remove('is-down');
            markedT.textContent = 'Marked · ' + time.textContent;
            count.textContent = '1 mark';
            card.classList.add('is-marked');
          } },
          { at: T.back, run: function () { card.classList.remove('is-marked'); } }
        ],
        frame: function (t) {
          if (t < T.rec) return;
          var sec = Math.floor((t - T.rec) / 1000), step = Math.floor((t - T.rec) / 110);
          if (sec !== lastSec) { lastSec = sec; time.textContent = '00:0' + Math.min(sec, 9); }
          if (step !== lastStep) { lastStep = step; setBars(step); }
        },
        final: function () {
          // The still: recording at 00:08 with one mark, the waveform at rest.
          snap(function () {
            card.classList.remove('is-off', 'is-marked');
            btn.classList.remove('is-down');
            time.textContent = '00:08';
            count.textContent = '1 mark';
            setBars(-1);
          });
        },
        snapshot: function () {
          return time.textContent + '|' + count.textContent + '|' + bars.map(function (b) { return b.style.height; }).join(',') + '|' + card.className;
        }
      });
    })();
  }

  /* Right: the notes arriving. The "being written" screen gives way to the
     finished note, whose sections come in from the top down. */
  if (sideR) {
    (function () {
      var BANDS = [[322, 159], [481, 164], [645, 207]];
      var T = { note: 2400, bands: [3200, 4300, 5400], end: 6800 };
      var app, bands = [];
      var slice = function (top, height) {
        var d = el('div', 'nt-band');
        d.style.top = top + 'px';
        d.style.height = height + 'px';
        var im = el('img');
        im.src = 'assets/demo-note.webp';
        im.alt = '';
        im.style.top = -top + 'px';
        d.appendChild(im);
        return d;
      };
      var snap = function (fn) {
        app.classList.add('seq-snap');
        fn();
        void app.offsetWidth;
        app.classList.remove('seq-snap');
      };
      makeSeq({
        host: sideR,
        dur: T.end,
        build: function (ready) {
          fitApp(sideR);
          app = el('div', 'app nt');
          app.setAttribute('aria-hidden', 'true');
          var proc = el('img', 'nt-proc');
          proc.src = 'assets/demo-processing.webp';
          proc.alt = '';
          var note = el('div', 'nt-note');
          note.appendChild(slice(0, 322));
          BANDS.forEach(function (b) { var d = slice(b[0], b[1]); bands.push(d); note.appendChild(d); });
          app.appendChild(proc);
          app.appendChild(note);
          sideR.appendChild(app);
          whenLoaded(['assets/demo-note.webp', 'assets/demo-processing.webp'], ready);
        },
        reset: function () {
          snap(function () {
            app.classList.add('is-proc');
            bands.forEach(function (b) { b.classList.add('is-off'); });
          });
        },
        steps: [
          { at: T.note, run: function () { app.classList.remove('is-proc'); } },
          { at: T.bands[0], run: function () { bands[0].classList.remove('is-off'); } },
          { at: T.bands[1], run: function () { bands[1].classList.remove('is-off'); } },
          { at: T.bands[2], run: function () { bands[2].classList.remove('is-off'); } }
        ],
        final: function () {
          app.classList.remove('is-proc');
          bands.forEach(function (b) { b.classList.remove('is-off'); });
        },
        snapshot: function () {
          return app.className + '|' + bands.map(function (b) { return b.className; }).join(',');
        }
      });
    })();
  }

  /* When to build and when to play. Measured from the page itself on scroll,
     resize and load (and on a slow tick until both have started), so it does
     not depend on an observer firing for a phone that was moved or cropped. */
  if (seqs.length) {
    var seqTick = false, seqTimer = 0;
    var seqShare = function (host) {
      var r = host.getBoundingClientRect();
      if (!r.width || !r.height) return -1;
      var h = window.innerHeight || root.clientHeight;
      var top = Math.max(r.top, nav ? nav.offsetHeight : 0);
      var bottom = Math.min(r.bottom, h);
      var crop = host.parentNode && host.parentNode.classList.contains('phones') ? host.parentNode.getBoundingClientRect().bottom : r.bottom;
      bottom = Math.min(bottom, crop);
      var full = Math.min(Math.min(r.bottom, crop) - r.top, h - (nav ? nav.offsetHeight : 0));
      return { near: r.top < h + 700 && r.bottom > -700, share: full > 0 ? Math.max(0, bottom - top) / full : 0 };
    };
    var checkSeqs = function () {
      seqTick = false;
      var waiting = false;
      seqs.forEach(function (s) {
        var m = seqShare(s.host);
        if (m === -1) { s.setVisible(false); waiting = true; return; }
        if (m.near) s.build();
        s.setVisible(!document.hidden && m.share >= 0.55);
        if (s.state === 'idle') waiting = true;
      });
      if (!waiting && seqTimer) { clearInterval(seqTimer); seqTimer = 0; }
    };
    var askSeqs = function () {
      if (seqTick) return;
      seqTick = true;
      requestAnimationFrame(checkSeqs);
    };
    window.addEventListener('scroll', askSeqs, { passive: true });
    window.addEventListener('resize', askSeqs);
    window.addEventListener('load', askSeqs);
    document.addEventListener('visibilitychange', checkSeqs);
    if (wideMq) {
      if (wideMq.addEventListener) wideMq.addEventListener('change', askSeqs);
      else if (wideMq.addListener) wideMq.addListener(askSeqs);
    }
    seqTimer = setInterval(checkSeqs, 700);
    checkSeqs();
  }

  if (DEMO_DEBUG || /[?&]probe\b/.test(location.search)) window.__demo = { PHONE: PHONE, MAC: MAC, phone: phone, seqs: seqs };

  /* ---- Murmur on Mac: a live window from 768px up. Below that the window
     would be too small to read or press, so the picture stays. No "Try me"
     here, and nothing below touches the phone's hint. ---- */
  var macEl = document.getElementById('mac-demo');
  if (macEl && window.MurmurMac) {
    var macCap = document.getElementById('mac-cap');
    var macTools = document.getElementById('mac-tools');
    var macShow = document.getElementById('mac-show');
    var macRestart = document.getElementById('mac-restart');
    var macMq = window.matchMedia ? window.matchMedia('(min-width: 768px)') : null;
    var macApp = null, macShowing = false;
    /* The same note for the Mac window, once, and only where the window is live. */
    makeNote({
      key: 'note-mac',
      host: macEl.parentNode,
      anchor: macEl,
      uses: [macEl, document.getElementById('mac-bar')],
      returnTo: macShow,
      live: function () { return macEl.classList.contains('is-live'); },
      title: function () { return sessionFlag('note-phone-seen') ? 'This one is interactive too' : 'This demo is interactive'; }
    });
    var macFit = function () {
      var w = macEl.clientWidth;
      if (w) macEl.style.setProperty('--mk', (w / 1280).toFixed(5));
    };
    var macSetShow = function (on) {
      macShowing = on;
      macEl.classList.toggle('show-hots', on);
      if (macShow) macShow.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    var macMode = function () {
      var live = !macMq || macMq.matches;
      if (live && !macApp) {
        macFit();
        if ('ResizeObserver' in window) new ResizeObserver(macFit).observe(macEl);
        else window.addEventListener('resize', macFit);
        macApp = window.MurmurMac(macEl, macCap, { verb: VERB, onUse: function () { if (macRestart) macRestart.hidden = false; } });
        if (macShow && VERB === 'Tap') macShow.querySelector('.u').textContent = 'Show what\u2019s tappable';
        macApp.el.addEventListener('click', function () { if (macShowing) macSetShow(false); }, true);
        macApp.el.addEventListener('keydown', function (e) {
          if (e.key === 'Escape' && macApp.escape()) e.preventDefault();
        });
        appFont();
      }
      macEl.classList.toggle('is-live', live);
      if (macTools) macTools.hidden = !live;
      if (macCap) { macCap.setAttribute('aria-live', 'polite'); macCap.setAttribute('aria-atomic', 'true'); }
      if (live) macApp.caption();
      else if (macCap) {
        macSetShow(false);
        macCap.querySelector('.demo-cap-name').textContent = 'Library on Mac';
        macCap.querySelector('.demo-cap-hint').textContent = 'Best on a larger screen.';
      }
    };
    if (macShow) macShow.addEventListener('click', function () {
      macSetShow(!macShowing);
      if (macApp) macApp.caption(macShowing ? 'Everything outlined does something. ' + VERB + ' any of it.' : undefined);
    });
    if (macRestart) macRestart.addEventListener('click', function () {
      macSetShow(false);
      if (macApp) macApp.restart();
      macRestart.hidden = true;
      if (macShow) { try { macShow.focus({ preventScroll: true }); } catch (e) {} }
    });
    macMode();
    if (macMq) {
      if (macMq.addEventListener) macMq.addEventListener('change', macMode);
      else if (macMq.addListener) macMq.addListener(macMode);
    }
  }

  /* ---- Cursor-following preview on Murmur rows that have a real screen.
     Mouse with a fine pointer only; the loop runs only while catching up. ---- */
  var features = document.getElementById('features');
  var peek = document.getElementById('peek');
  if (features && peek) {
    var peekImg = document.createElement('img');
    peekImg.alt = '';
    peekImg.width = 781;
    peekImg.height = 1694;
    peek.appendChild(peekImg);
    var shots = {
      light: {
        library: 'assets/murmur-library.png',
        notes: 'assets/murmur-notes.png',
        recording: 'assets/murmur-recording.png'
      },
      dark: {
        library: 'assets/murmur-library-dark.png',
        notes: 'assets/murmur-notes-dark.png',
        recording: 'assets/murmur-recording.png'
      }
    };
    // After a theme switch the next hover loads that theme's screenshot.
    themeListeners.push(function () { current = ''; });
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, placed = false, current = '';
    var step = function () {
      var k = reduced() ? 1 : 0.18;
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      peek.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)';
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) { raf = requestAnimationFrame(step); } else { raf = 0; }
    };
    var hidePeek = function () { peek.classList.remove('on'); placed = false; };
    features.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !fineMq || !fineMq.matches) { hidePeek(); return; }
      var row = e.target.closest ? e.target.closest('[data-preview]') : null;
      var key = row ? row.getAttribute('data-preview') : '';
      var set = shots[currentTheme()];
      if (!key || !set[key]) { hidePeek(); return; }
      if (key !== current) { current = key; peekImg.src = set[key]; }
      var w = peek.offsetWidth, h = peek.offsetHeight;
      tx = Math.min(e.clientX + 24, window.innerWidth - w - 12);
      ty = Math.max(12, Math.min(e.clientY - h * 0.35, window.innerHeight - h - 12));
      if (!placed) {
        cx = tx; cy = ty; placed = true;
        peek.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      }
      peek.classList.add('on');
      if (!raf) raf = requestAnimationFrame(step);
    });
    features.addEventListener('pointerleave', hidePeek);
    window.addEventListener('scroll', hidePeek, { passive: true });
  }
})();
