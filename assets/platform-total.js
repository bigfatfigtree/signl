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

  /* One count-up, started only when BOTH the band is in view and
     the target has settled — whichever happens second. */
  var started = false;
  var inView = false;
  function maybeStart() {
    if (started || !inView || !settled) return;
    started = true;
    var t0 = null;
    countEl.textContent = '0';
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / DUR, 1);
      var ez = 1 - Math.pow(1 - p, 3);
      var lit = Math.round(N * ez);
      for (var j = 0; j < lit; j++) dots[order[j]].classList.add('lit');
      countEl.textContent = fmt(target * ez);
      if (p < 1) requestAnimationFrame(frame);
      else setFinal();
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
