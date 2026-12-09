(function () {
  // Configurable inquiry endpoint (leave empty for static preview mode)
  const INQUIRY_ENDPOINT = "";
  const BUSINESS_EMAIL = "tllandscapingllc23@gmail.com";
  const BUSINESS_PHONE_TEL = "tel:+17209175215";
  const BUSINESS_PHONE_LABEL = "720-917-5215";
  const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

  // Dynamic copyright year
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll(".js-year").forEach((el) => {
    el.textContent = currentYear;
  });

  // 1. Proposal Bar & Calendar Booking Modal
  const bookCallBtn = document.getElementById("bookCallBarBtn");
  const calendarModal = document.getElementById("calendarBookingModal");
  const closeCalendarBtn = document.getElementById("closeCalendarModalBtn");
  if (bookCallBtn && calendarModal) {
    bookCallBtn.addEventListener("click", () => {
      if (typeof calendarModal.showModal === "function") calendarModal.showModal();
      else window.open("https://calendar.app.google/Q2oPX485GmtjhGrF7", "_blank", "noopener,noreferrer");
    });
    if (closeCalendarBtn) closeCalendarBtn.addEventListener("click", () => calendarModal.close());
    calendarModal.addEventListener("click", (e) => {
      if (e.target === calendarModal) calendarModal.close();
    });
  }

  // 2. Sticky Header Transition, Mobile Drawer & Active Navigation
  const siteHeader = document.getElementById("siteHeader");
  const menuBtn = document.getElementById("mobileMenuBtn");
  const primaryNav = document.getElementById("primaryNav");
  const backToTopBtn = document.getElementById("backToTopBtn");

  function setMobileMenu(open) {
    if (!primaryNav || !menuBtn) return;
    primaryNav.classList.toggle("is-open", open);
    if (siteHeader) siteHeader.classList.toggle("is-menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-locked", open);
  }

  if (menuBtn && primaryNav) {
    menuBtn.addEventListener("click", () => {
      setMobileMenu(!primaryNav.classList.contains("is-open"));
    });
    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenu(false));
    });
  }

  let scrollTicking = false;
  function handleScrollUI() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset;
    if (siteHeader && siteHeader.classList.contains("site-header-overlay")) {
      const progress = Math.min(1, Math.max(0, y / 140));
      siteHeader.style.setProperty("--header-progress", progress.toFixed(3));
      siteHeader.classList.toggle("is-scrolled", progress >= 0.85);
    }
    if (backToTopBtn) {
      backToTopBtn.hidden = y < 480;
    }
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(handleScrollUI);
      }
    },
    { passive: true }
  );
  handleScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const navSectionLinks = document.querySelectorAll("[data-nav-section]");
  if (navSectionLinks.length && "IntersectionObserver" in window) {
    const sections = ["top", "about", "services", "gallery", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navSectionLinks.forEach((link) => {
            link.classList.toggle("is-active", link.dataset.navSection === id);
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.05 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // 3. Progressive Scroll Reveal (never leaves content hidden if JS fails)
  const revealItems = document.querySelectorAll(".reveal-on-scroll");
  if (revealItems.length && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal-ready");
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealItems.forEach((el) => revealObs.observe(el));
  }

  // 4. Gallery Filtering & Lightbox
  const galleryGrid = document.getElementById("galleryGrid");
  const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
  const galleryTiles = Array.from(document.querySelectorAll(".gallery-tile"));

  function applyGalleryFilter(category) {
    if (!galleryGrid) return;
    const activeCat = category || "all";
    filterButtons.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.filter === activeCat));
    galleryGrid.classList.toggle("is-filtered", activeCat !== "all");
    galleryTiles.forEach((tile) => {
      const show = activeCat === "all" || tile.dataset.category === activeCat;
      tile.hidden = !show;
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyGalleryFilter(btn.dataset.filter));
  });

  document.querySelectorAll("[data-filter-target]").forEach((link) => {
    link.addEventListener("click", () => {
      applyGalleryFilter(link.dataset.filterTarget);
    });
  });

  const lightbox = document.getElementById("galleryLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
  const lightboxPrevBtn = document.getElementById("lightboxPrevBtn");
  const lightboxNextBtn = document.getElementById("lightboxNextBtn");
  let activeIndex = 0;

  function getVisibleTiles() {
    return galleryTiles.filter((t) => !t.hidden);
  }

  function showLightboxAt(index) {
    const visible = getVisibleTiles();
    if (!visible.length || !lightbox || !lightboxImg) return;
    activeIndex = (index + visible.length) % visible.length;
    const tile = visible[activeIndex];
    lightboxImg.src = tile.dataset.src || "";
    lightboxImg.alt = tile.dataset.alt || "Project photograph";
    if (lightboxCaption) lightboxCaption.textContent = tile.dataset.label || "Project Photo";
  }

  galleryTiles.forEach((tile) => {
    tile.addEventListener("click", () => {
      const visible = getVisibleTiles();
      const idx = Math.max(0, visible.indexOf(tile));
      showLightboxAt(idx);
      if (lightbox && typeof lightbox.showModal === "function") lightbox.showModal();
    });
  });

  if (lightboxPrevBtn) lightboxPrevBtn.addEventListener("click", () => showLightboxAt(activeIndex - 1));
  if (lightboxNextBtn) lightboxNextBtn.addEventListener("click", () => showLightboxAt(activeIndex + 1));
  if (lightboxCloseBtn && lightbox) lightboxCloseBtn.addEventListener("click", () => lightbox.close());
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") showLightboxAt(activeIndex - 1);
      if (e.key === "ArrowRight") showLightboxAt(activeIndex + 1);
    });
  }

  // 5. Quote Form Validation, Photo Upload Guard & Honest Static Preview Handling
  const quoteForm = document.getElementById("quoteForm");
  const photoInput = document.getElementById("qPhoto");
  const removePhotoBtn = document.getElementById("removePhotoBtn");
  const photoMetaText = document.getElementById("photoMetaText");
  const quoteStatus = document.getElementById("quoteFormStatus");
  const quoteSubmitBtn = document.getElementById("quoteSubmitBtn");

  function clearPhotoSelection() {
    if (photoInput) photoInput.value = "";
    if (removePhotoBtn) removePhotoBtn.hidden = true;
    if (photoMetaText) {
      photoMetaText.textContent = "";
      photoMetaText.classList.remove("is-error");
    }
  }

  if (photoInput && photoMetaText) {
    photoInput.addEventListener("change", () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) {
        clearPhotoSelection();
        return;
      }
      const allowed = ["image/jpeg", "image/png", "image/webp"];
      if (!allowed.includes(file.type)) {
        clearPhotoSelection();
        photoMetaText.textContent = "Unsupported file type. Please choose a JPG, PNG, or WebP image.";
        photoMetaText.classList.add("is-error");
        return;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        clearPhotoSelection();
        photoMetaText.textContent = "File exceeds the 5 MB limit. Please select a smaller photo.";
        photoMetaText.classList.add("is-error");
        return;
      }
      photoMetaText.classList.remove("is-error");
      photoMetaText.textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(0)} KB)`;
      if (removePhotoBtn) removePhotoBtn.hidden = false;
    });
  }

  if (removePhotoBtn) {
    removePhotoBtn.addEventListener("click", clearPhotoSelection);
  }

  if (quoteForm && quoteStatus) {
    quoteForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!quoteForm.reportValidity()) return;

      const data = new FormData(quoteForm);
      const fullName = String(data.get("fullName") || "").trim();
      const email = String(data.get("email") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const service = String(data.get("service") || "").trim();
      const method = String(data.get("contactMethod") || "").trim();
      const location = String(data.get("location") || "").trim();
      const contactTime = String(data.get("contactTime") || "").trim();
      const description = String(data.get("description") || "").trim();

      if (INQUIRY_ENDPOINT) {
        if (quoteSubmitBtn) quoteSubmitBtn.disabled = true;
        try {
          const resp = await fetch(INQUIRY_ENDPOINT, {
            method: "POST",
            body: data,
            headers: { Accept: "application/json" }
          });
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          quoteStatus.hidden = false;
          quoteStatus.classList.remove("is-error");
          quoteStatus.textContent = `Thank you, ${fullName}. Your ${service} inquiry has been submitted.`;
          quoteForm.reset();
          clearPhotoSelection();
        } catch (err) {
          quoteStatus.hidden = false;
          quoteStatus.classList.add("is-error");
          quoteStatus.textContent = `Could not send online right now. Please call ${BUSINESS_PHONE_LABEL} or email ${BUSINESS_EMAIL}.`;
        } finally {
          if (quoteSubmitBtn) quoteSubmitBtn.disabled = false;
        }
        return;
      }

      // Honest static preview fallback (never simulates fake backend success)
      const subject = encodeURIComponent(`Project Quote Request — ${service} (${fullName})`);
      const lines = [
        `Full Name: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Service Needed: ${service}`,
        `Preferred Contact Method: ${method}`,
        location ? `Project Location: ${location}` : null,
        `Preferred Contact Time: ${contactTime}`,
        `Project Description: ${description}`
      ].filter(Boolean);
      const mailtoHref = `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;

      quoteStatus.hidden = false;
      quoteStatus.classList.remove("is-error");
      quoteStatus.innerHTML = "";

      const msg = document.createElement("p");
      msg.textContent = "Preview mode: This demo is not yet connected to a live form backend. Send your project details directly via email or call us now:";
      const actions = document.createElement("div");
      actions.className = "form-status-actions";

      const emailLink = document.createElement("a");
      emailLink.className = "btn btn-primary";
      emailLink.href = mailtoHref;
      emailLink.textContent = "Send via Email";

      const callLink = document.createElement("a");
      callLink.className = "btn btn-call-secondary";
      callLink.href = BUSINESS_PHONE_TEL;
      callLink.textContent = `Call ${BUSINESS_PHONE_LABEL}`;

      actions.appendChild(emailLink);
      actions.appendChild(callLink);
      quoteStatus.appendChild(msg);
      quoteStatus.appendChild(actions);
    });
  }

  // 6. Brand Customizer Drawer (Preset #1 = T&L Deep Forest & Burnt Orange)
  const PALETTES = [
    {
      name: "T&L Deep Forest & Burnt Orange",
      swatches: ["#102F22", "#E87512"],
      vars: {
        "--forest-deep": "#102F22",
        "--evergreen": "#173F2D",
        "--orange": "#E87512",
        "--orange-hover": "#cc630a",
        "--gold": "#F5C52C",
        "--parchment": "#F3EBDD",
        "--cream": "#FCFAF4"
      }
    },
    {
      name: "Alpine Cedar & Copper",
      swatches: ["#182C25", "#D46324"],
      vars: {
        "--forest-deep": "#182C25",
        "--evergreen": "#223D34",
        "--orange": "#D46324",
        "--orange-hover": "#b85219",
        "--gold": "#F3C969",
        "--parchment": "#EFE7DA",
        "--cream": "#FAF8F2"
      }
    },
    {
      name: "Granite Slate & Sunset Amber",
      swatches: ["#1E293B", "#F59E0B"],
      vars: {
        "--forest-deep": "#1E293B",
        "--evergreen": "#283548",
        "--orange": "#F59E0B",
        "--orange-hover": "#d97706",
        "--gold": "#FDE047",
        "--parchment": "#EDEFF2",
        "--cream": "#F8FAFC"
      }
    },
    {
      name: "Mountain Pine & Sandstone",
      swatches: ["#163020", "#C86D2B"],
      vars: {
        "--forest-deep": "#163020",
        "--evergreen": "#224530",
        "--orange": "#C86D2B",
        "--orange-hover": "#ad5b20",
        "--gold": "#E9C46A",
        "--parchment": "#F2EAD9",
        "--cream": "#FCF9F2"
      }
    },
    {
      name: "Charcoal Timber & Signal Gold",
      swatches: ["#1C1F1D", "#E59500"],
      vars: {
        "--forest-deep": "#1C1F1D",
        "--evergreen": "#2B302C",
        "--orange": "#E59500",
        "--orange-hover": "#c78000",
        "--gold": "#FFD166",
        "--parchment": "#ECEAE4",
        "--cream": "#FAF9F5"
      }
    }
  ];

  const FONTS = [
    {
      name: "Playfair Display + Inter",
      heading: '"Playfair Display", Georgia, "Times New Roman", serif',
      body: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    },
    {
      name: "Classic Editorial Serif",
      heading: 'Georgia, Cambria, "Times New Roman", Times, serif',
      body: 'Georgia, Cambria, "Times New Roman", Times, serif'
    },
    {
      name: "Modern Architectural Sans",
      heading: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      body: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    }
  ];

  const STYLE_KEY = "demo_style_t_l_landscaping";
  const toggleBtn = document.getElementById("customizerToggle");
  const panel = document.getElementById("customizerPanel");
  const closeDrawerBtn = document.getElementById("customizerClose");
  const paletteList = document.getElementById("paletteList");
  const fontList = document.getElementById("fontList");
  const activePaletteLabel = document.getElementById("activePaletteName");
  const activeFontLabel = document.getElementById("activeFontName");
  const resetStyleBtn = document.getElementById("resetStyleBtn");

  let state = { palette: PALETTES[0].name, font: FONTS[0].name };
  try {
    const saved = JSON.parse(sessionStorage.getItem(STYLE_KEY) || "null");
    if (saved && saved.palette && saved.font) state = saved;
  } catch (err) {}

  function applyStyleState() {
    const pal = PALETTES.find((p) => p.name === state.palette) || PALETTES[0];
    const fnt = FONTS.find((f) => f.name === state.font) || FONTS[0];
    Object.entries(pal.vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
    document.documentElement.style.setProperty("--font-heading", fnt.heading);
    document.documentElement.style.setProperty("--font-body", fnt.body);
    if (activePaletteLabel) activePaletteLabel.textContent = pal.name;
    if (activeFontLabel) activeFontLabel.textContent = fnt.name;
    if (paletteList) paletteList.querySelectorAll(".swatch-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.palette === pal.name));
    if (fontList) fontList.querySelectorAll(".font-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.font === fnt.name));
    try {
      sessionStorage.setItem(STYLE_KEY, JSON.stringify({ palette: pal.name, font: fnt.name }));
    } catch (err) {}
  }

  if (paletteList) {
    PALETTES.forEach((pal) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch-btn";
      btn.dataset.palette = pal.name;
      btn.innerHTML = `<span class="swatch-dots"><span class="swatch-dot" style="background:${pal.swatches[0]}"></span><span class="swatch-dot" style="background:${pal.swatches[1]}"></span></span><span>${pal.name}</span>`;
      btn.addEventListener("click", () => {
        state.palette = pal.name;
        applyStyleState();
      });
      paletteList.appendChild(btn);
    });
  }

  if (fontList) {
    FONTS.forEach((fnt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "font-btn";
      btn.dataset.font = fnt.name;
      btn.textContent = fnt.name;
      btn.addEventListener("click", () => {
        state.font = fnt.name;
        applyStyleState();
      });
      fontList.appendChild(btn);
    });
  }

  if (paletteList || fontList) applyStyleState();

  if (toggleBtn && panel) {
    toggleBtn.addEventListener("click", () => {
      const open = panel.hidden;
      panel.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
    });
  }
  if (closeDrawerBtn && panel && toggleBtn) {
    closeDrawerBtn.addEventListener("click", () => {
      panel.hidden = true;
      toggleBtn.setAttribute("aria-expanded", "false");
    });
  }
  if (resetStyleBtn) {
    resetStyleBtn.addEventListener("click", () => {
      state = { palette: PALETTES[0].name, font: FONTS[0].name };
      applyStyleState();
    });
  }

  // 7. Demo Disclaimer Modal (Client Preview Mode)
  const demoModal = document.getElementById("demoDisclaimerModal");
  const exploreDemoBtn = document.getElementById("exploreDemoBtn");
  const closeDemoModalX = document.getElementById("closeDemoModalX");
  const MODAL_KEY = "demo_modal_seen_t_l_landscaping";
  function dismissDemoModal() {
    if (!demoModal) return;
    if (demoModal.open) demoModal.close();
    try {
      sessionStorage.setItem(MODAL_KEY, "1");
    } catch (err) {}
  }
  if (demoModal && document.body.dataset.previewMode === "client") {
    let seen = false;
    try {
      seen = sessionStorage.getItem(MODAL_KEY) === "1";
    } catch (err) {}
    if (!seen && typeof demoModal.showModal === "function") demoModal.showModal();
    if (exploreDemoBtn) exploreDemoBtn.addEventListener("click", dismissDemoModal);
    if (closeDemoModalX) closeDemoModalX.addEventListener("click", dismissDemoModal);
    demoModal.addEventListener("cancel", () => {
      try {
        sessionStorage.setItem(MODAL_KEY, "1");
      } catch (err) {}
    });
    demoModal.addEventListener("click", (e) => {
      if (e.target === demoModal) dismissDemoModal();
    });
  }

  // 8. Cookie & Local Cache Consent Banner
  const cookieBanner = document.getElementById("cookieConsentBanner");
  const cookieAcceptBtn = document.getElementById("cookieAcceptBtn");
  const cookieEssentialBtn = document.getElementById("cookieEssentialBtn");
  const COOKIE_KEY = "demo_cookie_consent_t_l_landscaping";
  if (cookieBanner) {
    let storedChoice = null;
    try {
      storedChoice = localStorage.getItem(COOKIE_KEY);
    } catch (err) {}
    if (!storedChoice) cookieBanner.hidden = false;
    function saveCookieChoice(choice) {
      try {
        localStorage.setItem(COOKIE_KEY, choice);
      } catch (err) {}
      cookieBanner.hidden = true;
    }
    if (cookieAcceptBtn) cookieAcceptBtn.addEventListener("click", () => saveCookieChoice("all"));
    if (cookieEssentialBtn) cookieEssentialBtn.addEventListener("click", () => saveCookieChoice("essential"));
    document.querySelectorAll(".js-open-cookie-prefs").forEach((btn) => {
      btn.addEventListener("click", () => {
        cookieBanner.hidden = false;
      });
    });
  }
})();
