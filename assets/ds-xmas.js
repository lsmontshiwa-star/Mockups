/* Digital Switch Christmas decor (Dec 2026).
   Adds: a string of twinkling lights along the top, Santa hats on the logo and hero switch,
   a Santa hat on the WhatsApp button that falls off as visitors scroll,
   and a bell button (in the top bar) that plays a short bell tune only when tapped.
   Switches itself off after 6 January 2027.
   To remove sooner: delete the <script ... ds-xmas.js> line in ds/index.html (one line). */
(function () {
  if (new Date() >= new Date('2027-01-07T00:00:00+02:00')) return;
  if (/[?&]xmas=off/.test(location.search)) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#c3b0ff', '#e6c98f', '#9cc0b9', '#f2b8cf', '#ddf5ec'];

  var css = [
    '.xl{position:fixed;top:0;left:0;right:0;height:34px;z-index:60;pointer-events:none;overflow:hidden}',
    '.xl svg{position:absolute;inset:0;width:100%;height:100%}',
    '.xl path{fill:none;stroke:rgba(230,201,143,.55);stroke-width:1.2;stroke-dasharray:3 3}',
    '.xb{position:absolute;width:7px;height:10px;margin-left:-3.5px;border-radius:50% 50% 50% 50%/42% 42% 58% 58%;background:var(--c);box-shadow:0 0 6px var(--c),0 0 14px var(--c);opacity:.95}',
    '.xb::before{content:"";position:absolute;left:1.5px;top:-3px;width:4px;height:3.5px;border-radius:1px;background:#8a7a58}',
    '@keyframes xtw{0%,100%{opacity:.95}50%{opacity:.35;box-shadow:0 0 3px var(--c)}}',
    '.xb{animation:xtw var(--d) ease-in-out var(--dl) infinite}',
    '.xhat{transition:transform .6s cubic-bezier(.34,1.56,.64,1) .25s}',
    '.nav.logo-off .logo svg .xhat{transform:translateX(-34px);transition-delay:0s}',
    '.switch .xhat2{animation:knob 1s cubic-bezier(.34,1.56,.64,1) 2.2s both}',
    '.xj{position:fixed;left:20px;bottom:20px;z-index:40;display:inline-grid;place-items:center;width:40px;height:40px;padding:0;flex:none;border-radius:50%;border:1px solid rgba(230,201,143,.5);background:rgba(7,23,25,.85);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);cursor:pointer;transition:border-color .25s,box-shadow .25s,transform .25s}',
    '.xj:hover,.xj:focus-visible{border-color:#e6c98f;box-shadow:0 0 16px rgba(230,201,143,.4);outline:none;transform:translateY(-1px)}',
    '.xj svg{width:20px;height:20px;fill:#e6c98f;transform-origin:50% 12%}',
    '.xj:hover svg{animation:xring .35s ease-in-out 2 alternate}',
    '.xj.on{border-color:#e6c98f;box-shadow:0 0 18px rgba(230,201,143,.5)}',
    '.xj.on svg{animation:xring .45s ease-in-out infinite alternate}',
    '@keyframes xring{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}',
    '.nav .xj{position:static;margin-left:auto;margin-right:-4px}',
    '@media (max-width:960px){.nav .xj{margin-right:-12px}}',
    '.wa-float .xwh{position:absolute;left:12px;top:-15px;width:38px;height:auto;pointer-events:none;overflow:visible;transform-origin:30% 90%;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));will-change:transform,opacity}',
    '@media (prefers-reduced-motion: reduce){.xb,.xj svg,.xj.on svg,.xj:hover svg,.switch .xhat2{animation:none!important}.xhat{transition:none}}'
  ].join('');
  var st = document.createElement('style');
  st.id = 'ds-xmas-css';
  st.textContent = css;
  document.head.appendChild(st);

  /* string of lights */
  var bar = document.createElement('div');
  bar.className = 'xl';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  function drawLights() {
    var W = window.innerWidth, seg = W < 600 ? 92 : 124, n = Math.ceil(W / seg) + 1;
    var top = 2, sag = W < 600 ? 10 : 12, d = '', html = '', k = 0;
    for (var i = 0; i < n; i++) {
      var x0 = i * seg, x1 = x0 + seg, cx = x0 + seg / 2;
      d += (i ? '' : 'M' + x0 + ' ' + top) + ' Q' + cx + ' ' + (top + sag * 2) + ' ' + x1 + ' ' + top;
      [0.25, 0.5, 0.75].forEach(function (t) {
        var x = x0 + seg * t;
        var y = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * (top + sag * 2) + t * t * top;
        var c = COLORS[k % COLORS.length];
        var dur = (2.4 + ((k * 37) % 17) / 10).toFixed(1), dl = (((k * 53) % 29) / 10).toFixed(1);
        html += '<i class="xb" style="left:' + x.toFixed(1) + 'px;top:' + (y + 1.5).toFixed(1) + 'px;--c:' + c + ';--d:' + dur + 's;--dl:-' + dl + 's"></i>';
        k++;
      });
    }
    bar.innerHTML = '<svg viewBox="0 0 ' + W + ' 34" preserveAspectRatio="none"><path d="' + d + '"/></svg>' + html;
  }
  drawLights();
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(drawLights, 150); });

  /* Santa hats on the switch knobs (nav logo and the big hero switch) */
  function addHat(svg, cls) {
    if (!svg) return;
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', cls);
    g.innerHTML = '<path d="M46 11 C47 2 56 -5 72 -2 C66 1 64 6 66 11 Z" fill="#e05a6d"/>' +
      '<circle cx="72" cy="-2" r="3.6" fill="#f6f1e7"/>' +
      '<rect x="44" y="8.5" width="24" height="6.5" rx="3.25" fill="#f6f1e7"/>';
    svg.appendChild(g);
  }
  addHat(document.querySelector('.nav .logo svg'), 'xhat');
  addHat(document.querySelector('.headline .switch'), 'xhat2');

  /* jingle button: sound plays only when the visitor taps it */
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'xj';
  btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', 'Play Christmas bells (sound)');
  btn.title = 'Play Christmas bells';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1l-2-2z"/></svg>';
  var navWrap = document.querySelector('.nav .wrap'), menuBtn = document.getElementById('menuBtn');
  if (navWrap && menuBtn) navWrap.insertBefore(btn, menuBtn); else document.body.appendChild(btn);

  var ctx = null, master = null, stopTimer = null, playing = false;

  function bell(t, freq, len, vol) {
    [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * p[0];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * p[1], t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len / p[0] + 0.15);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + len + 0.3);
    });
  }
  function shake(t, vol) {
    var dur = 0.12, buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate), ch = buf.getChannelData(0);
    for (var i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 3);
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = 'highpass'; f.frequency.value = 6500; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }

  function play() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) { ctx = new AC(); }
    if (ctx.state === 'suspended') ctx.resume();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    /* Bells in the style of "Carol of the Bells": the four-note Shchedryk motif
       (M. Leontovych, 1916, public domain), played on synthesized bells over a falling bass */
    var t0 = ctx.currentTime + 0.05, Q = 0.26, t = t0;
    var LO = [932.33, 880, 932.33, 783.99], HI = [1174.66, 1046.5, 1174.66, 932.33], R = [1, 0.5, 0.5, 1];
    var BARS = [[LO, 196], [LO, 174.61], [LO, 155.56], [LO, 146.83], [HI, 196], [HI, 174.61], [LO, 155.56]];
    BARS.forEach(function (bar, bi) {
      bell(t, bar[1], 2.2, 0.32);
      bar[0].forEach(function (f, ni) {
        bell(t, f, 0.9, 0.42);
        if (bi >= 4) shake(t, 0.08);
        t += R[ni] * Q;
      });
    });
    bell(t, 783.99, 2.6, 0.5); bell(t, 196, 3, 0.34); bell(t + 0.02, 1567.98, 1.6, 0.12); shake(t, 0.1);
    t += 2.4;
    playing = true;
    btn.classList.add('on');
    btn.setAttribute('aria-pressed', 'true');
    btn.setAttribute('aria-label', 'Stop the Christmas bells');
    clearTimeout(stopTimer);
    stopTimer = setTimeout(reset, (t - ctx.currentTime) * 1000);
  }
  function reset() {
    playing = false;
    btn.classList.remove('on');
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Play Christmas bells (sound)');
  }
  function stop() {
    if (master) {
      try { master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); } catch (e) {}
      var m = master; setTimeout(function () { try { m.disconnect(); } catch (e) {} }, 400);
    }
    clearTimeout(stopTimer);
    reset();
  }
  btn.addEventListener('click', function () { playing ? stop() : play(); });

  /* Santa hat on the WhatsApp button: tilts, then falls off as the visitor scrolls down */
  var wa = document.getElementById('waFloat');
  if (wa) {
    var hat = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    hat.setAttribute('class', 'xwh');
    hat.setAttribute('viewBox', '0 0 40 30');
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = '<path d="M5 22 C7 9 19 2 35 6 C28 8 26 14 28 22 Z" fill="#e05a6d"/>' +
      '<circle cx="35" cy="6" r="4" fill="#f6f1e7"/>' +
      '<rect x="2" y="19.5" width="29" height="8" rx="4" fill="#f6f1e7"/>';
    wa.appendChild(hat);
    var hatRaf = 0;
    var placeHat = function () {
      hatRaf = 0;
      if (reduce) { hat.style.transform = 'rotate(-8deg)'; return; }
      var start = innerHeight * 0.9, span = innerHeight * 1.6;
      var p = Math.max(0, Math.min(1, (scrollY - start) / span));
      var tilt = Math.min(1, p / 0.35), fall = Math.max(0, (p - 0.35) / 0.65);
      var x = fall * 46, y = fall * fall * 140 - tilt * 3, r = -8 + tilt * 22 + fall * 90;
      hat.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + r.toFixed(1) + 'deg)';
      hat.style.opacity = fall > 0.75 ? (1 - (fall - 0.75) / 0.25).toFixed(2) : '1';
    };
    addEventListener('scroll', function () { if (!hatRaf) hatRaf = requestAnimationFrame(placeHat); }, { passive: true });
    addEventListener('resize', placeHat);
    placeHat();
  }

  /* recording helper (?xmasrec=1): freezes the intro so it can be captured frame by frame; "n" steps forward */
  if (/[?&]xmasrec=1/.test(location.search)) {
    var rs = document.createElement('style');
    rs.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}';
    document.head.appendChild(rs);
    var T = 0, setT = function () {
      document.getAnimations().forEach(function (an) { try { an.pause(); an.currentTime = T * 1000; } catch (e) {} });
    };
    setT();
    addEventListener('keydown', function (e) {
      if (e.key === 'n') { T += 0.1; setT(); }
      else if (e.key === 'm') { T += 0.5; setT(); }
      else if (e.key === '0') { T = 0; setT(); }
    });
  }
})();
