(function () {
  // Configurable form submission endpoint (leave empty for static preview mode)
  const ESTIMATE_ENDPOINT = "";
  const BUSINESS_EMAIL = "service@peachtreerepair.com";
  const BUSINESS_PHONE_TEL = "tel:+14707799177";
  const BUSINESS_PHONE_LABEL = "(470) 779-9177";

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

  // 2. Navigation: Mobile Menu, Services Dropdown & Active Section Highlight
  const menuBtn = document.getElementById("mobileMenuBtn");
  const primaryNav = document.getElementById("primaryNav");
  const dropdownBtn = document.getElementById("servicesDropdownBtn");
  const dropdownMenu = document.getElementById("servicesDropdownMenu");

  function setDropdownOpen(isOpen) {
    if (!dropdownBtn || !dropdownMenu) return;
    dropdownMenu.hidden = !isOpen;
    dropdownBtn.setAttribute("aria-expanded", String(isOpen));
  }

  function closeMobileMenu() {
    if (!primaryNav || !menuBtn) return;
    primaryNav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  if (menuBtn && primaryNav) {
    menuBtn.addEventListener("click", () => {
      const open = primaryNav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    primaryNav.querySelectorAll("a, .js-open-estimate").forEach((el) => {
      el.addEventListener("click", () => {
        setDropdownOpen(false);
        closeMobileMenu();
      });
    });
  }

  if (dropdownBtn && dropdownMenu) {
    dropdownBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setDropdownOpen(dropdownMenu.hidden);
    });
    document.addEventListener("click", (e) => {
      if (!dropdownMenu.hidden && !dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
        setDropdownOpen(false);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !dropdownMenu.hidden) {
        setDropdownOpen(false);
        dropdownBtn.focus();
      }
    });
  }

  const navSectionLinks = document.querySelectorAll("[data-nav-section]");
  if (navSectionLinks.length && "IntersectionObserver" in window) {
    const sections = ["top", "coupons", "services", "service-areas", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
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
    sections.forEach((sec) => observer.observe(sec));
  }

  // 3. Coupon Copy Button & Interactive Coupon Card
  const copyCouponBtn = document.getElementById("copyCouponBtn");
  const couponStatus = document.getElementById("couponCopyStatus");
  if (copyCouponBtn) {
    copyCouponBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const code = copyCouponBtn.dataset.code || "143205";
      const originalLabel = copyCouponBtn.textContent;
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
          copied = true;
        }
      } catch (err) {}
      if (!copied) {
        const tmp = document.createElement("textarea");
        tmp.value = code;
        tmp.setAttribute("readonly", "");
        tmp.style.position = "absolute";
        tmp.style.left = "-9999px";
        document.body.appendChild(tmp);
        tmp.select();
        try {
          copied = document.execCommand("copy");
        } catch (err) {}
        document.body.removeChild(tmp);
      }
      copyCouponBtn.textContent = copied ? `Copied: ${code}` : `Code: ${code}`;
      if (couponStatus && copied) {
        couponStatus.dataset.original = couponStatus.dataset.original || couponStatus.textContent;
        couponStatus.textContent = `Coupon code ${code} copied to clipboard. Mention it when calling or submit it in the estimate form. ${couponStatus.dataset.original}`;
      }
      setTimeout(() => {
        copyCouponBtn.textContent = originalLabel;
      }, 2600);
    });
  }

  // 4. Estimate Request Modal & Form Handling
  const estimateModal = document.getElementById("estimateModal");
  const closeEstimateBtn = document.getElementById("closeEstimateModalBtn");
  const estimateForm = document.getElementById("estimateForm");
  const applianceSelect = document.getElementById("estAppliance");
  const couponInput = document.getElementById("estCoupon");
  const estimateStatus = document.getElementById("estimateFormStatus");
  const submitEstimateBtn = document.getElementById("submitEstimateBtn");

  function openEstimateModal(trigger) {
    if (!estimateModal) return;
    if (applianceSelect && trigger && trigger.dataset.appliance) {
      applianceSelect.value = trigger.dataset.appliance;
    }
    if (couponInput && trigger && trigger.dataset.coupon) {
      couponInput.value = trigger.dataset.coupon;
    }
    if (estimateStatus) {
      estimateStatus.hidden = true;
      estimateStatus.classList.remove("is-error");
      estimateStatus.innerHTML = "";
    }
    if (typeof estimateModal.showModal === "function") {
      estimateModal.showModal();
    }
  }

  document.querySelectorAll(".js-open-estimate").forEach((trigger) => {
    trigger.addEventListener("click", () => openEstimateModal(trigger));
    if (trigger.tagName !== "BUTTON" && trigger.tagName !== "A") {
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openEstimateModal(trigger);
        }
      });
    }
  });

  if (closeEstimateBtn && estimateModal) {
    closeEstimateBtn.addEventListener("click", () => estimateModal.close());
    estimateModal.addEventListener("click", (e) => {
      if (e.target === estimateModal) estimateModal.close();
    });
  }

  if (estimateForm && estimateStatus) {
    estimateForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!estimateForm.reportValidity()) return;

      const data = new FormData(estimateForm);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const email = String(data.get("email") || "").trim();
      const appliance = String(data.get("appliance") || "").trim();
      const preferredDate = String(data.get("preferredDate") || "").trim();
      const couponCode = String(data.get("couponCode") || "").trim();
      const problem = String(data.get("problem") || "").trim();

      if (ESTIMATE_ENDPOINT) {
        if (submitEstimateBtn) submitEstimateBtn.disabled = true;
        try {
          const resp = await fetch(ESTIMATE_ENDPOINT, {
            method: "POST",
            body: data,
            headers: { Accept: "application/json" }
          });
          if (!resp.ok) throw new Error(`Request failed (${resp.status})`);
          estimateStatus.hidden = false;
          estimateStatus.classList.remove("is-error");
          estimateStatus.textContent = `Thank you, ${name}. Your ${appliance} estimate request has been submitted.`;
          estimateForm.reset();
        } catch (err) {
          estimateStatus.hidden = false;
          estimateStatus.classList.add("is-error");
          estimateStatus.textContent = `Unable to submit online right now. Please call ${BUSINESS_PHONE_LABEL} or email ${BUSINESS_EMAIL}.`;
        } finally {
          if (submitEstimateBtn) submitEstimateBtn.disabled = false;
        }
        return;
      }

      // Static preview fallback: never simulate a fake backend submission
      const subject = encodeURIComponent(`Appliance Repair Estimate Request — ${appliance}`);
      const bodyLines = [
        `Customer Name: ${name}`,
        `Phone: ${phone}`,
        `Email: ${email}`,
        `Appliance Type: ${appliance}`,
        preferredDate ? `Preferred Date: ${preferredDate}` : null,
        couponCode ? `Coupon Code: ${couponCode}` : null,
        `Problem Description: ${problem}`
      ].filter(Boolean);
      const mailtoHref = `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

      estimateStatus.hidden = false;
      estimateStatus.classList.remove("is-error");
      estimateStatus.innerHTML = "";

      const msg = document.createElement("p");
      msg.textContent = "Preview mode: This demo is not yet connected to a live form backend. Send your request directly via email or call us now:";
      const actions = document.createElement("div");
      actions.className = "form-status-actions";

      const emailLink = document.createElement("a");
      emailLink.className = "btn btn-primary";
      emailLink.href = mailtoHref;
      emailLink.textContent = "Send via Email";

      const callLink = document.createElement("a");
      callLink.className = "btn btn-call";
      callLink.href = BUSINESS_PHONE_TEL;
      callLink.textContent = `Call ${BUSINESS_PHONE_LABEL}`;

      actions.appendChild(emailLink);
      actions.appendChild(callLink);
      estimateStatus.appendChild(msg);
      estimateStatus.appendChild(actions);
    });
  }

  // 5. Brand Customizer Drawer (Preset #1 = Peachtree Classic Green & Orange)
  const PALETTES = [
    {
      name: "Peachtree Classic Green & Orange",
      swatches: ["#064B28", "#F47716"],
      vars: {
        "--forest": "#064B28",
        "--dark-green": "#063B24",
        "--orange": "#F47716",
        "--orange-hover": "#d9650b",
        "--peach": "#FFC928",
        "--cream": "#FFFDF5",
        "--light-green": "#EAF2E9"
      }
    },
    {
      name: "Georgia Pine & Copper",
      swatches: ["#0B3D2E", "#D96B27"],
      vars: {
        "--forest": "#0B3D2E",
        "--dark-green": "#072B20",
        "--orange": "#D96B27",
        "--orange-hover": "#bf591b",
        "--peach": "#F7C948",
        "--cream": "#FAF8F2",
        "--light-green": "#E6EFEA"
      }
    },
    {
      name: "Deep Navy & Safety Amber",
      swatches: ["#122A4C", "#F59E0B"],
      vars: {
        "--forest": "#122A4C",
        "--dark-green": "#0B1D36",
        "--orange": "#F59E0B",
        "--orange-hover": "#d97706",
        "--peach": "#FDE047",
        "--cream": "#F8FAFC",
        "--light-green": "#E8EEF5"
      }
    },
    {
      name: "Slate Charcoal & Terracotta",
      swatches: ["#1F2937", "#E05A2B"],
      vars: {
        "--forest": "#1F2937",
        "--dark-green": "#111827",
        "--orange": "#E05A2B",
        "--orange-hover": "#c4491e",
        "--peach": "#FBBF24",
        "--cream": "#FAF9F6",
        "--light-green": "#ECEFF3"
      }
    },
    {
      name: "Emerald Workshop & Gold",
      swatches: ["#0F5132", "#E5A00D"],
      vars: {
        "--forest": "#0F5132",
        "--dark-green": "#093922",
        "--orange": "#E5A00D",
        "--orange-hover": "#c58606",
        "--peach": "#FFE066",
        "--cream": "#FFFDF7",
        "--light-green": "#E7F3EC"
      }
    }
  ];

  const FONTS = [
    {
      name: "Poppins + Inter",
      heading: '"Poppins", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      body: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    },
    {
      name: "Editorial Serif + Inter",
      heading: 'Georgia, "Times New Roman", serif',
      body: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    },
    {
      name: "Classic Executive Serif",
      heading: 'Georgia, Cambria, "Times New Roman", Times, serif',
      body: 'Georgia, Cambria, "Times New Roman", Times, serif'
    }
  ];

  const STYLE_KEY = "demo_style_peachtree_appliance_pro";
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

  if (paletteList || fontList) {
    applyStyleState();
  }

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

  // 6. Demo Disclaimer Modal (Client Preview Mode)
  const demoModal = document.getElementById("demoDisclaimerModal");
  const exploreDemoBtn = document.getElementById("exploreDemoBtn");
  const closeDemoModalX = document.getElementById("closeDemoModalX");
  const MODAL_KEY = "demo_modal_seen_peachtree_appliance_pro";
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

  // 7. Cookie & Local Cache Consent Banner
  const cookieBanner = document.getElementById("cookieConsentBanner");
  const cookieAcceptBtn = document.getElementById("cookieAcceptBtn");
  const cookieEssentialBtn = document.getElementById("cookieEssentialBtn");
  const COOKIE_KEY = "demo_cookie_consent_peachtree_appliance_pro";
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
