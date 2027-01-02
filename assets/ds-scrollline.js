/* Digital Switch scroll line: hides the browser's scroll bar and shows one thin lilac line on the right edge
   that grows as the visitor moves down the page. Load it in <head> without defer, so the old bar never flashes. */
(function () {
  var st = document.createElement('style');
  st.textContent = 'html{scrollbar-width:none;-ms-overflow-style:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}' +
    '.ds-line{position:fixed;top:0;right:0;width:2px;height:100%;z-index:70;pointer-events:none;background:linear-gradient(#9b7bff,#c3b0ff);box-shadow:0 0 8px rgba(195,176,255,.7);transform:scaleY(0);transform-origin:50% 0}' +
    '@media print{.ds-line{display:none}}';
  document.head.appendChild(st);
  document.addEventListener('DOMContentLoaded', function () {
    var line = document.createElement('div'), raf = 0;
    line.className = 'ds-line';
    line.setAttribute('aria-hidden', 'true');
    document.body.appendChild(line);
    function draw() {
      raf = 0;
      var max = document.documentElement.scrollHeight - innerHeight;
      line.style.transform = 'scaleY(' + (max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0).toFixed(4) + ')';
    }
    function ask() { if (!raf) raf = requestAnimationFrame(draw); }
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    addEventListener('load', ask);
    draw();
  });
})();
