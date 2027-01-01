/* Dot-reveal (2026-11-23): lights a 100-dot grid to a creator's local %
   while the local follower count climbs, when the block scrolls into view.
   The final numbers live in the HTML, so no-JS readers see them as-is.
   prefers-reduced-motion (or no IntersectionObserver): final state at once. */
(function () {
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function setup(wrap) {
    var pct = parseInt(wrap.getAttribute('data-pct'), 10) || 0;
    var target = parseInt(wrap.getAttribute('data-count'), 10) || 0;
    var grid = wrap.querySelector('.dotgrid');
    var countEl = wrap.querySelector('.dotcount');
    if (!grid) return;
    var dots = [];
    for (var i = 0; i < 100; i++) {
      var d = document.createElement('span');
      d.className = 'dot';
      grid.appendChild(d);
      dots.push(d);
    }
    /* Deterministic scattered order: 37 is coprime with 100, so the
       (i*37)%100 key is a fixed permutation of the grid. */
    var order = dots.map(function (_, i) { return i; }).sort(function (a, b) {
      return ((a * 37) % 100) - ((b * 37) % 100);
    });
    function setFinal() {
      for (var j = 0; j < pct && j < 100; j++) dots[order[j]].classList.add('lit');
      if (countEl) countEl.textContent = fmt(target);
    }
    /* Odometer (motion pass, 2026-12-31): same fixed-column roll as
       the homepage counter — digit strips roll vertically and settle
       exactly on the final number. */
    function buildOdometer(str) {
      countEl.textContent = '';
      countEl.classList.add('odo', 'odo-rolling');
      countEl.setAttribute('aria-label', str);
      var digits = str.replace(/[^\d]/g, '');
      var totalDigits = digits.length;
      var cols = [];
      var digitIdx = 0;
      for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i);
        if (ch === ',') {
          var sep = document.createElement('span');
          sep.className = 'odo-sep';
          sep.textContent = ',';
          countEl.appendChild(sep);
        } else {
          var col = document.createElement('span');
          col.className = 'odo-col';
          var strip = document.createElement('span');
          strip.className = 'odo-strip';
          for (var rep = 0; rep < 3; rep++) {
            for (var dgt = 0; dgt <= 9; dgt++) {
              var s = document.createElement('span');
              s.textContent = dgt;
              strip.appendChild(s);
            }
          }
          col.appendChild(strip);
          countEl.appendChild(col);
          cols.push({ strip: strip, digit: parseInt(digits.charAt(digitIdx), 10), place: totalDigits - 1 - digitIdx });
          digitIdx++;
        }
      }
      return cols;
    }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { setFinal(); return; }
    var done = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || done) return;
        done = true;
        io.disconnect();
        var dur = 1500, t0 = null;
        var cols = countEl ? buildOdometer(fmt(target)) : null;
        var SPINS = 2, STAGGER = 40;
        var maxDelay = cols && cols.length ? cols[0].place * STAGGER : 0;
        function frame(ts) {
          if (!t0) t0 = ts;
          var elapsed = ts - t0;
          var p = Math.min(elapsed / dur, 1);
          var ez = 1 - Math.pow(1 - p, 3);
          var lit = Math.round(pct * ez);
          for (var j = 0; j < lit; j++) dots[order[j]].classList.add('lit');
          if (cols) {
            for (var c = 0; c < cols.length; c++) {
              var colP = Math.min(Math.max((elapsed - cols[c].place * STAGGER) / (dur - maxDelay), 0), 1);
              var colEz = 1 - Math.pow(1 - colP, 3);
              var off = (SPINS * 10 + cols[c].digit) * colEz;
              cols[c].strip.style.transform = 'translateY(' + (-off) + 'em)';
            }
          } else if (countEl) {
            countEl.textContent = fmt(target * ez);
          }
          if (p < 1) requestAnimationFrame(frame);
          else {
            for (var j2 = 0; j2 < pct && j2 < 100; j2++) dots[order[j2]].classList.add('lit');
            if (countEl) countEl.classList.remove('odo-rolling');
            if (!cols && countEl) countEl.textContent = fmt(target);
          }
        }
        requestAnimationFrame(frame);
      });
    }, { threshold: 0.35 });
    io.observe(wrap);
  }
  function init() {
    var wraps = document.querySelectorAll('.dotreveal');
    for (var i = 0; i < wraps.length; i++) setup(wraps[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
