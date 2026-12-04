// PROTOTYPE ONLY. Picks the scroll mode before site.js runs.
//   plain   : native scroll, no holds, no cap, the original timed reveals (default)
//   current : the live site (speed cap, "Slow down" pill, hard holds)
//   ref     : how christinechan.ca does it (native scroll; motion follows the scroll)
//   ease    : eased wheel / trackpad (the usual "smooth scroll")
//   both    : ref + ease
// Override with ?scroll=plain|current|ref|ease|both and ?strength=light|medium|heavy
(function () {
  var mode = 'plain', strength = 'medium';
  try {
    mode = localStorage.getItem('proto-scroll2') || mode;
    strength = localStorage.getItem('proto-strength') || strength;
  } catch (e) {}
  var q = /[?&]scroll=(plain|current|ref|ease|both)/.exec(location.search);
  if (q) mode = q[1];
  q = /[?&]strength=(light|medium|heavy)/.exec(location.search);
  if (q) strength = q[1];
  if (!/^(plain|current|ref|ease|both)$/.test(mode)) mode = 'plain';
  if (!/^(light|medium|heavy)$/.test(strength)) strength = 'medium';
  window.PROTO = {
    mode: mode,
    strength: strength,
    plain: mode === 'plain',
    current: mode === 'current',
    scrub: mode === 'ref' || mode === 'both',
    ease: mode === 'ease' || mode === 'both'
  };
  if (mode === 'plain') document.documentElement.classList.add('proto-plain');
})();
