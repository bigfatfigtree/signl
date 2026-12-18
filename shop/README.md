# Magpie Merch — standalone storefront

Built 2026-12-17 on Jeff's order ("design a new one for just magpie and
make it look and feel cool"). **LIVE since 2026-12-17** on Jeff's deploy
order: Drop 001 (Word of Mouth), 8 real products with Jeff's final art,
real Stripe Payment Links for every size, noindex removed. Still not
linked from the main site nav; the shop lives at /shop/.

**Redesigned 2026-12-17 (Jeff: the first design was "too AI looking"):**
white premium layout matched to the main site's system (Manrope, warm
ink, soft shadows, brand gradient as accent only). The marquee scroller
and the dark cinematic dressing are gone. Hero is people wearing the
pieces. Imagery rule, enforced by the order of `images[]` in
products.json: for any product with a back print, the BACK leads the
grid card and the product carousel; every carousel includes Printful
model/lifestyle shots of people wearing the piece (generated from the
real print files via the Printful mockup generator, store 19069310 —
see ~/workspace/merch-drop-3/tools/mockups_model.py). Copy rewritten
as a real shirt company would write it; brand language stays in Jeff's
three terms (talk local, word of mouth, heard around town) and the
creator-gifting line stays verbatim in the hero.

Back end is the shared machinery, same as Extra Medium's merch store:
Printful store 19069310 fulfills, Stripe Payment Links take the money.
This folder is only the shop experience.

## Files

- `index.html` — the shop front: hero, drop grid, how-it-works, footer.
- `product.html` — ONE product page template for every product
  (`product.html?p=<slug>`). There are no per-product HTML files.
- `products.json` — the catalog. Both pages render entirely from it.
- `merch-links.json` — Stripe Payment Links, same pattern as
  xmedium.co's `merch-links.json`: keyed by slug, then by variant.
  Multi-color products key on `"Color / Size"`; single-color products
  key on `"Size"`. Empty string = no link yet (the buy button renders
  its "checkout opens at the drop" state instead of a dead link).
- `shop.css` / `shop.js` — the design system (scoped under `.mshop`)
  and the renderer.
- `img/` — product imagery. Files named `placeholder-*` are Jeff's
  reference directions, seeded only to judge the design. They are NOT
  final art and NOT ours to sell.

## Add a product (no HTML edits)

1. Drop the product photos in `img/` (front/back composite shots like
   the Extra Medium store uses; ~1600px wide JPG is plenty).
2. Add one object to `products` in `products.json`: `slug`, `name`,
   `tagline`, `price`, `garment`, `colors` (name + hex swatch),
   `sizes`, `images` (src + real alt text), `description`, `specs`.
   Set `status: "live"` and drop the `badge` when it is a real product.
3. Add one entry to `merch-links.json` under the same slug with a
   Stripe Payment Link for every variant.
4. Reload the shop. The card, the product page, and the "more from
   the drop" row all appear automatically.

## Go-live checklist (done 2026-12-17, on Jeff's order)

- [x] Final designs replace every `placeholder-*` image and slot.
- [x] Real Stripe Payment Links in `merch-links.json` (46 links, all sizes).
- [x] Prices confirmed in `products.json` ($85 / $65 / $45 / $35 / $30).
- [x] Remove `noindex, nofollow` from both pages.
- [ ] Add "Shop" to the main site nav. (Not done; shop is live at /shop/ only.)
- [x] Push (on Jeff's explicit go).
