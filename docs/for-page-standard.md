# /for/ Partner Page Standard

Standing rules for every `/for/<group>` partner page (Jeff, 2026-12-11):

- **Contact button:** the close-section button reads **"Send an email"** and is a real
  anchor linking to Jeff: `<a class="reply" href="mailto:jeff@magpielocal.com" style="text-decoration:none;">Send an email</a>`.
  Never "Reply to Jeff's email" or any other wording, and never a non-link span.
  The line above it reads: "Just send an email and it is yours."
- Pages are noindex/nofollow, out of the sitemap, and unlinked.
- The clone sources for new pages are `for/nation.html` and `for/caxton.html`;
  they already carry this standard.
- **View tracking (Jeff, 2026-12-11, standing):** every `/for/` page (and
  `/watch`) carries the first-party view beacon as the last thing before
  `</body>`, verbatim as below. Beacon v4 (Build -324) gives every view a
  session: it fires a view event on load, an engaged event at five
  seconds, a heartbeat every 15 seconds while the tab is visible, and a
  final event when the page hides or closes, each carrying the session
  id and the visitor's accumulated visible seconds, so the app knows how
  long each view actually lasted (dwell is capped at 30 minutes). No
  cookies and no fingerprinting; views surface in the app's Admin under
  Partner Viewer (the section was renamed from Page Views in -324; the
  endpoint stays /admin/page-views), with approximate location (city
  level, never finer) and the stay in plain words on the timeline. A
  page without the beacon is not finished. The bench-8 generator emits
  it; clone sources carry it.
  ```html
  <script>
  (function(){try{var p=(location.pathname||"").replace(/\/+$/,"");var s=p.indexOf("/for/")===0?p.slice(5):(p==="/watch"?"watch":"");if(!s)return;var T=/[?&]pvtest=1/.test(location.search||"");var u="https://app.magpielocal.com/api/page-view";var sid="";try{sid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"";}catch(e){}if(!sid)sid="s"+Date.now().toString(36)+Math.random().toString(36).slice(2,12);var acc=0,vs=document.visibilityState==="visible"?Date.now():null;function vsec(){return Math.round((acc+(vs?Date.now()-vs:0))/1000);}function send(kind,bc){try{var d=JSON.stringify({slug:s,kind:kind,sid:sid,sec:vsec(),referrer:document.referrer||"",t:T?1:0});if(bc&&navigator.sendBeacon){navigator.sendBeacon(u,new Blob([d],{type:"text/plain"}));}else if(window.fetch){fetch(u,{method:"POST",body:d,headers:{"Content-Type":"text/plain"},keepalive:true}).catch(function(){});}else if(navigator.sendBeacon){navigator.sendBeacon(u,new Blob([d],{type:"text/plain"}));}}catch(e){}}send("view");setTimeout(function(){send("engaged");},5000);setInterval(function(){if(document.visibilityState==="visible")send("heartbeat");},15000);document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"){if(vs){acc+=Date.now()-vs;vs=null;}send("final",true);}else if(!vs){vs=Date.now();}});window.addEventListener("pagehide",function(){send("final",true);});}catch(e){}})();
  </script>
  ```
- **Company-only framing (Jeff, 2026-12-11, standing):** a `/for/` page carries
  NO recipient personal name anywhere: no "Prepared for <person>" line, and the
  recipient decision-maker's name never appears in body copy, model text or
  captions. The header is the cobrand ("<Company> × Magpie") plus the line
  "A private page, made for <Company>." (the Gannett pattern), so a page can
  forward internally at the partner company without exposing anyone. The only
  personal name on a page is Jeff's own identity block ("Jeff Rimmer,
  Founder"), which is our side and stays. Historical facts about a company
  are written without naming the recipient (e.g. "family-owned since its
  founding in 1962", not "since <founder> founded it").
- **Benchmark rule for markets with no creator-spend figure (Jeff,
  2026-12-11, standing):** when a market publishes no official creator-spend
  figure, the page says so plainly. Any sourced local proxy the page models
  on (e.g. Irish social ad spend) stays as the model base and is labelled as
  what it is, never dressed up as creator spend. The page then adds a
  comparable-market benchmark: a properly sourced creator-spend figure from
  the most comparable market with one (a regional or structural peer),
  presented explicitly as a benchmark ("In the UK, a comparable market,
  brands spent £966m on creator partnerships in 2025, about £14 per
  person"), with the source and date in the sources line. A local-scale
  figure derived from the benchmark is allowed only when labelled an
  estimate with its method in one line ("scaled from the UK figure by
  population, not a measured Irish number"). A benchmark is never presented
  as the market's own number. Worked examples on live pages: Ireland pages
  (bay, celtic, radiokerry) use the UK (IAB UK / IRM); Fiji uses New Zealand
  (Statista via StopPress); Jamaica (nationwide) uses the UK plus the FAMA
  Caribbean range; Ghana (multimedia) uses Nigeria (Dotts Media House)
  alongside Ghana's own tracked US$1.01m influencer figure.
- **Argument section (Jeff, 2026-12-11, standing):** every page carries a section
  labelled "Why Local Businesses Are Left Out", placed after the sources line and
  before "How It Works". Two cards:
  1. **Left out.** Headline: "The creator money is organized for national brands".
     Body opens with the page's own sourced spend figure, then, in substance: that
     money is organized for national brands working with big creators, through
     agencies and platforms; a local business cannot buy into it; deals are priced
     on follower counts with no numbers for its own town; a one-location business
     is asked to pay for a national influencer whose followers are scattered
     everywhere, with only a handful in its own town (city-market pages name the
     city, e.g. Nashville); it cannot find or vet the creators who live there; it
     has no staff and no time to run creator marketing itself; usage rights are a
     legal tangle; the fastest-growing slice of marketing spend passes local
     businesses by. (Markets with no sourced spend figure, e.g. Fiji and Jamaica,
     open by saying so and keep the same substance.)
  2. **The media group's opening.** Headline: "{Partner} already holds the
     relationship". Body, in substance: the partner already holds the trust and
     the sales relationships with exactly those businesses; Magpie is the product
     its sales team can finally sell them, a monthly subscription for every local
     advertiser the partner already serves, recurring, at the partner's 65%
     share; it keeps local marketing money working in the market instead of
     leaking to the platforms. It then drives home the local point (Jeff,
     2026-12-11): Magpie's creators are local, each one shows the audience they
     actually have in the market (city pages name the city) before a business
     chooses, and creators are ranked on that local reach, not their total
     follower count, so a business books someone whose followers are neighbors
     who can actually walk in the door. The section lands on Jeff's framing, verbatim in
     substance: "This is the first time local businesses have had a way in that
     actually works for them, and in {market} it exists only through {Partner}."
  Sober tone, no hype, no em dashes, no Magpie internal numbers. The bench-8
  generator (`~/workspace/partner-pages-concept-2026-12-10/gen_bench8.py`) emits
  this section from `argument_section(p)`; new partner data needs a
  `spend_opener` (or a `leftout_note` override where no spend figure exists).
