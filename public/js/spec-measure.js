// Spec mode's measuring tools: colour contrast as WCAG defines it, measured
// against what is really behind a piece of text. Used by Spec mode on the
// page and by the tests, so both always agree.
(function () {
  var cache = {};
  var ctx = null;

  // Any CSS colour (hex, rgb, oklch, named...) as {r, g, b, a}, read back
  // through a 1-pixel canvas so the browser does the conversion.
  function parseColor(css) {
    if (typeof css === 'object') return css;
    css = String(css).trim();
    if (cache[css]) return cache[css];
    if (!ctx) {
      var c = document.createElement('canvas');
      c.width = c.height = 1;
      ctx = c.getContext('2d', { willReadFrequently: true });
    }
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    var d = ctx.getImageData(0, 0, 1, 1).data;
    var out = { r: d[0], g: d[1], b: d[2], a: Math.round((d[3] / 255) * 1000) / 1000 };
    cache[css] = out;
    return out;
  }

  // Paint a (possibly see-through) colour over another.
  function composite(top, bottom) {
    top = parseColor(top); bottom = parseColor(bottom);
    var a = top.a + bottom.a * (1 - top.a);
    if (a === 0) return { r: 0, g: 0, b: 0, a: 0 };
    function ch(k) { return Math.round((top[k] * top.a + bottom[k] * bottom.a * (1 - top.a)) / a); }
    return { r: ch('r'), g: ch('g'), b: ch('b'), a: Math.round(a * 1000) / 1000 };
  }

  function luminance(c) {
    function lin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  }

  function contrastRatio(fg, bg) {
    var a = luminance(parseColor(fg)), b = luminance(parseColor(bg));
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  var COLOR = /(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*\)|#[0-9a-fA-F]{3,8}\b|\btransparent\b/g;

  // The layers of a background-image, top first, each as the colours it
  // could put at a spot (a gradient's stops). Small SVG textures (data:
  // URLs) count only where CSS gives them a strength in --texture-max (the
  // full-page diffuser and grain): then as white or black at that strength,
  // whichever is worse. Elsewhere (screws, knobs in corners) they are
  // skipped. null when an image cannot be read.
  // Split "a(b, c), d" at the commas outside any brackets.
  function topLevel(str) {
    var out = [], depth = 0, from = 0;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) { out.push(str.slice(from, i)); from = i + 1; }
    }
    out.push(str.slice(from));
    return out;
  }
  function imageLayers(image, texture, box, target) {
    if (!image || image === 'none') return [];
    var out = [];
    var layers = topLevel(image);
    for (var i = 0; i < layers.length; i++) {
      var layer = layers[i].trim();
      if (/^url\(["']?data:/.test(layer)) {
        if (texture > 0) out.push(['rgba(0,0,0,0)', 'rgba(255,255,255,' + texture + ')', 'rgba(0,0,0,' + texture + ')']);
        continue;
      }
      if (/^url\(/.test(layer)) return null;
      var at = box && target && radialAt(layer, box, target);
      if (at) { out.push(at); continue; }
      var found = layer.match(COLOR);
      if (found) out.push(found);
    }
    return out;
  }
  // A soft round glow, "radial-gradient(<size> at <x> <y>, <c1>, <c2> N%)",
  // read where the text actually is: its colour at the text's nearest and
  // farthest points from the glow's centre. null for any other gradient.
  function len(v, ref) {
    var n = parseFloat(v);
    if (/%$/.test(v)) return ref * n / 100;
    if (/vw$/.test(v)) return innerWidth * n / 100;
    if (/vh$/.test(v)) return innerHeight * n / 100;
    return /px$/.test(v) || n === 0 ? n : NaN;
  }
  function radialAt(layer, box, t) {
    var m = layer.match(/^radial-gradient\(\s*(?:circle\s+)?([\d.]+(?:px|vw|vh|%))(?:\s+([\d.]+(?:px|vw|vh|%)))?(?:\s+circle)?\s+at\s+(-?[\d.]+(?:px|%|vw|vh))\s+(-?[\d.]+(?:px|%|vw|vh))\s*,\s*(.+)\)$/);
    if (!m) return null;
    var stops = m[5].match(COLOR);
    var end = m[5].match(/\)\s*([\d.]+)%\s*$/);
    if (!stops || stops.length !== 2 || !end) return null;
    var rx = len(m[1], box.width), ry = m[2] ? len(m[2], box.height) : rx;
    var cx = box.left + len(m[3], box.width), cy = box.top + len(m[4], box.height);
    if (!(rx > 0 && ry > 0) || isNaN(cx) || isNaN(cy)) return null;
    var stop = parseFloat(end[1]) / 100;
    function at(x, y) {
      var d = Math.sqrt(Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2));
      var k = Math.min(d / stop, 1);
      var a = parseColor(stops[0]), b = parseColor(stops[1]);
      return { r: a.r, g: a.g, b: a.b, a: a.a * (1 - k) + b.a * k };
    }
    var nx = Math.min(Math.max(cx, t.left), t.right), ny = Math.min(Math.max(cy, t.top), t.bottom);
    var fx = Math.abs(t.left - cx) > Math.abs(t.right - cx) ? t.left : t.right;
    var fy = Math.abs(t.top - cy) > Math.abs(t.bottom - cy) ? t.top : t.bottom;
    return [at(nx, ny), at(fx, fy)];
  }
  function withOpacity(color, op) {
    if (op >= 1) return color;
    var c = parseColor(color);
    return { r: c.r, g: c.g, b: c.b, a: c.a * op };
  }

  // What is behind an element: every colour its background could be at
  // that spot (more than one where a gradient, texture or depth layer is).
  // Painted in order: the canvas, the fixed depth layers, then each
  // ancestor from the outside in, each element's layers from the bottom up.
  function effectiveBackground(el) {
    var colors, worstCase = false, measurable = true;
    var html = document.documentElement, body = document.body;

    var target = el.getBoundingClientRect();
    // Where a positioned ::before/::after sits on screen.
    function layerBox(host, ps) {
      if (ps.position === 'fixed') {
        var l = parseFloat(ps.left) || 0, t = parseFloat(ps.top) || 0;
        return { left: l, top: t, width: parseFloat(ps.width) || innerWidth, height: parseFloat(ps.height) || innerHeight };
      }
      var r = host.getBoundingClientRect(), hcs = getComputedStyle(host);
      var ox = r.left + (parseFloat(hcs.borderLeftWidth) || 0), oy = r.top + (parseFloat(hcs.borderTopWidth) || 0);
      return { left: ox + (parseFloat(ps.left) || 0), top: oy + (parseFloat(ps.top) || 0),
        width: parseFloat(ps.width) || 0, height: parseFloat(ps.height) || 0 };
    }
    function paint(cs, image, op, box) {
      var bg = cs.backgroundColor;
      if (bg && parseColor(bg).a > 0) {
        colors = colors.map(function (u) { return composite(withOpacity(bg, op), u); });
      }
      var texture = parseFloat(cs.getPropertyValue('--texture-max')) || 0;
      var layers = imageLayers(image, texture, box, target);
      if (layers === null) { measurable = false; return; }
      for (var k = layers.length - 1; k >= 0; k--) {
        var stops = layers[k], next = [];
        worstCase = true;
        for (var i = 0; i < colors.length; i++) {
          for (var j = 0; j < stops.length; j++) next.push(composite(withOpacity(stops[j], op), colors[i]));
        }
        colors = next.length > 96 ? spread(next) : next;
      }
    }
    // Keep the extremes when the list grows: the darkest and lightest matter.
    function spread(list) {
      list.sort(function (a, b) { return luminance(a) - luminance(b); });
      var keep = [];
      for (var i = 0; i < 32; i++) keep.push(list[Math.round(i * (list.length - 1) / 31)]);
      return keep;
    }

    // The canvas: <html>'s background, or <body>'s when <html> has none
    // (CSS gives it to the canvas, and <body> then paints nothing itself).
    var hcs = getComputedStyle(html), bcs = getComputedStyle(body);
    var bodyIsCanvas = parseColor(hcs.backgroundColor).a === 0 && hcs.backgroundImage === 'none';
    var canvas = bodyIsCanvas ? bcs : hcs;
    colors = [composite(parseColor(canvas.backgroundColor), { r: 255, g: 255, b: 255, a: 1 })];
    paint({ backgroundColor: 'rgba(0,0,0,0)', getPropertyValue: function () { return ''; } }, canvas.backgroundImage, 1);
    if (!bodyIsCanvas) paint(bcs, bcs.backgroundImage, 1);

    // The fixed depth layers sit between the page colour and the content.
    var main = document.querySelector('main');
    [[body, '::before'], [body, '::after'], [main, '::before']].forEach(function (l) {
      if (!l[0]) return;
      var cs = getComputedStyle(l[0], l[1]);
      var op = parseFloat(cs.opacity);
      if (cs.content === 'none' || cs.display === 'none' || op === 0) return;
      // Fixed layers: the viewport grown by their insets.
      var box = { left: parseFloat(cs.left) || 0, top: parseFloat(cs.top) || 0 };
      box.width = innerWidth - box.left - (parseFloat(cs.right) || 0);
      box.height = innerHeight - box.top - (parseFloat(cs.bottom) || 0);
      paint(cs, cs.backgroundImage, op, cs.position === 'fixed' ? box : null);
    });

    var chain = [];
    for (var n = el; n && n !== body && n !== html && n.nodeType === 1; n = n.parentElement) chain.unshift(n);
    for (var i = 0; i < chain.length; i++) {
      var cs = getComputedStyle(chain[i]);
      if (chain[i] === el && /text/.test(cs.backgroundClip + ' ' + cs.webkitBackgroundClip)) continue;
      paint(cs, cs.backgroundImage, 1, chain[i].getBoundingClientRect());
      // Its decorative layers (a sheen, a glow) can sit behind the text too.
      if (chain[i] === el) continue;
      for (var p = 0; p < 2; p++) {
        var ps = getComputedStyle(chain[i], p ? '::after' : '::before');
        var pop = parseFloat(ps.opacity);
        if (ps.content === 'none' || ps.display === 'none' || pop === 0) continue;
        // Only a positioned layer can sit behind text, and only where its box
        // overlaps the text (an LED dot beside a label does not count).
        if (ps.position !== 'absolute' && ps.position !== 'fixed') continue;
        var pb = layerBox(chain[i], ps);
        if (pb.left >= target.right || pb.left + pb.width <= target.left ||
            pb.top >= target.bottom || pb.top + pb.height <= target.top) continue;
        paint(ps, ps.backgroundImage, pop, pb);
      }
    }
    return { color: colors[0], colors: colors, worstCase: worstCase, measurable: measurable };
  }

  // The lowest contrast of an element's text against anything behind it.
  function textContrast(el) {
    var bg = effectiveBackground(el);
    if (!bg.measurable) return { ratio: null, worstCase: bg.worstCase };
    var cs = getComputedStyle(el);
    var fgs = [cs.color];
    if (/text/.test(cs.backgroundClip + ' ' + cs.webkitBackgroundClip)) {
      var layers = imageLayers(cs.backgroundImage, 0);
      if (layers && layers.length) fgs = [].concat.apply([], layers);
    }
    var worst = Infinity;
    for (var i = 0; i < fgs.length; i++) {
      for (var j = 0; j < bg.colors.length; j++) {
        var fg = composite(fgs[i], bg.colors[j]);
        worst = Math.min(worst, contrastRatio(fg, bg.colors[j]));
      }
    }
    return { ratio: Math.round(worst * 100) / 100, worstCase: bg.worstCase || fgs.length > 1 };
  }

  window.SpecMeasure = {
    parseColor: parseColor,
    composite: composite,
    contrastRatio: contrastRatio,
    effectiveBackground: effectiveBackground,
    textContrast: textContrast,
  };
})();
