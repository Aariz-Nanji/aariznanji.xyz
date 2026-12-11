// Set this to a cal.com or Calendly link to show the "Book a call" button.
var BOOKING_URL = "";

// Motion beats, in milliseconds. Durations live in site.css (:root, --dur-*).
var MOTION = {
  triggerInset: 0.18, // a reveal starts once the element's top is this far above the viewport's bottom edge
  beatRule: 180,      // after a section rule starts, before the next thing
  beatBlock: 150,     // after a heading or block starts, before the next thing
  beatRow: 90,        // between rows and columns that arrive together
  maxLag: 1200,       // nothing waits in the queue longer than this
  settle: 3400        // after its delay, an element is returned to plain markup
};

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

  /* ---- Nav: condense after scroll and highlight the active section.
     The bar sits in a fixed-height sticky slot, so condensing never changes
     layout or scroll height. ---- */
  var nav = document.getElementById('nav');
  var navOn = false;
  var navTick = false;
  var spyIds = ['murmur', 'experience', 'skills', 'about', 'contact'];
  var spySections = [];
  var spyLinks = [];
  spyIds.forEach(function (id) {
    var sec = document.getElementById(id);
    if (!sec) return;
    spySections.push({ id: id, el: sec });
    each(document.querySelectorAll('#nav a[href="#' + id + '"], #menu a[href="#' + id + '"]'), function (a) {
      spyLinks.push({ id: id, el: a });
    });
  });
  var spyActive = null;
  function updateSpy() {
    if (!spySections.length) return;
    var vh = window.innerHeight || root.clientHeight;
    var navH = nav ? nav.offsetHeight : 64;
    var y = window.pageYOffset || root.scrollTop || 0;
    var docH = Math.max(root.scrollHeight, document.body ? document.body.scrollHeight : 0);
    var next = '';
    if (docH - (y + vh) <= 4) {
      next = spySections[spySections.length - 1].id;
    } else {
      var line = navH + Math.min(180, vh * 0.25);
      for (var i = 0; i < spySections.length; i++) {
        if (spySections[i].el.getBoundingClientRect().top <= line) next = spySections[i].id;
      }
    }
    if (next === spyActive) return;
    spyActive = next;
    spyLinks.forEach(function (item) {
      if (item.id === next) item.el.setAttribute('aria-current', 'location');
      else item.el.removeAttribute('aria-current');
    });
  }
  function updateNav() {
    navTick = false;
    var y = window.pageYOffset || root.scrollTop || 0;
    // Hysteresis: condense past 48px, expand only once back under 24px.
    if (!navOn && y > 48) { navOn = true; nav.classList.add('is-condensed'); }
    else if (navOn && y < 24) { navOn = false; nav.classList.remove('is-condensed'); }
    updateSpy();
  }
  function onNavScroll() {
    if (!navTick) { navTick = true; requestAnimationFrame(updateNav); }
  }
  window.addEventListener('scroll', onNavScroll, { passive: true });
  window.addEventListener('resize', onNavScroll);
  window.addEventListener('load', updateSpy);
  window.addEventListener('hashchange', onNavScroll);
  updateNav();

  /* ---- Mobile menu ---- */
  var menuBtn = document.getElementById('menu-btn');
  var menu = document.getElementById('menu');
  var menuBackdrop = document.getElementById('menu-backdrop');
  var navSlot = menuBtn && menuBtn.closest ? menuBtn.closest('.nav-slot') : null;
  function setMenu(open, restoreFocus) {
    menu.hidden = !open;
    if (menuBackdrop) menuBackdrop.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    // The page behind the open menu does not scroll (site.css, .menu-open).
    root.classList.toggle('menu-open', open);
    if (open) {
      var first = menu.querySelector('a');
      if (first) { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }
    } else if (restoreFocus) {
      try { menuBtn.focus({ preventScroll: true }); } catch (e) { menuBtn.focus(); }
    }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden, false); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false, false);
    });
    if (menuBackdrop) {
      menuBackdrop.addEventListener('click', function () { setMenu(false, true); });
    }
    document.addEventListener('click', function (e) {
      if (!menu.hidden && navSlot && !navSlot.contains(e.target)) setMenu(false, false);
    });
    document.addEventListener('focusin', function (e) {
      if (!menu.hidden && navSlot && !navSlot.contains(e.target)) setMenu(false, false);
    });
    document.addEventListener('keydown', function (e) {
      if (menu.hidden) return;
      if (e.key === 'Escape') { setMenu(false, true); return; }
      // Tab and Shift+Tab cycle through the menu button and the menu's links
      // while it is open, so keyboard focus never lands on the page behind.
      if (e.key !== 'Tab') return;
      var stops = [menuBtn].concat(Array.prototype.slice.call(menu.querySelectorAll('a[href]')));
      var at = stops.indexOf(document.activeElement);
      var to = at === -1 ? (e.shiftKey ? stops.length - 1 : 0)
        : (at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length;
      e.preventDefault();
      try { stops[to].focus({ preventScroll: true }); } catch (err) { stops[to].focus(); }
    });
    window.addEventListener('resize', function () {
      if (!menu.hidden && window.innerWidth >= 900) setMenu(false, false);
    });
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
    };
    var play = function (u, now) {
      drop(u);
      var q = clockFor(u.el);
      var delay = Math.max(0, Math.min(q.nextAt - now, MOTION.maxLag));
      q.nextAt = now + delay + u.beat;
      if (reduced()) delay = Math.min(delay, 300);
      u.el.style.setProperty('--delay', Math.round(delay) + 'ms');
      // Force the hidden state to be committed before switching to the played one.
      void u.el.offsetWidth;
      u.el.classList.add('in');
      setTimeout(function () { settle(u); }, delay + MOTION.settle);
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
    // If keyboard focus lands inside any pending, queued, or animating reveal
    // (e.g. Vizible or Contact links), settle it immediately so focus is never invisible.
    document.addEventListener('focusin', function (e) {
      var node = e.target && e.target.nodeType === 1 ? e.target : null;
      while (node && node !== document.documentElement) {
        if (node.classList && node.classList.contains('pre')) {
          var u = byEl(node);
          if (u) {
            snap(u);
          } else {
            node.classList.remove('pre');
            node.classList.remove('in');
            node.style.removeProperty('--delay');
          }
        }
        node = node.parentNode;
      }
    });
    onSweep();
  }

  /* ---- Interactive Hero Waveform (Hero Variant B):
     Scrub via pointer, touch, or keyboard (Arrows/Home/End), or tap/press
     Space/Enter to run the lecture-audio-to-structured-notes pipeline.
     Under reduced motion, stepping and Space/Enter switch static states with
     no animation. ---- */
  var hwEl = document.getElementById('hero-wave');
  if (hwEl) {
    (function () {
      var svgEl = hwEl.querySelector('.hw-svg');
      var sig = document.getElementById('hw-sig');
      var gap = document.getElementById('hw-gap');
      var notes = [
        document.getElementById('hw-n0'),
        document.getElementById('hw-n1'),
        document.getElementById('hw-n2')
      ];
      var cursor = document.getElementById('hw-cursor');
      var capAudio = document.getElementById('hw-cap-audio');
      var capNotes = document.getElementById('hw-cap-notes');
      var statusEl = document.getElementById('hw-status');
      var BASE_D = sig ? sig.getAttribute('d') : '';
      // Smooth curved peaks with a gentle bell amplitude envelope (viewBox 0 0 492 68).
      var PTS = [
        [0, 34], [18, 34], [29, 26], [40, 44], [51, 16], [62, 54],
        [72, 10], [83, 49], [94, 21], [104, 42], [114, 29], [124, 36], [133, 34], [145, 34]
      ];
      // Progressively enhance the static SVG into an interactive slider only when JS runs.
      hwEl.setAttribute('role', 'slider');
      hwEl.setAttribute('tabindex', '0');
      hwEl.setAttribute('aria-label', 'Murmur pipeline: scrub or press Space to turn lecture audio into structured notes');
      hwEl.setAttribute('aria-valuemin', '0');
      hwEl.setAttribute('aria-valuemax', '100');
      if (svgEl) {
        svgEl.removeAttribute('role');
        svgEl.removeAttribute('aria-label');
        svgEl.setAttribute('aria-hidden', 'true');
      }

      var progress = 1;
      var active = false;
      var dragging = false;
      var downX = 0;
      var downProgress = 1;
      var moved = false;
      var pulseRaf = 0;
      var settleRaf = 0;
      var phase = 0;
      var energy = 0;
      var BASE_YS = PTS.map(function (pt) { return pt[1]; });
      var currentYs = BASE_YS.slice();

      function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
      function describe(p) {
        var pct = Math.round(p * 100);
        if (pct <= 20) return pct + '% \u2014 lecture audio captured';
        if (pct < 80) return pct + '% \u2014 transcribing on-device';
        return pct + '% \u2014 structured notes ready';
      }
      function clearStatus() {
        if (statusEl) statusEl.textContent = '';
      }
      function stopAnims() {
        var wasPlaying = !!pulseRaf;
        if (pulseRaf) { cancelAnimationFrame(pulseRaf); pulseRaf = 0; }
        if (settleRaf) { cancelAnimationFrame(settleRaf); settleRaf = 0; }
        if (wasPlaying) clearStatus();
      }
      function computeWaveYs(p, ph, amp) {
        if (amp <= 0.001 || reduced()) return BASE_YS.slice();
        var focusX = clamp(p * 1.45, 0, 1) * 145;
        var ys = [];
        for (var i = 0; i < PTS.length; i++) {
          var x = PTS[i][0], baseY = PTS[i][1];
          var y = baseY;
          if (i >= 2 && i <= 11) {
            var dy = baseY - 34;
            var dx = x - focusX;
            var env = Math.exp(-(dx * dx) / 1400);
            var mod = 1 + amp * env * 0.22 * Math.cos(ph + i * 0.6);
            y = clamp(34 + dy * mod, 4, 64);
          }
          ys.push(y);
        }
        return ys;
      }
      function pathFromYs(ys) {
        var parts = ['M' + PTS[0][0] + ' ' + ys[0].toFixed(1)];
        for (var j = 0; j < PTS.length - 1; j++) {
          var x1 = PTS[j][0], y1 = ys[j];
          var x2 = PTS[j + 1][0], y2 = ys[j + 1];
          var mx = (x2 - x1) * 0.46;
          parts.push('C' + (x1 + mx).toFixed(1) + ' ' + y1.toFixed(1) + ' ' + (x2 - mx).toFixed(1) + ' ' + y2.toFixed(1) + ' ' + x2 + ' ' + y2.toFixed(1));
        }
        return parts.join(' ');
      }
      function render(p, announce, customYs) {
        progress = clamp(p, 0, 1);
        var pct = Math.round(progress * 100);
        hwEl.setAttribute('aria-valuenow', String(pct));
        hwEl.setAttribute('aria-valuetext', describe(progress));
        if (announce && statusEl) statusEl.textContent = describe(progress);
        hwEl.classList.toggle('is-active', active);

        if (reduced()) {
          currentYs = BASE_YS.slice();
          if (sig) sig.setAttribute('d', BASE_D);
        } else if (customYs) {
          currentYs = customYs;
          if (sig) sig.setAttribute('d', pathFromYs(currentYs));
        } else {
          currentYs = computeWaveYs(progress, phase, energy);
          if (sig) sig.setAttribute('d', energy <= 0.001 ? BASE_D : pathFromYs(currentYs));
        }
        if (gap) gap.style.strokeDashoffset = (active && !reduced()) ? (-progress * 32).toFixed(1) : '';

        var spans = [[0.20, 0.36], [0.42, 0.36], [0.62, 0.38]];
        for (var i = 0; i < notes.length; i++) {
          if (!notes[i]) continue;
          var fill = clamp((progress - spans[i][0]) / spans[i][1], 0, 1);
          notes[i].style.strokeDashoffset = (1 - fill).toFixed(3);
        }
        if (cursor) {
          var cx = (progress * 492).toFixed(1);
          cursor.setAttribute('x1', cx);
          cursor.setAttribute('x2', cx);
        }
        if (capAudio) capAudio.classList.toggle('is-on', active && progress < 0.48);
        if (capNotes) capNotes.classList.toggle('is-accent', active && progress >= 0.48);
      }
      function pointerToP(e) {
        var r = hwEl.getBoundingClientRect();
        if (!r.width) return progress;
        return clamp((e.clientX - r.left) / r.width, 0, 1);
      }
      function settleToRest() {
        stopAnims();
        if (reduced() || (Math.abs(1 - progress) < 0.01 && energy <= 0.01)) {
          active = false;
          energy = 0;
          render(1, false);
          return;
        }
        var from = progress;
        var fromEnergy = energy;
        var fromYs = currentYs.slice();
        var t0 = performance.now();
        var dur = 420;
        var step = function (now) {
          if (reduced()) {
            settleRaf = 0;
            active = false;
            energy = 0;
            render(1, false);
            return;
          }
          var u = clamp((now - t0) / dur, 0, 1);
          var ease = 1 - Math.pow(1 - u, 3);
          energy = fromEnergy * (1 - ease);
          var ys = [];
          for (var i = 0; i < BASE_YS.length; i++) ys.push(fromYs[i] + (BASE_YS[i] - fromYs[i]) * ease);
          render(from + (1 - from) * ease, false, u < 1 ? ys : null);
          if (u < 1) { settleRaf = requestAnimationFrame(step); }
          else { settleRaf = 0; active = false; energy = 0; render(1, false); }
        };
        settleRaf = requestAnimationFrame(step);
      }
      function playPulse(announce) {
        stopAnims();
        if (reduced()) {
          active = true;
          energy = 0;
          var next = progress >= 0.8 ? 0 : progress < 0.4 ? 0.5 : 1;
          render(next, true);
          return;
        }
        active = true;
        var startYs = currentYs.slice();
        var startP = progress;
        var blendFromP = startP < 0.99;
        var t0 = performance.now();
        var dur = 1250;
        var blendDur = 220;
        if (announce && statusEl) statusEl.textContent = 'Playing Murmur pipeline: lecture audio to structured notes.';
        var step = function (now) {
          if (reduced()) {
            pulseRaf = 0;
            active = document.activeElement === hwEl;
            energy = 0;
            render(1, false);
            clearStatus();
            return;
          }
          var elapsed = Math.max(0, now - t0);
          var u = clamp(elapsed / dur, 0, 1);
          var ease = 0.5 - 0.5 * Math.cos(Math.PI * u);
          energy = Math.sin(Math.PI * u);
          phase = u * Math.PI * 3.5;
          var targetYs = computeWaveYs(ease, phase, energy);
          var bu = clamp(elapsed / blendDur, 0, 1);
          if (bu < 1) {
            var b = bu * bu * (3 - 2 * bu);
            var blendedYs = [];
            for (var i = 0; i < targetYs.length; i++) {
              blendedYs.push(startYs[i] + (targetYs[i] - startYs[i]) * b);
            }
            var curP = blendFromP ? startP + (ease - startP) * b : ease;
            render(curP, false, blendedYs);
          } else {
            render(ease, false, u < 1 ? targetYs : null);
          }
          if (u < 1) {
            pulseRaf = requestAnimationFrame(step);
          } else {
            pulseRaf = 0;
            active = document.activeElement === hwEl;
            energy = 0;
            render(1, !!announce);
          }
        };
        pulseRaf = requestAnimationFrame(step);
      }

      if (reduceMq) {
        var onHwRm = function () {
          if (!reduced()) return;
          var wasAnim = !!(pulseRaf || settleRaf);
          stopAnims();
          energy = 0;
          if (wasAnim) {
            active = document.activeElement === hwEl;
            render(1, false);
            clearStatus();
          } else {
            render(progress, false);
          }
        };
        if (reduceMq.addEventListener) reduceMq.addEventListener('change', onHwRm);
        else if (reduceMq.addListener) reduceMq.addListener(onHwRm);
      }

      hwEl.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) return;
        stopAnims();
        dragging = true;
        active = true;
        moved = false;
        downX = e.clientX;
        downProgress = progress;
        if (hwEl.setPointerCapture) { try { hwEl.setPointerCapture(e.pointerId); } catch (err) {} }
        if (!reduced()) {
          var p = pointerToP(e);
          energy = 1;
          phase = p * Math.PI * 3.5;
          render(p, false);
        }
      });
      hwEl.addEventListener('pointermove', function (e) {
        if (dragging) {
          if (Math.abs(e.clientX - downX) > 6) moved = true;
          if (moved || !reduced()) {
            var p = pointerToP(e);
            energy = reduced() ? 0 : 1;
            phase = p * Math.PI * 3.5;
            render(p, false);
          }
        } else if (e.pointerType === 'mouse' && !pulseRaf) {
          stopAnims();
          active = true;
          var hp = pointerToP(e);
          energy = reduced() ? 0 : 1;
          phase = hp * Math.PI * 3.5;
          render(hp, false);
        }
      });
      var endDrag = function (e) {
        if (!dragging) return;
        dragging = false;
        if (hwEl.releasePointerCapture) { try { hwEl.releasePointerCapture(e.pointerId); } catch (err) {} }
        if (!moved) {
          progress = downProgress;
          playPulse(true);
        }
      };
      hwEl.addEventListener('pointerup', endDrag);
      hwEl.addEventListener('pointercancel', function () { dragging = false; settleToRest(); });
      hwEl.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'mouse' && !dragging && !pulseRaf && document.activeElement !== hwEl) {
          settleToRest();
        }
      });
      hwEl.addEventListener('focus', function () {
        active = true;
        render(progress, false);
      });
      hwEl.addEventListener('blur', function () {
        if (!dragging && !pulseRaf) {
          active = false;
          energy = 0;
          clearStatus();
          render(progress, false);
        }
      });
      hwEl.addEventListener('keydown', function (e) {
        var step = 0.1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault(); stopAnims(); active = true;
          var nr = clamp(progress + step, 0, 1);
          energy = reduced() ? 0 : 0.7; phase = nr * Math.PI * 3.5; render(nr, true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault(); stopAnims(); active = true;
          var nl = clamp(progress - step, 0, 1);
          energy = reduced() ? 0 : 0.7; phase = nl * Math.PI * 3.5; render(nl, true);
        } else if (e.key === 'Home') {
          e.preventDefault(); stopAnims(); active = true; energy = 0; render(0, true);
        } else if (e.key === 'End') {
          e.preventDefault(); stopAnims(); active = true; energy = 0; render(1, true);
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault(); playPulse(true);
        }
      });

      render(1, false);
    })();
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
      }
    });
    if (app) {
      app.bind(phone);
      phoneEl.querySelector('.demo-screens').appendChild(app.overlay);
    }
    appFont(function () { phoneEl.classList.add('app-font'); });

    /* Keep the status bar clock at 9:41 to match the side phones, and overlay the
       narrower Dynamic Island cutout to match the 3D tour phone. */
    var sbClock = el('div', 'sb-clock', '9:41');
    sbClock.setAttribute('aria-hidden', 'true');
    var phoneScreens = phoneEl.querySelector('.demo-screens');
    var phoneIsle = el('div', 'phone-isle');
    phoneIsle.setAttribute('aria-hidden', 'true');
    phoneScreens.appendChild(sbClock);
    phoneScreens.appendChild(phoneIsle);
    appFont(function () { sbClock.classList.add('is-ready'); });

    /* "Show what's clickable/tappable": outlines every control, each in its own shape.
       They stay until the reader uses the phone, or presses the button again. */
    if (showBtn) {
      var showLabel = showBtn.querySelector('.u');
      if (showLabel) showLabel.textContent = VERB === 'Click' ? 'Show what\u2019s clickable' : 'Show what\u2019s tappable';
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
    }

    /* Load the next screens and play the first cue once the phone is near. */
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
  }

  /* ---- The two side phones: short sequences that play by themselves once
     they are in view and then loop: play, rest on the last frame, start
     again. One clock drives each: it only advances while the phone is on
     screen and the tab is visible. Under reduced motion they stay on the
     last frame. ---- */
  var SEQ_REST = 1500;   // the pause on the last frame before a sequence starts again
  var seqs = [];
  var seqsPaused = reduced();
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
      if (s.state !== 'playing' || seqsPaused) return;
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
      if (s.state !== 'playing' || s.raf || !s.vis || seqsPaused) return;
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
    s.pause = function () {
      cancel();
      o.host.classList.remove('is-playing');
    };
    s.finish = finish;
    s.play = function () {
      if (!s.ready || !s.vis || seqsPaused) return;
      if (s.state === 'idle' || s.state === 'done') start();
      else { o.host.classList.add('is-playing'); resume(); }
    };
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
      if (seqsPaused) {
        if (s.state === 'idle') finish();
        return;
      }
      s.play();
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
    var seqPauseBtn = document.getElementById('seq-pause');
    var syncSeqPause = function () {
      if (!seqPauseBtn) return;
      seqPauseBtn.setAttribute('aria-pressed', seqsPaused ? 'true' : 'false');
    };
    var setSeqsPaused = function (paused, toFinal) {
      seqsPaused = paused;
      syncSeqPause();
      seqs.forEach(function (s) {
        if (paused) { if (toFinal && s.ready) s.finish(); else s.pause(); }
        else s.play();
      });
    };
    if (seqPauseBtn) {
      syncSeqPause();
      seqPauseBtn.addEventListener('click', function () { setSeqsPaused(!seqsPaused, false); });
    }
    if (reduceMq) {
      var onSeqRm = function () { if (reduced()) setSeqsPaused(true, true); };
      if (reduceMq.addEventListener) reduceMq.addEventListener('change', onSeqRm);
      else if (reduceMq.addListener) reduceMq.addListener(onSeqRm);
    }
    seqTimer = setInterval(checkSeqs, 700);
    checkSeqs();
  }

  if (DEMO_DEBUG || /[?&]probe\b/.test(location.search)) window.__demo = { PHONE: PHONE, MAC: MAC, phone: phone, seqs: seqs };

  /* ---- Murmur on Mac: a live window from 1024px up. Below that the window
     would be too small to read or press, so the picture stays. No "Try me"
     here, and nothing below touches the phone's hint. ---- */
  var macEl = document.getElementById('mac-demo');
  if (macEl && window.MurmurMac) {
    var macCap = document.getElementById('mac-cap');
    var macTools = document.getElementById('mac-tools');
    var macShow = document.getElementById('mac-show');
    var macRestart = document.getElementById('mac-restart');
    var macMq = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : null;
    var macApp = null, macShowing = false;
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

})();
