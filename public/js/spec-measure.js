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

  // Colour stops of the gradients in a background-image, or null when the
  // image is not a gradient we can read. Our own small SVG textures (data:
  // URLs: grain, screws) are faint by design and are skipped.
  function imageStops(image) {
    if (!image || image === 'none') return [];
    var stops = [];
    var layers = image.split(/,(?![^()]*\))/);
    for (var i = 0; i < layers.length; i++) {
      var layer = layers[i].trim();
      if (/^url\(["']?data:/.test(layer)) continue;
      if (/^url\(/.test(layer)) return null;
      var found = layer.match(COLOR);
      if (found) stops = stops.concat(found);
    }
    return stops;
  }

  // What is behind an element: every colour its background could be at
  // that spot (more than one where a gradient or a depth layer is behind).
  function effectiveBackground(el) {
    var chain = [];
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) chain.unshift(n);
    var base = parseColor(getComputedStyle(document.documentElement).backgroundColor);
    if (base.a < 1) base = composite(base, '#ffffff');
    var colors = [base];
    var worstCase = false, measurable = true;

    function paint(bgColor, stops) {
      var next = [];
      for (var i = 0; i < colors.length; i++) {
        var under = colors[i];
        if (bgColor && parseColor(bgColor).a > 0) under = composite(bgColor, under);
        // A gradient covers the colour under it; a see-through stop lets it
        // show, which compositing that stop already accounts for.
        if (!stops.length) next.push(under);
        for (var j = 0; j < stops.length; j++) next.push(composite(stops[j], under));
      }
      colors = next;
    }

    // The fixed depth layers sit between the page colour and the content.
    var main = document.querySelector('main');
    [[document.body, '::before'], [document.body, '::after'], [main, '::before']].forEach(function (l) {
      if (!l[0]) return;
      var cs = getComputedStyle(l[0], l[1]);
      if (cs.content === 'none' || cs.display === 'none' || parseFloat(cs.opacity) === 0) return;
      var stops = imageStops(cs.backgroundImage);
      if (stops === null) { measurable = false; return; }
      if (stops.length) worstCase = true;
      paint(cs.backgroundColor, stops);
    });

    for (var i = 0; i < chain.length; i++) {
      var cs = getComputedStyle(chain[i]);
      if (chain[i] === el && /text/.test(cs.backgroundClip + ' ' + cs.webkitBackgroundClip)) continue;
      var stops = imageStops(cs.backgroundImage);
      if (stops === null) { measurable = false; continue; }
      if (stops.length) worstCase = true;
      paint(cs.backgroundColor, stops);
      if (colors.length > 64) colors = colors.slice(0, 64);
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
      var stops = imageStops(cs.backgroundImage);
      if (stops && stops.length) fgs = stops;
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
