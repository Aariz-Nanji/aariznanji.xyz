// Set this to a cal.com or Calendly link to show the "Book a call" button.
var BOOKING_URL = "";

(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var fineMq = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  function reduced() { return !!(reduceMq && reduceMq.matches); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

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
    if (reduced() || isNaN(end)) return;
    var start = end - 36;
    var dur = 800;
    var t0 = null;
    function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = String(Math.round(start + (end - start) * e));
      if (p < 1) requestAnimationFrame(frame);
    }
    el.textContent = String(start);
    requestAnimationFrame(frame);
  }

  /* ---- Play-once reveals. Only things that start below the fold are hidden;
     anything already on screen at load stays exactly where it is. ---- */
  var targets = document.querySelectorAll('[data-reveal], [data-reveal-group]');
  if ('IntersectionObserver' in window) {
    var vh = window.innerHeight || root.clientHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add('in');
        each(el.querySelectorAll('[data-count]'), function (n) {
          var i = parseInt(n.parentNode.style.getPropertyValue('--i') || '0', 10);
          setTimeout(function () { countUp(n); }, i * 45);
        });
        // Once it has played, drop the classes so the element is plain again.
        setTimeout(function () { el.classList.remove('pre'); el.classList.remove('in'); }, 3200);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    each(targets, function (el) {
      if (el.hasAttribute('data-reveal-group')) {
        each(el.children, function (child, i) { child.style.setProperty('--i', i); });
      }
      if (el.getBoundingClientRect().top > vh * 0.92) {
        el.classList.add('pre');
        io.observe(el);
      }
    });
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
      var p = (h * 0.9 - r.top) / (h * 0.5 + r.height * 0.5);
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
      library: 'assets/murmur-library.png',
      notes: 'assets/murmur-notes.png',
      recording: 'assets/murmur-recording.png'
    };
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
      if (!key || !shots[key]) { hidePeek(); return; }
      if (key !== current) { current = key; peekImg.src = shots[key]; }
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
