(() => {
  "use strict";

  const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.38-1.4a10 10 0 0 0 4.66 1.18h.01c5.46 0 9.89-4.4 9.89-9.84C21.94 6.4 17.5 2 12.04 2zm5.76 14.16c-.24.68-1.4 1.3-1.94 1.34-.5.04-1.12.06-1.8-.11-.42-.11-.95-.31-1.64-.6-2.89-1.25-4.77-4.16-4.92-4.35-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.32.02.51-.1.2-.14.32-.28.49-.14.17-.3.38-.42.51-.14.14-.29.29-.12.56.16.28.73 1.2 1.56 1.94 1.08.96 1.98 1.26 2.26 1.4.28.14.44.12.6-.07.17-.2.7-.81.88-1.09.19-.28.37-.23.62-.14.26.1 1.63.77 1.91.91.28.14.47.21.54.32.07.12.07.68-.17 1.36z"/></svg>';

  const state = {
    config: null,
    products: [],
    qty: {},
    activePair: 0,
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function digitsOnly(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function formatPrice(prix, devise) {
    const n = Number(prix);
    const formatted = Number.isFinite(n)
      ? String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ")
      : String(prix ?? "");
    return `${formatted} ${devise || ""}`.trim();
  }

  function escapeText(value) {
    return String(value ?? "");
  }

  function pictureEl(photo, opts = {}) {
    const picture = document.createElement("picture");
    if (!photo) return picture;

    if (typeof photo === "string") {
      const img = document.createElement("img");
      img.src = photo;
      img.alt = opts.alt || "";
      if (opts.lazy) img.loading = "lazy";
      if (opts.eager) {
        img.loading = "eager";
        img.fetchPriority = "high";
      }
      img.decoding = "async";
      if (opts.width) img.width = opts.width;
      if (opts.height) img.height = opts.height;
      picture.appendChild(img);
      return picture;
    }

    const widths = Array.isArray(photo.widths) && photo.widths.length ? photo.widths : [];
    const base = photo.base;
    const fallbackW = widths[widths.length - 1];
    const sizes = opts.sizes || "(max-width: 760px) 92vw, 480px";

    if (base && widths.length) {
      const avif = document.createElement("source");
      avif.type = "image/avif";
      avif.srcset = widths.map((w) => `${base}-${w}.avif ${w}w`).join(", ");
      avif.sizes = sizes;
      picture.appendChild(avif);

      const webp = document.createElement("source");
      webp.type = "image/webp";
      webp.srcset = widths.map((w) => `${base}-${w}.webp ${w}w`).join(", ");
      webp.sizes = sizes;
      picture.appendChild(webp);
    }

    const img = document.createElement("img");
    if (base && fallbackW) {
      img.src = `${base}-${fallbackW}.jpg`;
      img.srcset = widths.map((w) => `${base}-${w}.jpg ${w}w`).join(", ");
      img.sizes = sizes;
    } else if (photo.src) {
      img.src = photo.src;
    }
    img.alt = photo.alt || opts.alt || "";
    img.width = photo.largeur || opts.width || fallbackW || 600;
    img.height = photo.hauteur || opts.height || 600;
    img.decoding = "async";
    if (opts.lazy) img.loading = "lazy";
    if (opts.eager) {
      img.loading = "eager";
      img.fetchPriority = "high";
    }
    picture.appendChild(img);
    return picture;
  }

  function waUrl(product, qty) {
    const cfg = state.config;
    const phone = digitsOnly(cfg.whatsapp.numero);
    const quantite = qty == null || qty === "" ? cfg.whatsapp.quantiteParDefaut : String(qty);
    const prix = formatPrice(product.prix, product.devise);
    const text = String(cfg.whatsapp.messageModele || "")
      .split("{nom}").join(product.nom || "")
      .split("{prix}").join(prix)
      .split("{quantite}").join(quantite)
      .split("{ville}").join(cfg.whatsapp.villeParDefaut || "…");
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  function activeProducts() {
    return state.products.filter((p) => p && p.actif !== false);
  }

  function productQty(id) {
    return state.qty[id] || 1;
  }

  function setText(sel, value) {
    if (value == null) return;
    $$(sel).forEach((el) => {
      el.textContent = value;
    });
  }

  function applyConfig() {
    const c = state.config;
    const t = c.textes || {};
    document.title = c.titrePage || `${c.marque} ${c.signature}`.trim();
    const desc = document.querySelector('meta[name="description"]');
    if (desc && c.descriptionPage) desc.setAttribute("content", c.descriptionPage);

    setText("[data-brand]", c.marque);
    setText("[data-signature]", c.signature);
    setText("[data-accroche]", c.accroche);
    setText("[data-galerie-titre]", t.galerieTitre);
    setText("[data-commander-titre]", t.commanderTitre);
    setText("[data-commander-texte]", t.commanderTexte);
    setText("[data-phone]", c.whatsapp.affichage);
    setText("[data-precautions-titre]", t.precautionsTitre);
    setText("[data-precautions-texte]", t.precautionsTexte);
    setText("[data-fabricant]", t.fabricant);
    setText("[data-avant-titre]", t.avantApresTitre);
    setText("[data-avant-intro]", t.avantApresIntro);
    setText("[data-produits-titre]", t.produitsTitre);
    $$("[data-cta-label]").forEach((el) => {
      el.textContent = t.boutonCommander || "Commander sur WhatsApp";
    });
  }

  function qtyControl(productId) {
    const wrap = document.createElement("div");
    wrap.className = "qty-block";
    const label = document.createElement("p");
    label.className = "qty-label";
    label.textContent = state.config.textes.quantiteLabel || "Quantité";
    const qty = document.createElement("div");
    qty.className = "qty";
    qty.setAttribute("role", "group");
    qty.setAttribute("aria-label", "Quantité");

    const minus = document.createElement("button");
    minus.type = "button";
    minus.setAttribute("aria-label", "Diminuer la quantité");
    minus.textContent = "−";

    const output = document.createElement("output");
    output.dataset.qtyProduct = productId;
    output.value = String(productQty(productId));
    output.textContent = String(productQty(productId));

    const plus = document.createElement("button");
    plus.type = "button";
    plus.setAttribute("aria-label", "Augmenter la quantité");
    plus.textContent = "+";

    const sync = () => {
      syncQtyDisplays(productId);
      refreshLinks();
    };
    minus.addEventListener("click", () => {
      state.qty[productId] = Math.max(1, productQty(productId) - 1);
      sync();
    });
    plus.addEventListener("click", () => {
      state.qty[productId] = Math.min(20, productQty(productId) + 1);
      sync();
    });

    qty.append(minus, output, plus);
    wrap.append(label, qty);
    return wrap;
  }

  function ctaLink(product, extraClass) {
    const a = document.createElement("a");
    a.className = `cta ${extraClass || ""}`.trim();
    a.href = waUrl(product, productQty(product.id));
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.dataset.waProduct = product.id;
    a.innerHTML = `${WA_ICON}<span data-cta-label></span>`;
    a.querySelector("[data-cta-label]").textContent =
      state.config.textes.boutonCommander || "Commander sur WhatsApp";
    return a;
  }

  function renderHero(product) {
    if (!product) return;
    const title = $("[data-hero-title]");
    if (title) {
      const parts = String(product.nom || "").trim().split(/\s+/);
      title.replaceChildren();
      parts.forEach((part, i) => {
        if (i) title.appendChild(document.createElement("br"));
        title.appendChild(document.createTextNode(part));
      });
    }
    setText("[data-signature]", product.sousTitre || state.config.signature);
    setText("[data-accroche]", product.description || state.config.accroche);
    setText("[data-hero-price]", formatPrice(product.prix, product.devise));

    const visual = $("#hero-photo");
    if (visual) {
      visual.replaceChildren(
        pictureEl(product.photoPrincipale, {
          eager: true,
          sizes: "(max-width: 760px) 92vw, 480px",
        })
      );
    }

    const actions = $("#hero-actions");
    if (actions) {
      actions.replaceChildren(qtyControl(product.id), ctaLink(product));
    }
  }

  function renderProducts() {
    const grid = $("#product-grid");
    if (!grid) return;
    grid.replaceChildren();
    activeProducts().forEach((product) => {
      const card = document.createElement("article");
      card.className = "product-card glass reveal";
      card.dataset.productId = product.id;

      const figure = document.createElement("figure");
      figure.appendChild(
        pictureEl(product.photoPrincipale, {
          lazy: true,
          sizes: "(max-width: 760px) 92vw, 420px",
        })
      );

      const body = document.createElement("div");
      if (product.badge) {
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = product.badge;
        body.appendChild(badge);
      }
      const h3 = document.createElement("h3");
      h3.textContent = product.nom || "";
      body.appendChild(h3);
      if (product.sousTitre) {
        const sub = document.createElement("p");
        sub.className = "product-sub";
        sub.textContent = product.sousTitre;
        body.appendChild(sub);
      }
      const price = document.createElement("p");
      price.className = "price";
      price.textContent = formatPrice(product.prix, product.devise);
      body.appendChild(price);
      if (product.description) {
        const desc = document.createElement("p");
        desc.className = "product-desc";
        desc.textContent = product.description;
        body.appendChild(desc);
      }
      const actions = document.createElement("div");
      actions.className = "card-actions";
      actions.append(qtyControl(product.id), ctaLink(product));
      body.appendChild(actions);

      card.append(figure, body);
      grid.appendChild(card);
    });
  }

  function pairsForDisplay() {
    const pairs = [];
    activeProducts().forEach((product) => {
      (product.avantApres || []).forEach((pair, index) => {
        if (pair && pair.avant && pair.apres) {
          pairs.push({ product, pair, index });
        }
      });
    });
    return pairs;
  }

  function renderComparator() {
    const mount = $("#ba-mount");
    if (!mount) return;
    mount.replaceChildren();
    const pairs = pairsForDisplay();

    if (!pairs.length) {
      const box = document.createElement("div");
      box.className = "ba-placeholder";
      box.innerHTML =
        "<strong>Emplacement avant / après</strong><p>Aucune paire de photos n’est renseignée pour le moment. Le propriétaire peut ajouter ses propres photos avant et après dans <code>data/produits.json</code>. Aucune image n’a été inventée pour remplir cet emplacement.</p>";
      mount.appendChild(box);
      return;
    }

    if (state.activePair >= pairs.length) state.activePair = 0;

    if (pairs.length > 1) {
      const toolbar = document.createElement("div");
      toolbar.className = "ba-carousel";
      const prev = document.createElement("button");
      prev.type = "button";
      prev.className = "ba-nav ba-nav-prev";
      prev.setAttribute("aria-label", state.config.textes.pairePrecedente || "Paire précédente");
      prev.textContent = "‹";
      const status = document.createElement("p");
      status.className = "ba-status";
      status.setAttribute("aria-live", "polite");
      status.textContent = `Paire ${state.activePair + 1} / ${pairs.length}`;
      const next = document.createElement("button");
      next.type = "button";
      next.className = "ba-nav";
      next.setAttribute("aria-label", state.config.textes.paireSuivante || "Paire suivante");
      next.textContent = "›";
      const go = (delta, focusClass) => {
        state.activePair = (state.activePair + delta + pairs.length) % pairs.length;
        renderComparator();
        const again = $(`#ba-mount .${focusClass}`);
        if (again) again.focus({ preventScroll: true });
      };
      prev.addEventListener("click", () => go(-1, "ba-nav-prev"));
      next.addEventListener("click", () => go(1, "ba-nav-next"));
      next.classList.add("ba-nav-next");
      toolbar.append(prev, status, next);
      mount.appendChild(toolbar);
    }

    const current = pairs[Math.min(state.activePair, pairs.length - 1)];
    const intro = $("[data-avant-intro]");
    if (intro) {
      const cote = current.pair.affichage === "cote";
      intro.textContent = cote
        ? state.config.textes.avantApresIntroCote || "Comparez les photos avant et après."
        : state.config.textes.avantApresIntro || "Faites glisser le curseur pour comparer les photos avant et après.";
    }

    if (current.pair.affichage === "cote") {
      mount.appendChild(renderCotePair(current.pair));
      return;
    }

    const ba = document.createElement("div");
    ba.className = "ba";
    ba.dataset.ba = "true";
    const hinted = photoSize(current.pair.apres) || photoSize(current.pair.avant);
    if (hinted) ba.style.setProperty("--ba-ratio", `${hinted.w} / ${hinted.h}`);

    const afterPic = pictureEl(current.pair.apres, {
      lazy: state.activePair !== 0,
      sizes: "(max-width: 760px) 92vw, 540px",
    });
    const afterImg = afterPic.querySelector("img");
    ba.appendChild(afterPic);

    const wrap = document.createElement("div");
    wrap.className = "ba-avant-wrap";
    const beforePic = pictureEl(current.pair.avant, {
      lazy: state.activePair !== 0,
      sizes: "(max-width: 760px) 92vw, 540px",
    });
    wrap.appendChild(beforePic);
    ba.appendChild(wrap);

    const handle = document.createElement("div");
    handle.className = "ba-handle";
    handle.tabIndex = 0;
    handle.setAttribute("role", "slider");
    handle.setAttribute("aria-label", "Comparer les photos avant et après");
    handle.setAttribute("aria-valuemin", "0");
    handle.setAttribute("aria-valuemax", "100");
    handle.setAttribute("aria-valuenow", "50");
    handle.setAttribute("aria-valuetext", "50 % avant");
    const knob = document.createElement("span");
    knob.className = "ba-knob";
    knob.setAttribute("aria-hidden", "true");
    handle.appendChild(knob);
    ba.appendChild(handle);

    const labA = document.createElement("span");
    labA.className = "ba-label ba-label-avant";
    labA.textContent = state.config.textes.avantLabel || "Avant";
    const labB = document.createElement("span");
    labB.className = "ba-label ba-label-apres";
    labB.textContent = state.config.textes.apresLabel || "Après";
    ba.append(labA, labB);
    mount.appendChild(ba);

    bindComparator(ba, wrap, handle, beforePic.querySelector("img"), afterImg);
    applyNaturalRatio(ba, afterImg || beforePic.querySelector("img"));
  }

  function renderCotePair(pair) {
    const avantLabel = state.config.textes.avantLabel || "Avant";
    const apresLabel = state.config.textes.apresLabel || "Après";
    const mobile = window.matchMedia("(max-width: 759px)").matches;
    const wrap = document.createElement("div");
    wrap.className = "ba-cote";
    const sizes = mobile ? "92vw" : "(max-width: 1100px) 42vw, 320px";

    if (!mobile) {
      const grid = document.createElement("div");
      grid.className = "ba-cote-grid";
      grid.append(
        coteCard(pair.avant, avantLabel, "avant", sizes),
        coteCard(pair.apres, apresLabel, "apres", sizes)
      );
      wrap.appendChild(grid);
      return wrap;
    }

    const fondu = document.createElement("div");
    fondu.className = "ba-fondu";
    const stage = document.createElement("div");
    stage.className = "ba-fondu-stage";
    const avantPic = pictureEl(pair.avant, { sizes });
    avantPic.classList.add("ba-fondu-avant");
    const apresPic = pictureEl(pair.apres, { lazy: true, sizes });
    apresPic.classList.add("ba-fondu-apres");
    stage.append(avantPic, apresPic);

    const labA = document.createElement("span");
    labA.className = "ba-label ba-label-avant";
    labA.textContent = avantLabel;
    const labB = document.createElement("span");
    labB.className = "ba-label ba-label-apres";
    labB.textContent = apresLabel;
    stage.append(labA, labB);

    const sw = document.createElement("div");
    sw.className = "ba-fondu-switch";
    sw.setAttribute("role", "group");
    sw.setAttribute("aria-label", "Comparer avant et après");
    const btnA = document.createElement("button");
    btnA.type = "button";
    btnA.textContent = avantLabel;
    btnA.setAttribute("aria-pressed", "true");
    const btnB = document.createElement("button");
    btnB.type = "button";
    btnB.textContent = apresLabel;
    btnB.setAttribute("aria-pressed", "false");
    const show = (side) => {
      const apres = side === "apres";
      fondu.classList.toggle("is-apres", apres);
      btnA.setAttribute("aria-pressed", apres ? "false" : "true");
      btnB.setAttribute("aria-pressed", apres ? "true" : "false");
    };
    btnA.addEventListener("click", () => show("avant"));
    btnB.addEventListener("click", () => show("apres"));
    stage.addEventListener("click", () => {
      show(fondu.classList.contains("is-apres") ? "avant" : "apres");
    });
    sw.append(btnA, btnB);
    fondu.append(stage, sw);
    wrap.appendChild(fondu);
    return wrap;
  }

  function coteCard(photo, label, side, sizes) {
    const figure = document.createElement("figure");
    figure.className = "ba-cote-card";
    figure.appendChild(pictureEl(photo, { lazy: true, sizes }));
    const lab = document.createElement("figcaption");
    lab.className = `ba-label ba-label-${side}`;
    lab.textContent = label;
    figure.appendChild(lab);
    return figure;
  }

  function photoSize(photo) {
    if (!photo || typeof photo === "string") return null;
    const w = Number(photo.largeur);
    const h = Number(photo.hauteur);
    if (w > 0 && h > 0) return { w, h };
    return null;
  }

  function applyNaturalRatio(ba, img) {
    if (!img) return;
    const set = () => {
      const src = img.currentSrc || img.src;
      if (!src) return;
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 0 && probe.naturalHeight > 0) {
          ba.style.setProperty("--ba-ratio", `${probe.naturalWidth} / ${probe.naturalHeight}`);
        }
      };
      probe.src = src;
    };
    if (img.complete && (img.currentSrc || img.src)) set();
    else img.addEventListener("load", set, { once: true });
  }

  let comparatorResize = null;

  function bindComparator(ba, wrap, handle, beforeImg) {
    let value = 50;

    const syncWidth = () => {
      ba.style.setProperty("--ba-width", `${ba.clientWidth}px`);
      if (beforeImg) beforeImg.style.width = `${ba.clientWidth}px`;
    };

    const setValue = (next) => {
      value = Math.max(0, Math.min(100, next));
      wrap.style.width = `${value}%`;
      handle.style.left = `${value}%`;
      handle.setAttribute("aria-valuenow", String(Math.round(value)));
      handle.setAttribute("aria-valuetext", `${Math.round(value)} % avant`);
    };

    const fromEvent = (event) => {
      const rect = ba.getBoundingClientRect();
      const x = event.clientX - rect.left;
      setValue((x / rect.width) * 100);
    };

    let dragging = false;
    ba.addEventListener("pointerdown", (event) => {
      dragging = true;
      ba.setPointerCapture(event.pointerId);
      fromEvent(event);
      handle.focus({ preventScroll: true });
    });
    ba.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      fromEvent(event);
    });
    const stop = () => {
      dragging = false;
    };
    ba.addEventListener("pointerup", stop);
    ba.addEventListener("pointercancel", stop);

    handle.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 10 : 4;
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        setValue(value - step);
      } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        setValue(value + step);
      } else if (event.key === "Home") {
        event.preventDefault();
        setValue(0);
      } else if (event.key === "End") {
        event.preventDefault();
        setValue(100);
      }
    });

    syncWidth();
    setValue(50);
    if (comparatorResize) window.removeEventListener("resize", comparatorResize);
    comparatorResize = syncWidth;
    window.addEventListener("resize", comparatorResize);
    if (beforeImg) beforeImg.addEventListener("load", syncWidth);
  }

  function renderGallery() {
    const grid = $("#gallery");
    if (!grid) return;
    const items = state.config.galerie || [];
    grid.replaceChildren();
    items.forEach((item) => {
      const figure = document.createElement("figure");
      figure.appendChild(
        pictureEl(item, {
          lazy: true,
          sizes: "(max-width: 760px) 46vw, 340px",
        })
      );
      grid.appendChild(figure);
    });
  }

  function syncQtyDisplays(productId) {
    $$("[data-qty-product]").forEach((el) => {
      if (el.dataset.qtyProduct !== productId) return;
      el.value = String(productQty(productId));
      el.textContent = String(productQty(productId));
    });
  }

  function refreshLinks() {
    const products = activeProducts();
    const first = products[0];
    $$("[data-wa-product]").forEach((link) => {
      const product = products.find((p) => p.id === link.dataset.waProduct) || first;
      if (!product) return;
      link.href = waUrl(product, productQty(product.id));
    });
    const float = $("#wa-float");
    const order = $("#wa-order");
    if (first) {
      if (float) float.href = waUrl(first, productQty(first.id));
      if (order) order.href = waUrl(first, productQty(first.id));
    }
  }

  function bindStaticLinks() {
    const first = activeProducts()[0];
    if (!first) return;
    ["#wa-float", "#wa-order", "#wa-hero-fallback"].forEach((sel) => {
      const el = $(sel);
      if (!el) return;
      el.dataset.waProduct = first.id;
      el.href = waUrl(first, productQty(first.id));
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    });
  }

  function initFloatVisibility() {
    const float = $("#wa-float");
    if (!float || !("IntersectionObserver" in window)) return;
    const targets = $$("a.cta").filter((el) => el !== float);
    if (!targets.length) return;
    const visible = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        float.classList.toggle("is-away", visible.size > 0);
      },
      { threshold: 0.01 }
    );
    targets.forEach((el) => io.observe(el));
  }

  function initReveal() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = $$(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    nodes.forEach((n) => io.observe(n));
  }

  function initCursor() {
    const glow = $(".cursor-glow");
    if (!glow) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    window.addEventListener(
      "pointermove",
      (event) => {
        glow.style.left = `${event.clientX}px`;
        glow.style.top = `${event.clientY}px`;
        glow.classList.add("is-on");
      },
      { passive: true }
    );
  }

  function initCanvas() {
    const canvas = $("#fx");
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let raf = 0;
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    const count = mobile ? 22 : 42;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const spawn = () => {
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.28 - 0.05,
        a: Math.random() * 0.45 + 0.15,
        hue: Math.random() > 0.7 ? 38 : 330,
      }));
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -4) p.y = height + 4;
        if (p.x < -4) p.x = width + 4;
        if (p.x > width + 4) p.x = -4;
        ctx.beginPath();
        ctx.fillStyle = `hsla(${p.hue}, 90%, 72%, ${p.a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    };

    resize();
    spawn();
    tick();
    window.addEventListener("resize", () => {
      resize();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else tick();
    });
  }

  async function loadJson(path) {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error(`Impossible de charger ${path}`);
    return res.json();
  }

  async function boot() {
    try {
      const [config, catalog] = await Promise.all([
        loadJson("data/config.json"),
        loadJson("data/produits.json"),
      ]);
      state.config = config;
      state.products = Array.isArray(catalog.produits) ? catalog.produits : [];
      activeProducts().forEach((p) => {
        state.qty[p.id] = 1;
      });
      applyConfig();
      const first = activeProducts()[0];
      renderHero(first);
      renderProducts();
      renderComparator();
      renderGallery();
      bindStaticLinks();
      refreshLinks();
      initFloatVisibility();
      initReveal();
      const coteMq = window.matchMedia("(max-width: 759px)");
      const onCoteMq = () => renderComparator();
      if (coteMq.addEventListener) coteMq.addEventListener("change", onCoteMq);
      else coteMq.addListener(onCoteMq);
    } catch (err) {
      console.error(err);
      initReveal();
    }
    initCursor();
    initCanvas();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
