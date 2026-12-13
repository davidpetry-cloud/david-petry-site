// Spec mode (all pages): a switch in the nav, like a channel's solo button,
// that lays a designer's blueprint over the page: an 8 px grid, the size of
// each control against WCAG 2.5.8, the contrast of key text, and component
// names. Off by default; the choice is remembered when storage allows.
// Everything is measured live with SpecMeasure (js/spec-measure.js).
(function () {
  var btn = document.getElementById('specToggle');
  if (!btn || !window.SpecMeasure) return;
  var root = document.documentElement;
  var KEY = 'dp-spec';
  var layer = null, fixedLayer = null, legend = null, nextId = 0, timer = 0;
  var placed = [];

  var SIZE = '.btn-primary, .btn-ghost, .nav-cta, .mini-cta, .nav-links a, .mini-links a, ' +
    '.project-links a, #specToggle, #themeToggle';
  var CONTRAST = 'h1, h2, .hero-desc';
  var NAMES = [
    ['.project-card', 'Card / Project'], ['.service-card', 'Card / Service'],
    ['.lesson-card', 'Card / Lesson'], ['.btn-primary', 'Button / Primary'],
    ['.btn-ghost', 'Button / Ghost'], ['.section-label', 'Label / Scribble strip']
  ];

  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  function shown(el) {
    if (!el.getClientRects().length) return null;
    var r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return null;
    if (getComputedStyle(el).visibility === 'hidden') return null;
    return r;
  }
  function idOf(el) {
    if (!el.dataset.specId) el.dataset.specId = String(++nextId);
    return el.dataset.specId;
  }
  // Marks for the floating nav live in a fixed layer, so they stay with it.
  function inFixed(el) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      if (getComputedStyle(n).position === 'fixed') return true;
    }
    return false;
  }
  function mark(kind, el, r, text, below) {
    var fixed = inFixed(el);
    var target = fixed ? fixedLayer : layer;
    var ox = fixed ? 0 : scrollX, oy = fixed ? 0 : scrollY;
    var m = document.createElement('span');
    m.className = 'spec-mark';
    m.dataset.kind = kind;
    m.dataset.for = idOf(el);
    m.textContent = text;
    var x = Math.round(r.left + ox), y = Math.round((below ? r.bottom + 4 : r.top - 20) + oy);
    if (kind === 'size') {
      var box = document.createElement('span');
      box.className = 'spec-box';
      box.dataset.for = m.dataset.for;
      box.style.setProperty('--x', Math.round(r.left + ox) + 'px');
      box.style.setProperty('--y', Math.round(r.top + oy) + 'px');
      box.style.setProperty('--w', Math.round(r.width) + 'px');
      box.style.setProperty('--h', Math.round(r.height) + 'px');
      target.appendChild(box);
    }
    target.appendChild(m);
    // Step down past any mark it would cover, so neighbours stay readable.
    var w = m.offsetWidth, h = m.offsetHeight;
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      if (p.fixed === fixed && x < p.x + p.w && p.x < x + w && y < p.y + p.h && p.y < y + h) {
        y = p.y + p.h + 2; i = -1;
      }
    }
    placed.push({ x: x, y: y, w: w, h: h, fixed: fixed });
    m.style.setProperty('--x', x + 'px');
    m.style.setProperty('--y', y + 'px');
  }
  function sizeText(r) {
    var w = Math.round(r.width), h = Math.round(r.height), min = Math.min(r.width, r.height);
    var verdict = min >= 44 ? '✓ 44 px+' : min >= 24 ? '✓ AA (24 px+)' : '✗';
    return w + ' × ' + h + ' · ' + verdict;
  }
  function contrastText(el) {
    var c = SpecMeasure.textContrast(el);
    if (c.ratio == null) return 'not measured';
    return c.ratio.toFixed(1) + ' : 1 ' + (c.ratio >= 5 ? '✓' : '✗') + (c.worstCase ? ' worst case' : '');
  }

  function draw() {
    if (!layer) return;
    // Measure the page at rest: sections that slide in as they scroll are
    // held in their settled place while measuring (see .spec-measuring).
    root.classList.add('spec-measuring');
    try { drawMarks(); } finally { root.classList.remove('spec-measuring'); }
  }
  function drawMarks() {
    layer.textContent = ''; fixedLayer.textContent = ''; placed = [];
    layer.style.setProperty('--doc-h', root.scrollHeight + 'px');
    var seen = new Set();
    document.querySelectorAll(SIZE).forEach(function (el) {
      var r = shown(el); if (!r || seen.has(el)) return; seen.add(el);
      mark('size', el, r, sizeText(r), true);
    });
    var text = Array.prototype.slice.call(document.querySelectorAll(CONTRAST));
    document.querySelectorAll('main section').forEach(function (s) {
      var p = s.querySelector('p'); if (p) text.push(p);
    });
    text.forEach(function (el) {
      var r = shown(el); if (!r || seen.has(el)) return; seen.add(el);
      mark('contrast', el, r, contrastText(el), false);
    });
    NAMES.forEach(function (pair) {
      document.querySelectorAll(pair[0]).forEach(function (el) {
        var r = shown(el); if (!r || el.closest('.spec-legend')) return;
        mark('name', el, r, pair[1], false);
      });
    });
  }
  function redraw() { clearTimeout(timer); timer = setTimeout(draw, 150); }

  function makeLegend() {
    var s = document.createElement('section');
    s.className = 'spec-legend';
    s.setAttribute('role', 'region');
    s.setAttribute('aria-label', 'Spec mode legend');
    var h = document.createElement('p');
    h.className = 'spec-legend-title';
    h.textContent = 'Spec mode';
    var ul = document.createElement('ul');
    [['Size', 'touch target, WCAG 2.5.8 (24 px), aiming for 44 px'],
     ['Contrast', 'text against its background, 5\u00a0:\u00a01 goal'],
     ['Name', 'the component, as in a design system']].forEach(function (row) {
      var li = document.createElement('li');
      var b = document.createElement('strong'); b.textContent = row[0] + ': ';
      li.appendChild(b); li.appendChild(document.createTextNode(row[1]));
      ul.appendChild(li);
    });
    var off = document.createElement('button');
    off.type = 'button';
    off.className = 'spec-off';
    off.textContent = 'Turn off';
    off.addEventListener('click', function () { set(false); btn.focus(); });
    s.appendChild(h); s.appendChild(ul); s.appendChild(off);
    return s;
  }

  function set(on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    root.classList.toggle('spec-on', on);
    store(on ? 'on' : 'off');
    if (on && !layer) {
      layer = document.createElement('div');
      layer.className = 'spec-layer';
      layer.setAttribute('aria-hidden', 'true');
      fixedLayer = document.createElement('div');
      fixedLayer.className = 'spec-layer spec-layer-fixed';
      fixedLayer.setAttribute('aria-hidden', 'true');
      legend = makeLegend();
      document.body.appendChild(layer);
      document.body.appendChild(fixedLayer);
      document.body.appendChild(legend);
      draw();
    } else if (!on && layer) {
      layer.remove(); fixedLayer.remove(); legend.remove();
      layer = fixedLayer = legend = null;
    }
  }

  btn.addEventListener('click', function () { set(btn.getAttribute('aria-pressed') !== 'true'); });
  // Escape turns Spec mode off, but an open menu closes first. This runs in
  // the capture phase, before the menu's own handler closes it.
  addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !layer) return;
    if (document.querySelector('[aria-expanded="true"]')) return;
    set(false); btn.focus();
  }, true);
  // WCAG 2.4.11: if focus lands behind the legend, scroll it clear.
  document.addEventListener('focusin', function (e) {
    if (!legend || legend.contains(e.target)) return;
    var a = e.target.getBoundingClientRect(), l = legend.getBoundingClientRect();
    if (a.left < l.right && l.left < a.right && a.top < l.bottom && l.top < a.bottom) {
      scrollBy({ top: a.bottom - l.top + 16, behavior: 'instant' });
    }
  });
  addEventListener('resize', redraw);
  // Redraw once scrolling settles: images and the tilted column move.
  addEventListener('scroll', function () { if (layer) redraw(); }, { passive: true });
  // Theme colours may ease in over a few hundred ms: measure again after.
  new MutationObserver(function () { if (layer) { draw(); setTimeout(draw, 450); } })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (layer) draw(); });

  if (stored() === 'on') set(true);
})();
