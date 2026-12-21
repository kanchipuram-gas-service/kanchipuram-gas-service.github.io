(() => {
  "use strict";

  const STORAGE_KEY = "kgs_quote_inquiries_v1";
  const MAX_COMPARE = 3;

  const PRODUCTS = [
    {
      id: "kgs-frame-pro",
      name: "Heavy-Duty Commercial Frame Stove",
      category: "commercial-frame",
      categoryLabel: "Commercial Frame",
      featured: true,
      image: "images/commercial-frame-rocket-stove.png",
      alt: "Heavy-duty square-framed commercial Kanchipuram rocket stove with burning flame and vessel stand",
      summary:
        "Welded square-tube frame built to hold large commercial catering vessels and stockpots with steady air intake and concentrated upward flame.",
      body: "Thick-gauge Mild Steel",
      fuel: "Wood / Biomass / Liquid Feed",
      mount: "4-Leg Heavy Vessel Stand",
      useCase: "Hotels, marriage halls & catering kitchens",
      customizable: "Yes — vessel ring & frame height",
      moqLabel: "1+ units · Bulk pricing at 10+",
    },
    {
      id: "kgs-side-feed",
      name: "Side-Feed Biomass Rocket Stove",
      category: "side-feed",
      categoryLabel: "Side-Feed Biomass",
      featured: false,
      image: "images/side-feed-biomass-rocket-stove.png",
      alt: "Black steel side-feed Kanchipuram rocket stove with angled fuel chamber and active flame",
      summary:
        "Insulated combustion chamber with an extended horizontal feed chute for continuous wood-stick or biomass feeding and low smoke output.",
      body: "Coated Carbon Steel",
      fuel: "Firewood / Dry Biomass",
      mount: "Compact Tabletop / Floor Base",
      useCase: "Tea stalls, roadside kitchens & export supply",
      customizable: "Yes — feed chute length & diameter",
      moqLabel: "5+ units · Bulk pricing at 20+",
    },
    {
      id: "kgs-dual-handle",
      name: "Compact Cylindrical Burner (Twin Handle)",
      category: "liquid-fuel",
      categoryLabel: "Liquid-Fuel Burner",
      featured: false,
      image: "images/twin-handle-cylindrical-burner.png",
      alt: "Portable cylindrical black steel rocket stove with twin side handles and intense flame",
      summary:
        "Portable thick-walled cylinder stove fitted with welded T-bar handles for quick repositioning in outdoor catering and food stalls.",
      body: "Heavy Seamless Steel",
      fuel: "Oil / Liquid Fuel / Biomass",
      mount: "Flat Cylindrical Base",
      useCase: "Outdoor catering & mobile food prep",
      customizable: "Yes — chamber bore & handle finish",
      moqLabel: "5+ units · Bulk pricing at 15+",
    },
    {
      id: "kgs-tall-tower",
      name: "Vertical High-Output Industrial Burner",
      category: "liquid-fuel",
      categoryLabel: "Liquid-Fuel Burner",
      featured: false,
      image: "images/vertical-industrial-burner.png",
      alt: "Tall vertical industrial rocket stove burner cylinder with brass-finished handles and dual feed pipes",
      summary:
        "Extended vertical combustion body with dual side piping and brass-finished grip handles for sustained high-heat processing tasks.",
      body: "Industrial Steel + Brass Fittings",
      fuel: "Waste Oil / Liquid Fuel",
      mount: "Floor-Standing Cylinder",
      useCase: "Food processing units & small workshops",
      customizable: "Yes — pipe inlet & air control valve",
      moqLabel: "2+ units · Bulk pricing at 10+",
    },
    {
      id: "kgs-compact-oil",
      name: "Compact Oil & Multi-Fuel Stove",
      category: "side-feed",
      categoryLabel: "Side-Feed Biomass",
      featured: false,
      image: "images/compact-multi-fuel-stove.png",
      alt: "Compact cylindrical multi-fuel Kanchipuram rocket stove burning beside a reference fuel bottle",
      summary:
        "Space-saving high-flame burner sized for steady daily boiling and frying, shown next to a standard 1L bottle for real-world footprint.",
      body: "Powder-Coated Steel Shell",
      fuel: "Multi-Fuel / Biomass Oil",
      mount: "Compact Floor / Stand Ready",
      useCase: "Small restaurants, bakeries & wholesale resale",
      customizable: "Yes — pot stand add-on available",
      moqLabel: "5+ units · Bulk pricing at 25+",
    },
  ];

  const PRODUCT_GRID = document.getElementById("productGrid");
  const EMPTY_RESULTS = document.getElementById("emptyResults");
  const RESET_FILTERS_BTN = document.getElementById("resetFiltersBtn");
  const FILTER_BAR = document.getElementById("filterBar");
  const SEARCH_INPUT = document.getElementById("productSearch");
  const COMPARE_STRIP = document.getElementById("compareStrip");
  const COMPARE_COUNT_TEXT = document.getElementById("compareCountText");
  const OPEN_COMPARE_BTN = document.getElementById("openCompareBtn");
  const CLEAR_COMPARE_BTN = document.getElementById("clearCompareBtn");
  const COMPARE_MODAL = document.getElementById("compareModal");
  const COMPARE_CLOSE = document.getElementById("compareClose");
  const COMPARE_TABLE = document.getElementById("compareTable");
  const MODAL = document.getElementById("productModal");
  const MODAL_CLOSE = document.getElementById("modalClose");
  const QUOTE_FORM = document.getElementById("quoteForm");
  const QUOTE_MODEL = document.getElementById("quoteModel");
  const QUOTE_QTY = document.getElementById("quoteQty");
  const QUOTE_NOTES = document.getElementById("quoteMessage");
  const PRINT_QUOTE_BTN = document.getElementById("printQuoteBtn");
  const FORM_FEEDBACK = document.getElementById("formFeedback");
  const SAVED_WRAP = document.getElementById("savedInquiries");
  const SAVED_LIST = document.getElementById("savedInquiriesList");
  const CLEAR_SAVED_BTN = document.getElementById("clearSavedBtn");
  const BACK_TO_TOP_BTN = document.getElementById("backToTopBtn");

  let activeFilter = "all";
  let searchQuery = "";
  let selectedCompareIds = [];
  let lastTriggerEl = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function updateCompareStrip() {
    if (!COMPARE_STRIP || !COMPARE_COUNT_TEXT) return;
    if (selectedCompareIds.length === 0) {
      COMPARE_STRIP.hidden = true;
      return;
    }
    COMPARE_STRIP.hidden = false;
    COMPARE_COUNT_TEXT.textContent =
      `${selectedCompareIds.length} of ${MAX_COMPARE} models selected for comparison`;
    if (OPEN_COMPARE_BTN) {
      OPEN_COMPARE_BTN.disabled = selectedCompareIds.length < 2;
      OPEN_COMPARE_BTN.textContent =
        selectedCompareIds.length < 2
          ? "Select 1 more to compare"
          : "Compare Side by Side";
    }
  }

  function renderProducts() {
    if (!PRODUCT_GRID) return;
    const q = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((item) => {
      const matchesFilter = activeFilter === "all" || item.category === activeFilter;
      if (!matchesFilter) return false;
      if (!q) return true;
      const haystack = [
        item.name,
        item.categoryLabel,
        item.summary,
        item.body,
        item.fuel,
        item.useCase,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    if (EMPTY_RESULTS) {
      EMPTY_RESULTS.hidden = filtered.length > 0;
    }

    PRODUCT_GRID.innerHTML = filtered
      .map((item) => {
        const featuredClass =
          activeFilter === "all" && !q && item.featured ? " is-featured" : "";
        const checked = selectedCompareIds.includes(item.id);
        const disableUnchecked = !checked && selectedCompareIds.length >= MAX_COMPARE;
        return `
          <article class="product-card${featuredClass}" data-product-id="${escapeHtml(item.id)}">
            <div class="product-media">
              <img
                src="${escapeHtml(item.image)}"
                alt="${escapeHtml(item.alt)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                data-fallback-title="${escapeHtml(item.name)}"
              />
            </div>
            <div class="product-body">
              <p class="meta-line">${escapeHtml(item.categoryLabel)} <span aria-hidden="true">·</span> ${escapeHtml(item.moqLabel)}</p>
              <h3 class="product-name">${escapeHtml(item.name)}</h3>
              <p class="product-desc">${escapeHtml(item.summary)}</p>
              <div class="product-specs-row">
                <div class="spec-pair">
                  <span class="spec-label">Body</span>
                  <span class="spec-val">${escapeHtml(item.body)}</span>
                </div>
                <div class="spec-pair">
                  <span class="spec-label">Fuel</span>
                  <span class="spec-val">${escapeHtml(item.fuel)}</span>
                </div>
              </div>
              <div class="product-actions">
                <button type="button" class="btn btn-primary btn-sm" data-action="quote" data-id="${escapeHtml(item.id)}">
                  Request Quote
                </button>
                <button type="button" class="btn btn-secondary-light btn-sm" data-action="details" data-id="${escapeHtml(item.id)}">
                  View Specs
                </button>
                <label class="compare-toggle">
                  <input
                    type="checkbox"
                    data-compare-id="${escapeHtml(item.id)}"
                    ${checked ? "checked" : ""}
                    ${disableUnchecked ? "disabled" : ""}
                  />
                  <span>Compare</span>
                </label>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    PRODUCT_GRID.querySelectorAll("img").forEach(attachImageFallback);
    updateCompareStrip();
  }

  function attachImageFallback(img) {
    img.addEventListener("error", () => {
      const parent = img.parentElement;
      if (!parent || parent.querySelector(".media-fallback")) return;
      const fallback = document.createElement("div");
      fallback.className = "media-fallback";
      fallback.textContent = img.dataset.fallbackTitle || img.alt || "Product Image";
      img.style.display = "none";
      parent.appendChild(fallback);
    });
  }

  function populateModelSelects() {
    const options = PRODUCTS.map(
      (p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`
    ).join("");

    if (QUOTE_MODEL) {
      QUOTE_MODEL.innerHTML =
        options +
        `<option value="gas-installation">Gas Installation &amp; Maintenance Service</option>` +
        `<option value="custom-bulk">Custom Size / Mixed Bulk Order</option>`;
    }

    const estModel = document.getElementById("estModel");
    if (estModel) {
      estModel.innerHTML = options;
    }
  }

  function openModal(productId, triggerEl) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || !MODAL) return;
    lastTriggerEl = triggerEl || document.activeElement;

    const modalImg = document.getElementById("modalImg");
    modalImg.src = product.image;
    modalImg.alt = product.alt;
    modalImg.style.display = "block";
    modalImg.dataset.fallbackTitle = product.name;
    const oldFallback = modalImg.parentElement.querySelector(".media-fallback");
    if (oldFallback) oldFallback.remove();

    document.getElementById("modalMeta").textContent =
      `${product.categoryLabel} · ${product.moqLabel}`;
    document.getElementById("modalTitle").textContent = product.name;
    document.getElementById("modalDesc").textContent = product.summary;
    document.getElementById("modalSpecs").innerHTML = `
      <tr><td>Construction</td><td>${escapeHtml(product.body)}</td></tr>
      <tr><td>Fuel Compatibility</td><td>${escapeHtml(product.fuel)}</td></tr>
      <tr><td>Mount / Stand</td><td>${escapeHtml(product.mount)}</td></tr>
      <tr><td>Best Suited For</td><td>${escapeHtml(product.useCase)}</td></tr>
      <tr><td>Custom Sizing</td><td>${escapeHtml(product.customizable)}</td></tr>
    `;

    const modalQuoteBtn = document.getElementById("modalQuoteBtn");
    modalQuoteBtn.onclick = () => {
      closeModal(MODAL);
      prefillQuote(product.id);
    };

    MODAL.hidden = false;
    document.body.style.overflow = "hidden";
    MODAL_CLOSE.focus();
  }

  function openCompareModal(triggerEl) {
    const items = selectedCompareIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    if (items.length < 2 || !COMPARE_MODAL || !COMPARE_TABLE) return;
    lastTriggerEl = triggerEl || document.activeElement;

    const rows = [
      ["Category", (p) => p.categoryLabel],
      ["Construction", (p) => p.body],
      ["Fuel Type", (p) => p.fuel],
      ["Mount / Stand", (p) => p.mount],
      ["Best Suited For", (p) => p.useCase],
      ["Custom Sizing", (p) => p.customizable],
      ["Order Quantity", (p) => p.moqLabel],
    ];

    const thead = `
      <thead>
        <tr>
          <th scope="col">Spec</th>
          ${items
            .map(
              (p) => `
              <th scope="col">
                <img class="compare-thumb" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}" referrerpolicy="no-referrer" />
                <div>${escapeHtml(p.name)}</div>
              </th>
            `
            )
            .join("")}
        </tr>
      </thead>
    `;

    const tbody = `
      <tbody>
        ${rows
          .map(
            ([label, getter]) => `
            <tr>
              <th scope="row">${escapeHtml(label)}</th>
              ${items.map((p) => `<td>${escapeHtml(getter(p))}</td>`).join("")}
            </tr>
          `
          )
          .join("")}
        <tr>
          <th scope="row">Action</th>
          ${items
            .map(
              (p) => `
              <td>
                <button type="button" class="btn btn-primary btn-sm" data-compare-quote="${escapeHtml(p.id)}">
                  Request Quote
                </button>
              </td>
            `
            )
            .join("")}
        </tr>
      </tbody>
    `;

    COMPARE_TABLE.innerHTML = thead + tbody;
    COMPARE_MODAL.hidden = false;
    document.body.style.overflow = "hidden";
    COMPARE_CLOSE.focus();
  }

  function closeModal(modalEl) {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    if ((!MODAL || MODAL.hidden) && (!COMPARE_MODAL || COMPARE_MODAL.hidden)) {
      document.body.style.overflow = "";
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function prefillQuote(modelId, qty, noteText) {
    if (QUOTE_MODEL && modelId) {
      QUOTE_MODEL.value = modelId;
    }
    if (QUOTE_QTY && qty) {
      QUOTE_QTY.value = String(qty);
    }
    if (QUOTE_NOTES && noteText) {
      QUOTE_NOTES.value = noteText;
    }
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
    const nameInput = document.getElementById("quoteName");
    if (nameInput) {
      setTimeout(() => nameInput.focus({ preventScroll: true }), 420);
    }
  }

  // Filter tabs & search
  if (FILTER_BAR) {
    FILTER_BAR.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-filter]");
      if (!btn) return;
      activeFilter = btn.dataset.filter;
      FILTER_BAR.querySelectorAll(".filter-tab").forEach((tab) => {
        const isActive = tab === btn;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-pressed", String(isActive));
      });
      renderProducts();
    });
  }

  if (SEARCH_INPUT) {
    SEARCH_INPUT.addEventListener("input", () => {
      searchQuery = SEARCH_INPUT.value;
      renderProducts();
    });
  }

  if (RESET_FILTERS_BTN) {
    RESET_FILTERS_BTN.addEventListener("click", () => {
      activeFilter = "all";
      searchQuery = "";
      if (SEARCH_INPUT) SEARCH_INPUT.value = "";
      if (FILTER_BAR) {
        FILTER_BAR.querySelectorAll(".filter-tab").forEach((tab) => {
          const isAll = tab.dataset.filter === "all";
          tab.classList.toggle("is-active", isAll);
          tab.setAttribute("aria-pressed", String(isAll));
        });
      }
      renderProducts();
    });
  }

  // Product grid click & compare checkbox delegation
  if (PRODUCT_GRID) {
    PRODUCT_GRID.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "details") {
        openModal(id, btn);
      } else if (action === "quote") {
        prefillQuote(id);
      }
    });

    PRODUCT_GRID.addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-compare-id]");
      if (!checkbox) return;
      const id = checkbox.dataset.compareId;
      if (checkbox.checked) {
        if (!selectedCompareIds.includes(id) && selectedCompareIds.length < MAX_COMPARE) {
          selectedCompareIds.push(id);
        }
      } else {
        selectedCompareIds = selectedCompareIds.filter((x) => x !== id);
      }
      renderProducts();
    });
  }

  if (OPEN_COMPARE_BTN) {
    OPEN_COMPARE_BTN.addEventListener("click", () => openCompareModal(OPEN_COMPARE_BTN));
  }
  if (CLEAR_COMPARE_BTN) {
    CLEAR_COMPARE_BTN.addEventListener("click", () => {
      selectedCompareIds = [];
      renderProducts();
    });
  }
  if (COMPARE_TABLE) {
    COMPARE_TABLE.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-compare-quote]");
      if (!btn) return;
      closeModal(COMPARE_MODAL);
      prefillQuote(btn.dataset.compareQuote);
    });
  }

  // Modal close events
  if (MODAL_CLOSE) MODAL_CLOSE.addEventListener("click", () => closeModal(MODAL));
  if (COMPARE_CLOSE) COMPARE_CLOSE.addEventListener("click", () => closeModal(COMPARE_MODAL));
  [MODAL, COMPARE_MODAL].forEach((m) => {
    if (!m) return;
    m.addEventListener("click", (event) => {
      if (event.target === m) closeModal(m);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal(MODAL);
      closeModal(COMPARE_MODAL);
      setMobileMenu(false);
    }
  });

  // Bulk order estimator & quick presets
  const estModel = document.getElementById("estModel");
  const estQty = document.getElementById("estQty");
  const estQtyLabel = document.getElementById("estQtyLabel");
  const estSector = document.getElementById("estSector");
  const estCustom = document.getElementById("estCustom");
  const estTransferBtn = document.getElementById("estTransferBtn");
  const presetBtns = document.querySelectorAll("[data-preset-qty]");

  function syncPresetActive(qty) {
    presetBtns.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.presetQty) === qty);
    });
  }

  function updateEstimator() {
    if (!estQty || !estModel) return;
    const qty = Number(estQty.value);
    const product = PRODUCTS.find((p) => p.id === estModel.value) || PRODUCTS[0];
    const sector = estSector ? estSector.value : "Restaurant / Hotel";
    const customSize = estCustom ? estCustom.value : "Standard size";

    syncPresetActive(qty);

    if (estQtyLabel) {
      estQtyLabel.textContent = `${qty} ${qty === 1 ? "unit" : "units"}`;
    }

    let tier = "Standard Retail Order";
    let leadTime = "3 – 5 business days";
    if (qty >= 25) {
      tier = "Export / Distributor Tier";
      leadTime = "10 – 14 business days";
    } else if (qty >= 10) {
      tier = "Bulk Commercial Tier";
      leadTime = "7 – 10 business days";
    } else if (qty >= 5) {
      tier = "Small Business Bundle";
      leadTime = "5 – 7 business days";
    }

    const customNote = customSize !== "Standard size" ? " (+2–3 days custom fab)" : "";

    document.getElementById("sumModel").textContent = product.name;
    document.getElementById("sumTier").textContent = tier;
    document.getElementById("sumLead").textContent = `${leadTime}${customNote}`;
    document.getElementById("sumSector").textContent = sector;
    document.getElementById("sumSize").textContent = customSize;
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (estQty) estQty.value = btn.dataset.presetQty;
      if (estSector && btn.dataset.presetSector) {
        estSector.value = btn.dataset.presetSector;
      }
      updateEstimator();
    });
  });

  [estModel, estQty, estSector, estCustom].forEach((el) => {
    if (el) el.addEventListener("input", updateEstimator);
  });

  if (estTransferBtn) {
    estTransferBtn.addEventListener("click", () => {
      const qty = Number(estQty.value);
      const product = PRODUCTS.find((p) => p.id === estModel.value) || PRODUCTS[0];
      const sector = estSector ? estSector.value : "Commercial";
      const customSize = estCustom ? estCustom.value : "Standard size";
      prefillQuote(
        product.id,
        qty,
        `Bulk quote request for ${qty} unit(s) — ${sector}. Sizing: ${customSize}.`
      );
    });
  }

  // LocalStorage Inquiry History (No DB)
  function readInquiries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveInquiries(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 10)));
    } catch {
      // Storage full or disabled
    }
  }

  function buildSummaryText(item) {
    return [
      "Kanchipuram Gas Service — Kanchipuram Rocket Stoves Inquiry",
      `Name: ${item.name}`,
      item.business ? `Business: ${item.business}` : null,
      `Phone: ${item.phone}`,
      item.email ? `Email: ${item.email}` : null,
      `Product / Service: ${item.modelLabel}`,
      `Quantity: ${item.qty}`,
      item.message ? `Details: ${item.message}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  }

  function renderSavedInquiries() {
    if (!SAVED_WRAP || !SAVED_LIST) return;
    const list = readInquiries();
    if (list.length === 0) {
      SAVED_WRAP.hidden = true;
      return;
    }

    SAVED_WRAP.hidden = false;
    SAVED_LIST.innerHTML = list
      .map(
        (item) => `
          <div class="inquiry-item">
            <div>
              <div class="inquiry-main">
                <strong>${escapeHtml(item.modelLabel)}</strong> · Qty ${escapeHtml(item.qty)}
              </div>
              <div class="inquiry-meta">
                ${escapeHtml(item.name)} · ${escapeHtml(item.phone)} · ${escapeHtml(item.createdAt)}
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <button type="button" class="text-btn" data-copy-id="${escapeHtml(item.id)}">
                Copy
              </button>
              <button type="button" class="text-btn" data-remove-id="${escapeHtml(item.id)}">
                Remove
              </button>
            </div>
          </div>
        `
      )
      .join("");
  }

  if (SAVED_LIST) {
    SAVED_LIST.addEventListener("click", async (event) => {
      const removeBtn = event.target.closest("[data-remove-id]");
      if (removeBtn) {
        const next = readInquiries().filter((item) => item.id !== removeBtn.dataset.removeId);
        saveInquiries(next);
        renderSavedInquiries();
        return;
      }

      const copyBtn = event.target.closest("[data-copy-id]");
      if (copyBtn) {
        const item = readInquiries().find((x) => x.id === copyBtn.dataset.copyId);
        if (!item) return;
        try {
          await navigator.clipboard.writeText(buildSummaryText(item));
          copyBtn.textContent = "Copied";
          setTimeout(() => {
            copyBtn.textContent = "Copy";
          }, 1500);
        } catch {
          copyBtn.textContent = "Copy failed";
        }
      }
    });
  }

  if (CLEAR_SAVED_BTN) {
    CLEAR_SAVED_BTN.addEventListener("click", () => {
      saveInquiries([]);
      renderSavedInquiries();
    });
  }

  if (PRINT_QUOTE_BTN) {
    PRINT_QUOTE_BTN.addEventListener("click", () => window.print());
  }

  function setFieldError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message || "";
  }

  // Clear validation messages as user types
  [
    ["quoteName", "errName"],
    ["quotePhone", "errContact"],
    ["quoteEmail", "errEmail"],
    ["quoteQty", "errQty"],
  ].forEach(([inputId, errId]) => {
    const input = document.getElementById(inputId);
    if (input) {
      input.addEventListener("input", () => setFieldError(errId, ""));
    }
  });

  function showFeedback(type, message, copyText, mailSubject) {
    if (!FORM_FEEDBACK) return;
    FORM_FEEDBACK.hidden = false;
    FORM_FEEDBACK.className = `form-feedback ${type === "success" ? "is-success" : "is-error"}`;
    FORM_FEEDBACK.innerHTML = `<div>${escapeHtml(message)}</div>`;

    if (copyText) {
      const actions = document.createElement("div");
      actions.className = "feedback-actions";

      const waLink = document.createElement("a");
      waLink.className = "btn btn-primary btn-sm";
      waLink.href = `https://wa.me/919092213794?text=${encodeURIComponent(copyText)}`;
      waLink.target = "_blank";
      waLink.rel = "noopener noreferrer";
      waLink.textContent = "Send on WhatsApp";
      actions.appendChild(waLink);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-secondary-light btn-sm";
      copyBtn.textContent = "Copy Summary";
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(copyText);
          copyBtn.textContent = "Copied";
        } catch {
          copyBtn.textContent = "Select & Copy Manually";
        }
      });
      actions.appendChild(copyBtn);

      const emailLink = document.createElement("a");
      emailLink.className = "btn btn-secondary-light btn-sm";
      emailLink.href = `mailto:?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(copyText)}`;
      emailLink.textContent = "Open in Email";
      actions.appendChild(emailLink);

      const printBtn = document.createElement("button");
      printBtn.type = "button";
      printBtn.className = "btn btn-secondary-light btn-sm";
      printBtn.textContent = "Print Quote";
      printBtn.addEventListener("click", () => window.print());
      actions.appendChild(printBtn);

      FORM_FEEDBACK.appendChild(actions);
    }
  }

  if (QUOTE_FORM) {
    QUOTE_FORM.addEventListener("submit", (event) => {
      event.preventDefault();
      setFieldError("errName", "");
      setFieldError("errContact", "");
      setFieldError("errEmail", "");
      setFieldError("errQty", "");

      const name = document.getElementById("quoteName").value.trim();
      const business = document.getElementById("quoteBusiness").value.trim();
      const phone = document.getElementById("quotePhone").value.trim();
      const email = document.getElementById("quoteEmail").value.trim();
      const qty = Number(QUOTE_QTY.value);
      const modelValue = QUOTE_MODEL.value;
      const modelLabel =
        QUOTE_MODEL.options[QUOTE_MODEL.selectedIndex]?.text || modelValue;
      const message = QUOTE_NOTES.value.trim();

      let valid = true;

      if (name.length < 2) {
        setFieldError("errName", "Please enter your full name.");
        valid = false;
      }

      const digits = phone.replace(/\D/g, "");
      if (digits.length < 7) {
        setFieldError("errContact", "Please enter a valid phone or WhatsApp number.");
        valid = false;
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError("errEmail", "Please enter a valid email address.");
        valid = false;
      }

      if (!Number.isFinite(qty) || qty < 1) {
        setFieldError("errQty", "Enter at least 1 unit.");
        valid = false;
      }

      if (!valid) {
        showFeedback("error", "Please check the highlighted fields and try again.");
        return;
      }

      const entry = {
        id: `inq-${Date.now()}`,
        name,
        business,
        phone,
        email,
        modelLabel,
        qty,
        message,
        createdAt: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      };

      const existing = readInquiries();
      saveInquiries([entry, ...existing]);
      renderSavedInquiries();

      const summary = buildSummaryText(entry);
      showFeedback(
        "success",
        `Thank you, ${name}. Your inquiry for ${qty} × ${modelLabel} is saved locally in this browser (no database used). Copy, email, or print it below.`,
        summary,
        `Kanchipuram Rocket Stoves Quote — ${qty} × ${modelLabel}`
      );
      QUOTE_FORM.reset();
      QUOTE_QTY.value = "1";
    });
  }

  // Mobile menu toggle
  const menuBtn = document.getElementById("mobileMenuBtn");
  const drawer = document.getElementById("mobileDrawer");

  function setMobileMenu(open) {
    if (!menuBtn || !drawer) return;
    drawer.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      setMobileMenu(!drawer.classList.contains("is-open"));
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenu(false));
    });
  }

  // Back to top visibility
  if (BACK_TO_TOP_BTN) {
    window.addEventListener(
      "scroll",
      () => {
        BACK_TO_TOP_BTN.hidden = window.scrollY < 500;
      },
      { passive: true }
    );
    BACK_TO_TOP_BTN.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Attach fallback to static images
  document.querySelectorAll("img").forEach(attachImageFallback);

  // Subtle scroll reveal
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealEls = document.querySelectorAll(".reveal");
    revealEls.forEach((el) => el.classList.add("reveal-ready"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Initialize
  populateModelSelects();
  renderProducts();
  updateEstimator();
  renderSavedInquiries();
})();
