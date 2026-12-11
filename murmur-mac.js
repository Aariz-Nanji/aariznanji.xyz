/* Murmur on Mac: the window in the Murmur section, built as real markup from
   the "Desktop — macOS" designs (Library: home, Library: lecture note), so
   every control drawn on it does something. Sizes are the designs' own, in a
   1280 x 800 box that is scaled to fit its frame.
   The lecture titles, folders and the Integration by parts note come from the
   designs. The other notes and all transcripts are short sample text written
   for this demo. */
(function () {
  'use strict';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function n(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  var FOLDERS = [
    { id: 'cal', name: 'Calculus', c: '#94DCE8', count: 14, kind: 'maths' },
    { id: 'phy', name: 'Physics', c: '#8FCDBF', count: 11, kind: 'science' },
    { id: 'mic', name: 'Microeconomics', c: '#F6CD8F', count: 9, kind: 'economics' },
    { id: 'his', name: 'Modern History', c: '#F2AB93', count: 7, kind: 'history' },
    { id: 'alg', name: 'Algorithms', c: '#E7EB9F', count: 12, kind: 'computer science' }
  ];
  var UNFILED = { id: 'unf', name: 'Unfiled', c: '#C893D6', count: 3, kind: 'general' };

  var LECTURES = [
    { id: 'ibp', t: 'Integration by parts', f: 'cal', date: 'Today, 09:05', dur: '52 min',
      sum: 'Integration by parts reverses the product rule. Dr Okafor derived it in two lines, worked three examples of rising difficulty, and closed on the tabular method for integrands like x³eˣ, where the rule has to be applied three times over.',
      out: [['00:00', 'Why the product rule should run backwards'], ['08:40', 'Deriving ∫u dv = uv − ∫v du'], ['21:15', 'Three worked examples'], ['44:30', 'The tabular method']],
      res: ['Integration by parts', '∫ u dv = uv − ∫ v du', 'Holds when u and v are differentiable on the interval. Choose u so that du is simpler than u.'],
      tr: [['00:00', 'We know how to differentiate a product. Today we run that backwards.'], ['08:40', 'Integrate both sides of the product rule and move one term across. That is the whole derivation.'], ['44:30', 'When you would have to do this three times, lay it out as a table instead.']] },
    { id: 'dij', t: 'Dijkstra’s shortest paths, and why negative edges break them', f: 'alg', date: '10 Nov', dur: '50 min',
      sum: 'Dijkstra’s algorithm settles the nearest unsettled node each round. A negative edge can make a settled distance wrong, which is why it breaks.',
      out: [['00:00', 'The greedy choice'], ['17:30', 'Keeping the frontier in a priority queue'], ['38:10', 'A negative edge that breaks it']],
      res: ['Running time', 'O((V + E) log V)', 'With a binary heap for the frontier.'],
      tr: [['00:00', 'Always settle the closest node you have not settled yet.'], ['17:30', 'A heap gives you that closest node without searching the whole frontier.'], ['38:10', 'Now put a minus three on this edge and watch a settled answer go wrong.']] },
    { id: 'mkt', t: 'Market failure', f: 'mic', date: '6 Nov', dur: '55 min',
      sum: 'A market fails when the price leaves out a cost or a benefit. Public goods and externalities were the two cases in this lecture.',
      out: [['00:00', 'What the price misses'], ['19:45', 'Public goods'], ['40:20', 'Taxes and subsidies']],
      tr: [['00:00', 'The price only carries what the buyer and the seller care about.'], ['19:45', 'Nobody can be kept out of a public good, so nobody wants to pay for it.'], ['40:20', 'A tax puts the missing cost back into the price.']] },
    { id: 'ped', t: 'Price elasticity of demand', f: 'mic', date: '11 Nov', dur: '58 min',
      sum: 'Price elasticity of demand measures how far quantity moves when the price does. Above one, demand is elastic and a price rise cuts revenue.',
      out: [['00:00', 'What elasticity measures'], ['22:10', 'Elastic and inelastic demand'], ['34:12', 'What it does to revenue']],
      res: ['Elasticity', 'PED = % change in quantity ÷ % change in price', 'Read it as a size: ignore the minus sign.'],
      tr: [['00:00', 'If the price goes up ten per cent, how much less do people buy?'], ['22:10', 'Bigger than one, we call the demand elastic.'], ['34:12', 'So with elastic demand, putting the price up brings in less money, not more.']] },
    { id: 'sub', t: 'Substitution, and when it fails', f: 'cal', date: '10 Nov', dur: '48 min',
      sum: 'Substitution undoes the chain rule: pick u so that du is already sitting in the integrand. When no such u exists it fails, and you reach for parts.',
      out: [['00:00', 'Spotting the inner function'], ['14:20', 'Changing the limits'], ['31:05', 'When substitution fails']],
      res: ['Substitution', '∫ f(g(x)) g′(x) dx = ∫ f(u) du', 'Change the limits when you change the variable.'],
      tr: [['00:00', 'Look for a function sitting inside another one, with its derivative next to it.'], ['14:20', 'New variable, new limits. Do not carry the old ones across.'], ['31:05', 'Here there is no derivative to pair it with, so substitution gets us nowhere.']] },
    { id: 'imp', t: 'Improper integrals', f: 'cal', date: '29 Oct', dur: '47 min', only: true,
      tr: [['00:00', 'What does it mean to integrate all the way out to infinity?'], ['16:40', 'Replace the infinity with b, integrate, then let b grow.'], ['39:55', 'One over x diverges. One over x squared converges. Remember that pair.']] },
    { id: 'gra', t: 'The Great Reform Act, 1832', f: 'his', date: '11 Nov', dur: '1h 02m', big: 'Rotten boroughs, the 1831 riots, and who could vote afterwards.',
      sum: 'Rotten boroughs, the 1831 riots, and who could vote afterwards. The Act redrew the seats and widened the vote, though most people still had none.',
      out: [['00:00', 'The old system and its rotten boroughs'], ['24:30', 'The 1831 riots'], ['47:15', 'Who could vote afterwards']],
      tr: [['00:00', 'Some seats had a handful of voters. Some growing towns had no seat at all.'], ['24:30', 'When the Lords threw the bill out, the riots started within days.'], ['47:15', 'More men could vote after 1832, but it was still a small share of the country.']] },
    { id: 'cap', t: 'Capacitors in series and parallel', f: 'phy', date: '9 Nov', dur: '46 min',
      sum: 'Capacitors in parallel add. In series their reciprocals add. It is the opposite way round from resistors.',
      out: [['00:00', 'In parallel'], ['15:50', 'In series'], ['33:20', 'A mixed network']],
      res: ['In series', '1/C = 1/C₁ + 1/C₂', 'In parallel: C = C₁ + C₂.'],
      tr: [['00:00', 'Side by side, they share the voltage and the charges add.'], ['15:50', 'End to end, they share the charge and the voltages add.'], ['33:20', 'Collapse the parallel pair first, then treat what is left as a series.']] },
    { id: 'soc', t: 'Society meeting: committee handover', f: 'unf', date: '8 Nov', dur: '31 min',
      sum: 'Handover meeting for the society committee: who takes which role, where the accounts are, and the dates for next term.',
      out: [['00:00', 'Roles'], ['11:05', 'The accounts'], ['24:40', 'Dates for next term']],
      tr: [['00:00', 'Let us go round the roles first and say who is taking each one.'], ['11:05', 'The accounts are in the shared folder. Two people need to sign anything off.'], ['24:40', 'First meeting of next term is in the second week.']] },
    { id: 'ele', t: 'Electric potential', f: 'phy', date: 'Today 11:00', dur: '', state: 'writing',
      tr: [['00:00', 'Potential is the energy per unit charge at a point in the field.'], ['18:25', 'Only differences in potential ever matter. The zero is yours to choose.'], ['41:10', 'The field points the way the potential falls fastest.']] },
    { id: 'zoom', t: 'Zoom call, 47 min', f: 'unf', date: 'Today 10:02', dur: '47 min', state: 'saving' },
    { id: 'ftc', t: 'The fundamental theorem of calculus', f: 'cal', date: '5 Nov', dur: '55 min', listOnly: true,
      sum: 'Differentiation and integration undo each other. The first part says the area function has the integrand as its derivative. The second turns a definite integral into two evaluations.',
      out: [['00:00', 'A little history: Newton and Leibniz'], ['12:30', 'The area function'], ['36:45', 'Evaluating with an antiderivative']],
      res: ['Second part', '∫ₐᵇ f(x) dx = F(b) − F(a)', 'F is any antiderivative of f on [a, b].'],
      tr: [['00:00', 'First, a little history: Newton and Leibniz got here separately.'], ['12:30', 'Call the area up to x a function of x, and ask what its derivative is.'], ['36:45', 'So to integrate, find an antiderivative and subtract.']] },
    { id: 'rie', t: 'Riemann sums', f: 'cal', date: '3 Nov', dur: '50 min', listOnly: true,
      sum: 'A Riemann sum adds up thin rectangles under a curve. As the strips get thinner, the sum settles on the integral.',
      out: [['00:00', 'Left, right and midpoint sums'], ['20:15', 'Making the strips thinner'], ['39:30', 'Taking the limit']],
      res: ['Definite integral', '∫ₐᵇ f(x) dx = lim Σ f(xᵢ) Δx', 'With Δx = (b − a) / n, as n grows.'],
      tr: [['00:00', 'Cut the area into strips and add up the rectangles.'], ['20:15', 'Double the number of strips and the error roughly halves.'], ['39:30', 'The integral is what that sum is heading towards.']] },
    { id: 'mvt', t: 'The mean value theorem', f: 'cal', date: '27 Oct', dur: '51 min', listOnly: true,
      sum: 'Somewhere between a and b, the tangent is parallel to the chord. Most of the later proofs lean on this one step.',
      out: [['00:00', 'Rolle’s theorem first'], ['18:50', 'Tilting the picture'], ['37:20', 'What it lets us prove']],
      res: ['Mean value theorem', 'f′(c) = (f(b) − f(a)) / (b − a)', 'For some c between a and b, with f continuous on [a, b] and differentiable inside.'],
      tr: [['00:00', 'Start with the special case where the two ends are level.'], ['18:50', 'Now tilt the whole picture and the same argument still works.'], ['37:20', 'This is how we show a function with zero derivative is constant.']] }
  ];
  var HOME = { c1: ['ibp', 'dij', 'mkt'], c2: ['ped', 'sub', 'imp'], big: 'gra', pair: ['cap', 'soc'], top: ['ele', 'zoom'] };
  var LISTS = { cal: [['ibp', 'ftc', 'imp'], ['sub', 'rie', 'mvt']], phy: [['ele'], ['cap']], mic: [['ped'], ['mkt']], his: [['gra'], []], alg: [['dij'], []], unf: [['zoom'], ['soc']] };

  var ICON = {
    grid: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="5.5" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="9" y="1.5" width="5.5" height="4" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="1.5" y="10.5" width="5.5" height="4" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="9" y="7.5" width="5.5" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m12.2 12.2 3.6 3.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    x: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m3 3 8 8M11 3l-8 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  window.MurmurMac = function (host, capEl, o) {
    o = o || {};
    var capName = capEl ? capEl.querySelector('.demo-cap-name') : null;
    var capHint = capEl ? capEl.querySelector('.demo-cap-hint') : null;
    var S, app = n('div', 'mm'), used = false, regenTimer = 0, V = o.verb || 'Click';
    app.setAttribute('role', 'group');
    app.setAttribute('aria-label', 'Murmur on Mac, an interactive demo');

    function reset() {
      clearTimeout(regenTimer);
      S = { view: 'home', folder: null, sel: null, tab: 'note', search: false, q: '', closed: false, wide: false, regen: false };
    }
    function folder(id) {
      if (id === 'unf') return UNFILED;
      for (var i = 0; i < FOLDERS.length; i++) if (FOLDERS[i].id === id) return FOLDERS[i];
      return null;
    }
    function lect(id) { for (var i = 0; i < LECTURES.length; i++) if (LECTURES[i].id === id) return LECTURES[i]; return null; }
    function say(name, hint) {
      if (capName) capName.textContent = name;
      if (capHint) capHint.textContent = hint;
    }
    function tap(cls, label, fn, html) {
      var b = n('button', 'mt ' + cls, html);
      b.type = 'button';
      if (label) b.setAttribute('aria-label', label);
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!used) { used = true; if (o.onUse) o.onUse(); }
        fn(b);
      });
      return b;
    }
    function keep(sel) {
      // Put the focus back on the same control after a redraw.
      var el = sel ? app.querySelector(sel) : null;
      if (el && document.activeElement && (app.contains(document.activeElement) || document.activeElement === document.body)) {
        try { el.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    function openFolder(id, sel, tab) {
      var cols = LISTS[id] || [[], []];
      S.view = 'folder'; S.folder = id; S.search = false; S.q = '';
      S.sel = sel || cols[0][0] || cols[1][0] || null;
      S.tab = tab || 'note';
      var l = lect(S.sel);
      if (l && (l.only || l.state === 'writing') && !tab) S.tab = l.only ? 'transcript' : 'note';
      S.regen = false;
      draw();
    }
    function goHome() { S.view = 'home'; S.folder = null; S.sel = null; S.search = false; S.q = ''; S.regen = false; draw(); }

    /* ---- Sidebar ---- */
    function sidebar() {
      var sb = n('div', 'mm-side');
      var lights = n('div', 'mm-lights');
      lights.appendChild(tap('mm-light mm-light--r', 'Close the window', function () { S.closed = true; draw(); keep('.mm-reopen'); }));
      lights.appendChild(tap('mm-light mm-light--y', 'Minimise the window', function () { S.closed = true; draw(); keep('.mm-reopen'); }));
      lights.appendChild(tap('mm-light mm-light--g', 'Hide or show the sidebar', function () { S.wide = !S.wide; draw(); keep('.mm-light--g, .mm-light--solo'); }));
      sb.appendChild(lights);
      sb.appendChild(n('div', 'mm-brand', 'Murmur'));
      var rows = n('div', 'mm-rows');
      rows.appendChild(tap('mm-row' + (S.view === 'home' ? ' is-on' : ''), null, goHome, '<span class="mm-ic">' + ICON.grid + '</span><span class="mm-row-n">All lectures</span>'));
      rows.appendChild(frow(UNFILED));
      sb.appendChild(rows);
      var fs = n('div', 'mm-rows');
      fs.appendChild(n('div', 'mm-rows-h', 'Folders'));
      FOLDERS.forEach(function (f) { fs.appendChild(frow(f)); });
      sb.appendChild(fs);
      sb.appendChild(n('div', 'mm-grow'));
      sb.appendChild(n('div', 'mm-foot', '<i></i><div><b>Ready</b><span>Transcribed on this Mac.</span></div>'));
      return sb;
    }
    function frow(f) {
      var on = S.view === 'folder' && S.folder === f.id;
      return tap('mm-row' + (on ? ' is-on' : ''), f.name + ', ' + f.count + ' lectures', function () { openFolder(f.id); keep('.mm-row.is-on'); },
        '<span class="mm-ic"><i class="mm-dot" style="background:' + f.c + '"></i></span><span class="mm-row-n">' + esc(f.name) + '</span><span class="mm-row-c">' + f.count + '</span>');
    }

    /* ---- Home ---- */
    function openLect(id, tab) { var l = lect(id); openFolder(l.f, id, tab); keep('.mm-lc.is-sel'); }
    function card(l, cls) {
      var f = folder(l.f);
      if (l.only) {
        return tap('mm-card mm-card--only ' + (cls || ''), 'Open ' + l.t + ', transcript only', function () { openLect(l.id); },
          '<span class="mm-card-t">' + esc(l.t) + '</span><span class="mm-card-m mm-card-m--only"><span class="mm-tag">Transcript only</span><span>' + l.date + ' · ' + f.name + ' · ' + l.dur + '</span></span>');
      }
      var b = tap('mm-card ' + (cls || ''), 'Open ' + l.t, function () { openLect(l.id); },
        '<span class="mm-card-t">' + esc(l.t) + '</span>' +
        (l.big && cls === 'mm-card--big'
          ? '<span class="mm-card-b">' + esc(l.big) + '</span><span class="mm-card-row"><span>' + f.name + ' · ' + l.dur + '</span><span>' + l.date + '</span></span>'
          : '<span class="mm-card-m"><span>' + l.date + '</span><span>' + f.name + ' · ' + l.dur + '</span></span>'));
      b.style.background = f.c;
      return b;
    }
    function progress(l) {
      var w = l.state === 'writing';
      var box = n('div', 'mm-prog ' + (w ? 'mm-prog--w' : 'mm-prog--s'));
      var f = folder(l.f);
      box.appendChild(tap('mm-prog-main', 'Open ' + l.t, function () { openLect(l.id); },
        '<span class="mm-prog-h"><span class="mm-prog-t">' + esc(l.t) + '</span><span class="mm-prog-w">' + f.name + ' · ' + l.date + '</span></span>' +
        '<span class="mm-bars">' + (w ? '<i class="a"></i><i class="a"></i><i class="a"></i><i></i>' : '<i class="b"></i><i class="c"></i><i></i><i></i>') + '</span>' +
        '<span class="mm-prog-s">' + (w ? 'Making notes… The transcript is ready to read now.' : 'Saved on this Mac · transcribing here…') + '</span>'));
      if (w) box.appendChild(tap('mm-chip mm-prog-btn', 'Read the transcript of ' + l.t, function () { openLect(l.id, 'transcript'); }, 'Read transcript'));
      return box;
    }
    function matches(q) {
      q = q.toLowerCase();
      return LECTURES.filter(function (l) {
        var f = folder(l.f);
        var hay = [l.t, f.name, l.sum || ''].concat((l.out || []).map(function (r) { return r[1]; }), (l.tr || []).map(function (r) { return r[1]; })).join(' ').toLowerCase();
        return hay.indexOf(q) > -1;
      });
    }
    function home() {
      var h = n('div', 'mm-home');
      var head = n('div', 'mm-head');
      if (S.search) {
        var field = n('label', 'mm-field');
        field.innerHTML = ICON.search;
        var input = n('input', 'mm-input');
        input.type = 'text';
        input.setAttribute('aria-label', 'Search lectures');
        input.placeholder = 'Search titles, folders, notes and transcripts';
        input.value = S.q;
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.addEventListener('input', function () {
          S.q = input.value;
          if (!used) { used = true; if (o.onUse) o.onUse(); }
          drawResults(h);
          caption();
        });
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') { e.stopPropagation(); S.search = false; S.q = ''; draw(); keep('.mm-sbtn'); }
        });
        field.appendChild(input);
        field.appendChild(tap('mm-clear', 'Close search', function () { S.search = false; S.q = ''; draw(); keep('.mm-sbtn'); }, ICON.x));
        head.appendChild(field);
        h.appendChild(head);
        h.appendChild(n('div', 'mm-res'));
        drawResults(h);
        return h;
      }
      head.appendChild(n('div', 'mm-head-t', '<div class="mm-h1">Lectures</div><div class="mm-sub">One is still being written up. Everything else is ready to read.</div>'));
      head.appendChild(tap('mm-sbtn', 'Search', function () { S.search = true; draw(); var i = app.querySelector('.mm-input'); if (i) { try { i.focus({ preventScroll: true }); } catch (e) {} } }, ICON.search));
      h.appendChild(head);
      var top = n('div', 'mm-top');
      HOME.top.forEach(function (id) { top.appendChild(progress(lect(id))); });
      h.appendChild(top);
      var grid = n('div', 'mm-grid');
      var c1 = n('div', 'mm-col'), c2 = n('div', 'mm-col'), c3 = n('div', 'mm-col mm-col--2'), pair = n('div', 'mm-pair');
      HOME.c1.forEach(function (id) { c1.appendChild(card(lect(id))); });
      HOME.c2.forEach(function (id) { c2.appendChild(card(lect(id))); });
      c3.appendChild(card(lect(HOME.big), 'mm-card--big'));
      HOME.pair.forEach(function (id) { pair.appendChild(card(lect(id))); });
      c3.appendChild(pair);
      grid.appendChild(c1); grid.appendChild(c2); grid.appendChild(c3);
      h.appendChild(grid);
      return h;
    }
    function drawResults(h) {
      var box = h.querySelector('.mm-res');
      if (!box) return;
      box.innerHTML = '';
      var q = S.q.trim();
      var list = q ? matches(q) : LECTURES.filter(function (l) { return !l.listOnly; });
      box.appendChild(n('div', 'mm-res-n', q ? (list.length === 1 ? '1 result' : list.length + ' results') + ' across titles, folders, notes and transcripts' : 'Type to search. Every lecture is listed below.'));
      if (!list.length) { box.appendChild(n('div', 'mm-none', 'Nothing matches “' + esc(q) + '”.')); return; }
      var grid = n('div', 'mm-res-grid');
      list.forEach(function (l) { grid.appendChild(lcard(l, false)); });
      box.appendChild(grid);
    }

    /* ---- A folder: its lectures, and the one being read ---- */
    function lcard(l, sel) {
      var f = folder(l.f);
      var meta = l.date + (l.dur ? ' · ' + l.dur : '');
      var b;
      if (l.only || l.state) {
        b = tap('mm-lc mm-lc--plain' + (sel ? ' is-sel' : ''), 'Open ' + l.t, function () { pick(l.id); },
          '<span class="mm-lc-t">' + esc(l.t) + '</span><span class="mm-tagline"><span class="mm-tag">' + (l.only ? 'Transcript only' : l.state === 'writing' ? 'Making notes' : 'Transcribing') + '</span></span><span class="mm-lc-m">' + meta + '</span>');
        b.style.borderColor = f.c;
      } else {
        b = tap('mm-lc' + (sel ? ' is-sel' : ''), 'Open ' + l.t, function () { pick(l.id); }, '<span class="mm-lc-t">' + esc(l.t) + '</span><span class="mm-lc-m">' + meta + '</span>');
        b.style.background = f.c;
      }
      return b;
    }
    function pick(id) {
      var l = lect(id);
      if (S.view !== 'folder' || S.folder !== l.f) { openLect(id); return; }
      S.sel = id; S.regen = false;
      S.tab = l.only ? 'transcript' : 'note';
      draw();
      keep('.mm-lc.is-sel');
    }
    function folderView() {
      var f = folder(S.folder), cols = LISTS[S.folder] || [[], []];
      var wrap = n('div', 'mm-fv');
      var list = n('div', 'mm-list');
      var shown = cols[0].length + cols[1].length;
      list.appendChild(n('div', 'mm-list-h', '<div class="mm-h2">' + esc(f.name) + '</div><div class="mm-sub2">' + f.count + ' lectures · ' + (f.kind === 'general' ? 'general notes' : 'notes shaped for ' + f.kind) + '</div>'));
      var two = n('div', 'mm-two');
      cols.forEach(function (ids) {
        var c = n('div', 'mm-col');
        ids.forEach(function (id) { c.appendChild(lcard(lect(id), id === S.sel)); });
        two.appendChild(c);
      });
      list.appendChild(two);
      if (shown < f.count) list.appendChild(n('div', 'mm-more', 'The other ' + (f.count - shown) + ' are not in this demo.'));
      wrap.appendChild(list);
      wrap.appendChild(reading(lect(S.sel), f));
      return wrap;
    }
    function reading(l, f) {
      var pane = n('div', 'mm-pane');
      var bar = n('div', 'mm-bar');
      var seg = n('div', 'mm-seg');
      seg.appendChild(tap('mm-seg-b' + (S.tab === 'note' ? ' is-on' : ''), 'Note', function () { S.tab = 'note'; draw(); keep('.mm-seg-b.is-on'); }, 'Note'));
      seg.appendChild(tap('mm-seg-b' + (S.tab === 'transcript' ? ' is-on' : ''), 'Transcript', function () { S.tab = 'transcript'; draw(); keep('.mm-seg-b.is-on'); }, 'Transcript'));
      bar.appendChild(seg);
      bar.appendChild(tap('mm-regen', 'Regenerate the notes', function () {
        if (l.state === 'saving') { say(l.t, 'There is no transcript yet, so there is nothing to write notes from.'); return; }
        S.regen = true; S.tab = 'note'; draw(); keep('.mm-regen');
        clearTimeout(regenTimer);
        regenTimer = setTimeout(function () { S.regen = false; if (l.only) l.fresh = true; draw(); caption(l.only ? 'Notes written from the transcript.' : 'Fresh notes, written from the same transcript.'); }, 1600);
      }, 'Regenerate'));
      pane.appendChild(bar);
      var body = n('div', 'mm-read');
      var kind = f.kind === 'general' ? 'general notes' : f.kind + ' notes';
      body.appendChild(n('div', 'mm-title', '<div class="mm-t1">' + esc(l.t) + '</div><div class="mm-meta"><span class="mm-pill" style="background:' + f.c + '">' + esc(f.name) + '</span><span>' + l.date + (l.dur ? ' · ' + l.dur : '') + ' · ' + kind + '</span></div>'));
      if (S.regen) {
        body.appendChild(n('div', 'mm-state', '<b>Writing a new version…</b><span>The current notes stay until it is ready.</span>'));
      } else if (S.tab === 'transcript') {
        if (!l.tr) body.appendChild(n('div', 'mm-state', '<b>Saved on this Mac · transcribing here…</b><span>The transcript appears as soon as it is done.</span>'));
        else {
          var sec = n('div', 'mm-sec', '<div class="mm-h3">Transcript</div>');
          var rows = n('div', 'mm-out');
          l.tr.forEach(function (r) { rows.appendChild(n('div', 'mm-out-r', '<span>' + r[0] + '</span><span>' + esc(r[1]) + '</span>')); });
          sec.appendChild(rows);
          body.appendChild(sec);
          body.appendChild(n('div', 'mm-more', 'A short sample of the transcript.'));
        }
      } else if (l.state === 'saving') {
        body.appendChild(n('div', 'mm-state', '<b>Saved on this Mac · transcribing here…</b><span>Notes are written once the transcript is ready.</span>'));
      } else if (l.state === 'writing') {
        body.appendChild(n('div', 'mm-state', '<b>Making notes…</b><span>The transcript is ready to read now.</span>'));
        body.appendChild(tap('mm-chip mm-state-btn', 'Read the transcript', function () { S.tab = 'transcript'; draw(); keep('.mm-seg-b.is-on'); }, 'Read transcript'));
      } else if (l.only && !l.fresh) {
        body.appendChild(n('div', 'mm-state', '<b>Transcript only</b><span>No notes were written for this lecture. Regenerate writes them from the transcript.</span>'));
        body.appendChild(tap('mm-chip mm-state-btn', 'Read the transcript', function () { S.tab = 'transcript'; draw(); keep('.mm-seg-b.is-on'); }, 'Read transcript'));
      } else if (l.only) {
        body.appendChild(n('div', 'mm-sec', '<div class="mm-h3">Summary</div><p class="mm-p">An improper integral runs to infinity, or past a point where the function blows up. Replace the awkward end with b, integrate, then take the limit.</p>'));
        body.appendChild(n('div', 'mm-sec', '<div class="mm-h3">Outline</div><div class="mm-out">' + l.tr.map(function (r, i) { return '<div class="mm-out-r"><span>' + r[0] + '</span><span>' + ['Integrating out to infinity', 'Replacing infinity with a limit', 'Which ones converge'][i] + '</span></div>'; }).join('') + '</div>'));
      } else {
        body.appendChild(n('div', 'mm-sec', '<div class="mm-h3">Summary</div><p class="mm-p">' + esc(l.sum) + '</p>'));
        var out = n('div', 'mm-sec', '<div class="mm-h3">Outline</div>');
        var or = n('div', 'mm-out');
        l.out.forEach(function (r) { or.appendChild(n('div', 'mm-out-r', '<span>' + r[0] + '</span><span>' + esc(r[1]) + '</span>')); });
        out.appendChild(or);
        body.appendChild(out);
        if (l.res) {
          var rs = n('div', 'mm-sec', '<div class="mm-h3">Results</div>');
          var rc = n('div', 'mm-result', '<span class="mm-result-k">' + esc(l.res[0]) + '</span><span class="mm-result-f">' + esc(l.res[1]) + '</span><span class="mm-result-b">' + esc(l.res[2]) + '</span>');
          rc.style.background = f.c;
          rs.appendChild(rc);
          body.appendChild(rs);
        }
      }
      pane.appendChild(body);
      return pane;
    }

    function caption(hint) {
      if (S.closed) { say('Window closed', V + ' Reopen Murmur.'); return; }
      if (S.view === 'home') {
        if (S.search) say('Search on Mac', hint || (S.q.trim() ? V + ' a result to open it, or the cross to close search.' : 'Type a word, such as “history” or “integral”.'));
        else say('Interactive demo', hint || V + ' a lecture, a folder, or the search button.');
        return;
      }
      var l = lect(S.sel);
      say(l ? l.t : folder(S.folder).name, hint || (S.tab === 'transcript' ? V + ' Note, another lecture, or All lectures.' : V + ' Transcript, Regenerate, or another lecture.'));
    }
    function labelOf(el) { return el.getAttribute('aria-label') || el.textContent; }
    function draw() {
      // Whatever had the keyboard focus keeps it across the redraw.
      var act = document.activeElement, had = act && app.contains(act) ? labelOf(act) : null;
      render();
      if (had == null) return;
      var all = app.querySelectorAll('.mt, .mm-input'), hit = null;
      for (var i = 0; i < all.length; i++) if (labelOf(all[i]) === had) { hit = all[i]; break; }
      try { (hit || all[0]).focus({ preventScroll: true }); } catch (e) {}
    }
    function render() {
      app.innerHTML = '';
      app.classList.toggle('is-closed', S.closed);
      app.classList.toggle('is-wide', S.wide && !S.closed);
      if (S.closed) {
        app.appendChild(n('div', 'mm-closed-t', 'Murmur keeps running in the menu bar.'));
        app.appendChild(tap('mm-chip mm-reopen', 'Reopen Murmur', function () { S.closed = false; draw(); keep('.mm-light--r'); }, 'Reopen Murmur'));
        caption();
        return;
      }
      if (S.wide) {
        // Sidebar hidden: the green light stays, to bring it back.
        var solo = n('div', 'mm-solo');
        solo.appendChild(tap('mm-light mm-light--r', 'Close the window', function () { S.closed = true; draw(); keep('.mm-reopen'); }));
        solo.appendChild(tap('mm-light mm-light--y', 'Minimise the window', function () { S.closed = true; draw(); keep('.mm-reopen'); }));
        solo.appendChild(tap('mm-light mm-light--g mm-light--solo', 'Show the sidebar', function () { S.wide = false; draw(); keep('.mm-light--g'); }));
        app.appendChild(solo);
      } else {
        app.appendChild(sidebar());
      }
      app.appendChild(S.view === 'home' ? home() : folderView());
      caption();
    }

    reset();
    draw();
    host.appendChild(app);
    return {
      el: app,
      restart: function () { LECTURES.forEach(function (l) { delete l.fresh; }); used = false; reset(); draw(); },
      caption: function (h) { caption(h); },
      escape: function () {
        if (S.closed) { S.closed = false; draw(); return true; }
        if (S.search) { S.search = false; S.q = ''; draw(); return true; }
        if (S.view !== 'home') { goHome(); return true; }
        return false;
      },
      state: function () { return S; }
    };
  };
})();
