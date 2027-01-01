/* Platform local-followers band (2026-11-23): 156 dots light in a
   scattered seeded order while the platform's local follower count
   climbs, starting ONLY when the band is scrolled substantially
   into view (60% of the band visible, Jeff's fix 2026-11-23 17:42:
   a sliver peeking in at the bottom of the first screen must NOT
   start it), in about 2.5 seconds. The count's target is fetched live from the app's
   platform totals (GET /api/public/totals on the app, Jeff's
   per-platform counting method); the number printed in the HTML is
   the fallback if that fetch fails, and the final state no-JS and
   reduced-motion readers see as-is. Fires once per page load.
   2026-12-20 fix (Jeff): the count-up now waits for the target to
   SETTLE before it starts. The old code animated toward whatever
   target it had at the moment — the printed fallback — and then, if
   the live total arrived late (or only on a retry), snapped straight
   to the live number. On a slow connection that read as: climb fast
   to the fallback, sit there through the retry backoff, then jump.
   Now the animation runs exactly once, toward the settled target:
   the live total when it lands, the printed fallback only when
   every fetch attempt is spent. */
(function () {
  var grid = document.getElementById('lfGrid');
  var countEl = document.getElementById('lfCount');
  if (!grid || !countEl) return;
  var N = 156, DUR = 2500;
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var target = parseInt((countEl.textContent || '').replace(/[^\d]/g, ''), 10) || 0;

  /* Dots + deterministic scattered order (mulberry32 seeded shuffle,
     the hero concept's own order, seed 20261123). */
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

  function setFinal() {
    for (var j = 0; j < N; j++) dots[order[j]].classList.add('lit');
    countEl.textContent = fmt(target);
  }

  /* Target settling: the count-up (and the reduced-motion final
     state) wait until the target is settled — the live total has
     landed, or every retry is spent and the printed fallback stands.
     Once settled, the target never changes again, so the number can
     only ever move in the one count-up. */
  var settled = false;
  var settleCbs = [];
  function onSettled(cb) { if (settled) cb(); else settleCbs.push(cb); }
  function settle() {
    if (settled) return;
    settled = true;
    var cbs = settleCbs; settleCbs = [];
    for (var i = 0; i < cbs.length; i++) cbs[i]();
  }

  /* Live target: the app's platform totals. The fetch RETRIES with
     backoff instead of firing once (2026-12-06 fix: the old single
     attempt left the printed fallback standing forever whenever the
     totals request was slow or dropped). A failure (or a nonsense
     answer) schedules another attempt; only when every attempt is
     spent does the target settle on the fallback. */
  var gotLive = false;
  function fetchTotals(attempt) {
    if (gotLive) return;
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
    var opts = { cache: 'no-store' };
    if (ctrl) opts.signal = ctrl.signal;
    fetch('https://app.magpielocal.com/api/public/totals', opts)
      .then(function (r) { if (!r.ok) throw new Error('bad'); return r.json(); })
      .then(function (data) {
        if (timer) clearTimeout(timer);
        var n = data && parseInt(data.totalFollowers, 10);
        if (n && isFinite(n) && n > 0) {
          gotLive = true;
          target = n;
          settle();
        } else { throw new Error('bad'); }
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        var delays = [2500, 6000, 12000, 25000];
        if (attempt < delays.length) setTimeout(function () { fetchTotals(attempt + 1); }, delays[attempt]);
        else settle();
      });
  }
  try { fetchTotals(0); } catch (e) { settle(); }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    onSettled(function () { setFinal(); });
    return;
  }

  /* Odometer (motion pass, 2026-12-31): the count renders as fixed
     digit columns, each a 0-9 strip repeated for two full turns,
     rolling vertically with the same cubic ease-out over the same
     ~2.5s, staggered a few ms per column from the right, with a
     slight blur on the strips while they move. Columns keep fixed
     widths, so the number never jitters sideways as it climbs, and
     every column settles exactly on its digit. */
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
        col.style.setProperty('--odo-i', digitIdx);
        col.style.setProperty('--odo-n', totalDigits);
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

  /* One count-up, started only when BOTH the band is in view and
     the target has settled — whichever happens second. */
  var started = false;
  var inView = false;
  function maybeStart() {
    if (started || !inView || !settled) return;
    started = true;
    var cols = buildOdometer(fmt(target));
    var SPINS = 2, STAGGER = 45;
    var maxDelay = cols.length ? cols[0].place * STAGGER : 0;
    var t0 = null;
    function frame(ts) {
      if (!t0) t0 = ts;
      var elapsed = ts - t0;
      var p = Math.min(elapsed / DUR, 1);
      var ez = 1 - Math.pow(1 - p, 3);
      var lit = Math.round(N * ez);
      for (var j = 0; j < lit; j++) dots[order[j]].classList.add('lit');
      for (var c = 0; c < cols.length; c++) {
        var colP = Math.min(Math.max((elapsed - cols[c].place * STAGGER) / (DUR - maxDelay), 0), 1);
        var colEz = 1 - Math.pow(1 - colP, 3);
        var off = (SPINS * 10 + cols[c].digit) * colEz;
        cols[c].strip.style.transform = 'translateY(' + (-off) + 'em)';
      }
      if (p < 1) requestAnimationFrame(frame);
      else {
        for (var j2 = 0; j2 < N; j2++) dots[order[j2]].classList.add('lit');
        countEl.classList.remove('odo-rolling');
      }
    }
    requestAnimationFrame(frame);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      inView = true;
      io.disconnect();
      maybeStart();
    });
  }, { threshold: 0.6 });
  io.observe(grid.parentNode && grid.closest ? (grid.closest('.lfband') || grid) : grid);
  onSettled(maybeStart);
})();
