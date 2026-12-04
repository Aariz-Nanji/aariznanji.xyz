// PROTOTYPE ONLY. Picks the scroll mode before site.js runs.
//   current : the live site (speed cap, "Slow down" pill, hard holds)
//   ref     : how christinechan.ca does it (native scroll; motion follows the scroll)
//   ease    : eased wheel / trackpad (the usual "smooth scroll")
//   both    : ref + ease
// Override with ?scroll=current|ref|ease|both and ?strength=light|medium|heavy
(function () {
  var mode = 'ref', strength = 'medium';
  try {
    mode = localStorage.getItem('proto-scroll') || mode;
    strength = localStorage.getItem('proto-strength') || strength;
  } catch (e) {}
  var q = /[?&]scroll=(current|ref|ease|both)/.exec(location.search);
  if (q) mode = q[1];
  q = /[?&]strength=(light|medium|heavy)/.exec(location.search);
  if (q) strength = q[1];
  if (!/^(current|ref|ease|both)$/.test(mode)) mode = 'ref';
  if (!/^(light|medium|heavy)$/.test(strength)) strength = 'medium';
  window.PROTO = {
    mode: mode,
    strength: strength,
    current: mode === 'current',
    scrub: mode === 'ref' || mode === 'both',
    ease: mode === 'ease' || mode === 'both'
  };
})();
