// The console's moving parts (all pages). Sets two CSS custom properties on
// <html> that the stylesheet uses for the depth layers, the VU needle and the
// fader: --scroll (how far down the page, 0 to 1) and --speed (how fast the
// page is scrolling, 0 to 1, falling back to 0 when it stops). With reduced
// motion on, nothing moves and nothing is set.
(function () {
  var root = document.documentElement;
  root.classList.add('console-js');
  var still = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var lastY = window.scrollY, lastT = performance.now(), speed = 0, queued = false, settle = 0;

  function frame() {
    queued = false;
    if (still.matches) return;
    var now = performance.now(), y = window.scrollY;
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    var v = Math.min(1, Math.abs(y - lastY) / Math.max(1, now - lastT) / 3);
    speed = speed * 0.6 + v * 0.4;
    lastY = y; lastT = now;
    root.style.setProperty('--scroll', Math.min(1, y / max).toFixed(4));
    root.style.setProperty('--speed', speed.toFixed(3));
    clearTimeout(settle);
    settle = setTimeout(function () { speed = 0; root.style.setProperty('--speed', '0'); }, 120);
  }
  function onScroll() {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
})();
