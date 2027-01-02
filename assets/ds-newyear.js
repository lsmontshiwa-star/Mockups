/* Digital Switch New Year look (Jan 2027). Replaces the Christmas decor.
   Adds: fireworks in the night sky behind the hero and the closing screen, a hero switch that flips 2026 to 2027,
   party hats on the logo, the hero switch and the WhatsApp button (that one pops off as visitors scroll),
   and a firework button in the top bar that plays "Auld Lang Syne" with a show, only when tapped.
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
    '.wa-float .nywh{position:absolute;left:11px;top:-25px;width:36px;height:auto;pointer-events:none;overflow:visible;transform-origin:50% 90%;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));will-change:transform,opacity}',
    '@media (prefers-reduced-motion: reduce){.nyb svg,.switch .nyhat2{animation:none!important}.nyhat{transition:none}}'
  ].join('');
  document.head.appendChild(st);

  /* ---------- fireworks ---------- */
  var cv = null, g = null, W = 0, H = 0, sparks = [], rockets = [], raf = 0, last = 0;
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
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function burst(x, y, scale) {
    if (!cv) return;
    var pair = PAIRS[Math.floor(Math.random() * PAIRS.length)];
    var small = W < 700, n = Math.round((small ? 54 : 90) * scale), R = (small ? 300 : 560) * scale;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2 + Math.random() * 0.12, inner = i % 3 === 0;
      var v = R * (inner ? 0.35 + Math.random() * 0.25 : 0.82 + Math.random() * 0.22);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.7 + Math.random() * 0.9, c: pair[inner ? 1 : 0], w: inner ? 1.4 : 2, tw: Math.random() * 6 });
    }
    sparks.push({ x: x, y: y, vx: 0, vy: 0, t: 0, life: 0.45, c: pair[1], flash: (small ? 90 : 150) * scale });
    wake();
  }
  function launch(x, y, scale) {
    if (!cv) return;
    rockets.push({ x0: x + (Math.random() - 0.5) * W * 0.12, y0: H + 10, x: x, y: y, t: 0, d: 0.95, s: scale || 1 });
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
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    rockets = rockets.filter(function (r) {
      r.t += dt;
      var p = Math.min(1, r.t / r.d), e = 1 - Math.pow(1 - p, 2.2), q = 1 - Math.pow(1 - Math.max(0, p - 0.09), 2.2);
      g.globalAlpha = 0.75 * (1 - p * 0.6); g.strokeStyle = GOLD; g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(r.x0 + (r.x - r.x0) * q, r.y0 + (r.y - r.y0) * q);
      g.lineTo(r.x0 + (r.x - r.x0) * e, r.y0 + (r.y - r.y0) * e);
      g.stroke();
      if (p >= 1) { burst(r.x, r.y, r.s); return false; }
      return true;
    });
    sparks = sparks.filter(function (s) {
      s.t += dt;
      var k = s.t / s.life;
      if (k >= 1) return false;
      if (s.flash) {
        var gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.flash);
        gr.addColorStop(0, s.c); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = 0.5 * (1 - k); g.fillStyle = gr;
        g.fillRect(s.x - s.flash, s.y - s.flash, s.flash * 2, s.flash * 2);
        return true;
      }
      var al = 1 - k * k;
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
    launch(W * (phone ? 0.15 + Math.random() * 0.7 : 0.42 + Math.random() * 0.52), H * (0.12 + Math.random() * 0.3), scale || 0.65 + Math.random() * 0.4);
  }
  function idle() {
    setTimeout(function () {
      if (!document.hidden && !playing && inSky()) anywhere();
      idle();
    }, 2600 + Math.random() * 2800);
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
      [250, 900, 1500].forEach(function (ms) { setTimeout(function () { if (inSky()) anywhere(1); }, ms); });
    }
    idle();
  }
  var anim = knob && knob.getAnimations ? knob.getAnimations()[0] : null;
  if (anim) setTimeout(opening, Math.max(0, 2550 - (anim.currentTime || 0))); else setTimeout(opening, 600);

  /* ---------- button: Auld Lang Syne (traditional, public domain) on synthesised bells ---------- */
  var LABEL = 'Play the New Year fireworks (sound)';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'nyb';
  btn.title = 'New Year fireworks';
  btn.setAttribute('aria-label', LABEL);
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5V3M12 15.5V21M8.5 12H3M15.5 12H21M9.5 9.5 6 6M14.5 9.5 18 6M9.5 14.5 6 18M14.5 14.5 18 18"/></svg>';
  var menuBtn = document.getElementById('menuBtn');
  if (menuBtn) menuBtn.parentNode.insertBefore(btn, menuBtn);

  var ctx = null, master = null, timers = [], playing = false;
  function bell(t, f, len, vol) {
    [[1, 1], [2.76, 0.28], [5.4, 0.08]].forEach(function (p) {
      var o = ctx.createOscillator(), a = ctx.createGain();
      o.frequency.value = f * p[0];
      a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(vol * p[1], t + 0.012);
      a.gain.exponentialRampToValueAtTime(0.0001, t + len / p[0] + 0.15);
      o.connect(a); a.connect(master);
      o.start(t); o.stop(t + len + 0.3);
    });
  }
  function play() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    playing = true;
    btn.classList.add('on');
    btn.setAttribute('aria-label', 'Stop the New Year fireworks');
    if (cv) cv.classList.toggle('front', !inSky());
    var C = 523.25, D = 587.33, F = 698.46, G = 783.99, A = 880, c = 1046.5, d = 1174.66, Q = 0.36;
    var TUNE = [[C, 1], [F, 1.5], [F, .5], [F, 1], [A, 1], [G, 1.5], [F, .5], [G, 1], [A, 1], [F, 1.5], [F, .5], [A, 1], [c, 1], [d, 3], [d, 1],
      [c, 1.5], [A, .5], [A, 1], [F, 1], [G, 1.5], [F, .5], [G, 1], [A, 1], [F, 1.5], [D, .5], [D, 1], [C, 1], [F, 3]];
    var BASS = [174.61, 130.81, 174.61, 116.54, 174.61, 130.81, 116.54, 174.61];
    var t0 = ctx.currentTime + 0.1, beat = 0;
    TUNE.forEach(function (n) { bell(t0 + beat * Q, n[0], Math.max(0.9, n[1] * Q * 1.6), 0.42); beat += n[1]; });
    BASS.forEach(function (f, i) {
      var at = (1 + i * 4) * Q;
      bell(t0 + at, f, 2.2, 0.34); bell(t0 + at + Q * 2, f * 1.5, 1.4, 0.16);
      timers.push(setTimeout(function () { anywhere(0.9); }, Math.max(0, (at - 0.85) * 1000)));
      timers.push(setTimeout(function () { anywhere(0.6); }, (at - 0.1) * 1000));
    });
    [0, 160, 330, 520, 700].forEach(function (ms) { timers.push(setTimeout(function () { anywhere(1); }, (29 * Q - 0.6) * 1000 + ms)); });
    timers.push(setTimeout(reset, (beat * Q + 2.6) * 1000));
  }
  function reset() {
    playing = false;
    timers.forEach(clearTimeout); timers = [];
    btn.classList.remove('on');
    btn.setAttribute('aria-label', LABEL);
    if (cv) cv.classList.remove('front');
  }
  function stop() {
    var m = master;
    if (m) { m.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); setTimeout(function () { m.disconnect(); }, 400); }
    reset();
  }
  btn.addEventListener('click', function () { playing ? stop() : play(); });

  /* ---------- WhatsApp button hat: pops up and off as the visitor scrolls, comes back on the way up ---------- */
  var wa = document.getElementById('waFloat');
  if (wa) {
    var hat = document.createElementNS(NS, 'svg');
    hat.setAttribute('class', 'nywh');
    hat.setAttribute('viewBox', '0 0 40 40');
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = cone(23, 5, 7, 34, 33, 34, 4);
    wa.appendChild(hat);
    var hr = 0, place = function () {
      hr = 0;
      if (reduce) return;
      var p = Math.max(0, Math.min(1, (scrollY - innerHeight * 1.2) / (innerHeight * 1.5)));
      var x = -p * 46, y = -190 * p + 330 * p * p, r = -p * 150;
      hat.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + r.toFixed(1) + 'deg)';
      hat.style.opacity = p > 0.7 ? ((1 - p) / 0.3).toFixed(2) : '1';
    };
    addEventListener('scroll', function () { if (!hr) hr = requestAnimationFrame(place); }, { passive: true });
    addEventListener('resize', place);
    place();
  }
})();
