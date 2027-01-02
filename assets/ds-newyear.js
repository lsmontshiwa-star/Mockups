/* Digital Switch New Year look (Jan 2027). Replaces the Christmas decor.
   Adds: fireworks in the night sky behind the page (busy on the hero and closing screen, now and then while scrolling
   between them, always behind the content and in the clearest gap), a hero switch that flips 2026 to 2027,
   party hats on the logo and the hero switch, and a firework button in the top bar that plays a soft piano song
   with a show, only when tapped. Song: assets/ds-newyear.mp3, an original piece made for DS
   (piano recordings: Salamander Grand Piano by Alexander Holm, CC BY 3.0).
   Switches itself off after 17 January 2027.
   To remove sooner: delete the <script ... ds-newyear.js> line in ds/index.html, then run tools/sync_root.py.
   Preview the plain site with ?newyear=off */
(function () {
  if (new Date() >= new Date('2027-01-18T00:00:00+02:00')) return;
  if (/[?&]newyear=off/.test(location.search)) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GOLD = '#e6c98f', LILAC = '#c3b0ff', MINT = '#ddf5ec', VIOLET = '#9b7bff', NIGHT = '#071719';
  var PAIRS = [[GOLD, '#fff4d8'], [LILAC, '#f1ecff'], [MINT, LILAC], [VIOLET, GOLD]];

  var st = document.createElement('style');
  st.id = 'ds-newyear-css';
  st.textContent = [
    '.ny-sky{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}',
    '.ny-sky.front{z-index:45}',
    '.nyhat{transition:transform .6s cubic-bezier(.34,1.56,.64,1) .25s}',
    '.nav.logo-off .logo svg .nyhat{transform:translateX(-32px);transition-delay:0s}',
    '.switch .nyhat2{animation:knob 1s cubic-bezier(.34,1.56,.64,1) 2.2s both}',
    '.switch .nyy{font-family:var(--mono);font-weight:500;fill:' + NIGHT + ';text-anchor:middle}',
    '.nyb{position:static;margin-left:auto;margin-right:-4px;display:inline-grid;place-items:center;width:44px;height:44px;padding:0;flex:none;border-radius:50%;border:1px solid rgba(230,201,143,.5);background:rgba(7,23,25,.85);cursor:pointer;transition:border-color .25s,box-shadow .25s}',
    '.nyb:hover,.nyb:focus-visible,.nyb.on{border-color:' + GOLD + ';box-shadow:0 0 18px rgba(230,201,143,.45);outline:none}',
    '.nyb svg{width:24px;height:24px;stroke:' + GOLD + ';stroke-width:1.7;stroke-linecap:round;fill:none}',
    '.nyb.on svg,.nyb:hover svg{animation:nyspark .9s ease-in-out infinite alternate}',
    '@keyframes nyspark{from{transform:scale(.82) rotate(-8deg)}to{transform:scale(1.08) rotate(14deg)}}',
    '@media (max-width:960px){.nyb{margin-right:-12px}}',
    '@media (prefers-reduced-motion: reduce){.nyb svg,.switch .nyhat2{animation:none!important}.nyhat{transition:none}}'
  ].join('');
  document.head.appendChild(st);

  /* ---------- fireworks ---------- */
  var cv = null, g = null, W = 0, H = 0, sparks = [], rockets = [], raf = 0, last = 0, frameY = 0;
  if (!reduce) {
    cv = document.createElement('canvas');
    cv.className = 'ny-sky';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    g = cv.getContext('2d');
    size();
    addEventListener('resize', size);
  }
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  }
  function wake() { if (!raf) { last = performance.now(); frameY = scrollY; raf = requestAnimationFrame(frame); } }

  function burst(x, y, scale, dim) {
    if (!cv) return;
    var pair = PAIRS[Math.floor(Math.random() * PAIRS.length)];
    var small = W < 700, n = Math.round((small ? 54 : 90) * scale), R = (small ? 300 : 560) * scale;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2 + Math.random() * 0.12, inner = i % 3 === 0;
      var v = R * (inner ? 0.35 + Math.random() * 0.25 : 0.82 + Math.random() * 0.22);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.7 + Math.random() * 0.9, c: pair[inner ? 1 : 0], w: inner ? 1.4 : 2, tw: Math.random() * 6, o: dim || 1 });
    }
    sparks.push({ x: x, y: y, vx: 0, vy: 0, t: 0, life: 0.45, c: pair[1], o: dim || 1, flash: (small ? 90 : 150) * scale });
    wake();
  }
  function launch(x, y, scale, dim) {
    if (!cv) return;
    rockets.push({ x0: x + (Math.random() - 0.5) * W * 0.12, y0: H + 10, x: x, y: y, t: 0, d: 0.95, s: scale || 1, o: dim || 1 });
    wake();
  }
  /* spark position at time t: fast start, air drag, then a slow fall */
  function at(s, t, y) {
    var e = (1 - Math.exp(-2.4 * t)) / 2.4;
    return y ? s.y + s.vy * e + 26 * t * t : s.x + s.vx * e;
  }
  function frame(now) {
    var dt = Math.min(0.04, (now - last) / 1000); last = now;
    g.clearRect(0, 0, W, H);
    /* fireworks belong to the page, so they scroll away with it instead of sliding over the next words */
    var dy = scrollY - frameY; frameY = scrollY;
    if (dy) { sparks.forEach(function (s) { s.y -= dy; }); rockets.forEach(function (r) { r.y -= dy; r.y0 -= dy; }); }
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    rockets = rockets.filter(function (r) {
      r.t += dt;
      var p = Math.min(1, r.t / r.d), e = 1 - Math.pow(1 - p, 2.2), q = 1 - Math.pow(1 - Math.max(0, p - 0.09), 2.2);
      g.globalAlpha = 0.75 * r.o * (1 - p * 0.6); g.strokeStyle = GOLD; g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(r.x0 + (r.x - r.x0) * q, r.y0 + (r.y - r.y0) * q);
      g.lineTo(r.x0 + (r.x - r.x0) * e, r.y0 + (r.y - r.y0) * e);
      g.stroke();
      if (p >= 1) { burst(r.x, r.y, r.s, r.o); return false; }
      return true;
    });
    sparks = sparks.filter(function (s) {
      s.t += dt;
      var k = s.t / s.life;
      if (k >= 1) return false;
      if (s.flash) {
        var gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.flash);
        gr.addColorStop(0, s.c); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = 0.5 * s.o * (1 - k); g.fillStyle = gr;
        g.fillRect(s.x - s.flash, s.y - s.flash, s.flash * 2, s.flash * 2);
        return true;
      }
      var al = s.o * (1 - k * k);
      if (k > 0.55) al *= 0.6 + 0.4 * Math.sin(s.t * 24 + s.tw);
      /* a trail of four segments, brightest at the head, with a soft glow under it */
      g.strokeStyle = s.c;
      var px = at(s, s.t, 0), py = at(s, s.t, 1);
      for (var j = 1; j <= 4; j++) {
        var tt = Math.max(0, s.t - j * 0.085), qx = at(s, tt, 0), qy = at(s, tt, 1), f = al * (1.15 - j * 0.25);
        g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy);
        if (j === 1) { g.globalAlpha = f * 0.2; g.lineWidth = s.w * 4; g.stroke(); }
        g.globalAlpha = Math.max(0, f); g.lineWidth = s.w; g.stroke();
        px = qx; py = qy;
      }
      return true;
    });
    g.globalAlpha = 1;
    if (sparks.length || rockets.length) raf = requestAnimationFrame(frame);
    else { raf = 0; g.clearRect(0, 0, W, H); }
  }

  /* which part of the page is open sky right now: the hero or the closing screen */
  var hero = document.querySelector('.hero'), fin = document.querySelector('.final');
  function inSky() {
    return [hero, fin].some(function (el) {
      if (!el) return false;
      var r = el.getBoundingClientRect();
      return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > innerHeight * 0.5;
    });
  }
  function anywhere(scale) {
    var phone = W < 700;
    scale = scale || 0.65 + Math.random() * 0.4;
    /* phones: the words fill the width, so keep to the strip of sky above them, smaller and softer */
    if (phone) launch(W * (0.12 + Math.random() * 0.76), H * (0.1 + Math.random() * 0.1), scale * 0.72, 0.8);
    else launch(W * (0.42 + Math.random() * 0.52), H * (0.12 + Math.random() * 0.3), scale);
  }
  /* between the hero and the closing screen: look for the emptiest gap on screen, so nothing bursts behind words or pictures */
  function busy(x, y) {
    var el = document.elementFromPoint(Math.max(1, Math.min(W - 2, x)), Math.max(1, Math.min(H - 2, y)));
    for (; el && el.tagName !== 'MAIN' && el !== document.body; el = el.parentElement) {
      if (/^(P|H\d|IMG|VIDEO|A|BUTTON|SPAN|B|LI|T[DHR]|FORM|INPUT|IFRAME|SUMMARY|DETAILS)$/.test(el.tagName)) return 1;
      if (!/^(transparent|rgba\(.*, 0\))$/.test(getComputedStyle(el).backgroundColor)) return 1;
    }
    return 0;
  }
  function inGap(down) {
    var best = null, R = W < 700 ? 70 : 130;
    for (var i = 0; i < 18; i++) {
      var x = W * (0.06 + Math.random() * 0.88), y = H * ((down ? 0.28 : 0.16) + Math.random() * 0.55);
      var n = busy(x, y) * 9;
      for (var a = 0; a < 8 && n < 3; a++) n += busy(x + Math.cos(a * Math.PI / 4) * R, y + Math.sin(a * Math.PI / 4) * R);
      if (!best || n < best.n) best = { x: x, y: y, n: n };
      if (!n) break;
    }
    if (best.n > 2) return false;
    burst(best.x, best.y, 0.5 + Math.random() * 0.2, best.n ? 0.45 : 0.85);
    return true;
  }
  var lastY = scrollY, moved = 0, lastGap = 0, tried = 0;
  if (cv) addEventListener('scroll', function () {
    var down = scrollY > lastY;
    moved += Math.abs(scrollY - lastY); lastY = scrollY;
    var now = performance.now();
    if (moved < innerHeight * 0.8 || now - lastGap < 4500 || now - tried < 350 || playing || inSky()) return;
    tried = now;
    if (inGap(down)) { moved = 0; lastGap = now; }
  }, { passive: true });
  function idle() {
    setTimeout(function () {
      if (!document.hidden && !playing) {
        if (inSky()) {
          anywhere();
          if (Math.random() < 0.45) setTimeout(function () { if (inSky()) anywhere(); }, 350);
        } else if (performance.now() - lastGap > 8000 && inGap()) lastGap = performance.now();
      }
      idle();
    }, 1500 + Math.random() * 1700);
  }

  /* ---------- party hats ---------- */
  function cone(ax, ay, lx, ly, rx, ry, pom) {
    function pt(ex, ey, t) { return (ax + (ex - ax) * t).toFixed(2) + ' ' + (ay + (ey - ay) * t).toFixed(2); }
    function band(t1, t2, c) { return '<path d="M' + pt(lx, ly, t1) + ' L' + pt(rx, ry, t1) + ' L' + pt(rx, ry, t2) + ' L' + pt(lx, ly, t2) + ' Z" fill="' + c + '"/>'; }
    return band(0, 1, GOLD) + band(0.28, 0.46, '#7a5cf0') + band(0.64, 0.82, '#7a5cf0') +
      '<path d="M' + lx + ' ' + ly + ' L' + rx + ' ' + ry + '" stroke="#f6f1e7" stroke-width="' + pom + '" stroke-linecap="round"/>' +
      '<circle cx="' + ax + '" cy="' + ay + '" r="' + pom + '" fill="#f6f1e7"/>';
  }
  var NS = 'http://www.w3.org/2000/svg';
  function addHat(svg, cls) {
    if (!svg) return;
    var el = document.createElementNS(NS, 'g');
    el.setAttribute('class', cls);
    el.innerHTML = cone(64, -13, 46.5, 9.5, 67.5, 12.5, 3.4);
    svg.appendChild(el);
  }
  addHat(document.querySelector('.nav .logo svg'), 'nyhat');

  /* hero switch: the knob starts over 2027, slides across 2026 and uncovers the new year */
  var sw = document.querySelector('.headline .switch'), knob = sw && sw.querySelector('.knob');
  if (knob) {
    var wide = null, years = ['2026', '2027'].map(function (y, i) {
      var t = document.createElementNS(NS, 'text');
      t.setAttribute('class', 'nyy');
      t.setAttribute('x', i ? 22.5 : 56);
      sw.insertBefore(t, knob);
      return t;
    });
    var fitYears = function () {
      var w = sw.getBoundingClientRect().width >= 96;
      if (w === wide) return;
      wide = w;
      years.forEach(function (t, i) {
        t.textContent = (w ? '20' : '') + (i ? '27' : '26');
        t.setAttribute('font-size', w ? 10.5 : 19);
        t.setAttribute('y', w ? 25.6 : 28.6);
      });
    };
    fitYears();
    addEventListener('resize', fitYears);
    addHat(sw, 'nyhat2');
  }

  /* opening show, set off by the switch */
  function opening() {
    if (!cv) return;
    if (sw && inSky()) {
      var r = sw.getBoundingClientRect();
      burst(r.left + r.width * 0.72, r.top + r.height / 2, 0.8);
      [200, 650, 1100, 1700, 2100].forEach(function (ms) { setTimeout(function () { if (inSky()) anywhere(1); }, ms); });
    }
    idle();
  }
  var anim = knob && knob.getAnimations ? knob.getAnimations()[0] : null;
  if (anim) setTimeout(opening, Math.max(0, 2550 - (anim.currentTime || 0))); else setTimeout(opening, 600);

  /* ---------- button: soft piano song with a show ---------- */
  var LABEL = 'Play the New Year fireworks (sound)';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nyb';
  btn.title = 'New Year fireworks';
  btn.setAttribute('aria-label', LABEL);
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5V3M12 15.5V21M8.5 12H3M15.5 12H21M9.5 9.5 6 6M14.5 9.5 18 6M9.5 14.5 6 18M14.5 14.5 18 18"/></svg>';
  var menuBtn = document.getElementById('menuBtn');
  if (menuBtn) menuBtn.parentNode.insertBefore(btn, menuBtn);

  var song = null, timers = [], playing = false, BAR = 240 / 88 * 1000;
  function at2(ms, fn) { timers.push(setTimeout(fn, Math.max(0, ms))); }
  function show() {
    if (!playing || timers.length) return;
    for (var b = 0; b < 6; b++) {
      at2(b * BAR - 900, function () { anywhere(0.95); });
      at2((b + 0.5) * BAR - 900, function () { anywhere(0.65); });
    }
    [0, 180, 360, 560, 780, 1300, 1900].forEach(function (ms) { at2(6 * BAR - 900 + ms, function () { anywhere(1); }); });
    at2(22500, reset);
  }
  function play() {
    if (!song) { song = new Audio('/assets/ds-newyear.mp3?v=1'); song.addEventListener('playing', show); song.addEventListener('ended', reset); }
    playing = true;
    song.currentTime = 0; song.volume = 0.8;
    btn.classList.add('on');
    btn.setAttribute('aria-label', 'Stop the New Year fireworks');
    if (cv) cv.classList.toggle('front', !inSky());
    var p = song.play();
    if (p && p.catch) p.catch(function () { show(); });
  }
  function reset() {
    playing = false;
    timers.forEach(clearTimeout); timers = [];
    btn.classList.remove('on');
    btn.setAttribute('aria-label', LABEL);
    if (cv) cv.classList.remove('front');
  }
  function stop() {
    reset();
    (function fade() {
      if (playing) return;
      if (song.volume > 0.06) { song.volume -= 0.05; setTimeout(fade, 30); } else song.pause();
    })();
  }
  btn.addEventListener('click', function () { playing ? stop() : play(); });

})();
