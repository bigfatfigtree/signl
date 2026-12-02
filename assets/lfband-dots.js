/* Local-followers band dots (Build -266, 2026-12-01): the band no
   longer prints a platform total (Jeff's ruling the same day: no
   real totals on the website). The dots simply light in the same
   seeded scattered order when the band scrolls into view — a
   visual for local reach, not a number. */
(function () {
  var grid = document.getElementById('lfGrid');
  if (!grid) return;
  var N = 156;
  var dots = [];
  for (var i = 0; i < N; i++) {
    var d = document.createElement('span');
    d.className = 'lfdot';
    grid.appendChild(d);
    dots.push(d);
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var rnd = mulberry32(20261123);
  var order = dots.map(function (_, i) { return i; });
  for (var j = order.length - 1; j > 0; j--) {
    var k = Math.floor(rnd() * (j + 1));
    var tmp = order[j]; order[j] = order[k]; order[k] = tmp;
  }
  function lightAll() { for (var j = 0; j < N; j++) dots[order[j]].classList.add('lit'); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { lightAll(); return; }
  var started = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting || started) return;
      started = true;
      io.disconnect();
      var t0 = null;
      function frame(ts) {
        if (!t0) t0 = ts;
        var pr = Math.min((ts - t0) / 2500, 1);
        var ez = 1 - Math.pow(1 - pr, 3);
        var lit = Math.round(N * ez);
        for (var j = 0; j < lit; j++) dots[order[j]].classList.add('lit');
        if (pr < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }, { threshold: 0.6 });
  io.observe(grid.closest ? (grid.closest('.lfband') || grid) : grid);
})();
