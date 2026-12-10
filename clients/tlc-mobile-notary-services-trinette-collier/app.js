(function () {
  const bookCallBtn = document.getElementById("bookCallBarBtn");
  const calendarModal = document.getElementById("calendarBookingModal");
  const closeCalendarBtn = document.getElementById("closeCalendarModalBtn");
  if (bookCallBtn && calendarModal) {
    bookCallBtn.addEventListener("click", () => {
      if (typeof calendarModal.showModal === "function") calendarModal.showModal();
      else window.open("https://calendar.app.google/Q2oPX485GmtjhGrF7", "_blank", "noopener,noreferrer");
    });
    if (closeCalendarBtn) closeCalendarBtn.addEventListener("click", () => calendarModal.close());
    calendarModal.addEventListener("click", (e) => { if (e.target === calendarModal) calendarModal.close(); });
  }

  const menuBtn = document.getElementById("mobileMenuBtn");
  const nav = document.getElementById("primaryNav");
  if (menuBtn && nav) {
    const closeMobileNav = () => {
      nav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
    };

    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });

    const siteHeader = document.querySelector("header.site-header");
    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      const insideHeader = siteHeader ? siteHeader.contains(event.target) : (nav.contains(event.target) || menuBtn.contains(event.target));
      if (!insideHeader) closeMobileNav();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMobileNav();
        menuBtn.focus();
      }
    });

    const navAnchors = Array.from(nav.querySelectorAll("a.nav-link[href^='#']"));
    const setActiveNav = (hash) => {
      navAnchors.forEach((a) => {
        const active = a.getAttribute("href") === hash;
        a.classList.toggle("is-active", active);
        if (active) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      });
    };

    navAnchors.forEach((a) => {
      a.addEventListener("click", () => setActiveNav(a.getAttribute("href")));
    });

    const trackedSections = ["#services", "#about", "#how-it-works", "#faqs"]
      .map((sel) => document.querySelector(sel))
      .filter(Boolean);

    if (trackedSections.length) {
      let ticking = false;
      const updateActiveOnScroll = () => {
        ticking = false;
        const offset = window.scrollY + 140;
        let currentHash = "#top";
        for (const sec of trackedSections) {
          if (sec.offsetTop <= offset) currentHash = `#${sec.id}`;
        }
        setActiveNav(currentHash);
      };
      window.addEventListener("scroll", () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateActiveOnScroll);
        }
      }, { passive: true });
    }
  }

  document.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("click", () => {
      const wasActive = card.classList.contains("is-active");
      document.querySelectorAll(".service-card.is-active").forEach((c) => c.classList.remove("is-active"));
      if (!wasActive) card.classList.add("is-active");
    });
  });

  const revealNodes = document.querySelectorAll(".about-reveal, .reveal-on-scroll");
  if (revealNodes.length) {
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver !== "function") {
      revealNodes.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.16, rootMargin: "0px 0px -30px 0px" });
      revealNodes.forEach((el) => revealObserver.observe(el));
    }
  }

  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const wasExpanded = trigger.getAttribute("aria-expanded") === "true";
      faqTriggers.forEach((other) => {
        other.setAttribute("aria-expanded", "false");
        const otherPanel = other.nextElementSibling;
        if (otherPanel) otherPanel.hidden = true;
        const otherItem = other.closest(".faq-item");
        if (otherItem) otherItem.classList.remove("is-open");
      });
      if (!wasExpanded) {
        trigger.setAttribute("aria-expanded", "true");
        const panel = trigger.nextElementSibling;
        if (panel) panel.hidden = false;
        const item = trigger.closest(".faq-item");
        if (item) item.classList.add("is-open");
      }
    });
  });

  const form = document.getElementById("consultForm");
  if (form) {
    const status = form.querySelector(".form-status");
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.querySelector(".submit-label") : null;
    const fields = Array.from(form.querySelectorAll("input[required], select[required]"));

    fields.forEach((field) => {
      field.addEventListener("input", () => field.removeAttribute("aria-invalid"));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let firstInvalid = null;
      fields.forEach((field) => {
        const empty = !field.value.trim();
        field.setAttribute("aria-invalid", String(empty));
        if (empty && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        if (status) {
          status.hidden = false;
          status.className = "form-status is-error";
          status.textContent = "Please complete all required fields (*) so we can coordinate your mobile notary visit.";
        }
        firstInvalid.focus();
        return;
      }

      const nameInput = form.querySelector('input[name="name"]');
      const contactName = nameInput ? nameInput.value.trim() : "Client";
      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending Request...";

      window.setTimeout(() => {
        if (status) {
          status.hidden = false;
          status.className = "form-status is-success";
          status.textContent = `Thank you, ${contactName}. Your mobile notary request is logged in this demo preview — to schedule across NE Oklahoma & SE Kansas, call TLC Mobile Notary Services at (480) 495-1996 or email TLCNotaries@gmail.com.`;
        }
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Request Mobile Notary";
        fields.forEach((field) => field.removeAttribute("aria-invalid"));
        form.reset();
      }, 280);
    });
  }

  const PALETTES = [
    {
      name: "TLC Midnight Navy & Royal Blue",
      swatches: ["#0B1533", "#1E40AF"],
      vars: {
        "--navy": "#0b1533",
        "--navy-dark": "#060d21",
        "--navy-light": "#132352",
        "--accent": "#1e40af",
        "--accent-hover": "#17338f",
        "--accent-soft": "#eef3ff",
        "--gold": "#3b66d4",
        "--gold-soft": "#93b4ff",
        "--bg": "#f5f7fb",
        "--accent-rgb": "30, 64, 175",
        "--navy-rgb": "11, 21, 51",
        "--gold-soft-rgb": "147, 180, 255"
      }
    },
    {
      name: "Ivory, Navy & Antique Gold",
      swatches: ["#102A43", "#D4A253"],
      vars: {
        "--navy": "#102a43",
        "--navy-dark": "#0a1929",
        "--navy-light": "#1e3a5f",
        "--accent": "#9a6b25",
        "--accent-hover": "#7a531a",
        "--accent-soft": "#fbf5e8",
        "--gold": "#9a6b25",
        "--gold-soft": "#d4a253",
        "--bg": "#faf8f4",
        "--accent-rgb": "154, 107, 37",
        "--navy-rgb": "16, 42, 67",
        "--gold-soft-rgb": "212, 162, 83"
      }
    },
    {
      name: "Slate Steel & Sapphire",
      swatches: ["#1E293B", "#2563EB"],
      vars: {
        "--navy": "#1e293b",
        "--navy-dark": "#0f172a",
        "--navy-light": "#334155",
        "--accent": "#2563eb",
        "--accent-hover": "#1d4ed8",
        "--accent-soft": "#eff6ff",
        "--gold": "#3b82f6",
        "--gold-soft": "#93c5fd",
        "--bg": "#f8fafc",
        "--accent-rgb": "37, 99, 235",
        "--navy-rgb": "30, 41, 59",
        "--gold-soft-rgb": "147, 197, 253"
      }
    },
    {
      name: "Heritage Forest & Brass",
      swatches: ["#143326", "#B08938"],
      vars: {
        "--navy": "#143326",
        "--navy-dark": "#0b1f17",
        "--navy-light": "#1e4736",
        "--accent": "#8f5e1c",
        "--accent-hover": "#724912",
        "--accent-soft": "#faf5ea",
        "--gold": "#9a6b25",
        "--gold-soft": "#d4a253",
        "--bg": "#f8faf7",
        "--accent-rgb": "143, 94, 28",
        "--navy-rgb": "20, 51, 38",
        "--gold-soft-rgb": "212, 162, 83"
      }
    },
    {
      name: "Executive Charcoal & Crimson",
      swatches: ["#1F2937", "#B00E0E"],
      vars: {
        "--navy": "#1f2937",
        "--navy-dark": "#111827",
        "--navy-light": "#374151",
        "--accent": "#b00e0e",
        "--accent-hover": "#8e0b0b",
        "--accent-soft": "#fef2f2",
        "--gold": "#b45309",
        "--gold-soft": "#e5b869",
        "--bg": "#f9fafb",
        "--accent-rgb": "176, 14, 14",
        "--navy-rgb": "31, 41, 55",
        "--gold-soft-rgb": "229, 184, 105"
      }
    }
  ];

  const FONTS = [
    { name: "Editorial Serif + Clean Sans", heading: 'Georgia, "Times New Roman", serif', body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
    { name: "Modern Geometric Sans", heading: '"Segoe UI", "Helvetica Neue", Arial, system-ui, sans-serif', body: '"Segoe UI", "Helvetica Neue", Arial, system-ui, sans-serif' },
    { name: "Classic Executive Serif", heading: 'Georgia, Cambria, "Times New Roman", Times, serif', body: 'Georgia, Cambria, "Times New Roman", Times, serif' }
  ];

  const STYLE_KEY = "demo_style_tlc_mobile_notary";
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
    try { sessionStorage.setItem(STYLE_KEY, JSON.stringify({ palette: pal.name, font: fnt.name })); } catch (err) {}
  }

  if (paletteList) {
    PALETTES.forEach((pal) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch-btn";
      btn.dataset.palette = pal.name;
      btn.innerHTML = `<span class="swatch-dots"><span class="swatch-dot" style="background:${pal.swatches[0]}"></span><span class="swatch-dot" style="background:${pal.swatches[1]}"></span></span><span>${pal.name}</span>`;
      btn.addEventListener("click", () => { state.palette = pal.name; applyStyleState(); });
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
      btn.addEventListener("click", () => { state.font = fnt.name; applyStyleState(); });
      fontList.appendChild(btn);
    });
  }
  applyStyleState();

  if (toggleBtn && panel) toggleBtn.addEventListener("click", () => { const open = panel.hidden; panel.hidden = !open; toggleBtn.setAttribute("aria-expanded", String(open)); });
  if (closeDrawerBtn && panel && toggleBtn) closeDrawerBtn.addEventListener("click", () => { panel.hidden = true; toggleBtn.setAttribute("aria-expanded", "false"); });
  if (resetStyleBtn) resetStyleBtn.addEventListener("click", () => { state = { palette: PALETTES[0].name, font: FONTS[0].name }; applyStyleState(); });

  const demoModal = document.getElementById("demoDisclaimerModal");
  const exploreDemoBtn = document.getElementById("exploreDemoBtn");
  const closeDemoModalX = document.getElementById("closeDemoModalX");
  const MODAL_KEY = "demo_modal_seen_tlc_mobile_notary";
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
    demoModal.addEventListener("cancel", () => { try { sessionStorage.setItem(MODAL_KEY, "1"); } catch (err) {} });
    demoModal.addEventListener("click", (e) => { if (e.target === demoModal) dismissDemoModal(); });
  }

  const cookieBanner = document.getElementById("cookieConsentBanner");
  const cookieAcceptBtn = document.getElementById("cookieAcceptBtn");
  const cookieEssentialBtn = document.getElementById("cookieEssentialBtn");
  const COOKIE_KEY = "demo_cookie_consent_tlc_mobile_notary";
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
    document.querySelectorAll(".js-open-cookie-prefs").forEach((btn) => btn.addEventListener("click", () => { cookieBanner.hidden = false; }));
  }

  const footerYear = document.getElementById("footerYear");
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());
})();
