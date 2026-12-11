/* Murmur, the phone demo's live screens.
   The Library, Search, Folders, New folder, the lecture notes that have no
   picture, the settings pages and the menus are real HTML here, laid out at the
   designs' own 393 x 852 points (site.css scales them to the phone).
   site.js owns the demo itself and calls MurmurApp() to get these screens.
   Everything a lecture "says" below is sample text written for this demo. */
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
  function tap(cls, label, fn, html) {
    var b = n('button', 'tap' + (cls ? ' ' + cls : ''), html);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function svg(w, h, vb, body) {
    return '<svg width="' + w + '" height="' + h + '" viewBox="' + vb + '" aria-hidden="true">' + body + '</svg>';
  }
  var S = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    search: function (s) { return svg(s, s, '0 0 24 24', '<circle cx="11" cy="11" r="6.5" ' + S + ' stroke-width="2"/><path d="M20 20l-4.2-4.2" ' + S + ' stroke-width="2"/>'); },
    gear: svg(24, 24, '0 0 24 24', '<circle cx="12" cy="12" r="3" ' + S + ' stroke-width="1.8"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" ' + S + ' stroke-width="1.8"/>'),
    mic: function (s, w) { return svg(s, s, '0 0 24 24', '<rect x="9" y="3" width="6" height="11" rx="3" ' + S + ' stroke-width="' + w + '"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" ' + S + ' stroke-width="' + w + '"/>'); },
    back: svg(22, 22, '0 0 24 24', '<path d="M15 5l-7 7 7 7" ' + S + ' stroke-width="2.4"/>'),
    share: svg(22, 22, '0 0 24 24', '<path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" ' + S + ' stroke-width="2"/>'),
    more: svg(22, 22, '0 0 24 24', '<circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/>'),
    plus: svg(22, 22, '0 0 24 24', '<path d="M12 5v14M5 12h14" ' + S + ' stroke-width="2.2"/>'),
    chev: svg(16, 16, '0 0 24 24', '<path d="M9 5l7 7-7 7" ' + S + ' stroke-width="2.4"/>'),
    down: svg(14, 14, '0 0 24 24', '<path d="M6 9l6 6 6-6" ' + S + ' stroke-width="2.4"/>'),
    clock: svg(20, 20, '0 0 24 24', '<circle cx="12" cy="12" r="8.5" ' + S + ' stroke-width="2"/><path d="M12 7.5V12l3 2" ' + S + ' stroke-width="2"/>'),
    info: svg(16, 16, '0 0 24 24', '<circle cx="12" cy="12" r="8.5" ' + S + ' stroke-width="2.2"/><path d="M12 7.5v5.5M12 16.4v.1" ' + S + ' stroke-width="2.2"/>'),
    check: svg(20, 20, '0 0 24 24', '<path d="M5 12.5l4.5 4.5L19 7.5" ' + S + ' stroke-width="2.6"/>'),
    x: svg(10, 10, '0 0 24 24', '<path d="M5 5l14 14M19 5L5 19" ' + S + ' stroke-width="3.6"/>'),
    none: svg(30, 30, '0 0 24 24', '<circle cx="11" cy="11" r="7" ' + S + ' stroke-width="1.8"/><path d="M20.5 20.5l-4.5-4.5M8.500 11h5" ' + S + ' stroke-width="1.8"/>'),
    shift: svg(20, 20, '0 0 24 24', '<path d="M12 4l8 8h-4.5v7h-7v-7H4z" ' + S + ' stroke-width="1.8"/>'),
    bksp: svg(22, 18, '0 0 26 20', '<path d="M8 2h15a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H8l-6-8zM12 7l6 6M18 7l-6 6" ' + S + ' stroke-width="1.8"/>'),
    globe: svg(26, 26, '0 0 24 24', '<circle cx="12" cy="12" r="9" ' + S + ' stroke-width="1.6"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.600-3.8-9S9.5 5.600 12 3z" ' + S + ' stroke-width="1.6"/>'),
    retry: svg(18, 18, '0 0 24 24', '<path d="M20 12a8 8 0 1 1-2.6-5.900M20 4v5h-5" ' + S + ' stroke-width="2.2"/>'),
    mark: '<svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path d="M1 1.500A1.500 1.500 0 0 1 2.500 0h9A1.500 1.500 0 0 1 13 1.500V16l-6-4-6 4z" fill="currentColor"/></svg>'
  };
  var STATUS = '<i class="m-island"></i><svg class="m-sb" width="82" height="22" viewBox="0 0 82 22" aria-hidden="true"><path d="M3.700 13H2.500a1 1 0 0 0-1 1v2.500a1 1 0 0 0 1 1h1.200a1 1 0 0 0 1-1V14a1 1 0 0 0-1-1m5.200-2.500H7.700a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1.200a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1M14.100 8h-1.200a1 1 0 0 0-1 1v7.500a1 1 0 0 0 1 1h1.200a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1m5.200-2.500h-1.200a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1.200a1 1 0 0 0 1-1v-10a1 1 0 0 0-1-1" fill="#fff"/><path fill-rule="evenodd" d="M36.570 7.800c2.490 0 4.880.92 6.680 2.580.14.13.36.12.49 0l1.300-1.270a.34.34 0 0 0 0-.5 12.550 12.550 0 0 0-16.930 0 .34.34 0 0 0 0 .5l1.300 1.260c.13.13.34.14.48 0a10 10 0 0 1 6.680-2.570m0 4.220a5.400 5.400 0 0 1 3.670 1.440c.14.13.35.13.48 0l1.300-1.330a.37.37 0 0 0-.01-.52 7.900 7.900 0 0 0-10.880 0 .37.37 0 0 0 0 .52l1.290 1.320c.13.14.34.14.48 0 1-.92 2.310-1.430 3.670-1.430m2.520 2.800q0 .15-.1.28l-2.180 2.450a.3.3 0 0 1-.24.110.3.3 0 0 1-.24-.1l-2.180-2.460a.43.43 0 0 1 .01-.56 3.440 3.440 0 0 1 4.820 0 .4.4 0 0 1 .11.280" clip-rule="evenodd" fill="#fff"/><rect x="52.500" y="5.500" width="24" height="12" rx="3.800" fill="none" stroke="#fff" stroke-opacity=".35"/><rect x="54" y="7" width="21" height="9" rx="2.500" fill="#fff"/><path d="M78 9.500v4.080a2.200 2.200 0 0 0 1.330-2.040A2.200 2.200 0 0 0 78 9.500" fill="#fff" opacity=".35"/></svg>';
  var HOME = '<i class="m-home"></i>';

  /* ---------- The library this demo carries ---------- */
  var SWATCH = { '#8FCDBF': '#3E514D', '#F6CD8F': '#5E4E36', '#F2AB93': '#5B463E', '#94DCE8': '#435C60', '#E7EB9F': '#66674B', '#E895B0': '#5C3A46', '#C893D6': '#423645' };
  var SWATCHES = ['#8FCDBF', '#F6CD8F', '#F2AB93', '#94DCE8', '#E7EB9F', '#E895B0'];
  var SUBJECTS = ['None', 'Maths', 'Science', 'History', 'English', 'Economics', 'Computer science'];
  var SHAPE = {
    'None': 'Key points',
    'Maths': 'Results · Worked examples · Likely exam questions',
    'Science': 'Equations · Definitions · Worked examples · Misconceptions',
    'History': 'Timeline · Causes and effects · People',
    'English': 'Themes · Quotations · Readings',
    'Economics': 'Definitions · Models · Worked examples',
    'Computer science': 'Concepts · Code examples · Complexity'
  };
  function folders0() {
    return [
      { id: 'la', name: 'Linear Algebra', c: '#94DCE8', sub: 'Maths', count: 14 },
      { id: 'th', name: 'Thermodynamics', c: '#8FCDBF', sub: 'Science', count: 11 },
      { id: 'me', name: 'Microeconomics', c: '#F6CD8F', sub: 'Economics', count: 9 },
      { id: 'mh', name: 'Modern History', c: '#F2AB93', sub: 'History', count: 7 },
      { id: 'oc', name: 'Organic Chemistry', c: '#E7EB9F', sub: 'None', count: 6 }
    ];
  }
  var NOFOLDER = { id: 'none', name: 'No folder', c: '#C893D6', sub: 'None', count: 3 };
  var CHIP_ORDER = ['la', 'th', 'mh', 'me', 'oc'];

  function lectures0() {
    return [
      { id: 'th4', t: 'Thermodynamics 4 — Entropy', f: 'th', when: 'Today, 11:00', dur: '52 min', state: 'writing',
        tr: [['00:00', 'Right, last time we left the second law as a statement about heat.'],
             ['12:03', 'Entropy counts the ways a system can be arranged. Hold on to that.', 1],
             ['21:48', 'For a reversible change, the entropy change is the heat over the temperature.', 1],
             ['23:10', 'So in an isolated system it never goes down.']] },
      { id: 'eig', t: 'Eigenvalues and eigenvectors', f: 'la', when: 'Today, 09:00', dur: '48 min', col: 0, meta: ['Today, 09:00', '1 mark'], dot: true,
        notes: [
          { h: 'Summary', p: 'An eigenvector of A is a non-zero vector that A only stretches; its eigenvalue λ is the stretch factor. You find the eigenvalues as the roots of det(A − λI) = 0.' },
          { h: 'Results', cards: [{ t: 'Characteristic equation', b: 'λ is an eigenvalue of A exactly when det(A − λI) = 0.' }, { t: 'Trace and determinant', b: 'The eigenvalues add up to tr(A) and multiply to det(A).' }] },
          { h: 'Worked example', ex: ['Find the eigenvalues of A = [2 1; 1 2].', 'det(A − λI) = (2 − λ)² − 1 = λ² − 4λ + 3', 'λ = 1 and λ = 3'] },
          { h: 'Watch out for', p: 'The zero vector is never an eigenvector, even though A·0 = λ·0 for every λ.' }
        ],
        tr: [['26:58', 'So the characteristic polynomial here is lambda squared minus four lambda plus three.'],
             ['27:41', 'This exact question, a two by two with a repeated root, has been on the paper three years running. Write that down.', 1],
             ['28:20', 'Right. If lambda is one, then A minus I is the matrix of all ones, and its null space…']] },
      { id: 'ext', t: 'Externalities and market failure', f: 'me', when: '11 Nov', dur: '50 min', col: 0, meta: ['11 Nov · 50 min'], state: 'failed',
        notes: [
          { h: 'Summary', p: 'An externality is a cost or benefit that lands on someone outside the trade. The price leaves it out, so the market makes too much or too little.' },
          { h: 'Definitions', cards: [{ t: 'Negative externality', b: 'A cost carried by people who are not part of the trade.' }, { t: 'Social cost', b: 'The private cost plus the cost to everyone else.' }] },
          { h: 'Worked example', ex: ['A factory’s private cost is £40 a unit. Its smoke costs the neighbours £10.', 'Social cost = 40 + 10 = £50 a unit', 'A £10 tax per unit lines the two up.'] }
        ],
        tr: [['03:20', 'An externality is a cost or a benefit that falls on a third party.'],
             ['21:44', 'The market price only sees the private cost. That is the failure.'],
             ['36:10', 'A tax equal to the outside cost is the textbook fix.']] },
      { id: 'chi', t: 'Chirality and mirror images', f: 'oc', when: '10 Nov', dur: '47 min', col: 0, meta: ['10 Nov'],
        notes: [
          { h: 'Summary', p: 'A molecule is chiral when it cannot be laid over its mirror image, like a left and a right hand. The two forms share a formula but can behave differently.' },
          { h: 'Outline', list: ['What chirality means', 'Finding a chiral centre', 'Naming the two forms'] },
          { h: 'What was set', p: 'Problem sheet 6, questions 1 to 4.' }
        ],
        tr: [['05:02', 'Hold up your hands. Same parts, but you cannot stack one on the other.'],
             ['18:37', 'Look for a carbon with four different groups attached.'],
             ['44:50', 'For next time, do the first four questions on sheet six.']] },
      { id: 'jul', t: 'The July Crisis, 1914', f: 'mh', when: 'Yesterday', dur: '55 min', col: 1, meta: ['Yesterday'],
        notes: [
          { h: 'Summary', p: 'Five weeks took Europe from one killing in Sarajevo to a general war.' },
          { h: 'Timeline', rows: [['28 June', 'The heir is shot in Sarajevo.'], ['23 July', 'An ultimatum goes to Serbia.'], ['28 July', 'Austria-Hungary declares war.']] },
          { h: 'People', list: ['The heir: his death began the crisis.', 'The ministers: they wrote the ultimatum.'] },
          { h: 'Causes and effects', cards: [{ t: 'Alliances', b: 'A local quarrel pulled in each side’s allies.' }, { t: 'Mobilisation', b: 'Once one army moved, the others would not wait.' }] }
        ],
        tr: [['02:40', 'Start with the date. The twenty-eighth of June, Sarajevo.'],
             ['19:15', 'Ask who expected the ultimatum to be accepted. That is your essay question.'],
             ['41:02', 'By the first of August the timetables are driving the decisions.']] },
      { id: 'stu', t: 'Study skills: exam technique', f: 'none', when: '12 Nov', dur: '41 min', col: 1, meta: ['12 Nov · No folder'],
        notes: [
          { h: 'Summary', p: 'Read the whole paper first, then spend time in proportion to the marks. Keep ten minutes at the end to check.' },
          { h: 'Outline', list: ['Reading the paper', 'Splitting the time', 'Checking your answers'] },
          { h: 'What was set', p: 'Bring one past paper to next week’s session.' }
        ],
        tr: [['01:48', 'Before you write anything, read every question once.'],
             ['16:20', 'Marks tell you minutes. A ten-mark question is not worth half an hour.'],
             ['33:05', 'Bring a past paper next week and we will time it.']] },
      { id: 'det', t: 'Determinants', f: 'la', when: '10 Nov', dur: '49 min', col: 1, meta: ['10 Nov'],
        notes: [
          { h: 'Summary', p: 'A determinant is one number from a square matrix. It is zero when there is no inverse, and next week we use them to find eigenvalues.' },
          { h: 'Results', cards: [{ t: '2×2 formula', b: 'For A = [a b; c d], det(A) = ad − bc.' }, { t: 'Invertibility', b: 'A has an inverse exactly when det(A) ≠ 0.' }] },
          { h: 'Likely exam questions', list: ['Expand a 3×3 determinant along a row.', 'Show that a matrix has no inverse.'] },
          { h: 'Worked example', ex: ['Find det(A) for A = [3 1; 2 4].', 'det(A) = 3·4 − 1·2', 'det(A) = 10'] }
        ],
        tr: [['04:12', 'So a determinant is just one number we pull out of a square matrix.'],
             ['11:30', 'For a two by two it is a d minus b c.'],
             ['38:05', 'If the determinant is zero, there is no inverse. That is the whole test.']] }
    ];
  }
  var DETAIL = {
    privacy: { title: 'How Murmur handles your recordings', rows: [
      ['Audio', 'Stays on this iPhone. It is never uploaded.'],
      ['Transcript', 'Made on this iPhone, then synced so the notes can be written.'],
      ['Notes', 'Written by the server, from the transcript only.']] },
    model: { title: 'Speech model', note: 'Both models run on this iPhone. No internet needed.', pick: ['Parakeet', 'Whisper'] },
    server: { title: 'Server', note: 'The server receives transcripts, never audio.', check: true },
    key: { title: 'Device key', note: 'A sample key, made up for this demo.', key: true },
    standby: { title: 'StandBy', note: 'Murmur in StandBy, with the phone on its side.', img: 'assets/demo-standby.webp' }
  };

  window.MurmurApp = function (ctx) {
    var VERB = ctx.VERB;
    var P = null;                      // the demo api, set by bind()
    var folders, lects, filter, recents, lockName, addWord, model, keyShown, backTo;
    var cur = { id: 'det', tab: 'notes' };
    var detail = 'privacy';
    var srch = { q: '', scope: null, kb: true };
    var form;
    var matchAt = 4, MATCHES = 7;
    var timers = [];
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }

    function resetState() {
      timers.splice(0).forEach(clearTimeout);
      folders = folders0();
      lects = lectures0();
      filter = 'all';
      recents = ['det(A − λI)', 'July Crisis', 'entropy'];
      lockName = false; addWord = false; model = 0; keyShown = false; backTo = 'library';
      srch.q = ''; srch.scope = null; srch.kb = true;
      form = { name: 'Quantum Mechanics', c: '#94DCE8', sub: 'Science', kb: false };
      matchAt = 4;
    }
    resetState();

    function folder(id) {
      if (id === 'none') return NOFOLDER;
      for (var i = 0; i < folders.length; i++) if (folders[i].id === id) return folders[i];
      return NOFOLDER;
    }
    function ink(c) { return SWATCH[c] || '#4A4A4A'; }
    function lect(id) { for (var i = 0; i < lects.length; i++) if (lects[i].id === id) return lects[i]; return null; }
    function subLabel(f) { return f.id === 'none' ? 'General notes · always lilac' : (f.sub === 'None' ? 'No subject · general notes' : f.sub + ' notes'); }
    function chipFolders() {
      var out = CHIP_ORDER.map(folder);
      folders.forEach(function (f) { if (CHIP_ORDER.indexOf(f.id) < 0) out.push(f); });
      out.push(NOFOLDER);
      return out;
    }
    function nameNow() {
      if (!P) return null;
      if (P.current() === 'sdetail') return DETAIL[detail].title;
      if (P.current() === 'lnote') { var l = lect(cur.id); return l && l.state === 'failed' ? 'Notes did not generate' : cur.id === 'th4' ? 'Transcript' : null; }
      return null;
    }
    function say(hint, name) { if (P) P.caption(hint, name || nameNow()); }
    function go(id) { if (P) P.go(id); }

    /* ---------- Menus and sheets, laid over whatever screen is on ---------- */
    var ov = n('div', 'app live m-ov');
    ov.hidden = true;
    var ovReturn = null;
    function closeOv() {
      if (ov.hidden) return false;
      ov.hidden = true;
      ov.innerHTML = '';
      if (ovReturn && ovReturn.isConnected) { try { ovReturn.focus({ preventScroll: true }); } catch (e) {} }
      ovReturn = null;
      return true;
    }
    function openOv(panel) {
      ov.innerHTML = '';
      ovReturn = document.activeElement;
      var scrim = n('button', 'm-scrim');
      scrim.type = 'button';
      scrim.setAttribute('aria-label', 'Close');
      scrim.addEventListener('click', closeOv);
      ov.appendChild(scrim);
      ov.appendChild(panel);
      ov.hidden = false;
      var first = panel.querySelector('.tap');
      if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
    }
    function openMenu(items, side) {
      var m = n('div', 'm-menu m-menu--' + (side || 'right'));
      m.setAttribute('role', 'menu');
      items.forEach(function (it) {
        var b = tap('m-mi' + (it.danger ? ' is-danger' : ''), null, function () { closeOv(); it.fn(); },
          (it.dot ? '<i class="m-dot" style="background:' + it.dot + '"></i>' : '') + '<span>' + esc(it.label) + '</span>' + (it.on ? ICON.check : ''));
        b.setAttribute('role', 'menuitem');
        m.appendChild(b);
      });
      openOv(m);
    }
    function openSheet(title, sub, items) {
      var s = n('div', 'm-sheet');
      s.setAttribute('role', 'dialog');
      s.setAttribute('aria-label', title);
      s.appendChild(n('i', 'm-grab'));
      s.appendChild(n('div', 'm-sheet-t', esc(title)));
      s.appendChild(n('div', 'm-sheet-s', esc(sub)));
      var list = n('div', 'm-card');
      items.forEach(function (it) {
        list.appendChild(tap('m-row m-row--sheet', null, function () { closeOv(); it.fn(); }, '<span class="m-row-n">' + esc(it.label) + '</span>' + ICON.chev));
      });
      s.appendChild(list);
      s.appendChild(tap('m-pill m-sheet-x', null, closeOv, 'Cancel'));
      openOv(s);
    }

    /* ---------- Text out of a lecture: for Export, Copy and Search ---------- */
    function noteItems(l) {
      var out = [];
      if (!l.notes || l.state === 'failed' || l.state === 'writing') return out;
      l.notes.forEach(function (s) {
        if (s.p) out.push({ src: s.h, text: s.p });
        (s.cards || []).forEach(function (c) { out.push({ src: s.h, text: c.b }); });
        (s.ex || []).forEach(function (x) { out.push({ src: s.h, text: x }); });
        (s.rows || []).forEach(function (r) { out.push({ src: s.h, text: r[0] + ': ' + r[1] }); });
        (s.list || []).forEach(function (x) { out.push({ src: s.h, text: x }); });
      });
      return out;
    }
    function notesText(l) {
      var last = '', out = '# ' + l.t + '\n';
      noteItems(l).forEach(function (it) {
        if (it.src !== last) { out += '\n## ' + it.src + '\n'; last = it.src; }
        out += it.text + '\n';
      });
      return out;
    }
    function transcriptText(l) { return l.t + '\n\n' + l.tr.map(function (r) { return r[0] + '  ' + r[1]; }).join('\n'); }
    function copy(text, done) {
      var ok = function () { say(done); }, no = function () { say('This browser would not let the demo copy.'); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, no);
        else no();
      } catch (e) { no(); }
    }
    function exportSheet(id) {
      var l = lect(id) || lect('eig');
      var hasNotes = noteItems(l).length > 0;
      var items = [];
      if (navigator.share) {
        items.push({ label: 'Share…', fn: function () {
          try { navigator.share({ title: l.t, text: hasNotes ? notesText(l) : transcriptText(l) }).then(function () { say('Shared.'); }, function () { say('Sharing was cancelled.'); }); }
          catch (e) { say('Sharing was cancelled.'); }
        } });
      }
      if (hasNotes) items.push({ label: 'Copy notes as Markdown', fn: function () { copy(notesText(l), 'Notes copied. Paste them anywhere.'); } });
      items.push({ label: 'Copy transcript', fn: function () { copy(transcriptText(l), 'Transcript copied. Paste it anywhere.'); } });
      openSheet('Export', l.t, items);
    }
    function lectureMenu(id) {
      var l = lect(id);
      if (!l) return;
      var items = [];
      if (id === 'eig') items.push({ label: 'Regenerate notes', fn: function () { go('transcript'); say('A new version is on its way. The transcript never changes.'); } });
      else if (id !== 'th4' && l.state !== 'failed') items.push({ label: 'Regenerate notes', fn: function () { regenerate(l); } });
      items.push({ label: 'Copy transcript', fn: function () { copy(transcriptText(l), 'Transcript copied. Paste it anywhere.'); } });
      if (id !== 'eig' && id !== 'th4') {
        items.push({ label: 'Move to folder', fn: function () {
          openMenu(chipFolders().map(function (f) {
            return { label: f.name, dot: f.c, on: f.id === l.f, fn: function () {
              l.f = f.id;
              drawNote(); drawLib();
              say('Moved to ' + f.name + '. ' + (f.sub === 'None' ? 'General' : f.sub) + ' notes from the next regenerate.');
            } };
          }));
        } });
        items.push({ label: 'Delete lecture', danger: true, fn: function () {
          lects = lects.filter(function (x) { return x !== l; });
          drawLib();
          go(backTo === 'search' ? 'search' : 'library');
          say('“' + l.t + '” deleted. Restart brings it back.');
        } });
      }
      openMenu(items);
    }
    function regenerate(l) {
      cur.busy = true; drawNote();
      say('Writing the notes again, from the transcript.');
      later(function () { cur.busy = false; drawNote(); if (P && P.current() === 'lnote') say('Notes rewritten from the same transcript.'); }, 1400);
    }

    /* ---------- Shared parts ---------- */
    function screen(cls) {
      var a = n('div', 'app live ' + cls);
      a.innerHTML = STATUS;
      return a;
    }
    function tile(icon, label, fn, cls) { return tap('m-tile' + (cls ? ' ' + cls : ''), label, fn, icon); }
    function backPill(text, fn) { return tap('m-pill m-pill--back', 'Back to ' + text, fn, ICON.back + '<span>' + esc(text) + '</span>'); }
    function chip(f, on, fn, cls) {
      var b = tap('m-chip' + (on ? ' is-on' : '') + (cls ? ' ' + cls : ''), null, fn, '<i class="m-dot" style="background:' + f.c + '"></i><span>' + esc(f.name) + '</span>');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      return b;
    }

    /* ---------- Library ---------- */
    var libEl = null, libBody = null;
    function openLecture(id, tab, from) {
      backTo = from || 'library';
      if (id === 'th4') {
        if (tab === 'transcript') { cur = { id: 'th4', tab: 'transcript' }; drawNote(); go('lnote'); }
        else go('processing');
        return;
      }
      if (id === 'eig') { go(tab === 'transcript' ? 'transcript' : tab === 'match' ? 'match' : 'note'); return; }
      cur = { id: id, tab: tab || 'notes' };
      drawNote();
      go('lnote');
    }
    function card(l) {
      var f = folder(l.f), b;
      if (l.state === 'writing') {
        b = tap('m-lc m-lc--writing', 'Open ' + l.t + ': notes still being written', function () { openLecture(l.id); },
          '<span class="m-lc-t">' + esc(l.t) + '</span><span class="m-lc-m">' + esc(l.when + ' · ' + l.dur) + '</span>' +
          '<span class="m-prog"><i></i><i></i><i></i><i></i><b>Writing ' + esc(f.sub === 'None' ? 'general' : f.sub.toLowerCase()) + ' notes…</b></span>');
        b.style.setProperty('--c', f.c);
        return b;
      }
      if (l.state === 'failed') {
        b = tap('m-lc m-lc--failed', 'Open ' + l.t + ': notes did not generate', function () { openLecture(l.id); },
          '<span class="m-lc-t">' + esc(l.t) + '</span><span class="m-lc-m">' + esc(l.meta[0]) + '</span>' +
          '<span class="m-badge">' + ICON.info + '<b>Notes did not generate</b></span>');
        b.style.setProperty('--c', f.c);
        return b;
      }
      var meta = (l.meta || [l.when]).map(function (m) {
        return '<span class="m-lc-m">' + esc(m.replace('No folder', f.name)) + '</span>';
      }).join('');
      b = tap('m-lc', 'Open ' + l.t, function () { openLecture(l.id); },
        '<span class="m-lc-t">' + esc(l.t) + '</span><span class="m-lc-ms">' + meta + '</span>' + (l.dot ? '<i class="m-lc-dot"></i>' : ''));
      b.style.background = f.c;
      b.style.setProperty('--ink', ink(f.c));
      return b;
    }
    function drawLib() {
      if (!libBody) return;
      libBody.innerHTML = '';
      var shown = lects.filter(function (l) { return filter === 'all' || l.f === filter; });
      var writing = lects.filter(function (l) { return l.state === 'writing'; }).length;
      var f = filter === 'all' ? null : folder(filter);
      var sub = n('div', 'm-lib-sub');
      sub.textContent = f
        ? f.name + ' · ' + (f.count ? f.count + (f.count === 1 ? ' lecture' : ' lectures') : 'no lectures yet')
        : (writing ? 'One lecture is still being written up.' : 'Every lecture is written up.');
      libBody.appendChild(sub);

      var chips = n('div', 'm-chips');
      var all = tap('m-chip m-chip--all' + (filter === 'all' ? ' is-on' : ''), null, function () { setFilter('all'); }, '<span>All</span>');
      all.setAttribute('aria-pressed', filter === 'all' ? 'true' : 'false');
      chips.appendChild(all);
      chipFolders().forEach(function (cf) {
        chips.appendChild(chip(cf, filter === cf.id, function () { setFilter(filter === cf.id ? 'all' : cf.id); }));
      });
      libBody.appendChild(chips);
      dragScroll(chips);

      var grid = n('div', 'm-grid');
      var cols = [n('div', 'm-col'), n('div', 'm-col')], k = 0;
      shown.forEach(function (l) {
        if (l.state === 'writing') { grid.appendChild(card(l)); return; }
        cols[f ? (k++ % 2) : (l.col || 0)].appendChild(card(l));
      });
      if (!shown.length) grid.appendChild(n('div', 'm-empty', 'Nothing recorded here yet.<br>' + VERB + ' Record to start a lecture.'));
      var two = n('div', 'm-cols');
      two.appendChild(cols[0]); two.appendChild(cols[1]);
      if (cols[0].firstChild) grid.appendChild(two);
      libBody.appendChild(grid);
      var on = chips.querySelector('.is-on');
      if (on && on.offsetLeft + on.offsetWidth > 393) chips.scrollLeft = on.offsetLeft - 24;
    }
    /* The filter row runs off the side, as in the app. A finger swipes it; a
       mouse drags it, and a drag is not a click. */
    function dragScroll(row) {
      var x0 = null, s0 = 0, moved = false;
      row.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) { x0 = e.clientX; s0 = row.scrollLeft; moved = false; } });
      row.addEventListener('pointermove', function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0;
        if (Math.abs(dx) > 5) moved = true;
        if (moved) row.scrollLeft = s0 - dx / (row.getBoundingClientRect().width / row.offsetWidth || 1);
      });
      var end = function () { x0 = null; };
      row.addEventListener('pointerup', end);
      row.addEventListener('pointerleave', end);
      row.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
      row.addEventListener('focusin', function (e) {
        var b = e.target;
        if (b.offsetLeft < row.scrollLeft + 24) row.scrollLeft = b.offsetLeft - 24;
        else if (b.offsetLeft + b.offsetWidth > row.scrollLeft + 393 - 24) row.scrollLeft = b.offsetLeft + b.offsetWidth - 393 + 24;
      });
    }
    function setFilter(id) {
      var had = libEl && libEl.contains(document.activeElement);
      filter = id;
      drawLib();
      if (had) { var on = libBody.querySelector('.m-chip.is-on'); if (on) { try { on.focus({ preventScroll: true }); } catch (e) {} } }
      var f = id === 'all' ? null : folder(id);
      say(f ? 'Showing ' + f.name + '. ' + VERB + ' All to see everything.' : null);
    }
    function buildLibrary(d) {
      libEl = screen('m-lib');
      var head = n('div', 'm-lib-head');
      head.appendChild(n('div', 'm-h1', 'Lectures'));
      var tiles = n('div', 'm-tiles');
      tiles.appendChild(tile(ICON.search(24), 'Search', function () { backTo = 'library'; go('search'); }));
      tiles.appendChild(tile(ICON.gear, 'Settings', function () { go('settings'); }));
      head.appendChild(tiles);
      libEl.appendChild(head);
      libBody = n('div', 'm-lib-body');
      libEl.appendChild(libBody);
      libEl.appendChild(tap('m-rec lead', 'Record', function () { go('recording'); }, ICON.mic(22, 2) + '<span>Record</span>'));
      libEl.insertAdjacentHTML('beforeend', HOME);
      d.appendChild(libEl);
      drawLib();
    }

    /* ---------- A lecture: notes, transcript, marks ---------- */
    var noteEl = null;
    function section(s, f) {
      var w = n('div', 'm-sec'), h = '<div class="m-sec-h"><i class="m-dot" style="background:' + f.c + '"></i><span>' + esc(s.h) + '</span></div>';
      if (s.p) { w.className += ' m-sec--text'; w.innerHTML = h + '<p>' + esc(s.p) + '</p>'; }
      else if (s.cards) {
        w.innerHTML = h + '<div class="m-pair">' + s.cards.map(function (c) {
          return '<div class="m-nc"><b>' + esc(c.t) + '</b><span>' + esc(c.b) + '</span></div>';
        }).join('') + '</div>';
      } else if (s.ex) {
        w.innerHTML = h + '<div class="m-nc m-nc--ex"><span>' + esc(s.ex[0]) + '</span><span>' + esc(s.ex[1]) + '</span><b>' + esc(s.ex[2]) + '</b></div>';
      } else if (s.rows) {
        w.innerHTML = h + '<div class="m-tl">' + s.rows.map(function (r) { return '<div><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div>'; }).join('') + '</div>';
      } else if (s.list) {
        w.innerHTML = h + '<ul class="m-ul">' + s.list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      }
      w.style.setProperty('--c', f.c);
      w.style.setProperty('--ink', ink(f.c));
      return w;
    }
    function setTab(tab) {
      if (cur.id === 'th4' && tab !== 'transcript') { go(tab === 'marks' ? 'tmarks' : 'processing'); return; }
      cur.tab = tab;
      drawNote();
      var b = noteEl.querySelector('.m-tab.is-on');
      if (b) { try { b.focus({ preventScroll: true }); } catch (e) {} }
      say(tab === 'transcript' ? 'Every line keeps its time.' : tab === 'marks' ? 'Marks you made while recording come back here.' : null);
    }
    function drawNote() {
      if (!noteEl) return;
      var l = lect(cur.id);
      if (!l) return;
      var f = folder(l.f);
      noteEl.innerHTML = STATUS;
      var top = n('div', 'm-top');
      top.appendChild(tile(ICON.back, 'Back', function () { go(backTo === 'search' ? 'search' : 'library'); }));
      var right = n('div', 'm-tiles');
      right.appendChild(tile(ICON.share, 'Export', function () { exportSheet(l.id); }));
      right.appendChild(tile(ICON.more, 'Lecture menu', function () { lectureMenu(l.id); }));
      top.appendChild(right);
      noteEl.appendChild(top);
      noteEl.appendChild(n('div', 'm-nt-head', '<div class="m-nt-t">' + esc(l.t) + '</div><div class="m-nt-m"><i class="m-dot" style="background:' + f.c + '"></i><span>' + esc(f.name + ' · ' + l.when + ' · ' + l.dur) + '</span></div>'));

      var body = n('div', 'm-nt-body');
      if (l.state === 'failed') {
        var st = n('div', 'm-steps');
        ['Saved', 'Transcribed', 'Uploaded'].forEach(function (s) { st.appendChild(n('div', 'm-step', ICON.check + '<span>' + s + '</span>')); });
        st.appendChild(n('div', 'm-step m-step--bad', '<b>!</b><span>Notes</span>'));
        st.style.setProperty('--c', f.c);
        body.appendChild(st);
        var err = n('div', 'm-err', '<span class="m-badge">' + ICON.info + '<b>Notes did not generate</b></span><p>The server tried three times. Your transcript is complete and safe.</p>');
        err.style.setProperty('--c', f.c);
        body.appendChild(err);
        var acts = n('div', 'm-acts');
        if (cur.tab === 'transcript') {
          acts.appendChild(tap('m-btn m-btn--dark', null, function () { cur.tab = 'notes'; drawNote(); }, 'Hide the transcript'));
        } else {
          acts.appendChild(tap('m-btn m-btn--dark' + (cur.busy ? ' is-busy' : ''), null, function () {
            if (cur.busy) return;
            cur.busy = true; drawNote();
            say('Trying again. The transcript is already on the server.');
            later(function () {
              cur.busy = false;
              l.state = 'ok';
              l.meta = [l.when + ' · ' + l.dur];
              drawLib(); drawNote();
              if (P && P.current() === 'lnote') say('The notes came through. Economics notes, from the transcript.');
            }, 1600);
          }, ICON.retry + '<span>' + (cur.busy ? 'Trying…' : 'Try again') + '</span>'));
          acts.appendChild(tap('m-btn m-btn--light', null, function () { cur.tab = 'transcript'; drawNote(); say('The transcript was never at risk.'); }, 'Read the transcript'));
        }
        body.appendChild(acts);
        if (cur.tab === 'transcript') body.appendChild(transcriptRows(l, f));
      } else {
        var tabs = n('div', 'm-tabs');
        var marks = l.tr.filter(function (r) { return r[2]; }).length;
        [['notes', 'Notes'], ['transcript', 'Transcript'], ['marks', marks && l.id !== 'th4' ? 'Marks (' + marks + ')' : 'Marks']].forEach(function (t) {
          var b = tap('m-tab' + (cur.tab === t[0] ? ' is-on' : ''), null, function () { setTab(t[0]); }, t[1]);
          b.setAttribute('aria-pressed', cur.tab === t[0] ? 'true' : 'false');
          tabs.appendChild(b);
        });
        body.appendChild(tabs);
        if (cur.tab === 'notes') {
          if (cur.busy) body.appendChild(n('div', 'm-writing', '<span class="m-prog" style="--c:' + f.c + '"><i></i><i></i><i></i><i></i><b>Writing the notes again…</b></span>'));
          else (l.notes || []).forEach(function (s) { body.appendChild(section(s, f)); });
        } else if (cur.tab === 'transcript') {
          body.appendChild(transcriptRows(l, f));
        } else {
          body.appendChild(n('div', 'm-nomarks', '<b>No marks in this lecture.</b><span>' + VERB + ' Mark while recording to pin a moment. It comes back here with the words around it.</span>'));
        }
      }
      noteEl.appendChild(body);
      noteEl.insertAdjacentHTML('beforeend', '<i class="m-fade"></i>' + HOME);
    }
    function transcriptRows(l, f) {
      var w = n('div', 'm-tr');
      w.style.setProperty('--c', f.c);
      l.tr.forEach(function (r) {
        w.appendChild(n('div', 'm-tr-row' + (r[2] ? ' is-marked' : ''), '<span class="m-tr-t">' + r[0] + (r[2] ? ICON.mark : '') + '</span><span class="m-tr-x">' + esc(r[1]) + '</span>'));
      });
      return w;
    }

    /* ---------- Keyboard: the app's own, so nothing covers the page ---------- */
    var ROWS = { abc: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], num: ['1234567890', '-/:;()−λ×=', '.,?!’·'] };
    function keyboard(o) {
      var kb = n('div', 'm-kb'), layer = 'abc', shift = false;
      // A press on a key must not take the caret out of the field.
      kb.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      kb.addEventListener('mousedown', function (e) { e.preventDefault(); });
      function key(cls, label, html, fn) { return tap('m-k ' + cls, label, fn, html); }
      function draw() {
        kb.innerHTML = '';
        ROWS[layer].forEach(function (row, i) {
          var r = n('div', 'm-kr' + (i === 2 ? ' m-kr--3' : ''));
          if (i === 2) {
            if (layer === 'abc') {
              var sh = key('m-k--fn' + (shift ? ' is-on' : ''), 'Shift', ICON.shift, function () { shift = !shift; draw(); });
              sh.setAttribute('aria-pressed', shift ? 'true' : 'false');
              r.appendChild(sh);
            } else r.appendChild(n('i', 'm-k-gap'));
            r.appendChild(n('i', 'm-k-sp'));
          }
          row.split('').forEach(function (ch) {
            var out = shift && layer === 'abc' ? ch.toUpperCase() : ch;
            r.appendChild(key('', out, esc(out), function () { o.type(out); if (shift) { shift = false; draw(); } }));
          });
          if (i === 2) {
            r.appendChild(n('i', 'm-k-sp'));
            r.appendChild(key('m-k--fn', 'Delete', ICON.bksp, function () { o.back(); }));
          }
          kb.appendChild(r);
        });
        var b = n('div', 'm-kr m-kr--b');
        b.appendChild(key('m-k--fn m-k--w', layer === 'abc' ? 'Numbers and symbols' : 'Letters', layer === 'abc' ? '123' : 'ABC', function () { layer = layer === 'abc' ? 'num' : 'abc'; shift = false; draw(); }));
        b.appendChild(key('m-k--space', 'Space', 'space', function () { o.type(' '); }));
        b.appendChild(key('m-k--go m-k--w', o.enter, o.enter, function () { o.done(); }));
        kb.appendChild(b);
        var f = n('div', 'm-kf');
        f.appendChild(tap('m-kfi', 'Next keyboard', function () { layer = layer === 'abc' ? 'num' : 'abc'; shift = false; draw(); say(layer === 'num' ? 'Numbers and symbols, with λ and − for the maths.' : 'Letters.'); }, ICON.globe));
        f.appendChild(tap('m-kfi', 'Dictate', function () { o.dictate(); }, ICON.mic(26, 1.6)));
        kb.appendChild(f);
      }
      draw();
      kb.reset = function () { layer = 'abc'; shift = false; draw(); };
      return kb;
    }
    function typeInto(input, text) {
      var a = input.selectionStart, b = input.selectionEnd, v = input.value;
      if (a == null) { a = b = v.length; }
      if (text === null) {                       // backspace
        if (a === b && a > 0) a -= 1;
        input.value = v.slice(0, a) + v.slice(b);
        try { input.setSelectionRange(a, a); } catch (e) {}
      } else {
        input.value = v.slice(0, a) + text + v.slice(b);
        try { input.setSelectionRange(a + text.length, a + text.length); } catch (e) {}
      }
    }
    function focusField(input) {
      try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    }
    function field(cls, label, placeholder) {
      var i = n('input', cls);
      i.type = 'text';
      i.setAttribute('inputmode', 'none');       // the app's keyboard, not the system's
      i.setAttribute('aria-label', label);
      i.setAttribute('autocomplete', 'off');
      i.setAttribute('autocapitalize', 'off');
      i.setAttribute('autocorrect', 'off');
      i.spellcheck = false;
      if (placeholder) i.placeholder = placeholder;
      return i;
    }

    /* ---------- Search ---------- */
    var sEl = null, sBody = null, sInput = null, sScope = null, sClear = null, sKb = null;
    function hits(text, q) {
      var c = 0, i = -1, t = text.toLowerCase();
      while ((i = t.indexOf(q, i + 1)) >= 0) c++;
      return c;
    }
    function mark(text, q, cls) {
      if (!q) return esc(text);
      var out = '', t = text.toLowerCase(), at = 0, i;
      while ((i = t.indexOf(q, at)) >= 0) {
        out += esc(text.slice(at, i)) + '<mark class="' + cls + '">' + esc(text.slice(i, i + q.length)) + '</mark>';
        at = i + q.length;
      }
      return out + esc(text.slice(at));
    }
    function clip(text, q) {
      var i = text.toLowerCase().indexOf(q);
      return i > 44 ? '…' + text.slice(text.lastIndexOf(' ', i - 24) + 1) : text;
    }
    function find() {
      var q = srch.q.trim().toLowerCase();
      var r = { q: q, titles: [], notes: [], trans: [], count: 0, lectures: 0 };
      lects.forEach(function (l) {
        if (srch.scope && l.f !== srch.scope) return;
        var any = false, c;
        if (!q) { r.titles.push(l); return; }
        c = hits(l.t, q) + hits(folder(l.f).name, q);
        if (c) { r.titles.push(l); r.count += c; any = true; }
        noteItems(l).forEach(function (it) { c = hits(it.text, q); if (c) { r.notes.push({ l: l, src: it.src, text: it.text }); r.count += c; any = true; } });
        l.tr.forEach(function (row) { c = hits(row[1], q); if (c) { r.trans.push({ l: l, src: row[0], text: row[1] }); r.count += c; any = true; } });
        if (any) r.lectures++;
      });
      return r;
    }
    function remember(q) {
      q = q.trim();
      if (!q) return;
      recents = [q].concat(recents.filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); })).slice(0, 3);
    }
    function runSearch(q) {
      srch.q = q;
      sInput.value = q;
      drawSearch();
      focusField(sInput);
    }
    function setScope(id) {
      srch.scope = id;
      drawSearch();
      focusField(sInput);
      say(id ? 'Searching in ' + folder(id).name + ' only. ' + VERB + ' its name in the field to search everywhere.' : null);
    }
    function showKb(on) {
      srch.kb = on;
      sEl.classList.toggle('kb-off', !on);
    }
    function resultRow(it, q, kind) {
      var f = folder(it.l.f);
      return tap('m-res', null, function () {
        remember(srch.q);
        var eigen = it.l.id === 'eig' && kind === 'notes' && (q.indexOf('eigen') === 0 || 'eigen'.indexOf(q) === 0);
        if (eigen) { matchAt = 4; drawMatch(); }
        openLecture(it.l.id, eigen ? 'match' : kind === 'notes' ? 'notes' : 'transcript', 'search');
      }, '<span class="m-res-s"><i class="m-dot" style="background:' + f.c + '"></i>' + esc(it.l.t + ' · ' + it.src) + '</span><span class="m-res-x">' + mark(clip(it.text, q), q, 'm-hit') + '</span>');
    }
    function drawSearch() {
      if (!sBody) return;
      var q = srch.q.trim();
      sScope.innerHTML = '';
      if (srch.scope) {
        var sf = folder(srch.scope);
        var t = tap('m-token', 'Stop searching only in ' + sf.name, function () { setScope(null); }, '<i class="m-dot" style="background:' + sf.c + '"></i><span>' + esc(sf.name) + '</span>');
        sScope.appendChild(t);
      }
      sInput.placeholder = srch.scope ? 'Search' : 'Lectures, notes, transcripts';
      sClear.hidden = !srch.q;
      sBody.innerHTML = '';
      if (!q && !srch.scope) {
        sBody.className = 'm-s-body m-s-body--entry';
        sBody.appendChild(n('p', 'm-s-help', 'Searches lecture titles, folders, notes and transcripts. Audio is never searched.'));
        if (recents.length) {
          var rh = n('div', 'm-s-h');
          rh.appendChild(n('span', '', 'Recent'));
          rh.appendChild(tap('m-s-clear', 'Clear recent searches', function () { recents = []; drawSearch(); focusField(sInput); say('Recent searches cleared.'); }, 'Clear'));
          sBody.appendChild(rh);
          recents.forEach(function (r) {
            sBody.appendChild(tap('m-recent', 'Search for ' + r, function () { runSearch(r); }, ICON.clock + '<span>' + esc(r) + '</span>'));
          });
        }
        sBody.appendChild(n('div', 'm-s-h m-s-h--f', '<span>Search in a folder</span>'));
        var fc = n('div', 'm-wrap');
        (recents.length ? ['la', 'th', 'mh', 'me'].map(folder) : chipFolders().slice(0, 8)).forEach(function (f) { fc.appendChild(chip(f, false, function () { setScope(f.id); })); });
        sBody.appendChild(fc);
        return;
      }
      var r = find();
      if (!r.titles.length && !r.notes.length && !r.trans.length) {
        sBody.className = 'm-s-body m-s-body--none';
        var where = srch.scope ? 'the lectures in ' + folder(srch.scope).name : 'all ' + lects.length + ' lectures';
        sBody.innerHTML = '<div class="m-none-i">' + ICON.none + '</div><div class="m-none-t">' + (q ? 'No lectures mention “' + esc(q) + '”.' : 'No lectures in this folder yet.') + '</div>' +
          '<div class="m-none-a">Searched the titles, folders, notes and transcripts of ' + esc(where) + '.</div>' +
          '<div class="m-none-b">Check the spelling, or try a word the lecturer would have said.</div>';
        if (recents.length) {
          sBody.appendChild(n('div', 'm-none-h', 'Recent'));
          var rc = n('div', 'm-wrap');
          recents.forEach(function (x) { rc.appendChild(tap('m-chip m-chip--tall', 'Search for ' + x, function () { runSearch(x); }, '<span>' + esc(x) + '</span>')); });
          sBody.appendChild(rc);
        }
        return;
      }
      sBody.className = 'm-s-body m-s-body--res';
      sBody.appendChild(n('div', 'm-s-count', q
        ? r.count + (r.count === 1 ? ' match in ' : ' matches in ') + r.lectures + (r.lectures === 1 ? ' lecture' : ' lectures')
        : r.titles.length + (r.titles.length === 1 ? ' lecture in ' : ' lectures in ') + folder(srch.scope).name));
      r.titles.slice(0, q ? 2 : 4).forEach(function (l) {
        var f = folder(l.f);
        var b = tap('m-tcard', 'Open ' + l.t, function () { remember(srch.q); openLecture(l.id, 'notes', 'search'); },
          '<span class="m-tcard-t">' + mark(l.t, r.q, 'm-und') + '</span><span class="m-tcard-m">' + mark(f.name, r.q, 'm-und') + ' · ' + esc(l.when) + '</span>');
        b.style.background = f.c;
        b.style.setProperty('--ink', ink(f.c));
        sBody.appendChild(b);
      });
      if (r.notes.length) {
        sBody.appendChild(n('div', 'm-s-g', 'In notes'));
        r.notes.slice(0, 4).forEach(function (it) { sBody.appendChild(resultRow(it, r.q, 'notes')); });
      }
      if (r.trans.length) {
        sBody.appendChild(n('div', 'm-s-g', 'In transcripts'));
        r.trans.slice(0, 3).forEach(function (it) { sBody.appendChild(resultRow(it, r.q, 'trans')); });
      }
    }
    function buildSearch(d) {
      sEl = screen('m-s');
      var bar = n('div', 'm-s-bar');
      var fld = n('div', 'm-field');
      fld.innerHTML = ICON.search(22);
      sScope = n('span', 'm-scope');
      sInput = field('m-in', 'Search lectures, notes and transcripts', 'Lectures, notes, transcripts');
      sClear = tap('m-x', 'Clear the search', function () { runSearch(''); showKb(true); }, ICON.x);
      fld.appendChild(sScope); fld.appendChild(sInput); fld.appendChild(sClear);
      fld.addEventListener('click', function (e) { if (e.target === fld || e.target === sInput) { showKb(true); focusField(sInput); } });
      bar.appendChild(fld);
      bar.appendChild(tap('m-cancel', 'Cancel search', function () { srch.q = ''; srch.scope = null; sInput.value = ''; drawSearch(); go('library'); }, 'Cancel'));
      sEl.appendChild(bar);
      sBody = n('div', 'm-s-body');
      sEl.appendChild(sBody);
      sInput.addEventListener('input', function () { srch.q = sInput.value; drawSearch(); });
      sInput.addEventListener('focus', function () { showKb(true); });
      sInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); submitSearch(); }
        else if (e.key === 'Backspace' && !sInput.value && srch.scope) { e.preventDefault(); setScope(null); }
      });
      sKb = keyboard({
        enter: 'search',
        type: function (ch) { typeInto(sInput, ch); srch.q = sInput.value; drawSearch(); },
        back: function () { if (!sInput.value && srch.scope) { setScope(null); return; } typeInto(sInput, null); srch.q = sInput.value; drawSearch(); },
        done: submitSearch,
        dictate: function () { runSearch('entropy'); say('Heard “entropy”. Dictation is typed into the field like anything else.'); }
      });
      sEl.appendChild(sKb);
      sEl.insertAdjacentHTML('beforeend', HOME);
      d.appendChild(sEl);
      drawSearch();
    }
    function submitSearch() {
      if (!srch.q.trim()) { say('Type a word first, or ' + VERB.toLowerCase() + ' a recent search.'); return; }
      remember(srch.q);
      showKb(false);
      say('The keyboard is away. ' + VERB + ' a result, or the field to type again.');
    }

    /* ---------- Search match (a picture): the counter and its ring move ---------- */
    var mCount = null, mRing = null, mMask = null;
    var RINGS = { 4: [15.5, 305, 181, 190], 5: [199, 305, 179, 190], 6: [16, 547, 362, 130], 7: [16, 690, 362, 96] };
    function drawMatch() {
      if (!mCount) return;
      mCount.innerHTML = matchAt + ' of ' + MATCHES + ' for “<b>eigen</b>”';
      var r = RINGS[matchAt];
      mMask.hidden = matchAt === 4;
      mRing.hidden = matchAt === 4 || !r;
      if (r) { mRing.style.left = r[0] + 'px'; mRing.style.top = r[1] + 'px'; mRing.style.width = r[2] + 'px'; mRing.style.height = r[3] + 'px'; }
    }
    function stepMatch(by) {
      matchAt = (matchAt - 1 + by + MATCHES) % MATCHES + 1;
      drawMatch();
      say(matchAt < 4 ? 'Match ' + matchAt + ' is higher up, in the summary.' : 'Match ' + matchAt + ' of ' + MATCHES + '.');
    }
    function buildMatch(d) {
      var a = n('div', 'app m-over');
      mMask = n('i', 'm-match-mask');
      mRing = n('i', 'm-match-ring');
      mCount = n('div', 'm-match-n');
      a.appendChild(mMask); a.appendChild(mRing); a.appendChild(mCount);
      d.insertBefore(a, d.querySelector('.hot'));
      drawMatch();
    }

    /* ---------- Settings: values that change, two switches, the plain pages ---------- */
    var setVals = null, swLock = null, swWord = null, lockPrev = null, recFolder = null, recFolderId = 'th';
    function drawSettings() {
      if (setVals) {
        setVals.lock.textContent = 'Shows name'; setVals.lock.hidden = !lockName;
        setVals.word.textContent = 'Adds a word'; setVals.word.hidden = !addWord;
        setVals.count.textContent = String(folders.length); setVals.count.hidden = folders.length === 5;
      }
      if (swLock) { swLock.classList.toggle('is-on', lockName); swLock.setAttribute('aria-checked', lockName ? 'true' : 'false'); }
      if (swWord) { swWord.classList.toggle('is-on', addWord); swWord.setAttribute('aria-checked', addWord ? 'true' : 'false'); }
      if (lockPrev) lockPrev.hidden = !lockName;
    }
    function buildSettings(d) {
      var a = n('div', 'app m-over');
      setVals = {
        lock: n('span', 'm-val'), word: n('span', 'm-val'), count: n('span', 'm-val')
      };
      setVals.lock.style.top = '245px'; setVals.word.style.top = '398px'; setVals.count.style.top = '549px';
      Object.keys(setVals).forEach(function (k) { a.appendChild(setVals[k]); });
      d.insertBefore(a, d.querySelector('.hot'));
      drawSettings();
    }
    function sw(label, top, fn) {
      var b = tap('m-sw', label, fn, '<i></i>');
      b.setAttribute('role', 'switch');
      b.style.top = top + 'px';
      return b;
    }
    function buildLockset(d) {
      var a = n('div', 'app m-over');
      lockPrev = n('span', 'm-lockname', '<i></i>Thermodynamics 4 — Entropy');
      a.appendChild(lockPrev);
      swLock = sw('Show lecture name', 494, function () {
        lockName = !lockName; drawSettings();
        say(lockName ? 'On: the Lock Screen, Dynamic Island and widgets also show the lecture’s name.' : 'Off: they show “Recording” and the time, nothing else.');
      });
      a.appendChild(swLock);
      d.appendChild(a);
      drawSettings();
    }
    function buildMarkset(d) {
      var a = n('div', 'app m-over');
      swWord = sw('Add a word after marking', 465, function () {
        addWord = !addWord; drawSettings();
        say(addWord ? 'On: a small field shows for 5 seconds after you ' + VERB.toLowerCase() + ' Mark.' : 'Off: a mark saves the time, and that is all.');
      });
      a.appendChild(swWord);
      d.appendChild(a);
      drawSettings();
    }
    var dEl = null;
    function openDetail(id) { detail = id; drawDetail(); go('sdetail'); }
    function drawDetail() {
      if (!dEl) return;
      var D = DETAIL[detail];
      dEl.innerHTML = STATUS;
      var top = n('div', 'm-top m-top--pill');
      top.appendChild(backPill(detail === 'standby' ? 'Lock Screen' : 'Settings', function () { go(detail === 'standby' ? 'lockset' : 'settings'); }));
      dEl.appendChild(top);
      dEl.appendChild(n('div', 'm-h1 m-h1--page' + (D.title.length > 14 ? ' m-h1--long' : ''), esc(D.title)));
      var body = n('div', 'm-page');
      if (D.rows) {
        var c = n('div', 'm-card');
        D.rows.forEach(function (r) { c.appendChild(n('div', 'm-row m-row--text', '<span class="m-row-n">' + esc(r[0]) + '</span><span class="m-row-s">' + esc(r[1]) + '</span>')); });
        body.appendChild(c);
      }
      if (D.pick) {
        var pc = n('div', 'm-card');
        D.pick.forEach(function (name, i) {
          var b = tap('m-row m-row--pick', null, function () { model = i; drawDetail(); drawSettings(); say(name + ' it is. It runs on this iPhone either way.'); },
            '<span class="m-row-n">' + esc(name) + '</span>' + (model === i ? ICON.check : ''));
          b.setAttribute('role', 'radio');
          b.setAttribute('aria-checked', model === i ? 'true' : 'false');
          pc.appendChild(b);
        });
        body.appendChild(pc);
      }
      if (D.check) {
        var sc = n('div', 'm-card');
        var status = n('div', 'm-row m-row--val', '<span class="m-row-n">Status</span><span class="m-row-v">Connected</span>');
        sc.appendChild(status);
        body.appendChild(sc);
        body.appendChild(tap('m-btn m-btn--dark m-btn--wide', null, function () {
          var v = status.querySelector('.m-row-v');
          v.textContent = 'Checking…';
          later(function () { v.textContent = 'Connected · just now'; if (P && P.current() === 'sdetail') say('The server answered.'); }, 900);
        }, 'Check again'));
      }
      if (D.key) {
        var kc = n('div', 'm-card');
        kc.appendChild(n('div', 'm-row m-row--val', '<span class="m-row-n">Key</span><span class="m-row-v m-mono">' + (keyShown ? 'SAMPLE-7Q4F-2A9C' : '•••• •••• 2A9C') + '</span>'));
        body.appendChild(kc);
        body.appendChild(tap('m-btn m-btn--dark m-btn--wide', null, function () { keyShown = !keyShown; drawDetail(); }, keyShown ? 'Hide the key' : 'Show the key'));
      }
      if (D.img) body.appendChild(n('div', 'm-shot', '<img src="' + D.img + '" alt="Murmur in StandBy: a Record card beside the latest lecture" width="1278" height="590" decoding="async">'));
      if (D.note) body.appendChild(n('p', 'm-foot', esc(D.note)));
      dEl.appendChild(body);
      dEl.insertAdjacentHTML('beforeend', HOME);
    }

    /* ---------- Folders ---------- */
    var fEl = null, fList = null;
    function folderRow(f, cls) {
      return tap('m-row m-row--folder' + (cls || ''), 'Lectures in ' + f.name, function () { filter = f.id; drawLib(); go('library'); say('Showing ' + f.name + '. ' + VERB + ' All to see everything.'); },
        '<i class="m-sq" style="background:' + f.c + '"></i><span class="m-row-c"><span class="m-row-n">' + esc(f.name) + '</span><span class="m-row-s">' + esc(subLabel(f)) + '</span></span><span class="m-row-k">' + f.count + '</span>' + (cls ? '' : ICON.chev));
    }
    function drawFolders() {
      if (!fList) return;
      fList.innerHTML = '';
      var order = ['la', 'th', 'me', 'mh', 'oc'].map(folder).concat(folders.slice(5));
      order.forEach(function (f) { fList.appendChild(folderRow(f)); });
      fEl.classList.toggle('is-long', folders.length > 5);
    }
    function buildFolders(d) {
      fEl = screen('m-f');
      var top = n('div', 'm-top m-top--pill');
      top.appendChild(backPill('Settings', function () { go('settings'); }));
      top.appendChild(tile(ICON.plus, 'New folder', function () { go('newfolder'); }, 'lead'));
      fEl.appendChild(top);
      fEl.appendChild(n('div', 'm-h1 m-h1--page', 'Folders'));
      var body = n('div', 'm-page m-page--f');
      body.appendChild(n('p', 'm-intro', 'A folder’s subject shapes the notes for every lecture filed in it.'));
      fList = n('div', 'm-card');
      body.appendChild(fList);
      body.appendChild(folderRow(NOFOLDER, ' m-row--none'));
      body.appendChild(n('p', 'm-foot', 'To change a lecture’s subject, move it to another folder. Notes already written keep their shape until you regenerate them.'));
      fEl.appendChild(body);
      fEl.insertAdjacentHTML('beforeend', HOME);
      d.appendChild(fEl);
      drawFolders();
    }

    /* ---------- New folder ---------- */
    var nEl = null, nBody = null, nInput = null, nKb = null;
    function drawForm() {
      if (!nBody) return;
      var sw = nBody.querySelector('.m-sws'), su = nBody.querySelector('.m-wrap'), pv = nBody.querySelector('.m-pv');
      sw.innerHTML = ''; su.innerHTML = '';
      SWATCHES.forEach(function (c, i) {
        var b = tap('m-swatch' + (form.c === c ? ' is-on' : ''), 'Colour ' + (i + 1) + ' of 6', function () { form.c = c; drawForm(); focusKeep(sw, i); }, form.c === c ? ICON.check : '');
        b.style.background = c;
        b.setAttribute('aria-pressed', form.c === c ? 'true' : 'false');
        sw.appendChild(b);
      });
      SUBJECTS.forEach(function (s, i) {
        var b = tap('m-chip m-chip--subj' + (form.sub === s ? ' is-on' : ''), null, function () {
          form.sub = s; drawForm(); focusKeep(su, i);
          say(s === 'None' ? 'No subject: general notes.' : s + ' notes: ' + SHAPE[s].toLowerCase() + '.');
        }, '<span>' + esc(s) + '</span>');
        b.setAttribute('aria-pressed', form.sub === s ? 'true' : 'false');
        su.appendChild(b);
      });
      pv.style.background = form.c;
      pv.style.setProperty('--ink', ink(form.c));
      pv.innerHTML = '<span class="m-pv-c">Every lecture here gets ' + esc(form.sub === 'None' ? 'general' : form.sub) + ' notes</span><span>Summary · Outline</span><b>' + esc(SHAPE[form.sub]) + '</b><span>What was set</span><span class="m-pv-f">Each section is filled only from what was said. An empty one is left out.</span>';
      nEl.classList.toggle('kb-on', form.kb);
    }
    function focusKeep(group, i) {
      var b = group.children[i];
      if (b) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    }
    function formKb(on) { form.kb = on; if (nEl) nEl.classList.toggle('kb-on', on); }
    function saveFolder() {
      var name = nInput.value.replace(/\s+/g, ' ').trim();
      if (!name) { say('Give the folder a name first.'); formKb(true); focusField(nInput); return; }
      if (folders.concat([NOFOLDER]).some(function (f) { return f.name.toLowerCase() === name.toLowerCase(); })) { say('There is already a folder called ' + name + '.'); return; }
      folders.push({ id: 'f' + folders.length + '-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: name, c: form.c, sub: form.sub, count: 0 });
      form = { name: '', c: '#94DCE8', sub: 'Science', kb: false };
      nInput.value = '';
      drawFolders(); drawLib(); drawSearch(); drawSettings(); drawForm();
      go('folders');
      say('Saved. ' + name + ' is in the list, and in the Library’s filter.');
    }
    function buildNewFolder(d) {
      nEl = screen('m-n');
      var top = n('div', 'm-top m-top--pill');
      top.appendChild(tap('m-pill', null, function () { formKb(false); go('folders'); }, 'Cancel'));
      top.appendChild(tap('m-pill m-pill--save lead', null, saveFolder, 'Save'));
      nEl.appendChild(top);
      nEl.appendChild(n('div', 'm-h1 m-h1--page', 'New folder'));
      nBody = n('div', 'm-form');
      nBody.appendChild(n('div', 'm-label', 'Name'));
      nInput = field('m-name', 'Folder name', 'Folder name');
      nInput.value = form.name;
      nInput.maxLength = 28;
      nInput.addEventListener('input', function () { form.name = nInput.value; });
      nInput.addEventListener('focus', function () { formKb(true); });
      nInput.addEventListener('click', function () { formKb(true); });
      nInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); formKb(false); nInput.blur(); } });
      nBody.appendChild(nInput);
      nBody.appendChild(n('div', 'm-label', 'Colour'));
      nBody.appendChild(n('div', 'm-sws'));
      nBody.appendChild(n('div', 'm-label', 'Subject'));
      nBody.appendChild(n('div', 'm-wrap'));
      nBody.appendChild(n('div', 'm-pv'));
      nEl.appendChild(nBody);
      nKb = keyboard({
        enter: 'done',
        type: function (ch) { if (nInput.value.length < 28) { typeInto(nInput, ch); form.name = nInput.value; } },
        back: function () { typeInto(nInput, null); form.name = nInput.value; },
        done: function () { formKb(false); nInput.blur(); },
        dictate: function () { nInput.value = 'Statistics'; form.name = 'Statistics'; say('Heard “Statistics”.'); }
      });
      nEl.appendChild(nKb);
      nEl.insertAdjacentHTML('beforeend', HOME);
      d.appendChild(nEl);
      drawForm();
    }

    /* ---------- Recording (a picture): the folder under the title ---------- */
    function buildRecFolder(d) {
      var a = n('div', 'app m-over');
      recFolder = tap('m-recf', 'Change the folder', function () {
        openMenu(folders.map(function (f) {
          return { label: f.name, dot: f.c, on: f.id === recFolderId, fn: function () { recFolderId = f.id; drawRecFolder(); say('Filed in ' + f.name + ': ' + (f.sub === 'None' ? 'general' : f.sub.toLowerCase()) + ' notes when it stops.'); } };
        }), 'left');
      });
      a.appendChild(recFolder);
      d.appendChild(a);
      drawRecFolder();
    }
    function drawRecFolder() {
      if (recFolder) recFolder.innerHTML = '<span>' + esc(folder(recFolderId).name) + '</span>' + ICON.down;
    }

    return {
      overlay: ov,
      bind: function (api) { P = api; },
      screens: {
        library: { depth: 0, name: 'Interactive demo', hint: '{v} Record, a lecture, or a folder.', keepImage: true },
        search: { depth: 1, name: 'Search', hint: 'Type with the keys, or {v} a recent search.' },
        lnote: { depth: 2, name: 'Lecture note', hint: '{v} Transcript or Marks.' },
        sdetail: { depth: 3, name: 'Settings', hint: '{v} Settings to go back.' },
        folders: { depth: 2, name: 'Folders', hint: '{v} a folder to see its lectures, or the plus for a new one.' },
        newfolder: { depth: 3, name: 'New folder', hint: 'Name it, pick a colour and a subject, then Save.' }
      },
      extra: {
        library: buildLibrary,
        search: buildSearch,
        lnote: function (d) { noteEl = screen('m-nt'); d.appendChild(noteEl); drawNote(); },
        sdetail: function (d) { dEl = screen('m-d'); d.appendChild(dEl); drawDetail(); },
        folders: buildFolders,
        newfolder: buildNewFolder,
        match: buildMatch,
        settings: buildSettings,
        lockset: buildLockset,
        markset: buildMarkset
      },
      recording: buildRecFolder,
      actions: {
        lback: function () { go(backTo === 'search' ? 'search' : 'library'); },
        exportEig: function () { exportSheet('eig'); },
        menuEig: function () { lectureMenu('eig'); },
        menuTh4: function () { lectureMenu('th4'); },
        readTh4: function () { openLecture('th4', 'transcript', backTo); },
        matchPrev: function () { stepMatch(-1); },
        matchNext: function () { stepMatch(1); },
        matchBack: function () { go('search'); },
        privacy: function () { openDetail('privacy'); },
        model: function () { openDetail('model'); },
        server: function () { openDetail('server'); },
        key: function () { openDetail('key'); },
        standby: function () { openDetail('standby'); },
        libLA: function () { filter = 'la'; drawLib(); go('library'); },
        recMenu: function (demo, discard) {
          openMenu([{ label: 'Discard this recording', danger: true, fn: function () { discard(); say('Recording discarded. Nothing was kept.'); } }], 'left');
        }
      },
      onShow: function (id) {
        closeOv();
        if (id === 'search') { showKb(true); later(function () { if (P.current() === 'search' && ctx.host.contains(document.activeElement)) focusField(sInput); }, 60); }
        if (id === 'match') drawMatch();
        if (id === 'lnote') { var l = lect(cur.id); if (l) say(l.state === 'failed' ? VERB + ' Try again, or read the transcript.' : cur.id === 'th4' ? 'Every line keeps its time. ' + VERB + ' Notes or Marks.' : null); }
        if (id === 'sdetail') say(detail === 'standby' ? VERB + ' Lock Screen to go back.' : null);
        if (id === 'newfolder' && nInput) { nInput.value = form.name; drawForm(); }
        if (id === 'library' && filter !== 'all') say('Showing ' + folder(filter).name + '. ' + VERB + ' All to see everything.');
      },
      escape: closeOv,
      reset: function () {
        closeOv();
        resetState();
        recFolderId = 'th';
        cur = { id: 'det', tab: 'notes' };
        if (sInput) sInput.value = '';
        if (nInput) nInput.value = form.name;
        if (sKb) sKb.reset();
        if (nKb) nKb.reset();
        drawLib(); drawSearch(); drawFolders(); drawForm(); drawSettings(); drawMatch(); drawRecFolder();
      }
    };
  };
})();
