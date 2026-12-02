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
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  const form = document.getElementById("estimateForm");
  const successPanel = document.getElementById("estimateSuccessPanel");
  const successText = document.getElementById("estimateSuccessText");
  const sendAnotherBtn = document.getElementById("sendAnotherBtn");

  if (form) {
    const nameInput = document.getElementById("estName");
    const phoneInput = document.getElementById("estPhone");
    const emailInput = document.getElementById("estEmail");
    const serviceSel = document.getElementById("estService");
    const nameErr = document.getElementById("estNameError");
    const phoneErr = document.getElementById("estPhoneError");
    const emailErr = document.getElementById("estEmailError");
    const serviceErr = document.getElementById("estServiceError");
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function clearErr(input, err) {
      if (input) input.classList.remove("is-invalid");
      if (err) err.textContent = "";
    }

    if (nameInput) nameInput.addEventListener("input", () => clearErr(nameInput, nameErr));
    if (phoneInput) phoneInput.addEventListener("input", () => clearErr(phoneInput, phoneErr));
    if (emailInput) emailInput.addEventListener("input", () => clearErr(emailInput, emailErr));
    if (serviceSel) serviceSel.addEventListener("change", () => clearErr(serviceSel, serviceErr));

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearErr(nameInput, nameErr);
      clearErr(phoneInput, phoneErr);
      clearErr(emailInput, emailErr);
      clearErr(serviceSel, serviceErr);

      let firstInvalid = null;
      const caller = nameInput ? nameInput.value.trim() : "";
      const phone = phoneInput ? phoneInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const service = serviceSel ? serviceSel.value.trim() : "";

      if (!caller) {
        if (nameInput) nameInput.classList.add("is-invalid");
        if (nameErr) nameErr.textContent = "Please enter your name.";
        firstInvalid = firstInvalid || nameInput;
      }
      if (!phone || phone.replace(/\D/g, "").length < 7) {
        if (phoneInput) phoneInput.classList.add("is-invalid");
        if (phoneErr) phoneErr.textContent = "Please enter a valid phone number.";
        firstInvalid = firstInvalid || phoneInput;
      }
      if (!email || !emailPattern.test(email)) {
        if (emailInput) emailInput.classList.add("is-invalid");
        if (emailErr) emailErr.textContent = "Please enter a valid email address.";
        firstInvalid = firstInvalid || emailInput;
      }
      if (!service) {
        if (serviceSel) serviceSel.classList.add("is-invalid");
        if (serviceErr) serviceErr.textContent = "Please choose a cleaning service.";
        firstInvalid = firstInvalid || serviceSel;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (successPanel && successText) {
        successText.textContent = `Thank you, ${caller}! Your ${service} quote request has been logged in this preview. For immediate Atlanta scheduling, call or text Many Men Services at (404) 399-4765.`;
        form.hidden = true;
        successPanel.hidden = false;
      }
      form.reset();
    });

    if (sendAnotherBtn && successPanel) {
      sendAnotherBtn.addEventListener("click", () => {
        successPanel.hidden = true;
        form.hidden = false;
        if (nameInput) nameInput.focus();
      });
    }
  }

  // Dynamic Footer Copyright Year
  const footerYearEl = document.getElementById("footerYear");
  if (footerYearEl) {
    footerYearEl.textContent = String(new Date().getFullYear());
  }

  // Service Card & Custom Quote Preselection (#estimateForm)
  function preselectService(serviceName) {
    const estimateSec = document.getElementById("estimate");
    const serviceSel = document.getElementById("estService");
    const nameInput = document.getElementById("estName");
    if (serviceSel && serviceName) {
      const hasOption = Array.from(serviceSel.options).some((opt) => opt.value === serviceName);
      if (hasOption) serviceSel.value = serviceName;
    }
    if (estimateSec) estimateSec.scrollIntoView({ behavior: "smooth" });
    if (nameInput) setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
  }

  document.querySelectorAll("[data-service-select]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      preselectService(el.dataset.serviceSelect);
    });
  });

  // Scroll Fade-In (IntersectionObserver, respects prefers-reduced-motion)
  const revealEls = Array.from(document.querySelectorAll(".reveal-on-scroll"));
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (revealEls.length) {
    if (prefersReduced || typeof IntersectionObserver !== "function") {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  // Mobile Sticky Call / Quote Bar (appears after scrolling past hero CTA)
  const stickyBar = document.getElementById("mobileStickyBar");
  const heroActions = document.getElementById("heroActions");
  if (stickyBar && heroActions && typeof IntersectionObserver === "function") {
    const heroObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        stickyBar.classList.toggle("is-shown", !entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
    }, { threshold: 0 });
    heroObs.observe(heroActions);
  }

  // Customer Testimonials Carousel (3-card desktop / 1-card mobile, 5500ms autoplay, hover pause, swipe)
  const TESTIMONIALS = [
    {
      name: "Jessica R.",
      initials: "JR",
      service: "Home Cleaning · Atlanta, GA",
      quote: "Many Men Services made our entire home feel brand new. They arrived right on time, paid attention to every baseboard and kitchen counter, and left zero streaks."
    },
    {
      name: "Marcus T.",
      initials: "MT",
      service: "Move-Out Cleaning · Marietta, GA",
      quote: "Booked a move-out deep clean on short notice and got our full security deposit back without a single question. Super friendly crew and thorough from top to bottom."
    },
    {
      name: "Angela P.",
      initials: "AP",
      service: "Apartment Cleaning · Sandy Springs, GA",
      quote: "Scheduling was effortless and the team respected my work-from-home setup. My apartment kitchen and bathrooms have never sparkled like this."
    },
    {
      name: "David K.",
      initials: "DK",
      service: "Recurring Home Cleaning · Atlanta, GA",
      quote: "We switched to bi-weekly cleanings three months ago and it has been a lifesaver. Consistent quality every single visit and great communication."
    },
    {
      name: "Tanya W.",
      initials: "TW",
      service: "Custom Cleaning Plan · Metro Atlanta",
      quote: "They customized a plan around our busy family schedule and focused extra care on our living room and guest baths. Highly recommend to anyone in Atlanta!"
    }
  ];

  const testiTrack = document.getElementById("testiTrack");
  const testiDots = document.getElementById("testiDots");
  const testiPrev = document.getElementById("testiPrev");
  const testiNext = document.getElementById("testiNext");
  const testiViewport = document.getElementById("testiViewport");
  const testiSection = document.getElementById("testimonials");
  let activeTesti = 0;
  let testiTimer = null;

  function isMobileTesti() {
    return window.innerWidth <= 767;
  }

  function renderTestimonials() {
    if (!testiTrack) return;
    const count = isMobileTesti() ? 1 : 3;
    const indices = count === 1
      ? [activeTesti]
      : [
          (activeTesti - 1 + TESTIMONIALS.length) % TESTIMONIALS.length,
          activeTesti,
          (activeTesti + 1) % TESTIMONIALS.length
        ];

    testiTrack.innerHTML = indices.map((idx, pos) => {
      const item = TESTIMONIALS[idx];
      const isCenter = count === 1 || pos === 1;
      return `
        <article class="testi-card${isCenter ? " is-center" : ""}">
          <div class="testi-card-top">
            <span class="testi-stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
            <span class="testi-quote-mark" aria-hidden="true">&ldquo;</span>
          </div>
          <p class="testi-quote">&ldquo;${item.quote}&rdquo;</p>
          <div class="testi-author-row">
            <span class="testi-avatar" aria-hidden="true">${item.initials}</span>
            <div class="testi-author-meta">
              <span class="testi-author-name">${item.name} <span class="testi-verified" title="Verified Client" aria-hidden="true">&#10003;</span></span>
              <span class="testi-service-tag">${item.service}</span>
            </div>
          </div>
        </article>
      `;
    }).join("");

    if (testiDots) {
      Array.from(testiDots.querySelectorAll(".testi-dot")).forEach((dot, i) => {
        dot.classList.toggle("is-active", i === activeTesti);
      });
    }
  }

  if (testiTrack && testiDots) {
    testiDots.innerHTML = TESTIMONIALS.map((item, i) => (
      `<button type="button" class="testi-dot${i === 0 ? " is-active" : ""}" data-testi="${i}" aria-label="View review by ${item.name}"></button>`
    )).join("");

    testiDots.querySelectorAll(".testi-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        activeTesti = Number(dot.dataset.testi || 0);
        renderTestimonials();
        resetTestiAutoplay();
      });
    });

    function startTestiAutoplay() {
      if (prefersReduced || testiTimer) return;
      testiTimer = setInterval(() => {
        activeTesti = (activeTesti + 1) % TESTIMONIALS.length;
        renderTestimonials();
      }, 5500);
    }

    function stopTestiAutoplay() {
      if (!testiTimer) return;
      clearInterval(testiTimer);
      testiTimer = null;
    }

    function resetTestiAutoplay() {
      stopTestiAutoplay();
      startTestiAutoplay();
    }

    if (testiPrev) testiPrev.addEventListener("click", () => { activeTesti = (activeTesti - 1 + TESTIMONIALS.length) % TESTIMONIALS.length; renderTestimonials(); resetTestiAutoplay(); });
    if (testiNext) testiNext.addEventListener("click", () => { activeTesti = (activeTesti + 1) % TESTIMONIALS.length; renderTestimonials(); resetTestiAutoplay(); });

    if (testiSection) {
      testiSection.addEventListener("mouseenter", stopTestiAutoplay);
      testiSection.addEventListener("mouseleave", startTestiAutoplay);
      testiSection.addEventListener("focusin", stopTestiAutoplay);
      testiSection.addEventListener("focusout", startTestiAutoplay);
    }

    if (testiViewport) {
      let startX = 0;
      testiViewport.addEventListener("touchstart", (e) => {
        if (e.touches && e.touches.length) startX = e.touches[0].clientX;
        stopTestiAutoplay();
      }, { passive: true });
      testiViewport.addEventListener("touchend", (e) => {
        if (e.changedTouches && e.changedTouches.length) {
          const dx = e.changedTouches[0].clientX - startX;
          if (Math.abs(dx) >= 45) {
            activeTesti = dx < 0
              ? (activeTesti + 1) % TESTIMONIALS.length
              : (activeTesti - 1 + TESTIMONIALS.length) % TESTIMONIALS.length;
            renderTestimonials();
          }
        }
        resetTestiAutoplay();
      }, { passive: true });
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderTestimonials, 150);
    });

    renderTestimonials();
    startTestiAutoplay();
  }

  const PALETTES = [
    {
      name: "Many Men Royal Blue & Navy",
      swatches: ["#0052C2", "#0F2038"],
      vars: {
        "--primary": "#0052c2",
        "--primary-hover": "#003e96",
        "--primary-soft": "#e6f0fc",
        "--navy": "#0f2038",
        "--navy-dark": "#091526",
        "--surface-alt": "#f4f8fc",
        "--border": "#dbe6f3"
      }
    },
    {
      name: "Teal Fresh & Deep Slate",
      swatches: ["#0D9488", "#0F172A"],
      vars: {
        "--primary": "#0d9488",
        "--primary-hover": "#0f766e",
        "--primary-soft": "#e6f7f5",
        "--navy": "#0f172a",
        "--navy-dark": "#020617",
        "--surface-alt": "#f2fbfa",
        "--border": "#ccebe7"
      }
    },
    {
      name: "Cobalt & Sparkle Gold",
      swatches: ["#1D4ED8", "#F59E0B"],
      vars: {
        "--primary": "#1d4ed8",
        "--primary-hover": "#1e40af",
        "--primary-soft": "#e8effe",
        "--navy": "#172554",
        "--navy-dark": "#0f172a",
        "--surface-alt": "#f5f8ff",
        "--border": "#d7e3fc"
      }
    },
    {
      name: "Executive Charcoal & Sky",
      swatches: ["#1F2937", "#0284C7"],
      vars: {
        "--primary": "#0284c7",
        "--primary-hover": "#0369a1",
        "--primary-soft": "#e6f4fc",
        "--navy": "#1f2937",
        "--navy-dark": "#111827",
        "--surface-alt": "#f4f8fb",
        "--border": "#dbe5ee"
      }
    },
    {
      name: "Fresh Emerald & Navy",
      swatches: ["#047857", "#0F2038"],
      vars: {
        "--primary": "#047857",
        "--primary-hover": "#065f46",
        "--primary-soft": "#e6f5ef",
        "--navy": "#0f2038",
        "--navy-dark": "#091526",
        "--surface-alt": "#f3faf7",
        "--border": "#cfe8de"
      }
    }
  ];

  const FONTS = [
    { name: "Modern Geometric Sans", heading: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
    { name: "Editorial Serif + Clean Sans", heading: 'Georgia, "Times New Roman", serif', body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
    { name: "Classic Executive Serif", heading: 'Georgia, Cambria, "Times New Roman", Times, serif', body: 'Georgia, Cambria, "Times New Roman", Times, serif' }
  ];

  const STYLE_KEY = "demo_style_many_men_services";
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
  const MODAL_KEY = "demo_modal_seen_many_men_services";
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
  const COOKIE_KEY = "demo_cookie_consent_many_men_services";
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
})();
