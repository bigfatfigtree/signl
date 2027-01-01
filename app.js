/* ---------- Analytics (GA4) ----------
   To activate: create a free GA4 property for magpielocal.com at
   analytics.google.com and paste the measurement ID (looks like
   G-XXXXXXXXXX) between the quotes below, then push. Until then,
   nothing loads and nothing is tracked. */
var GA_ID = 'G-0V1YPFCTSD';
if (GA_ID) {
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);
}
function trackEvent(name, params) { if (window.gtag) gtag('event', name, params || {}); }

/* ---------- Heat maps (Microsoft Clarity) ----------
   Jeff's call (2026-12-11): Clarity carries the heat maps
   and session recordings for the public website; our own
   first-party system below carries sources and conversions.
   To activate: create the free Clarity project for
   magpielocal.com at clarity.microsoft.com (signed in with
   Jeff's Microsoft account) and paste the project ID between
   the quotes below, then push. Until then, nothing loads.
   The partner pages under /for/ are NEVER Clarity-tracked:
   they stay on our own partner tracker only. */
var CLARITY_ID = 'zrpra3ssqc';
if (CLARITY_ID && window.location.pathname.indexOf('/for/') !== 0) {
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', CLARITY_ID);
}

/* ---------- Site traffic (first-party) ----------
   One beacon per page view to our own app: a random visitor
   id in a first-party cookie on the parent domain (mp_vid,
   30 days) plus a per-visit id in session storage, the entry
   referrer, the UTM parameters and the page path. The app
   joins application starts and submissions back to the
   visit through the visitor cookie, which is how Admin's
   Site Traffic section knows which source produced which
   signup. No fingerprinting, nothing cross-site. Partner
   pages under /for/ are excluded: they run the partner
   tracker only. */
(function () {
  try {
    var path = window.location.pathname || '/';
    if (path.indexOf('/for/') === 0 || path === '/for') return;
    function rid() {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      return String(Date.now()) + '-' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    }
    function getCookie(n) {
      var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    }
    var vid = getCookie('mp_vid');
    if (!vid) { try { vid = window.localStorage.getItem('mp_vid') || ''; } catch (e) { vid = ''; } }
    if (!vid) vid = rid();
    try {
      document.cookie = 'mp_vid=' + encodeURIComponent(vid) + '; Max-Age=2592000; Path=/; Domain=.magpielocal.com; SameSite=Lax; Secure';
      window.localStorage.setItem('mp_vid', vid);
    } catch (e) { /* storage or cookie unavailable: the visit still reports, unjoined */ }
    var sid = '';
    try {
      sid = window.sessionStorage.getItem('mp_sid') || '';
      if (!sid) { sid = rid(); window.sessionStorage.setItem('mp_sid', sid); }
    } catch (e) { sid = rid(); }
    var q = new URLSearchParams(window.location.search);
    var payload = {
      sid: sid, vid: vid, page: path,
      referrer: document.referrer || '',
      utm: { source: q.get('utm_source') || '', medium: q.get('utm_medium') || '', campaign: q.get('utm_campaign') || '' }
    };
    if (q.get('pvtest') === '1') payload.t = 1;
    fetch('https://app.magpielocal.com/api/site-visit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), keepalive: true
    }).catch(function () { /* analytics never breaks a page */ });
    // Conversion signals for the site's own forms (the
    // business application form below): start and submit,
    // carrying the same visitor id the app joins on.
    window.mpSiteConversion = function (flow, stage) {
      try {
        var body = { flow: flow, stage: stage, vid: vid, sid: sid };
        if (q.get('pvtest') === '1') body.t = 1;
        fetch('https://app.magpielocal.com/api/site-conversion', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body), keepalive: true
        }).catch(function () { /* analytics never breaks a form */ });
      } catch (e) { /* analytics never breaks a form */ }
    };
  } catch (e) { /* analytics never breaks a page */ }
})();

