# Media Partners page — build note (2026-12-08)

Built on branch `partners-page` in worktree `~/workspace/signl-site-partners`, based on origin/main (9d2bdcdf, which includes the Myrtle Beach commit 4e8a227a). NOT pushed, NOT deployed. Awaiting independent reviewer PASS before shipping.

## What was built

- `partners.html` (new, site root): the media partner story, in the site's native structure (styles-v2.css, shared header/footer, page-scoped `pt-` styles). Sections:
  1. Hero: "One media partner per market. That partner owns the market." Photo: existing asset `assets/photos/business-owner-cafe-laptop-check.jpg` (verified on disk and visually). Primary CTA is the blue-to-green gradient button (page-scoped `.pt-btn`, the only gradient element besides the logo); contact route mirrors the site standard: mailto hello@magpielocal.com.
  2. Clarity block ("The prices on this site are not content rates."): three cards covering what a business pays ($199/$349/$699 subscriptions), what creators charge (their own listed rates, keep 97%), and where the partner fits (never a creator, never sells content on the platform).
  3. How it works: three plain steps. Magpie builds/runs platform + roster; partner's team offers Magpie to its advertisers; all market revenue runs through the partnership, partner takes the majority share. No split numbers, no creator counts anywhere on the page.
  4. Two ways it pays: new product for current advertisers; door opener for businesses not yet advertising (affordable subscription as an easier first yes, some grow into bigger media packages). Revenue potential phrased as illustrative only ("hundreds of thousands in year one" in a mid-size market, "not a guarantee").
  5. Why now: UK AA/WARC Expenditure Report figures, verified 2026-12-08 against the AA/WARC release coverage: social media £11.5bn in 2025 (+21.0% YoY); regional news brands £411.9m in 2025 (−6.0% YoY). Source cited on the page. No US figure used.
  6. Multi-market note: groups can roll out market by market; no partner or prospect named anywhere.
  7. Close: "Get the full detail in writing." Email CTA only. No call language anywhere on the page.
- Footer wiring: "Media Partners" link added to the Platform column of the footer in `index.html`, `businesses.html`, `creators.html`, and `partners.html` itself.
- `sitemap.xml`: partners.html added after about.html, lastmod 2026-12-08.
- `llms.txt`: partners.html added to the Pages list after For Businesses, with a plain-language description of the partnership and the pricing clarification.

## Rules held

- Hero videos on businesses.html / creators.html untouched (only a footer line changed in each).
- No creator counts, no partner split numbers, no partner/prospect names, no call push, US spelling, no em dashes in copy.
- Every referenced asset in partners.html checked on disk (44 refs, none missing).

## QA performed (builder self-check; independent review still owed)

- Playwright render of partners.html at 1280px and 390px: no horizontal overflow, H1 and stat figures (£11.5bn / £411.9m) asserted in the DOM, all images loaded (complete && naturalWidth > 0 after scroll), mobile menu exercised open with all links present. Screenshots read visually: hero, clarity cards, steps, stat cards, close, and footer all render as designed.
