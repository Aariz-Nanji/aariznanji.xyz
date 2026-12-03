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

  /* ---- Live demos: the phone and the Mac window.
     Each screen is a screenshot with real buttons laid over the controls drawn
     on it. Boxes are [x, y, width, height] in the screenshot's own points
     (393 x 852 for the phone, 1280 x 800 for the Mac), so they scale with it.
     Only controls that have a screen to go to get a button.
     Add ?debug to the address to see the boxes. ---- */
  var VERB = fineMq && fineMq.matches ? 'Click' : 'Tap';
  var DEMO_DEBUG = /[?&]debug\b/.test(location.search);
  var BACK = [19, 66, 56, 56];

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
    link.href = 'https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@400;500;600&display=swap';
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

  function off(label, box) { return { off: true, label: label, box: box }; }
  var MORE = [321, 68, 52, 52], SHARE = [260, 68, 52, 52];

  var PHONE = {
    w: 393, h: 852, iw: 786, ih: 1704, start: 'library',
    screens: {
      library: {
        src: 'assets/demo-library.webp', depth: 0, name: 'Library', hint: '{v} Record.',
        alt: 'Murmur on iPhone: the lecture library, with lecture cards and a Record button',
        hots: [
          { to: 'recording', label: 'Record', box: [238, 748, 138, 64], lead: true },
          { to: 'search', label: 'Search', box: [258, 74, 56, 56] },
          { to: 'settings', label: 'Settings', box: [320, 74, 56, 56] },
          { to: 'processing', label: 'Open Thermodynamics 4, Entropy: notes still being written', box: [21, 225, 352, 155] },
          { to: 'note', label: 'Open Eigenvalues and eigenvectors', box: [21, 393, 170, 167] },
          off('The All filter', [25, 171, 51, 34]),
          off('The Linear Algebra filter', [85, 171, 147, 34]),
          off('The Thermodynamics filter', [240, 171, 153, 34]),
          off('The July Crisis lecture', [204, 394, 170, 119]),
          off('The Study skills lecture', [204, 526, 170, 145]),
          off('The Externalities lecture', [21, 575, 171, 208]),
          off('The Determinants lecture', [204, 684, 170, 60]),
          off('The Chirality lecture', [21, 797, 171, 55])
        ]
      },
      recording: {
        src: 'assets/demo-recording.webp', depth: 1, name: 'Recording', hint: '{v} Mark to pin a moment, then Stop.',
        alt: 'Murmur on iPhone: recording a lecture, with a running timer, a waveform, marked moments, and Pause, Mark and Stop buttons',
        hots: [
          { action: 'mark', label: 'Mark this moment', box: [150, 651, 94, 122], lead: true },
          { action: 'pause', label: 'Pause or resume the recording', box: [30, 668, 68, 88] },
          { to: 'processing', label: 'Stop recording', box: [297, 668, 66, 86] },
          off('The recording menu', [20, 68, 52, 52]),
          off('Changing the folder', [38, 216, 136, 34])
        ]
      },
      processing: {
        src: 'assets/demo-processing.webp', depth: 2, name: 'After you stop', hint: 'The notes are being written. {v} Marks to see yours.',
        alt: 'Murmur on iPhone: a lecture that is saved, transcribed and uploaded, with its notes being written',
        hots: [
          { to: 'library', label: 'Back to the library', box: BACK },
          { to: 'tmarks', label: 'Marks for this lecture', box: [267, 663, 110, 48], lead: true },
          off('The lecture menu', MORE),
          off('The whole transcript of this lecture', [20, 765, 353, 56])
        ]
      },
      tmarks: {
        src: 'assets/demo-processing.webp', depth: 3, name: 'Your marks', hint: 'Every mark keeps its time. {v} Notes to go back.',
        alt: 'Murmur on iPhone: the marks made during a lecture, listed by time',
        hots: [
          { to: 'processing', label: 'Back', box: BACK },
          { to: 'processing', label: 'Notes', box: [21, 258, 112, 48], lead: true },
          off('The transcript of this lecture', [141, 258, 113, 48]),
          off('The lecture menu', MORE)
        ]
      },
      note: {
        src: 'assets/demo-note.webp', depth: 1, name: 'Lecture note', hint: '{v} Transcript or Marks.',
        alt: 'Murmur on iPhone: structured notes for a lecture, with a summary, a marked quote and results',
        hots: [
          { to: 'library', label: 'Back to the library', box: BACK },
          { to: 'transcript', label: 'Transcript', box: [141, 258, 113, 48], lead: true },
          { to: 'marks', label: 'Marks', box: [262, 258, 112, 48] },
          off('Export', SHARE),
          off('The lecture menu', MORE)
        ]
      },
      transcript: {
        src: 'assets/demo-transcript.webp', depth: 1, name: 'Transcript', hint: '{v} Notes, Marks, or the back arrow.',
        alt: 'Murmur on iPhone: the transcript of a lecture, with a marked passage',
        hots: [
          { to: 'library', label: 'Back to the library', box: BACK },
          { to: 'note', label: 'Notes', box: [21, 258, 112, 48], lead: true },
          { to: 'marks', label: 'Marks', box: [262, 258, 112, 48] },
          off('Export', SHARE),
          off('The lecture menu', MORE)
        ]
      },
      marks: {
        src: 'assets/demo-note.webp', depth: 1, name: 'Marks', hint: 'One mark, with the quote around it. {v} Notes.',
        alt: 'Murmur on iPhone: the marks made in a lecture, each with the quote around it',
        hots: [
          { to: 'library', label: 'Back to the library', box: BACK },
          { to: 'note', label: 'Notes', box: [21, 258, 112, 48], lead: true },
          { to: 'transcript', label: 'Transcript', box: [141, 258, 113, 48] },
          off('Export', SHARE),
          off('The lecture menu', MORE)
        ]
      },
      search: {
        src: 'assets/demo-search.webp', depth: 1, name: 'Search', hint: '{v} the search field.',
        alt: 'Murmur on iPhone: search, with recent searches and folders',
        hots: [
          { to: 'results', label: 'Search for eigen', box: [22, 74, 284, 56], lead: true },
          { to: 'library', label: 'Cancel search', box: [310, 80, 70, 44] },
          { to: 'results', ghost: true, box: [0, 553, 393, 232] },
          off('Clearing recent searches', [326, 196, 54, 32]),
          off('This recent search', [22, 232, 351, 50]),
          off('This recent search', [22, 284, 351, 50]),
          off('This recent search', [22, 336, 351, 50]),
          off('Searching in Linear Algebra', [25, 446, 147, 36]),
          off('Searching in Thermodynamics', [179, 446, 168, 36]),
          off('Searching in Modern History', [25, 490, 154, 36]),
          off('Searching in Microeconomics', [187, 490, 163, 36]),
          off('Switching keyboards', [16, 785, 46, 40]),
          off('Dictation', [332, 785, 46, 40])
        ]
      },
      results: {
        src: 'assets/demo-search-results.webp', depth: 2, name: 'Search results', hint: '{v} a result.',
        alt: 'Murmur on iPhone: live search results for eigen, in lecture titles, notes and transcripts',
        hots: [
          { to: 'search', label: 'Clear the search', box: [254, 84, 36, 36] },
          { to: 'library', label: 'Cancel search', box: [310, 80, 70, 44] },
          { to: 'note', label: 'Open Eigenvalues and eigenvectors', box: [22, 170, 351, 88] },
          { to: 'match', label: 'Open the match in the notes', box: [22, 302, 351, 80], lead: true },
          off('This result', [22, 394, 351, 82]),
          off('This result', [22, 524, 351, 36]),
          off('Typing another search', [0, 562, 393, 266])
        ]
      },
      match: {
        src: 'assets/demo-search-match.webp', depth: 3, name: 'A match in the notes', hint: '{v} Done.',
        alt: 'Murmur on iPhone: a lecture note opened at a search match, with the matching result outlined',
        hots: [
          { to: 'results', label: 'Back to the search results', box: BACK },
          { to: 'note', label: 'Done', box: [296, 199, 76, 50], lead: true },
          off('The previous match', [194, 201, 46, 46]),
          off('The next match', [245, 201, 46, 46]),
          off('Export', SHARE),
          off('The lecture menu', MORE)
        ]
      },
      settings: {
        src: 'assets/demo-settings.webp', depth: 1, name: 'Settings', hint: '{v} a row with a screen behind it.',
        alt: 'Murmur on iPhone: settings for privacy, recording, the library and this iPhone',
        hots: [
          { to: 'library', label: 'Back to Lectures', box: [19, 68, 134, 56] },
          { to: 'lockset', label: 'Lock Screen and widgets', box: [22, 230, 351, 52] },
          { to: 'markset', label: 'Marks', box: [22, 383, 351, 52] },
          { to: 'folders', label: 'Folders', box: [22, 534, 351, 54], lead: true },
          off('How Murmur handles your recordings', [22, 283, 351, 52]),
          off('The speech model setting', [22, 436, 351, 52]),
          off('The server setting', [22, 636, 351, 52]),
          off('The device key', [22, 689, 351, 52])
        ]
      },
      lockset: {
        src: 'assets/demo-lockset.webp', depth: 2, name: 'Lock Screen and widgets', hint: '{v} Settings to go back.',
        alt: 'Murmur on iPhone: the Lock Screen and widgets setting, with a preview of the recording as anyone near the phone sees it',
        hots: [
          { to: 'settings', label: 'Back to Settings', box: [19, 68, 130, 56], lead: true },
          off('The lecture name switch', [20, 478, 353, 56]),
          off('Home Screen widgets', [20, 662, 353, 49]),
          off('Lock Screen widgets', [20, 711, 353, 49]),
          off('StandBy', [20, 760, 353, 49])
        ]
      },
      markset: {
        src: 'assets/demo-markset.webp', depth: 2, name: 'Marks setting', hint: '{v} Settings to go back.',
        alt: 'Murmur on iPhone: the Marks setting, with a preview of how a mark comes back in the notes',
        hots: [
          { to: 'settings', label: 'Back to Settings', box: [19, 68, 130, 56], lead: true },
          off('The add-a-word switch', [20, 452, 353, 56])
        ]
      },
      folders: {
        src: 'assets/demo-folders.webp', depth: 2, name: 'Folders', hint: '{v} the plus for a new folder.',
        alt: 'Murmur on iPhone: folders, each with a subject that shapes its notes',
        hots: [
          { to: 'settings', label: 'Back to Settings', box: [19, 68, 130, 56] },
          { to: 'newfolder', label: 'New folder', box: [321, 70, 52, 52], lead: true },
          off('The Linear Algebra folder', [22, 266, 351, 65]),
          off('The Thermodynamics folder', [22, 331, 351, 65]),
          off('The Microeconomics folder', [22, 396, 351, 65]),
          off('The Modern History folder', [22, 461, 351, 65]),
          off('The Organic Chemistry folder', [22, 526, 351, 65]),
          off('The No folder group', [22, 611, 351, 64])
        ]
      },
      newfolder: {
        src: 'assets/demo-newfolder.webp', depth: 3, name: 'New folder', hint: 'A folder has a subject, and the subject shapes the notes. {v} Cancel.',
        alt: 'Murmur on iPhone: a new folder, with a name, a colour and a subject that sets the kind of notes',
        hots: [
          { to: 'folders', label: 'Cancel', box: [20, 70, 96, 54], lead: true },
          off('Saving a folder', [288, 70, 86, 54]),
          off('Naming the folder', [20, 222, 353, 58]),
          off('Choosing a colour', [20, 318, 353, 60]),
          off('Choosing a subject', [20, 414, 353, 156])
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
        if (img.getAttribute('src') !== srcFor(id)) img.src = srcFor(id);
      } else {
        img = document.createElement('img');
        img.alt = sc.alt;
        img.decoding = 'async';
        img.width = cfg.iw;
        img.height = cfg.ih;
        img.src = srcFor(id);
        d.appendChild(img);
      }
      sc.hots.forEach(function (h) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'hot' + (h.lead ? ' hot--lead' : '') + (h.ghost ? ' hot--ghost' : '') + (h.off ? ' hot--off' : '');
        b.style.left = pct(h.box[0], cfg.w);
        b.style.top = pct(h.box[1], cfg.h);
        b.style.width = pct(h.box[2], cfg.w);
        b.style.height = pct(h.box[3], cfg.h);
        if (h.ghost) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
        else if (h.off) { b.setAttribute('aria-label', h.label + ': not in this demo'); b.setAttribute('aria-disabled', 'true'); }
        else b.setAttribute('aria-label', h.label);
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
      cfg.screens[id].hots.forEach(function (h) { if (h.to && !h.off) build(h.to); });
    }
    function caption(hint) {
      var sc = cfg.screens[current];
      if (capName) capName.textContent = sc.name;
      if (capHint) capHint.textContent = (hint || sc.hint).replace('{v}', VERB);
    }
    function focusLead() {
      var n = nodes[current];
      var b = n.el.querySelector('.hot--lead') || n.el.querySelector('.hot:not(.hot--off)');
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
      if (h.off) { caption(h.label + ' isn\u2019t part of this demo.'); return; }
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
      if (e.key === 'Escape' && current !== cfg.start) { e.preventDefault(); api.restart(); focusLead(); }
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
        var want = srcFor(id);
        if (nodes[id].img.getAttribute('src') !== want) nodes[id].img.src = want;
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
    hint.textContent = 'Try me. ' + VERB + ' Record.';
    var hintOn = false, hintTimer = 0;
    var hideHint = function () {
      if (!hintOn) return;
      hintOn = false;
      clearTimeout(hintTimer);
      hint.classList.remove('on');
    };

    fitApp(phoneEl);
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
        }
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
        }
      },
      onShow: function (id, prev) {
        if (id === 'recording') {
          if (prev === 'library') recReset();
          recRun();
        } else {
          recStop();
        }
        if (id === 'processing' || id === 'tmarks') drawMarksOut();
      },
      onRestart: function () { recStop(); recReset(); drawMarksOut(); },
      onUse: function () {
        sessionFlag('demo-used', true);
        if (restartBtn) restartBtn.hidden = false;
        hideHint();
      }
    });
    phoneEl.appendChild(hint);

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

    /* "Show what's tappable": outlines every live control for a few seconds. */
    if (showBtn) {
      var showTimer = 0;
      showBtn.addEventListener('click', function () {
        clearTimeout(showTimer);
        phoneEl.classList.add('show-hots');
        showBtn.setAttribute('aria-pressed', 'true');
        phone.caption('Outlined controls work. Dimmed ones aren’t in this demo.');
        showTimer = setTimeout(function () {
          phoneEl.classList.remove('show-hots');
          showBtn.setAttribute('aria-pressed', 'false');
        }, 4000);
      });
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

    /* The nudge. If the reader scrolls on past the phone without having tried
       it, a small label points at Record: once per visit, gone after a few
       seconds, on any use of the demo, or when the phone leaves the screen. */
    var NUDGE = { ready: 0.3, heldShare: 0.6, freeShare: 0.28, stay: 7000 };
    var nudged = sessionFlag('demo-nudged') || sessionFlag('demo-used');
    var readyY = null, lastY = window.pageYOffset || 0, nudgeTick = false;
    var showHint = function () {
      nudged = true;
      sessionFlag('demo-nudged', true);
      hintOn = true;
      hint.classList.add('on');
      phone.cue();
      hintTimer = setTimeout(hideHint, NUDGE.stay);
    };
    var checkNudge = function () {
      nudgeTick = false;
      var y = window.pageYOffset || root.scrollTop || 0;
      var down = y > lastY;
      lastY = y;
      var h = window.innerHeight || root.clientHeight;
      var r = phoneEl.getBoundingClientRect();
      var navH = nav ? nav.offsetHeight : 64;
      if (hintOn) {
        if (r.bottom < navH + 40 || r.top > h - 40) hideHint();
        return;
      }
      if (nudged || phone.used || phone.current() !== 'library') return;
      if (r.bottom <= 0 || r.top >= h) { if (r.top >= h) readyY = null; return; }
      var record = r.top + r.height * 0.92;      // where the Record button sits
      var past = false;
      if (pin && window.getComputedStyle(pin).position === 'sticky') {
        // Held: most of the hold has been scrolled through.
        var room = hold.offsetHeight - pin.offsetHeight;
        var stuckAt = parseFloat(window.getComputedStyle(pin).top) || 0;
        past = room > 0 && (stuckAt - hold.getBoundingClientRect().top) / room >= NUDGE.heldShare;
      } else {
        // Not held: the phone came into view and the reader kept going.
        if (readyY === null) { if (r.top < h * NUDGE.ready) readyY = y; return; }
        past = y - readyY >= h * NUDGE.freeShare;
      }
      if (down && past && record > navH + 48 && record < h - 12) showHint();
    };
    window.addEventListener('scroll', function () {
      if ((nudged && !hintOn) || nudgeTick) return;
      nudgeTick = true;
      requestAnimationFrame(checkNudge);
    }, { passive: true });
  }

  /* ---- The two side phones: short sequences that play by themselves once
     they are in view, then rest on their last frame until Replay is pressed.
     One clock drives each: it only advances while the phone is on screen and
     the tab is visible, and it stops for good at the end. ---- */
  var seqs = [];
  function makeSeq(o) {
    var s = { state: 'idle', t: 0, idx: 0, raf: 0, last: 0, vis: false, ready: false, built: false, host: o.host };
    function cancel() { if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; } }
    function finish() {
      cancel();
      s.state = 'done';
      s.t = o.dur;
      o.final();
      o.host.classList.remove('is-playing');
      if (o.btn) o.btn.hidden = false;
    }
    function loop(now) {
      s.raf = 0;
      if (s.state !== 'playing') return;
      var dt = now - s.last;
      s.last = now;
      if (dt > 0) s.t += Math.min(dt, 120);
      while (s.idx < o.steps.length && o.steps[s.idx].at <= s.t) { o.steps[s.idx].run(); s.idx += 1; }
      if (o.frame) o.frame(s.t);
      if (s.t >= o.dur) { finish(); return; }
      s.raf = requestAnimationFrame(loop);
    }
    function resume() {
      if (s.state !== 'playing' || s.raf || !s.vis) return;
      s.last = performance.now();
      s.raf = requestAnimationFrame(loop);
    }
    function start() {
      cancel();
      s.t = 0;
      s.idx = 0;
      o.reset();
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
      // Reduced motion: no autoplay, the last frame is shown and Replay is offered.
      if (s.state === 'idle') { if (reduced()) finish(); else start(); }
      else resume();
    };
    s.snapshot = o.snapshot;
    if (o.btn) o.btn.addEventListener('click', function () { if (s.ready) { s.vis = true; start(); } });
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
        btn: document.querySelector('#seq-bar-left .seq-replay'),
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
        btn: document.querySelector('#seq-bar-right .seq-replay'),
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

  var macEl = document.getElementById('mac-demo');
  if (macEl) {
    var mac = makeDemo(macEl, MAC, document.getElementById('mac-cap'), { label: 'Murmur on Mac, an interactive demo' });
    if ('IntersectionObserver' in window) {
      var macIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          macIo.disconnect();
          mac.warm();
          mac.cue();
        });
      }, { threshold: 0.5 });
      macIo.observe(macEl);
    } else {
      mac.warm();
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
