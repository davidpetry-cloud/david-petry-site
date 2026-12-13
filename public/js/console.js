// The console's moving parts (all pages). Sets two CSS custom properties on
// <html> that the stylesheet uses for the depth layers, the VU needle and the
// fader: --scroll (how far down the page, 0 to 1) and --speed (how fast the
// page is scrolling, 0 to 1, falling back to 0 when it stops). With reduced
// motion on, only --scroll is set, so the fader still shows where you are;
// it jumps without easing, and the depth layers and needle stay still.
(function () {
  var root = document.documentElement;
  root.classList.add('console-js');
  var still = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var lastY = window.scrollY, lastT = performance.now(), speed = 0, queued = false, settle = 0;

  function frame() {
    queued = false;
    var now = performance.now(), y = window.scrollY;
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    root.style.setProperty('--scroll', Math.min(1, y / max).toFixed(4));
    if (still.matches) return;
    var v = Math.min(1, Math.abs(y - lastY) / Math.max(1, now - lastT) / 3);
    speed = speed * 0.6 + v * 0.4;
    lastY = y; lastT = now;
    root.style.setProperty('--speed', speed.toFixed(3));
    clearTimeout(settle);
    settle = setTimeout(function () { speed = 0; root.style.setProperty('--speed', '0'); }, 120);
  }
  function onScroll() {
    if (!queued) { queued = true; requestAnimationFrame(frame); }
  }
  // Each section label's LED lights when its section comes into view, and
  // stays lit. With reduced motion (or an old browser) they are all lit.
  var labels = [].slice.call(document.querySelectorAll('.section-label'));
  function lightAll() { labels.forEach(function (l) { l.classList.add('is-lit'); }); }
  if (still.matches || !('IntersectionObserver' in window)) lightAll();
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.__label.classList.add('is-lit');
        io.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    labels.forEach(function (l) {
      var section = l.closest('section') || l.parentElement;
      // A section taller than the screen can never be 30% in view; watch the label then.
      var target = section.offsetHeight > window.innerHeight * 3 ? l : section;
      target.__label = l;
      io.observe(target);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
})();
