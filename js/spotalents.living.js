/* Spotalents landing page: brings the pixel pictures to life.
   Needs js/spotalents-crew.min.js (the brand pack's drawing library) and js/spotalents.art.js.
   Each <canvas data-art="..."> is drawn at its own size and pixel density, only while it is
   on screen. With reduced motion on, every picture shows one clear still frame. */
(function () {
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TICK = 150;
  var Art = null;
  var items = [];

  function size(it) {
    var c = it.c, r = c.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 3);
    var W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
    if (W < 4 || H < 4 || (W === it.W && H === it.H)) return;
    it.W = W; it.H = H; c.width = W; c.height = H;
    if (it.big) {
      it.px = Art.bigScale(W, H);
      it.back = document.createElement('canvas');
      it.back.width = W; it.back.height = H;
      Art.drawBigBack(it.back.getContext('2d'), it.name, W, H, it.px);
    }
    it.last = -1;
    draw(it, true);
  }

  function draw(it, force) {
    if (!it.W) return;
    var i = calm ? 3 : it.i;
    var key = (it.still ? 's' : i) + '|' + (it.opts.beat != null ? it.opts.beat + ':' + it.opts.t : '') + '|' + (it.opts.since || 0);
    if (!force && key === it.last) return;
    it.last = key;
    var k = it.c.getContext('2d');
    if (it.big) {
      k.drawImage(it.back, 0, 0);
      Art.drawBigFront(k, it.name, i, it.W, it.H, it.px, it.opts);
    } else {
      Art.drawSmall(k, it.name, it.still ? 0 : i, it.W, it.H, it.bg);
    }
  }

  var raf = 0;
  function loop(t) {
    raf = 0;
    if (document.hidden) return;
    var tick = Math.floor(t / TICK), any = false;
    items.forEach(function (it) {
      if (!it.on) return;
      any = true;
      if (tick !== it.tick) {
        it.tick = tick;
        if (!it.still && !calm) it.i++;
        if (it.onTick) it.onTick(it);
        draw(it);
      }
    });
    if (any && !calm) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && !calm) raf = requestAnimationFrame(loop); }

  function register(c) {
    var name = c.getAttribute('data-art');
    var it = { c: c, name: name, big: !!Art.BIG[name], i: 0, opts: {}, on: false, bg: c.getAttribute('data-bg') || '#ffffff', still: false };
    c.__art = it;
    items.push(it);
  }

  /* Hero: the 48 hours in five beats, with a caption that says what is happening. */
  function hero(it) {
    var stage = it.c.closest('.spot-stage');
    if (!stage) return;
    var hour = stage.querySelector('.spot-stage-hour'), text = stage.querySelector('.spot-stage-text');
    var dots = Array.prototype.slice.call(stage.querySelectorAll('.spot-stage-dots button'));
    var beats = [
      ['Hour 0', 'You share the seat'],
      ['Hour 4', 'Nimo reads real profiles'],
      ['Hour 24', 'Specs checks their code'],
      ['Hour 36', 'You approve the one who fits'],
      ['Hour 48', 'Your new teammate starts']
    ];
    var B = Art.BIG.hero, n = B.beatTicks, total = B.beats * n, hold = 0;
    function show(b) {
      hour.textContent = beats[b][0];
      text.textContent = beats[b][1];
      dots.forEach(function (d, k) { d.setAttribute('aria-pressed', k === b ? 'true' : 'false'); });
    }
    function go(b) {
      it.opts = { beat: b, t: 0 }; it.i = b * n; hold = Date.now() + 9000; it.beat = b; show(b); it.last = -1; draw(it); wake();
    }
    it.onTick = function () {
      if (it.opts.beat != null) {
        if (Date.now() < hold) { it.opts.t = Math.min(n - 1, (it.opts.t || 0) + 1); return; }
        it.i = it.opts.beat * n + (it.opts.t || 0); it.opts = {};
      }
      var b = Math.floor((it.i % total) / n);
      if (b !== it.beat) { it.beat = b; show(b); }
    };
    dots.forEach(function (d, k) { d.addEventListener('click', function (e) { e.stopPropagation(); go(k); }); });
    it.c.addEventListener('click', function () {
      var cur = it.opts.beat != null ? it.opts.beat : Math.floor((it.i % total) / n);
      go((cur + 1) % B.beats);
    });
    if (calm) { it.opts = { beat: 4, t: 18 }; show(4); } else { it.beat = 0; show(0); }
  }

  /* How it works: the active hour follows the scroll on wide screens
     and the swipe on phones. Only the active picture moves. */
  function hours() {
    var list = document.querySelector('.spot-hours');
    if (!list) return;
    var cards = Array.prototype.slice.call(list.querySelectorAll('.spot-hour'));
    var arts = cards.map(function (c) { return c.querySelector('canvas').__art; });
    var active = -1, picked = false;
    function set(k) {
      if (k === active) return;
      active = k;
      cards.forEach(function (c, j) {
        c.classList.toggle('on', j === k);
        c.setAttribute('aria-current', j === k ? 'step' : 'false');
        arts[j].still = j !== k;
        arts[j].last = -1; draw(arts[j]);
      });
      wake();
    }
    var narrow = window.matchMedia('(max-width: 900px)');
    function onScroll() {
      if (picked || narrow.matches) return;
      var r = list.getBoundingClientRect(), vh = window.innerHeight;
      var p = (vh * 0.9 - r.top) / (vh * 0.75);
      set(Math.max(0, Math.min(cards.length - 1, Math.floor(p * cards.length))));
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (!narrow.matches) return;
        es.forEach(function (e) { if (e.intersectionRatio > 0.6) set(cards.indexOf(e.target)); });
      }, { root: list, threshold: [0.6] });
      cards.forEach(function (c) { io.observe(c); });
    }
    cards.forEach(function (c, j) {
      c.addEventListener('click', function () { picked = true; set(j); });
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); picked = true; set(j); } });
    });
    set(0);
    onScroll();
  }

  /* End card: the crew cheers once, one after another, when it comes into view. */
  function endCard(it) {
    it.onTick = function () { it.opts.since = (it.opts.since || 0) + 1; };
  }

  function start() {
    if (!window.Spotalents || !window.SpotArt) return;
    Art = window.SpotArt;
    Array.prototype.slice.call(document.querySelectorAll('canvas[data-art]')).forEach(register);
    items.forEach(function (it) {
      if (it.name === 'hero') hero(it);
      if (it.name === 'end') endCard(it);
    });
    hours();
    var ro = 'ResizeObserver' in window ? new ResizeObserver(function (es) { es.forEach(function (e) { size(e.target.__art); }); }) : null;
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var it = e.target.__art;
        it.on = e.isIntersecting;
        if (it.on) {
          size(it);
          if (it.name === 'end' && !it.seen) { it.seen = 1; it.opts.since = 0; }
          wake();
        }
      });
    }, { rootMargin: '80px' }) : null;
    items.forEach(function (it) {
      if (ro) ro.observe(it.c);
      if (io) io.observe(it.c); else { it.on = true; size(it); }
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
    window.addEventListener('resize', function () { items.forEach(size); });
    wake();
  }

  if (document.readyState !== 'loading') start();
  else document.addEventListener('DOMContentLoaded', start);
})();
