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
      each(u.el.querySelectorAll('[data-count]'), countReset);
    };
    var play = function (u, now) {
      drop(u);
      var q = clockFor(u.el);
      var delay = Math.max(0, Math.min(q.nextAt - now, MOTION.maxLag));
      q.nextAt = now + delay + u.beat;
      if (reduced()) delay = Math.min(delay, 300);
      u.el.style.setProperty('--delay', Math.round(delay) + 'ms');
      each(u.el.querySelectorAll('[data-count]'), function (n) {
        if (reduced()) return;
        var end = parseInt(n.getAttribute('data-count'), 10);
        if (isNaN(end)) return;
        n.setAttribute('data-counting', '1');
        n.textContent = String(end - 36);
        setTimeout(function () { if (n.getAttribute('data-counting') === '1') countUp(n); }, delay + MOTION.countHold);
      });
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
