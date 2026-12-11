# /for/ Partner Page Standard

Standing rules for every `/for/<group>` partner page (Jeff, 2026-12-11):

- **Contact button:** the close-section button reads **"Send an email"** and is a real
  anchor linking to Jeff: `<a class="reply" href="mailto:jeff@magpielocal.com" style="text-decoration:none;">Send an email</a>`.
  Never "Reply to Jeff's email" or any other wording, and never a non-link span.
  The line above it reads: "Just send an email and it is yours."
- Pages are noindex/nofollow, out of the sitemap, and unlinked.
- The clone sources for new pages are `for/nation.html` and `for/caxton.html`;
  they already carry this standard.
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
