/* Phone layout and section backgrounds for the Canva export.
 *
 * Every Canva section is a fixed 1366x768 design. On wide screens the inline
 * script in <body> scales it to fit the window. On phones (html.m) that would
 * make text a few pixels tall, so this script rebuilds each section as a
 * vertical stack of blocks:
 *   {r: [x, y, w, h]}       a crop of the design (design pixels), shown full width
 *   {r: [...], src: "id"}   a crop taken from another section
 *   {text: "id"}            a text element re-set as normal, readable text
 *   {media: "id"}           a video shown on its own with normal-sized controls
 *   {grow: 1}               flexible space (used on single-screen pages)
 * Optional: max (largest scale for a crop, default 1), hide (element ids left
 * out of this section's crops), lines: false (leave divider lines out of
 * crops), fill (section is at least one screen tall).
 */
(function () {
  var W = 1366, H = 768;
  var root = document.documentElement;
  var main = document.querySelector("main");
  if (!main) return;
  var sections = Array.prototype.slice.call(main.querySelectorAll("section.canva-page"));

  var SPECS = {
    "page-1": {fill: true, blocks: [
      {r: [50, 22, 520, 115]},
      {grow: 1},
      {r: [320, 280, 740, 265]},
      {r: [250, 605, 240, 80], max: 1.1},
      {r: [562, 605, 240, 80], max: 1.1},
      {r: [873, 605, 240, 80], max: 1.1},
      {grow: 1}
    ]},
    "page-2": {blocks: [
      {r: [655, 12, 711, 690]},
      {r: [57, 215, 600, 345]}
    ]},
    "page-3": {blocks: [
      {r: [72, 25, 560, 650]},
      {r: [820, 10, 530, 680]}
    ]},
    "page-4": {lines: false, blocks: [
      {r: [0, 235, 440, 295]},
      {r: [457, 17, 463, 723]},
      {r: [948, 40, 398, 637]}
    ]},
    "page-5": {blocks: [
      {r: [25, 310, 390, 175]},
      {r: [426, 17, 463, 361]},
      {r: [885, 17, 463, 361]},
      {r: [529, 374, 732, 391]}
    ]},
    "page-6": {hide: ["LBckx489yBYWpbHh"], blocks: [
      {r: [470, 100, 430, 122]},
      {text: "LBckx489yBYWpbHh"},
      {media: "LB69X8PjvpDp916m"}
    ]},
    "page-7": {lines: false, blocks: [
      {r: [828, 18, 538, 100]},
      {r: [710, 603, 492, 115]},
      {r: [67, 13, 621, 368]},
      {r: [67, 390, 621, 348]},
      {r: [918, 112, 340, 486]}
    ]},
    "page-8": {lines: false, blocks: [
      {r: [472, 612, 407, 105]},
      {r: [25, 17, 417, 318]},
      {r: [478, 67, 317, 526]},
      {r: [871, 17, 476, 332]},
      {r: [34, 355, 432, 325]},
      {r: [871, 374, 476, 318]}
    ]},
    "page-9": {lines: false, blocks: [
      {r: [44, 30, 624, 230]},
      {r: [736, 47, 490, 113]},
      {media: "LB3QnvPQwf4lPzhL"},
      {r: [44, 261, 297, 505]},
      {r: [377, 261, 429, 505]}
    ]},
    "page-10": {hide: ["LB0MtvFG4nTsbsgv"], blocks: [
      {r: [540, 0, 285, 200]},
      {r: [105, 212, 560, 387]},
      {r: [704, 172, 560, 427]},
      {text: "LB0MtvFG4nTsbsgv"}
    ]},
    // The second row of carousel images runs across into page-12, so the
    // bottom of each crop here is continued by a crop from page-12.
    "page-11": {hide: ["LBY4L0R0GFTbsy2D"], blocks: [
      {r: [46, 479, 380, 215]},
      {text: "LBCyLfLCf5g6Z8CC", src: "page-12"},
      {r: [477, 94, 412, 509]},
      {r: [907, 94, 407, 509]},
      {r: [475, 627, 414, 141]},
      {r: [475, -3, 414, 373], src: "page-12"},
      {r: [907, 628, 407, 140]},
      {r: [907, 0, 407, 361], src: "page-12"}
    ]},
    "page-12": {blocks: [
      {r: [180, 420, 1010, 205]},
      {r: [440, 618, 486, 60]}
    ]},
    "page-13": {fill: true, blocks: [
      {r: [690, 0, 676, 720]},
      {r: [30, 85, 720, 600]},
      {grow: 1}
    ]}
  };

  function num(s, re) { var m = (s || "").match(re); return m ? parseFloat(m[1]) : 0; }
  function topItems(el) {
    return Array.prototype.filter.call(el.querySelectorAll(".DF_utQ"), function (e) {
      return !e.parentElement.closest(".DF_utQ");
    });
  }
  function geom(e) {
    var s = e.getAttribute("style") || "";
    var t = s.match(/translate\(([-\d.e]+)px, ([-\d.e]+)px\)/) || [0, 0, 0];
    return {x: +t[1], y: +t[2], w: num(s, /width: ([\d.]+)px/), h: num(s, /height: ([\d.]+)px/)};
  }
  function coverage(g) {
    var x0 = Math.max(0, g.x), y0 = Math.max(0, g.y);
    var x1 = Math.min(W, g.x + g.w), y1 = Math.min(H, g.y + g.h);
    return Math.max(0, x1 - x0) * Math.max(0, y1 - y0) / (W * H);
  }

  // The colour (and texture image, if any) that fills most of a section, so
  // the space around the design matches it.
  function backdrop(sec) {
    var fill = sec.querySelector("._6t4CHA .fbzKiw");
    var bg = {color: fill ? fill.style.backgroundColor : "", img: ""};
    topItems(sec).forEach(function (e) {
      if (coverage(geom(e)) < 0.6) return;
      var img = e.querySelector("img");
      if (img) { bg.img = img.getAttribute("src"); bg.w = geom(e).w; return; }
      var painted = e.querySelector('[style*="background"]');
      if (painted && painted.style.backgroundColor) { bg.color = painted.style.backgroundColor; bg.img = ""; }
    });
    return bg;
  }
  // tile: repeat the texture at about the size phone crops show it, rather
  // than stretching one copy over a long section.
  function paint(el, bg, tile) {
    if (bg.color) el.style.backgroundColor = bg.color;
    if (bg.img) {
      el.style.backgroundImage = 'url("' + bg.img + '")';
      el.style.backgroundSize = tile ? Math.round(bg.w * 0.55) + "px auto" : "cover";
      el.style.backgroundPosition = tile ? "center top" : "center";
      if (tile) el.style.backgroundRepeat = "repeat";
    }
  }

  // Space above or below the design (short pages on tall screens, overscroll)
  // takes the colour of the page's last section instead of white.
  if (sections.length) {
    var last = backdrop(sections[sections.length - 1]);
    if (last.color) root.style.backgroundColor = last.color;
  }

  var mobile = root.classList.contains("m");
  if (!mobile) {
    sections.forEach(function (sec) { paint(sec, backdrop(sec)); });
    return;
  }

  var byId = {};
  sections.forEach(function (s) { byId[s.id] = s; });
  var crops = [], uid = 0;

  function el(cls) { var d = document.createElement("div"); d.className = cls; return d; }

  // A copy of a section's design with only what belongs in this crop.
  function canvas(sec, spec, r) {
    var c = sec.firstElementChild.cloneNode(true);
    (spec.hide || []).forEach(function (id) { var e = c.querySelector("#" + id); if (e) e.remove(); });
    // The section's own background is painted behind all its blocks, so
    // crops leave it out and no seams show between them.
    var base = c.querySelector("._6t4CHA");
    if (base) base.remove();
    // Items drawn before a full-section background lie under it and are never
    // seen in the design; once that background is taken out of the crop they
    // would show through, so they go too.
    var items = topItems(c), under = 0;
    items.forEach(function (e, i) {
      if (!e.querySelector("video") && coverage(geom(e)) >= 0.6) under = i;
    });
    items.forEach(function (e, i) {
      if (i < under || e.querySelector("video") || coverage(geom(e)) >= 0.6) { e.remove(); return; }
      if (spec.lines === false && !e.querySelector("img")) {
        var d = geom(e);
        if (d.w <= 4 || d.h <= 4) { e.remove(); return; }
      }
      // Drop what this crop doesn't show, so each link, text and animation
      // exists once on the page. Text, links and animations belong to the
      // crop holding their centre; other things stay if any part is visible.
      var g = geom(e), cx = g.x + g.w / 2, cy = g.y + g.h / 2;
      if (e.querySelector("p, a, [data-lottie]")) {
        if (cx < r[0] || cx > r[0] + r[2] || cy < r[1] || cy > r[1] + r[3]) e.remove();
        return;
      }
      var t = num(e.getAttribute("style"), /rotate\(([-\d.e]+)deg\)/) * Math.PI / 180;
      var bw = (Math.abs(g.w * Math.cos(t)) + Math.abs(g.h * Math.sin(t))) / 2;
      var bh = (Math.abs(g.w * Math.sin(t)) + Math.abs(g.h * Math.cos(t))) / 2;
      if (cx + bw < r[0] || cx - bw > r[0] + r[2] || cy + bh < r[1] || cy - bh > r[1] + r[3]) e.remove();
    });
    // Element ids repeat between copies; SVG clip paths look theirs up by id,
    // so give every copy its own.
    var n = ++uid, map = {};
    Array.prototype.forEach.call(c.querySelectorAll("[id]"), function (e) {
      map[e.id] = e.id + "-m" + n; e.id = map[e.id];
    });
    Array.prototype.forEach.call(c.querySelectorAll("*"), function (e) {
      Array.prototype.slice.call(e.attributes).forEach(function (a) {
        if (a.value.indexOf("#") < 0) return;
        var v = a.value.replace(/url\((["']?)#([^"')]+)\1\)/g, function (m, q, id) {
          return map[id] ? "url(" + q + "#" + map[id] + q + ")" : m;
        });
        if ((a.name === "href" || a.name === "xlink:href") && v.charAt(0) === "#" && map[v.slice(1)]) v = "#" + map[v.slice(1)];
        if (v !== a.value) e.setAttribute(a.name, v);
      });
    });
    return c;
  }

  function crop(b, sec, spec) {
    var r = b.r, wrap = el("m-crop");
    wrap.style.aspectRatio = r[2] + " / " + r[3];
    wrap.style.maxWidth = r[2] * (b.max || 1) + "px";
    var c = canvas(sec, spec, r);
    wrap.appendChild(c);
    crops.push({wrap: wrap, inner: c, r: r});
    return wrap;
  }

  function text(b, sec) {
    var src = sec.querySelector("#" + b.text), box = el("m-text");
    if (!src) return box;
    var scaled = src.querySelector('[style*="scale("]');
    var k = scaled ? num(scaled.getAttribute("style"), /scale\(([\d.]+)/) || 1 : 1;
    Array.prototype.forEach.call(src.querySelectorAll("p"), function (p) {
      var q = p.cloneNode(true);
      // Line breaks were placed for the desktop width; let the text wrap instead.
      Array.prototype.forEach.call(q.querySelectorAll("br"), function (br) { br.replaceWith(" "); });
      var size = num(p.getAttribute("style"), /--_mCPDQ: ([\d.]+)px/) * k;
      var px = Math.max(15, Math.min(26, size * 0.6));
      q.style.setProperty("--_mCPDQ", px + "px");
      q.style.fontSize = px + "px";
      q.style.lineHeight = "1.4";
      box.appendChild(q);
    });
    return box;
  }

  function media(b, sec) {
    var item = sec.querySelector("#" + b.media), wrap = el("m-media");
    var video = item && item.querySelector("video");
    if (!video) return wrap;
    var g = geom(item);
    wrap.style.aspectRatio = g.w + " / " + g.h;
    wrap.style.maxWidth = g.w + "px";
    wrap.appendChild(video.cloneNode(true));
    return wrap;
  }

  var built = [];
  sections.forEach(function (sec) {
    var spec = SPECS[sec.id];
    if (!spec) return;
    var page = document.createElement("section");
    page.className = "m-page" + (spec.fill ? " m-fill" : "");
    page.setAttribute("aria-label", sec.getAttribute("aria-label") || "");
    paint(page, backdrop(sec), !spec.fill);
    spec.blocks.forEach(function (b) {
      var from = b.src ? byId[b.src] : sec;
      if (!from) return;
      if (b.grow) page.appendChild(el("m-grow"));
      else if (b.r) page.appendChild(crop(b, from, b.src ? SPECS[b.src] || {} : spec));
      else if (b.text) page.appendChild(text(b, from));
      else if (b.media) page.appendChild(media(b, from));
    });
    built.push([sec, page]);
  });
  // Swap the fixed designs for the phone layout.
  built.forEach(function (pair) {
    var id = pair[0].id;
    pair[0].parentNode.replaceChild(pair[1], pair[0]);
    pair[1].id = id;
  });

  function layout() {
    crops.forEach(function (c) {
      var k = c.wrap.clientWidth / c.r[2];
      c.inner.style.transform = "scale(" + k + ") translate(" + -c.r[0] + "px, " + -c.r[1] + "px)";
    });
  }
  layout();
  addEventListener("resize", layout);
})();
