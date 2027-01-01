/* Magpie Shop — storefront renderer.
   Both shop pages are rendered from products.json; checkout URLs come
   from merch-links.json (same pattern as Extra Medium's merch store).
   Image order in products.json is the display order everywhere: for
   products with a back print, the back is images[0] and leads the grid
   card and the product carousel. Adding a product = one object in
   products.json + one entry in merch-links.json + images in img/. */
(function () {
  "use strict";
  var money = function (n) { return "$" + n; };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var getJSON = function (url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.json();
    });
  };
  var variantKey = function (product, color, size) {
    /* Mirrors merch-links.json: multi-color products key on
       "Color / Size", single-color products on "Size". */
    return product.colors.length > 1 ? color + " / " + size : size;
  };

  function cardHTML(p) {
    var meta = [p.garment, p.colors.map(function (c) { return c.name; }).join(" / "),
      p.sizes[0] + "\u2013" + p.sizes[p.sizes.length - 1]].join(" \u00B7 ");
    return '<a class="pcard" href="product.html?p=' + encodeURIComponent(p.slug) + '">' +
      '<div class="imgw"><img src="' + esc(p.images[0].src) + '" alt="' + esc(p.images[0].alt) + '" loading="lazy"></div>' +
      '<div class="pcard-b"><h3>' + esc(p.name) + "</h3>" +
      '<p class="tag">' + esc(p.tagline) + "</p>" +
      '<p class="meta">' + esc(meta) + "</p>" +
      '<div class="pcard-row"><span class="pcard-price">' + money(p.price) + "</span>" +
      '<span class="pcard-go">View \u2192</span></div></div></a>';
  }

  function renderGrid(el, products, skipSlug) {
    var list = products.filter(function (p) { return p.slug !== skipSlug; });
    el.innerHTML = list.map(cardHTML).join("");
    var count = document.querySelector("[data-drop-count]");
    if (count && !skipSlug) {
      count.textContent = list.length + (list.length === 1 ? " piece" : " pieces");
    }
  }

  function initShop(catalog) {
    var grid = document.getElementById("pgrid");
    if (grid) renderGrid(grid, catalog.products, null);
  }

  function initProduct(catalog, links) {
    var slug = new URLSearchParams(location.search).get("p");
    var root = document.getElementById("pdetail");
    var p = null;
    catalog.products.forEach(function (x) { if (x.slug === slug) p = x; });
    if (!p) {
      root.innerHTML = '<p class="pdesc" style="color:var(--ink2)">That piece is not in this drop. <a href="index.html" style="text-decoration:underline">Back to the shop \u2192</a></p>';
      return;
    }
    document.title = p.name + " \u2014 Magpie Shop";

    var state = { color: p.colors[0].name, size: null };
    var linkFor = function () {
      var entry = links[p.slug] || {};
      return entry[variantKey(p, state.color, state.size)] || "";
    };

    var thumbs = p.images.map(function (im, i) {
      return '<img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" data-thumb="' + i + '"' + (i === 0 ? ' class="on"' : "") + ">";
    }).join("");

    root.innerHTML =
      '<div class="pgal"><div class="pstage"><img class="pmain" id="pmain" src="' + esc(p.images[0].src) + '" alt="' + esc(p.images[0].alt) + '">' +
      (p.images.length > 1 ? '<button type="button" class="parrow prev" id="pPrev" aria-label="Previous photo">\u2039</button>' +
        '<button type="button" class="parrow next" id="pNext" aria-label="Next photo">\u203A</button>' +
        '<span class="pcount" id="pCount">1 / ' + p.images.length + "</span>" : "") +
      "</div>" +
      (p.images.length > 1 ? '<div class="pthumbs">' + thumbs + "</div>" : "") + "</div>" +
      '<div class="pbuy">' +
      '<p class="eyebrow">Drop ' + esc(catalog.drop.id) + " \u2014 " + esc(catalog.drop.name) + "</p>" +
      "<h1>" + esc(p.name) + "</h1>" +
      '<p class="ptag">' + esc(p.tagline) + "</p>" +
      '<p class="pprice">' + money(p.price) + "</p>" +
      '<p class="pdesc">' + esc(p.description) + "</p>" +
      '<div class="buybox">' +
      '<p class="opt-label">Color <output id="colorOut">' + esc(state.color) + "</output></p>" +
      '<div class="colors" id="colors">' + p.colors.map(function (c, i) {
        return '<button type="button" class="color-chip" data-color="' + esc(c.name) + '" aria-pressed="' + (i === 0) + '">' +
          '<span class="sw" style="background:' + esc(c.hex) + '"></span>' + esc(c.name) + "</button>";
      }).join("") + "</div>" +
      '<p class="opt-label" style="margin-top:22px">Size <output id="sizeOut">Pick a size</output></p>' +
      '<div class="sizes" id="sizes">' + p.sizes.map(function (s) {
        return '<button type="button" class="size-btn" data-size="' + esc(s) + '" aria-pressed="false">' + esc(s) + "</button>";
      }).join("") + "</div>" +
      '<a class="buy-btn off" id="buyBtn" aria-disabled="true">Select a size</a>' +
      '<p class="buy-note" id="buyNote"></p>' +
      "</div>" +
      '<p class="shipnote">Printed to order, then shipped straight from the printer. The price includes US shipping \u2014 no surprises at checkout. Secure checkout by Stripe.</p>' +
      '<ul class="specs">' + p.specs.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" +
      "</div>";

    var buyBtn = document.getElementById("buyBtn");
    var buyNote = document.getElementById("buyNote");
    var sizeOut = document.getElementById("sizeOut");

    function refreshBuy() {
      if (!state.size) {
        buyBtn.textContent = "Select a size";
        buyBtn.classList.add("off");
        buyBtn.removeAttribute("href");
        buyNote.textContent = "";
        return;
      }
      sizeOut.textContent = state.size;
      var url = linkFor();
      if (url) {
        buyBtn.textContent = "Buy \u2014 " + money(p.price);
        buyBtn.classList.remove("off");
        buyBtn.setAttribute("href", url);
        buyBtn.removeAttribute("aria-disabled");
        buyNote.textContent = state.color + " \u00B7 " + state.size + " \u00B7 checkout by Stripe";
      } else {
        buyBtn.textContent = "Checkout unavailable for this size";
        buyBtn.classList.add("off");
        buyBtn.removeAttribute("href");
        buyBtn.setAttribute("aria-disabled", "true");
        buyNote.textContent = "That size is not available right now.";
      }
    }

    document.getElementById("colors").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-color]");
      if (!btn) return;
      state.color = btn.getAttribute("data-color");
      document.getElementById("colorOut").textContent = state.color;
      this.querySelectorAll(".color-chip").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      refreshBuy();
    });
    document.getElementById("sizes").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-size]");
      if (!btn) return;
      state.size = btn.getAttribute("data-size");
      this.querySelectorAll(".size-btn").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      refreshBuy();
    });

    /* Carousel: images[0] (the back, when there is one) shows first;
       thumbs and arrows step through in products.json order. */
    var main = document.getElementById("pmain");
    var count = document.getElementById("pCount");
    var idx = 0;
    function show(i) {
      idx = (i + p.images.length) % p.images.length;
      main.src = p.images[idx].src;
      main.alt = p.images[idx].alt;
      if (count) count.textContent = (idx + 1) + " / " + p.images.length;
      root.querySelectorAll("[data-thumb]").forEach(function (x) {
        x.classList.toggle("on", Number(x.getAttribute("data-thumb")) === idx);
      });
    }
    root.addEventListener("click", function (e) {
      var t = e.target.closest("[data-thumb]");
      if (t) { show(Number(t.getAttribute("data-thumb"))); return; }
      if (e.target.closest("#pPrev")) show(idx - 1);
      if (e.target.closest("#pNext")) show(idx + 1);
    });
    refreshBuy();

    var more = document.getElementById("moreGrid");
    if (more) renderGrid(more, catalog.products, p.slug);
  }

  getJSON("products.json").then(function (catalog) {
    if (document.getElementById("pgrid")) initShop(catalog);
    if (document.getElementById("pdetail")) {
      getJSON("merch-links.json").then(function (links) { initProduct(catalog, links); });
    }
  }).catch(function (err) {
    if (window.console) console.error("Magpie shop failed to load catalog:", err);
  });
})();
