(function () {
  // Single configurable promotion record (update here to change or retire offer)
  const PROMO_CONFIG = {
    expirationIso: "2027-05-31",
    expirationDisplay: "MAY 31, 2027",
    defaultService: "Oil Changes & Preventive Maintenance"
  };

  const expiryEl = document.getElementById("promoExpirationDate");
  if (expiryEl) {
    expiryEl.textContent = PROMO_CONFIG.expirationDisplay;
  }

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Book a Call modal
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

  // Sticky header shadow
  const header = document.getElementById("siteHeader");
  if (header) {
    const syncHeaderShadow = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncHeaderShadow();
    window.addEventListener("scroll", syncHeaderShadow, { passive: true });
  }

  // Mobile navigation toggle with label swap, outside-tap & Escape dismissal
  const menuBtn = document.getElementById("mobileMenuBtn");
  const nav = document.getElementById("primaryNav");
  const menuLabel = menuBtn ? menuBtn.querySelector(".menu-label") : null;
  function setMenuOpen(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    if (menuLabel) menuLabel.textContent = open ? "Close" : "Menu";
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenuOpen(!nav.classList.contains("is-open"));
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && header && !header.contains(e.target)) {
        setMenuOpen(false);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768 && nav.classList.contains("is-open")) setMenuOpen(false);
    });
  }

  // Active navigation highlighting on scroll
  const navItems = Array.from(document.querySelectorAll(".nav-item[data-nav]"));
  const sections = navItems
    .map((a) => document.getElementById(a.dataset.nav))
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navItems.forEach((item) => item.classList.toggle("is-active", item.dataset.nav === id));
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // Preselect service when clicking Request Service or Promotion CTA
  const serviceSelect = document.getElementById("serviceNeeded");
  document.querySelectorAll("[data-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!serviceSelect) return;
      const desired = trigger.getAttribute("data-service");
      if (desired) {
        const match = Array.from(serviceSelect.options).find((opt) => opt.value === desired);
        if (match) serviceSelect.value = match.value;
      }
    });
  });

  // Preferred date minimum = today (no past dates)
  const dateInput = document.getElementById("preferredDate");
  function getTodayLocalIso() {
    const now = new Date();
    const tzOffsetMs = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - tzOffsetMs).toISOString().split("T")[0];
  }
  if (dateInput) {
    dateInput.min = getTodayLocalIso();
  }

  // Appointment request form validation & submission handling
  const form = document.getElementById("appointmentForm");
  const submitBtn = document.getElementById("submitAppointmentBtn");
  const formStatus = document.getElementById("formStatus");
  let isSubmitting = false;

  function showStatus(kind, msg) {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.className = `form-status ${kind === "success" ? "is-success" : "is-error"}`;
    formStatus.textContent = msg;
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const nameEl = document.getElementById("fullName");
      const phoneEl = document.getElementById("phone");
      const emailEl = document.getElementById("email");

      [nameEl, phoneEl, serviceSelect, dateInput, emailEl].forEach((el) => {
        if (el) el.classList.remove("is-invalid");
      });

      const errors = [];
      if (!nameEl || nameEl.value.trim().length < 2) {
        if (nameEl) nameEl.classList.add("is-invalid");
        errors.push("full name");
      }

      const digits = phoneEl ? phoneEl.value.replace(/\D/g, "") : "";
      if (!phoneEl || digits.length < 10) {
        if (phoneEl) phoneEl.classList.add("is-invalid");
        errors.push("valid 10-digit phone number");
      }

      if (!serviceSelect || !serviceSelect.value) {
        if (serviceSelect) serviceSelect.classList.add("is-invalid");
        errors.push("service needed");
      }

      const todayIso = getTodayLocalIso();
      if (!dateInput || !dateInput.value || dateInput.value < todayIso) {
        if (dateInput) dateInput.classList.add("is-invalid");
        errors.push("valid upcoming date");
      }

      if (emailEl && emailEl.value.trim()) {
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim());
        if (!emailOk) {
          emailEl.classList.add("is-invalid");
          errors.push("valid email address");
        }
      }

      if (errors.length) {
        showStatus("error", `Please provide a ${errors.join(", ")}.`);
        return;
      }

      isSubmitting = true;
      const labelSpan = submitBtn ? submitBtn.querySelector("span") : null;
      const originalLabel = labelSpan ? labelSpan.textContent : "Book Appointment";
      if (submitBtn) submitBtn.disabled = true;
      if (labelSpan) labelSpan.textContent = "Submitting Request...";

      // Static preview relay (no paid backend): acknowledge pending confirmation
      window.setTimeout(() => {
        try {
          const serviceText = serviceSelect.value;
          const dateText = dateInput.value;
          showStatus(
            "success",
            `Thank you! Your appointment request for ${serviceText} on ${dateText} has been received (pending confirmation). Our team will contact you to confirm the details.`
          );
          form.reset();
          if (dateInput) dateInput.min = getTodayLocalIso();
        } catch (err) {
          showStatus(
            "error",
            "Sorry, we couldn't submit your request. Please try again or call us directly at 404-747-0351."
          );
        } finally {
          isSubmitting = false;
          if (submitBtn) submitBtn.disabled = false;
          if (labelSpan) labelSpan.textContent = originalLabel;
        }
      }, 320);
    });
  }

  // Brand-Color & Font Previewer (Preset #1 = Magnet Auto Service LLC exact flyer colors)
  const PALETTES = [
    {
      name: "Magnet Racing Red & Gold",
      swatches: ["#C90016", "#FFC400"],
      vars: { "--brand-red": "#C90016", "--brand-red-dark": "#8D0010", "--brand-yellow": "#FFC400", "--brand-gold": "#F4A900", "--carbon": "#17191D", "--charcoal": "#292B30" }
    },
    {
      name: "Carbon Crimson & Amber",
      swatches: ["#B91C1C", "#F59E0B"],
      vars: { "--brand-red": "#B91C1C", "--brand-red-dark": "#7F1D1D", "--brand-yellow": "#F59E0B", "--brand-gold": "#D97706", "--carbon": "#111317", "--charcoal": "#1F2329" }
    },
    {
      name: "Pit Lane Orange & Slate",
      swatches: ["#EA580C", "#FACC15"],
      vars: { "--brand-red": "#EA580C", "--brand-red-dark": "#9A3412", "--brand-yellow": "#FACC15", "--brand-gold": "#EAB308", "--carbon": "#18181B", "--charcoal": "#27272A" }
    },
    {
      name: "Diesel Steel & Signal Gold",
      swatches: ["#1D4ED8", "#FFC400"],
      vars: { "--brand-red": "#1D4ED8", "--brand-red-dark": "#1E3A8A", "--brand-yellow": "#FFC400", "--brand-gold": "#EAB308", "--carbon": "#0F172A", "--charcoal": "#1E293B" }
    },
    {
      name: "Garage Burgundy & Chrome",
      swatches: ["#9F1239", "#FBBF24"],
      vars: { "--brand-red": "#9F1239", "--brand-red-dark": "#4C0519", "--brand-yellow": "#FBBF24", "--brand-gold": "#D97706", "--carbon": "#18181B", "--charcoal": "#27272A" }
    }
  ];

  const FONTS = [
    {
      name: "Oswald Impact + Inter",
      heading: "'Oswald', 'Barlow Condensed', system-ui, -apple-system, sans-serif",
      display: "'Barlow Condensed', 'Oswald', system-ui, -apple-system, sans-serif",
      body: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    },
    {
      name: "Barlow Condensed + Clean Sans",
      heading: "'Barlow Condensed', 'Oswald', system-ui, -apple-system, sans-serif",
      display: "'Barlow Condensed', 'Oswald', system-ui, -apple-system, sans-serif",
      body: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    },
    {
      name: "System Geometric Bold",
      heading: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      display: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      body: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    }
  ];

  const STYLE_KEY = "demo_style_magnet_auto_service";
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
    document.documentElement.style.setProperty("--font-display", fnt.display);
    document.documentElement.style.setProperty("--font-body", fnt.body);
    if (activePaletteLabel) activePaletteLabel.textContent = pal.name;
    if (activeFontLabel) activeFontLabel.textContent = fnt.name;
    if (paletteList) {
      paletteList.querySelectorAll(".swatch-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.palette === pal.name));
    }
    if (fontList) {
      fontList.querySelectorAll(".font-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.font === fnt.name));
    }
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
  applyStyleState();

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

  // Client-mode load disclaimer modal
  const demoModal = document.getElementById("demoDisclaimerModal");
  const exploreDemoBtn = document.getElementById("exploreDemoBtn");
  const closeDemoModalX = document.getElementById("closeDemoModalX");
  const MODAL_KEY = "demo_modal_seen_magnet_auto_service";
  function dismissDemoModal() {
    if (!demoModal) return;
    if (demoModal.open) demoModal.close();
    try { sessionStorage.setItem(MODAL_KEY, "1"); } catch (err) {}
  }
  if (demoModal && document.body.dataset.previewMode === "client") {
    let seen = false;
    try { seen = sessionStorage.getItem(MODAL_KEY) === "1"; } catch (err) {}
    if (!seen && typeof demoModal.showModal === "function") demoModal.showModal();
    if (exploreDemoBtn) exploreDemoBtn.addEventListener("click", dismissDemoModal);
    if (closeDemoModalX) closeDemoModalX.addEventListener("click", dismissDemoModal);
    demoModal.addEventListener("cancel", () => {
      try { sessionStorage.setItem(MODAL_KEY, "1"); } catch (err) {}
    });
    demoModal.addEventListener("click", (e) => {
      if (e.target === demoModal) dismissDemoModal();
    });
  }

  // Cookie & cache consent banner
  const cookieBanner = document.getElementById("cookieConsentBanner");
  const cookieAcceptBtn = document.getElementById("cookieAcceptBtn");
  const cookieEssentialBtn = document.getElementById("cookieEssentialBtn");
  const COOKIE_KEY = "demo_cookie_consent_magnet_auto_service";
  if (cookieBanner) {
    let storedChoice = null;
    try { storedChoice = localStorage.getItem(COOKIE_KEY); } catch (err) {}
    if (!storedChoice) cookieBanner.hidden = false;
    function saveCookieChoice(choice) {
      try { localStorage.setItem(COOKIE_KEY, choice); } catch (err) {}
      cookieBanner.hidden = true;
    }
    if (cookieAcceptBtn) cookieAcceptBtn.addEventListener("click", () => saveCookieChoice("all"));
    if (cookieEssentialBtn) cookieEssentialBtn.addEventListener("click", () => saveCookieChoice("essential"));
    document.querySelectorAll(".js-open-cookie-prefs").forEach((btn) => {
      btn.addEventListener("click", () => { cookieBanner.hidden = false; });
    });
  }
})();