// Shared JS: mobile nav + application forms. Forms submit to Netlify
// (real lead capture on the deployed site). Success is shown only after
// Netlify confirms the submission; a failure keeps the form in place and
// shows a clear retry message. Nothing is mirrored to localStorage.
(function () {
  // Founding-application language carry (Spanish layers S3,
  // 2026-10-28): negocios.html links to the application form
  // with ?lang=es. The signal is kept in sessionStorage (so it
  // survives the jump to the #apply anchor and any in-session
  // navigation) and written into the form's hidden lang field,
  // so it rides both the Netlify Forms payload and the API
  // fallback payload; the application is then recorded as
  // Spanish and the team answers in Spanish.
  try {
    var langParam = new URLSearchParams(window.location.search).get('lang');
    if (langParam === 'es') sessionStorage.setItem('signl_form_lang', 'es');
    if (sessionStorage.getItem('signl_form_lang') === 'es') {
      document.querySelectorAll('input[name="lang"]').forEach(function (input) { input.value = 'es'; });
    }
  } catch (e) { /* storage or URL parsing unavailable: the form simply submits without a language */ }

  // Mobile nav toggle
  var toggle = document.querySelector('.nav-toggle');
  var mobileNav = document.querySelector('.mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    // Mint-card menu: tapping the dimmed page (not the card) closes it.
    mobileNav.addEventListener('click', function (e) {
      if (e.target === mobileNav) {
        mobileNav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    // Sig profile at the top of the menu opens the Ask Sig sheet where
    // the page mounts one; elsewhere it simply closes the menu.
    var mnProfile = mobileNav.querySelector('.mn-profile');
    if (mnProfile) {
      mnProfile.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        var fab = document.querySelector('.sigx-fab');
        if (fab) fab.click();
      });
    }
  }

  // Netlify forms: any <form data-signl-form="key" data-netlify name="...">
  // posts to Netlify. The success block appears only on a confirmed OK
  // response; otherwise the visitor gets an error state and can retry.
  // NOTE (fixed 2026-11-06): Netlify's deploy-time form processing
  // REWRITES every detected form in the HTML it serves — it strips the
  // data-netlify attribute and injects method="post" plus a hidden
  // form-name input. Any check for data-netlify in the live DOM
  // therefore always fails and blocked every submission (a real
  // creator's Minneapolis city request was lost this way). The form
  // name is the only identity check that survives deploy processing:
  // the name attribute, or the injected hidden form-name input.
  document.querySelectorAll('form[data-signl-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.getAttribute('data-sending') === '1') return;
      // Site Traffic (2026-12-11): a business application
      // submit attempt is the funnel's started event, once
      // per form, however the send itself turns out.
      if (form.getAttribute('data-signl-form') === 'business_applications' && !form.getAttribute('data-mp-started')) {
        form.setAttribute('data-mp-started', '1');
        if (window.mpSiteConversion) window.mpSiteConversion('business', 'started');
      }

      var wrap = form.closest('.form-wrap');
      var success = wrap ? wrap.querySelector('.form-success') : null;
      var btn = form.querySelector('button[type="submit"], button:not([type])');
      var btnText = btn ? btn.textContent : '';

      var error = wrap ? wrap.querySelector('.form-error') : null;
      if (!error && wrap) {
        error = document.createElement('p');
        error.className = 'form-error';
        error.setAttribute('role', 'alert');
        error.style.cssText = 'display:none;margin-top:14px;color:#B3261E;font-weight:600';
        wrap.appendChild(error);
      }
      function showError() {
        if (error) {
          error.textContent = 'Something went wrong sending that just now. Your answers are still in the form: please press send again, or email hello@magpielocal.com and we will take it from there.';
          error.style.display = 'block';
        }
        form.removeAttribute('data-sending');
        if (btn) { btn.disabled = false; btn.textContent = btnText; }
      }
      function showSuccess() {
        if (error) error.style.display = 'none';
        form.style.display = 'none';
        if (success) {
          // Ring to check (motion pass, 2026-12-31): a confirmed
          // send earns one drawn check inside the success block.
          // The CSS in styles-v2.css animates the draw when .show
          // lands; reduced motion gets the static check.
          if (!success.querySelector('.success-check')) {
            var NS = 'http://www.w3.org/2000/svg';
            var svg = document.createElementNS(NS, 'svg');
            svg.setAttribute('class', 'success-check');
            svg.setAttribute('viewBox', '0 0 52 52');
            svg.setAttribute('aria-hidden', 'true');
            var circ = document.createElementNS(NS, 'circle');
            circ.setAttribute('cx', '26'); circ.setAttribute('cy', '26'); circ.setAttribute('r', '24');
            var tick = document.createElementNS(NS, 'path');
            tick.setAttribute('d', 'M15 27l7.5 7.5L37 20');
            svg.appendChild(circ); svg.appendChild(tick);
            success.insertBefore(svg, success.firstChild);
          }
          success.classList.add('show');
          success.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      var formName = form.getAttribute('name');
      if (!formName) {
        var hiddenName = form.querySelector('input[name="form-name"]');
        formName = hiddenName ? hiddenName.value : '';
      }
      if (!formName) {
        showError();
        return;
      }

      form.setAttribute('data-sending', '1');
      if (btn) {
        // Ring to check (motion pass, 2026-12-31): the send in
        // flight shows a spinning ring beside the Sending text.
        btn.disabled = true;
        btn.textContent = '';
        var ringSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        ringSvg.setAttribute('class', 'btn-ring');
        ringSvg.setAttribute('viewBox', '0 0 24 24');
        ringSvg.setAttribute('aria-hidden', 'true');
        var ringCirc = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        ringCirc.setAttribute('cx', '12'); ringCirc.setAttribute('cy', '12'); ringCirc.setAttribute('r', '8');
        ringSvg.appendChild(ringCirc);
        btn.appendChild(ringSvg);
        btn.appendChild(document.createTextNode('Sending...'));
      }
      if (error) error.style.display = 'none';

      var body = new URLSearchParams();
      var payload = {};
      new FormData(form).forEach(function (v, n) { body.append(n, v); payload[n] = v; });
      body.append('form-name', formName);

      function postNetlify() {
        return fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
          .then(function (r) { if (!r.ok) throw new Error('netlify ' + r.status); });
      }
      // Safety net (2026-10-28): a real founding application was lost
      // when the Netlify POST failed in the visitor's browser and the
      // form had no second path. Business applications now fall back
      // to the app API, which stores the application itself and emails
      // the team; success on either path is a real, recorded success.
      function postFallback() {
        return fetch('https://app.magpielocal.com/api/founding-application', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (r) { if (!r.ok) throw new Error('fallback ' + r.status); });
      }
      var isBusinessApplication = form.getAttribute('data-signl-form') === 'business_applications';
      postNetlify()
        .catch(function () { return postNetlify(); })
        .catch(function () {
          if (!isBusinessApplication) throw new Error('primary path failed');
          return postFallback();
        })
        .then(function () {
          trackEvent('form_submit', { form_name: formName });
          // Site Traffic (2026-12-11): a confirmed business
          // application is the funnel's submitted event.
          if (isBusinessApplication && window.mpSiteConversion) window.mpSiteConversion('business', 'submitted');
          showSuccess();
        })
        .catch(function () { showError(); });
    });
  });
})();
