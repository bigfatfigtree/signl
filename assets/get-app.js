/* Store-aware "Get app" header / mobile-nav link (2026-11-28).
   The link's default href is the web app (https://app.magpielocal.com),
   so it never dead-ends without JS. On a phone we point it at the
   visitor's own store instead: iOS -> App Store, Android -> Google Play.
   Desktop and unknown agents keep the web app URL. */
(function () {
  var ua = navigator.userAgent || '';
  var url = null;
  if (/Android/i.test(ua)) {
    url = 'https://play.google.com/store/apps/details?id=com.magpielocal.app';
  } else if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) {
    url = 'https://apps.apple.com/app/magpie-local/id6837488886';
  }
  if (!url) return;
  var links = document.querySelectorAll('a[data-get-app]');
  for (var i = 0; i < links.length; i++) links[i].href = url;
})();
