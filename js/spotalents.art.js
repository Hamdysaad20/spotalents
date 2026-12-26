/* Spotalents landing art.
   Draws the landing page pictures live, in the brand pack's own pixel style,
   with the pack's crew drawings (Spotalents.frames) and mountains (Spotalents.mountains).
   Every picture is drawn to the exact size of its slot, so there is no stretching,
   and each one tells one beat of the story: an empty seat, many strong people,
   the one who fits sits down. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.SpotArt = factory(root.Spotalents);
})(typeof self !== 'undefined' ? self : this, function (S) {
  var C = S.COLORS, Grid = S.Grid, frames = S.frames;

  // ---- From the pack: palette keys, props and the 8x8 dither ----
  var K = { i: C.ink, w: C.white, b: C.blue, o: C.orange, c: C.cyan, p: C.paper, n: C.navy, m: C.mid, l: C.light, g: C.gold, s: C.stone, r: C.rust, d: C.deep, y: C.sky, t: "#a9b6c9" };
  var PROP = {
    star5: ["..g..", "..g..", "ggwgg", "..g..", "..g.."],
    star7: ["...g...", "...g...", "..ggg..", "ggwwwgg", "..ggg..", "...g...", "...g..."],
    star3: [".g.", "gwg", ".g."],
    spark: [".w.", "www", ".w."],
    heart: [".oo.oo.", "ooooooo", "ooooooo", ".ooooo.", "..ooo..", "...o..."],
    heartS: ["oo.oo", "ooooo", ".ooo.", "..o.."],
    cv: ["tttttt..", "twwwwtt.", "twbbwttt", "twbbwiit", "twwwwwwt", "twiiiiwt", "twwwwwwt", "twiiiwwt", "twwwwwwt", "tttttttt"],
    cvok: ["wwwwwss", "wbbwwws", "wbbwiiw", "wwwwwww", "wwwwwbw", "wwwwbbw", "wbwbbww", "wwbbwww", "sssssss"],
    lens: [".iiii..", "iccwci.", "iccccii", "iwcccii", "iccccii", ".iiii..", "....oo.", ".....oo"],
    laptop: [".iiiiiiiii.", ".iiiiiiiii.", ".iiiiwiiii.", ".iiiwwwiii.", ".iiiiwiiii.", ".iiiiiiiii.", "sssssssssss"],
    box: ["gggoogggr", "gggoogggr", "gggoogggr", "ggggggggr", "gggbggggr", "ggbbbgggr", "gggbggggr", "rrrrrrrrr"],
    mug: ["gggg..", "gggggg", "gggg.g", "gggggg", "rrrr.."],
    board: ["...ii...", "oossssoo", "owwwwwwo", "owbwiiwo", "owwwwwwo", "owbwiiwo", "owwwwwwo", "owwwwwwo", "oooooooo"],
    boardok: ["...ii...", "oossssoo", "owwwwwwo", "owwwwbwo", "owwwbbwo", "owbwbwwo", "owwbwwwo", "owwwwwwo", "oooooooo"],
    stamp: ["..ii..", "..ii..", ".iiii.", "oooooo", "oooooo"],
    flag: ["ibbbb.", "ibwbbb", "iwwwbb", "ibwbb.", "ibb...", "i.....", "i.....", "i.....", "i.....", "i....."],
    plug: ["..iii", "ooiii", "..iii", "ooiii", "..iii"],
    watch: [".iii.", "iwwwi", "iwiwi", "iwiii", "iwwwi", ".iii."],
    dots0: [".lllllll.", "lllllllll", "llnlwlwll", "lllllllll", ".lllllll.", ".ll......", "l........"],
    dots1: [".lllllll.", "lllllllll", "llwlnlwll", "lllllllll", ".lllllll.", ".ll......", "l........"],
    dots2: [".lllllll.", "lllllllll", "llwlwlnll", "lllllllll", ".lllllll.", ".ll......", "l........"],
    bang: [".ooooo.", "ooowooo", "ooowooo", "ooowooo", "ooooooo", "ooowooo", ".ooooo.", ".oo....", "o......"],
    quest: [".lllll.", "llnnnll", "llllnll", "lllnnll", "lllllll", "lllnlll", ".lllll.", ".ll....", "l......"],
    code: [".nnnnnnn.", "nnnnnnnnn", "nncnnncnn", "ncnncnncn", "nncnnncnn", "nnnnnnnnn", ".nnnnnnn.", ".nn......", "n........"],
    tick: [".bbbbbbb.", "bbbbbbbbb", "bbbbbbwbb", "bbbbbwwbb", "bwbbwwbbb", "bbwwwbbbb", "bbbwbbbbb", ".bbbbbbb.", ".bb......", "b........"],
    z: ["mmm", ".m.", "mmm"],
    zz: ["mmmm", "..m.", ".m..", "mmmm"],
    note: ["..oo", "..oo", "..o.", "ooo.", "ooo."],
    bolt: ["..gg", ".gg.", "gggg", ".gg.", "gg.."],
    coin: [".ggg.", "ggwgg", "gwwwg", "ggwgg", ".ggg."]
  };

  var B8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
  var bay = (x, y) => B8[(y & 7) * 8 + (x & 7)];
  function dith(g, x, y, w, h, f, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (f(i, j) > bay(i, j)) g.dot(i, j, c);
  }

  var prop = function (g, n, x, y, flip) { g.map(x, y, PROP[n], K, flip); };

  // ---- From the pack: world pieces (same drawing as the dashboard scenes) ----
  var sky = function (g, x, y, w, h, c) {
    var cx = x + w / 2, cy = y + h / 2;
    for (var j = y; j < y + h; j++) for (var i = x; i < x + w; i++) {
      var d = Math.hypot((i - cx) / (w / 2), (j - cy) / (h / 2));
      if ((1.06 - d) * 3.2 > bay(i, j)) g.dot(i, j, c || C.sky);
    }
  };
  var ground = function (g, cx, y, w, c) {
    c = c || '#bcd9f7';
    for (var j = 0; j < 4; j++) {
      var hw = w / 2 - j * j * 1.4;
      for (var i = Math.round(cx - hw); i < cx + hw; i++) if (j < 2 || bay(i, y + j) < 0.6) g.dot(i, y + j, c);
    }
  };
  var mount = function (g, x, y, w, h, c1, c2) {
    c1 = c1 || '#8cc4fb'; c2 = c2 || '#fffcf5';
    for (var i = 0; i < w; i++) {
      var u = i / w, top = Math.round(y + h - h * (u < 0.55 ? u / 0.55 : (1 - u) / 0.45) + (i * 7 % 5 - 2) * 0.4);
      for (var j = top; j < y + h; j++) {
        var side = u < 0.5 ? 0 : 1, sn = (j - top) / h;
        var cc = side ? (sn + 0.12 < bay(i, j) * 0.75 ? c2 : c1) : (sn * 0.7 + 0.55 > bay(i, j) ? c1 : c2);
        g.dot(x + i, j, cc);
      }
    }
  };
  var cloud = function (g, x, y, c) {
    c = c || '#ffffff';
    g.r(x + 3, y, 6, 1, c); g.r(x + 1, y + 1, 11, 2, c); g.r(x, y + 3, 15, 1, c); g.r(x + 9, y - 1, 4, 2, c);
  };
  var seat = function (g, x, y, c, glow) {
    c = c || C.blue;
    var d = c == C.blue ? C.deep : C.rust;
    g.r(x, y, 10, 11, c); g.r(x, y, 2, 11, d);
    g.map(x + 3, y + 2, ['..w..', '.www.', '..w..'], { w: '#ffffff' });
    g.r(x - 1, y + 11, 13, 3, c); g.r(x - 1, y + 13, 13, 1, d);
    g.r(x, y + 14, 2, 6, C.ink); g.r(x + 9, y + 14, 2, 6, C.ink);
    if (glow) [[-4, 2], [-3, -2], [5, -5], [13, -2], [14, 3]].forEach(function (p) { g.r(x + p[0], y + p[1], 2, 2, C.gold); });
  };
  var card = function (g, x, y, w, h, o) {
    w = w || 16; h = h || 20; o = o || {};
    g.r(x, y, w, h, o.c || C.white);
    g.r(x, y + h, w, 1, '#a9c4e2'); g.r(x + w, y + 1, 1, h, '#a9c4e2');
    g.r(x + 2, y + 2, 5, 5, o.b || C.light);
    g.r(x + 3, y + 3, 1, 1, C.ink); g.r(x + 5, y + 3, 1, 1, C.ink);
    g.r(x + 9, y + 3, w - 11, 1, C.ink); g.r(x + 9, y + 5, w - 12, 1, '#a9b6c9');
    for (var j = 9; j < h - 2; j += 2) g.r(x + 2, y + j, j * 5 % 4 + w - 8, 1, '#c9d5e4');
    if (o.ok) prop(g, 'star5', x + w - 6, y + h - 6);
  };
  var screen = function (g, x, y, w, h, i, code) {
    g.r(x, y, w, h, C.ink); g.r(x + 1, y + 1, w - 2, h - 2, '#04135c');
    g.r(x + (w / 2 | 0), y + h, 3, 3, C.ink); g.r((x + w / 2 | 0) - 4, y + h + 3, 11, 1, C.ink);
    if (code) for (var j = 0; j < (h - 4) / 2; j++) {
      var L = 3 + (j * 7 + (i >> 1)) % (w - 10);
      g.r(x + 3 + j % 3 * 2, y + 2 + j * 2, Math.max(2, Math.min(L, w - 9)), 1, [C.cyan, C.light, C.orange, C.white][j * 3 % 4]);
    }
  };
  var server = function (g, x, y, i) {
    g.r(x, y, 16, 28, C.ink);
    for (var k = 0; k < 4; k++) {
      g.r(x + 1, y + 2 + k * 6, 14, 5, '#2b2a25');
      g.r(x + 3, y + 4 + k * 6, 2, 1, (i + k) % 3 ? C.blue : '#4a483f');
      g.r(x + 6, y + 4 + k * 6, 2, 1, (i + k) % 2 ? C.cyan : '#4a483f');
      g.r(x + 10, y + 4 + k * 6, 4, 1, '#4a483f');
    }
  };
  // A character standing with feet on `base`; x is the body centre.
  var who = function (g, w, m, i, cx, base, flip) {
    var f = frames(w, m), fr = f[((i % f.length) + f.length) % f.length].g;
    g.put(fr, cx - 16, base - 31, flip);
  };
  // A character sitting on a seat drawn at (sx, sy).
  var sits = function (g, w, m, i, sx, sy, c) {
    var f = frames(w, m), fr = f[((i % f.length) + f.length) % f.length].g;
    g.put(fr, sx - 11, sy - 20);
    c = c || C.blue;
    g.r(sx - 2, sy + 11, 14, 3, c); g.r(sx - 2, sy + 13, 14, 1, c == C.blue ? C.deep : C.rust);
  };
  var still = function (m) { return m; };

  // ---- Small scenes (product style: dithered sky, one ground line, one job each) ----
  // Each scene: [logical width, logical height, draw(g, i, live)]
  var SC = {};

  /* How it works, 96 x 72, one per hour. Same ground line on every panel so the five read as one strip. */
  SC['h0'] = [96, 72, function (g, i) { // Hour 0: you share the seat
    sky(g, 4, 3, 88, 64); cloud(g, 12, 12); cloud(g, 66, 8);
    ground(g, 48, 61, 84);
    g.r(67, 30, 2, 31, C.ink);
    prop(g, 'board', 64, 22);
    seat(g, 56, 42, C.blue, i % 4 < 2);
    who(g, 'cap', 'point', i, 30, 62);
  }];
  SC['h4'] = [96, 72, function (g, i) { // Hour 4: Nimo reads profiles
    sky(g, 4, 3, 88, 64);
    ground(g, 48, 61, 84);
    for (var k = 0; k < 4; k++) {
      var x = 92 - (i * 2 + k * 26) % 104;
      card(g, x, 7 + (k % 2) * 5, 14, 17, { b: [C.light, C.orange, C.gold, C.blue][k] });
    }
    who(g, 'nimo', 'search', i, 48, 62);
  }];
  SC['h24'] = [96, 72, function (g, i) { // Hour 24: Specs reads real code
    sky(g, 4, 3, 88, 64);
    ground(g, 48, 61, 84);
    screen(g, 52, 18, 30, 21, i, 1);
    g.r(50, 45, 34, 2, C.stone); g.r(52, 47, 2, 14, C.stone); g.r(80, 47, 2, 14, C.stone);
    who(g, 'specs', 'read', i, 32, 62);
  }];
  SC['h36'] = [96, 72, function (g, i) { // Hour 36: you approve
    sky(g, 4, 3, 88, 64);
    ground(g, 48, 61, 84);
    card(g, 54, 14, 16, 20, { b: C.blue, ok: 1 });
    card(g, 74, 20, 14, 17, { b: C.light });
    who(g, 'cap', 'approve', i, 30, 62);
  }];
  SC['h48'] = [96, 72, function (g, i) { // Hour 48: the one who fits sits down
    sky(g, 4, 3, 88, 64); cloud(g, 70, 9);
    ground(g, 48, 61, 84);
    seat(g, 50, 42);
    sits(g, 'sprout', 'love', i, 50, 42);
    who(g, 'beats', 'idle', i, 24, 62);
  }];

  /* Deployment options, 80 x 80 squares. */
  SC['solo'] = [80, 80, function (g, i) { // one seat, filled
    sky(g, 4, 6, 72, 66); cloud(g, 10, 16);
    ground(g, 40, 67, 64);
    seat(g, 35, 48);
    sits(g, 'sprout', 'idle', i, 35, 48);
    prop(g, 'star7', 52, 18 + (i % 8 < 4 ? 0 : 1));
  }];
  SC['lead'] = [80, 80, function (g, i) { // owns the system
    sky(g, 4, 6, 72, 66);
    ground(g, 40, 67, 64);
    server(g, 50, 39, i);
    screen(g, 44, 14, 26, 18, i, 1);
    who(g, 'specs', 'point', i, 26, 68);
  }];
  SC['cto'] = [80, 80, function (g, i) { // unblocks the roadmap
    sky(g, 4, 6, 72, 66);
    mount(g, 34, 22, 40, 45);
    for (var k = 0; k < 8; k++) g.r(Math.round(39 + k * 2.4), 62 - k * 5, 2, 2, k <= (i >> 1) % 10 ? C.orange : '#ffffff');
    prop(g, 'flag', 52, 13);
    ground(g, 40, 67, 64);
    who(g, 'cap', 'point', i, 20, 68);
  }];
  SC['pod'] = [80, 80, function (g, i) { // a full pod, one at a time comes alive
    sky(g, 4, 6, 72, 66);
    ground(g, 40, 67, 66);
    var crew = ['specs', 'sprout', 'beats'], on = (i >> 4) % 3;
    for (var k = 0; k < 3; k++) {
      var sx = 12 + k * 24;
      seat(g, sx, 48);
      sits(g, crew[k], k == on ? ['read', 'love', 'dance'][k] : 'idle', k == on ? i : 0, sx, 48);
    }
    prop(g, 'star5', 36, 12);
  }];
  SC['evidence'] = [80, 80, function (g, i) { // code over CV
    sky(g, 4, 6, 72, 66);
    ground(g, 40, 67, 64);
    prop(g, 'cv', 44, 20);
    card(g, 54, 26, 16, 20, { b: C.blue, ok: i % 8 < 5 });
    prop(g, 'code', 54, 12);
    who(g, 'specs', 'search', i, 24, 68);
  }];
  SC['sprint'] = [80, 80, function (g, i) { // 14 days to be sure
    sky(g, 4, 6, 72, 66);
    ground(g, 40, 67, 64);
    g.r(36, 16, 38, 34, C.white); g.r(36, 16, 38, 5, C.orange);
    g.r(36, 50, 38, 1, '#a9c4e2'); g.r(74, 17, 1, 34, '#a9c4e2');
    g.r(42, 13, 2, 5, C.ink); g.r(66, 13, 2, 5, C.ink);
    var done = (i >> 1) % 18;
    for (var d = 0; d < 14; d++) {
      var cx = 39 + (d % 7) * 5, cy = 25 + Math.floor(d / 7) * 7 + (d > 6 ? 4 : 0);
      g.r(cx, cy, 4, 4, d < done ? C.blue : '#d5e3f3');
    }
    who(g, 'beats', 'coffee', i, 20, 68);
  }];

  /* Benchmarks tile, 80 x 80: the engine weighs three signals, not one CV. */
  SC['engine'] = [80, 80, function (g, i) {
    sky(g, 4, 6, 72, 66);
    ground(g, 40, 67, 64);
    var hs = [20, 26, 16], cs = [C.blue, C.orange, C.light];
    for (var k = 0; k < 3; k++) {
      var full = hs[k], h = Math.min(full, ((i * 2 + k * 9) % 60));
      h = Math.min(full, h);
      g.r(46 + k * 9, 67 - full, 6, full, '#d5e3f3');
      g.r(46 + k * 9, 67 - h, 6, h, cs[k]);
    }
    who(g, 'nimo', 'think', i, 24, 68);
  }];

  // ---- Big marketing scenes (poster style: brand mountains, crew with outline) ----
  var BIG = {};

  function outlined(w, m, i, col) {
    var f = frames(w, m), fr = f[((i % f.length) + f.length) % f.length].g;
    return fr.outline(col);
  }

  /* Hero: the whole 48 hours in five beats, looping. */
  var HERO_BEATS = 5, BEAT = 22; // ticks of 150 ms
  BIG.hero = {
    mood: 'day', horizon: 0.8, amp: 0.36, seed: 3, clear: 0,
    draw: function (g, i, L, o) {
      var beat = o.beat != null ? o.beat : Math.floor(i / BEAT) % HERO_BEATS, t = o.beat != null ? (o.t || 0) : i % BEAT;
      var base = L.h - 6, sx = Math.round(L.w * 0.44) - 5, sy = base - 20;
      var capX = sx - 13, nimoX = sx + 26, specsX = sx + 44;
      // the seat is the hero object
      seat(g, sx, sy, C.blue, beat == 0 && i % 4 < 2);
      // Cap opens the seat, then waits
      who(g, 'cap', beat == 0 ? 'point' : beat == 3 ? 'approve' : beat == 4 ? 'cheer' : 'idle', beat == 0 || beat >= 3 ? i : 0, capX, base);
      // Nimo searches through profile cards
      if (beat == 1) for (var k = 0; k < 3; k++) {
        var cy = base - 40 - ((t * 2 + k * 14) % 26);
        card(g, nimoX - 18 + k * 13, cy, 11, 13, { b: [C.light, C.orange, C.gold][k] });
      }
      who(g, 'nimo', beat == 1 ? 'search' : beat == 4 ? 'jump' : 'idle', beat == 1 || beat == 4 ? i : 0, nimoX, base);
      // Specs reads the code
      who(g, 'specs', beat == 2 ? 'code' : beat == 4 ? 'approve' : 'idle', beat == 2 || beat == 4 ? i : 0, specsX, base);
      // Sprout, the one who fits, walks in and sits down
      if (beat >= 3) {
        if (beat == 3 && t < 16) {
          var from = L.w + 8, x = Math.round(from - (from - (sx + 5)) * Math.min(1, t / 15));
          who(g, 'sprout', 'walk', i, x, base, true);
        } else {
          sits(g, 'sprout', beat == 4 ? 'love' : 'match', i, sx, sy);
        }
      }
      if (beat == 4) for (var c = 0; c < 12; c++) {
        var a = c / 12 * 6.283, r = 16 + (i % 4) * 2;
        g.r(Math.round(sx + 5 + Math.cos(a) * r), Math.round(sy - 6 + Math.sin(a) * r * 0.7), 2, 2, c % 2 ? C.gold : C.orange);
      }
    },
    beats: HERO_BEATS, beatTicks: BEAT
  };

  /* End card: night, the seat is filled, the crew cheers once, one after another. */
  BIG.end = {
    mood: 'night', horizon: 0.84, amp: 0.42, seed: 11, clear: 0.34,
    draw: function (g, i, L, o) {
      var base = L.h - 6, right = L.w - 4;
      var sx = right - 40, sy = base - 20;
      seat(g, sx, sy, C.orange);
      sits(g, 'sprout', 'love', i, sx, sy, C.orange);
      var row = [['cap', right - 66], ['specs', right - 88], ['beats', right - 12]];
      var k = Math.floor((o.since || 0) / 9);
      row.forEach(function (r, n) {
        var go = k == n + 1;
        who(g, r[0], go ? 'cheer' : 'idle', go ? i : 0, r[1], base);
      });
    }
  };

  // ---- Painting ----
  function paint(k, g, s, ox, oy) {
    var last = null;
    for (var y = 0; y < g.h; y++) {
      var x = 0;
      while (x < g.w) {
        var c = g.p[y * g.w + x];
        if (!c) { x++; continue; }
        var x2 = x + 1;
        while (x2 < g.w && g.p[y * g.w + x2] === c) x2++;
        if (c !== last) { k.fillStyle = c; last = c; }
        k.fillRect(ox + x * s, oy + y * s, (x2 - x) * s, s);
        x = x2;
      }
    }
  }

  // Small scene, centred at a whole-number scale on a flat field.
  // Designed scenes from the brand pack ("sc-" + the scene's name), drawn by the pack itself.
  // bg "none": no backdrop at all. The scene's sky oval is lifted off (only sky pixels reachable from its edge,
  // so sky-coloured pixels inside a character stay), and the crew and ground sit straight on the section.
  function unsky(g) {
    var sky = '#e4eff9', w = g.w, h = g.h, p = g.p, q = [], seen = new Uint8Array(w * h), x, y, n;
    for (n = 0; n < w * h; n++) {
      if (p[n] !== sky) continue;
      x = n % w; y = (n / w) | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !p[n - 1] || !p[n + 1] || !p[n - w] || !p[n + w]) { seen[n] = 1; q.push(n); }
    }
    while (q.length) {
      n = q.pop(); p[n] = null; x = n % w;
      [x > 0 ? n - 1 : -1, x < w - 1 ? n + 1 : -1, n - w, n + w].forEach(function (m) {
        if (m >= 0 && m < w * h && !seen[m] && p[m] === sky) { seen[m] = 1; q.push(m); }
      });
    }
    return g;
  }
  function drawScene(k, name, i, W, H, bg) {
    var g = S.scene(name.slice(3), i % 96, {});
    var s = Math.max(1, Math.floor(Math.min(W / g.w, H / g.h)));
    if (bg === 'none') { k.clearRect(0, 0, W, H); unsky(g); }
    else { k.fillStyle = bg || '#ffffff'; k.fillRect(0, 0, W, H); }
    paint(k, g, s, Math.round((W - g.w * s) / 2), Math.round((H - g.h * s) / 2));
  }
  function drawSmall(k, name, i, W, H, bg) {
    if (name.indexOf('sc-') === 0) return drawScene(k, name, i, W, H, bg);
    var sc = SC[name], lw = sc[0], lh = sc[1];
    var s = Math.max(1, Math.floor(Math.min(W / lw, H / lh)));
    k.fillStyle = bg || '#ffffff';
    k.fillRect(0, 0, W, H);
    var g = new Grid(lw, lh);
    sc[2](g, i);
    paint(k, g, s, Math.round((W - lw * s) / 2), Math.round((H - lh * s) / 2));
  }

  // Big scene: the mountains fill the frame, the crew stands on them at a whole-number scale.
  function bigScale(W, H) { return Math.max(2, Math.round(Math.min(H / 90, W / 96))); }
  function drawBigBack(k, name, W, H, px) {
    var B = BIG[name];
    S.mountains(k, { w: W, h: H, g: Math.max(4, Math.round(px * 1.5)), mood: B.mood, horizon: B.horizon, amp: B.amp, clear: B.clear, seed: B.seed });
  }
  function drawBigFront(k, name, i, W, H, px, o) {
    var B = BIG[name], L = { w: Math.floor(W / px), h: Math.floor(H / px) };
    var g = new Grid(L.w, L.h);
    B.draw(g, i, L, o || {});
    var base = (S.MOODS[B.mood] || S.MOODS.day)[0];
    g = g.outline(B.mood == 'night' ? '#ffffff' : base);
    paint(k, g, px, Math.floor((W - L.w * px) / 2), H - L.h * px);
  }

  return { SC: SC, BIG: BIG, drawSmall: drawSmall, drawBigBack: drawBigBack, drawBigFront: drawBigFront, bigScale: bigScale };
});
