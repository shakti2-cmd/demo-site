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

  // -----------------------------------------------------------------------
  // Dedicated 6-Step Guided Mobile Notary AI Quote Assistant (#tlcNotaryGuidedModal)
  // NE Oklahoma & SE Kansas Deterministic Pricing Engine + Live API Integration
  // -----------------------------------------------------------------------
  function fillScannableInsightList(listEl, items) {
    if (!listEl) return;
    listEl.innerHTML = '';
    (items || []).forEach(function (raw) {
      var txt = String(raw || '').trim();
      if (!txt) return;
      var li = document.createElement('li');
      var m = txt.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
      if (m) {
        var st = document.createElement('strong');
        st.textContent = m[1].trim() + (m[2] ? ' ' : '');
        li.appendChild(st);
        if (m[2]) li.appendChild(document.createTextNode(m[2].replace(/\*\*/g, '').trim()));
      } else {
        var colonIdx = txt.indexOf(':');
        if (colonIdx > 1 && colonIdx <= 28) {
          var st2 = document.createElement('strong');
          st2.textContent = txt.slice(0, colonIdx + 1) + ' ';
          li.appendChild(st2);
          li.appendChild(document.createTextNode(txt.slice(colonIdx + 1).replace(/\*\*/g, '').trim()));
        } else {
          li.textContent = txt.replace(/\*\*/g, '');
        }
      }
      listEl.appendChild(li);
    });
  }

  function stripMdBold(items) {
    return (items || []).map(function (s) { return String(s || '').replace(/\*\*/g, '').trim(); }).filter(Boolean);
  }

  function syncInsightDetails(detailsEl) {
    if (!detailsEl) return;
    detailsEl.open = typeof window !== 'undefined' ? window.innerWidth > 767 : true;
  }

  var TLC_BASE_INFO = {
    baseLocation: 'NE Oklahoma / Tulsa Metro (74103)',
    lat: 36.1540,
    lng: -95.9928
  };

  var COMMON_ZIP_COORDS = {
    // NE Oklahoma
    '74103': [36.1540, -95.9928], '74104': [36.1489, -95.9562], '74105': [36.1032, -95.9684],
    '74133': [36.0289, -95.8878], '74136': [36.0545, -95.9619], '74003': [36.7473, -95.9808],
    '74006': [36.7418, -95.9324], '74011': [36.0609, -95.7975], '74012': [36.0526, -95.7908],
    '74017': [36.3126, -95.6161], '74055': [36.2695, -95.8547], '74301': [36.3084, -95.3169],
    '74344': [36.5934, -94.7691], '74354': [36.8745, -94.8775], '74401': [35.7479, -95.3697],
    // SE Kansas
    '67301': [37.2242, -95.7083], '67337': [37.0373, -95.6164], '67357': [37.3403, -95.2611],
    '66762': [37.4109, -94.7049]
  };

  var leafletLoadPromise = null;

  function haversineKm(lat1, lng1, lat2, lng2) {
    var toRad = Math.PI / 180;
    var dLat = (lat2 - lat1) * toRad;
    var dLng = (lng2 - lng1) * toRad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function estimateDrivingKm(baseLat, baseLng, custLat, custLng) {
    return Math.round(haversineKm(baseLat, baseLng, custLat, custLng) * 1.25 * 10) / 10;
  }

  function loadLeafletOnce() {
    if (window.L && typeof window.L.map === 'function') return Promise.resolve(window.L);
    if (leafletLoadPromise) return leafletLoadPromise;
    leafletLoadPromise = new Promise(function (resolve, reject) {
      if (!document.querySelector('link[data-leaflet-css]')) {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
        link.setAttribute('data-leaflet-css', '1');
        document.head.appendChild(link);
      }
      var loadScript = function (src, onFail) {
        var s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = function () {
          if (window.L && typeof window.L.map === 'function') resolve(window.L);
          else if (onFail) onFail();
          else reject(new Error('Leaflet unavailable'));
        };
        s.onerror = function () {
          if (onFail) onFail();
          else reject(new Error('Leaflet load failed'));
        };
        document.head.appendChild(s);
      };
      loadScript('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js', function () {
        loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', null);
      });
    });
    return leafletLoadPromise;
  }

  function geocodeQueryToCoords(rawQuery) {
    var q = String(rawQuery || '').trim();
    var zipM = q.match(/\b(\d{5})\b/);
    if (zipM && COMMON_ZIP_COORDS[zipM[1]] && q.replace(/\D/g, '') === zipM[1]) {
      var c = COMMON_ZIP_COORDS[zipM[1]];
      return Promise.resolve({ lat: c[0], lng: c[1], zip: zipM[1], label: zipM[1] });
    }
    var url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&addressdetails=1&q=' + encodeURIComponent(q);
    return fetch(url, { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return []; }); })
      .then(function (arr) {
        if (Array.isArray(arr) && arr.length) {
          var hit = arr[0];
          var lat = Number(hit.lat);
          var lng = Number(hit.lon);
          var post = hit.address && hit.address.postcode ? String(hit.address.postcode).slice(0, 5) : (zipM ? zipM[1] : '');
          if (isFinite(lat) && isFinite(lng)) {
            return { lat: lat, lng: lng, zip: post, label: hit.display_name || q };
          }
        }
        if (zipM && COMMON_ZIP_COORDS[zipM[1]]) {
          var fc = COMMON_ZIP_COORDS[zipM[1]];
          return { lat: fc[0], lng: fc[1], zip: zipM[1], label: zipM[1] };
        }
        return null;
      })
      .catch(function () {
        if (zipM && COMMON_ZIP_COORDS[zipM[1]]) {
          var fc = COMMON_ZIP_COORDS[zipM[1]];
          return { lat: fc[0], lng: fc[1], zip: zipM[1], label: zipM[1] };
        }
        return null;
      });
  }

  function createTlcMapController(opts) {
    var map = null;
    var baseMarker = null;
    var custMarker = null;
    var routeLine = null;
    var baseInfo = TLC_BASE_INFO;
    var mapCard = opts.containerEl ? opts.containerEl.closest('.demo-map-card') : null;
    var doneBtn = mapCard ? mapCard.querySelector('[data-map-done-btn]') : null;
    var parentDialog = mapCard ? mapCard.closest('dialog') : null;
    var isFullscreen = false;

    function syncMapInteractionLock() {
      if (!map) return;
      if (isFullscreen) {
        if (map.dragging) map.dragging.enable();
        if (map.touchZoom) map.touchZoom.enable();
        if (map.doubleClickZoom) map.doubleClickZoom.enable();
        if (map.boxZoom) map.boxZoom.enable();
        if (map.keyboard) map.keyboard.enable();
      } else {
        if (map.dragging) map.dragging.disable();
        if (map.touchZoom) map.touchZoom.disable();
        if (map.doubleClickZoom) map.doubleClickZoom.disable();
        if (map.boxZoom) map.boxZoom.disable();
        if (map.keyboard) map.keyboard.disable();
      }
    }

    function setFullscreen(on) {
      if (!mapCard) return;
      isFullscreen = Boolean(on);
      mapCard.classList.toggle('is-map-fullscreen', isFullscreen);
      if (doneBtn) doneBtn.hidden = !isFullscreen;
      syncMapInteractionLock();
      if (map) {
        setTimeout(function () { if (map) map.invalidateSize(); }, 60);
        setTimeout(function () { if (map) map.invalidateSize(); }, 220);
      }
    }

    if (doneBtn) {
      doneBtn.addEventListener('click', function () { setFullscreen(false); });
    }
    if (parentDialog) {
      parentDialog.addEventListener('close', function () {
        if (isFullscreen) setFullscreen(false);
      });
      parentDialog.addEventListener('cancel', function (ev) {
        if (isFullscreen) {
          ev.preventDefault();
          setFullscreen(false);
        }
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && isFullscreen) {
        ev.preventDefault();
        ev.stopPropagation();
        setFullscreen(false);
      }
    }, true);

    function setStatus(msg, isErr) {
      if (!opts.statusEl) return;
      opts.statusEl.textContent = msg || '';
      opts.statusEl.classList.toggle('is-error', Boolean(isErr));
    }

    function updateReadout(km) {
      if (opts.baseNameEl) opts.baseNameEl.textContent = baseInfo.baseLocation;
      if (km == null || !isFinite(km)) {
        if (opts.kmEl) opts.kmEl.textContent = opts.emptyHint;
        if (opts.pillEl) {
          opts.pillEl.textContent = opts.defaultPill;
          opts.pillEl.classList.remove('is-manual');
        }
        return;
      }
      if (opts.kmEl) opts.kmEl.textContent = km.toFixed(1) + ' km from ' + baseInfo.baseLocation;
      var tier = opts.describeTier(km);
      if (opts.pillEl) {
        opts.pillEl.textContent = tier.label;
        opts.pillEl.classList.toggle('is-manual', Boolean(tier.isManual));
      }
    }

    function placeCustomerPin(lat, lng, statusMsg) {
      var km = estimateDrivingKm(baseInfo.lat, baseInfo.lng, lat, lng);
      if (opts.onPinChange) opts.onPinChange(lat, lng, km, baseInfo);
      updateReadout(km);
      if (statusMsg) setStatus(statusMsg, false);
      if (map && window.L) {
        if (!custMarker) {
          custMarker = window.L.marker([lat, lng], { draggable: true }).addTo(map);
          custMarker.on('dragend', function () {
            var pos = custMarker.getLatLng();
            placeCustomerPin(pos.lat, pos.lng, 'Pin moved — distance updated.');
          });
        } else {
          custMarker.setLatLng([lat, lng]);
        }
        if (routeLine) routeLine.setLatLngs([[baseInfo.lat, baseInfo.lng], [lat, lng]]);
        else {
          routeLine = window.L.polyline([[baseInfo.lat, baseInfo.lng], [lat, lng]], {
            color: opts.accentColor,
            weight: 3,
            dashArray: '6, 6'
          }).addTo(map);
        }
        map.fitBounds(window.L.latLngBounds([[baseInfo.lat, baseInfo.lng], [lat, lng]]).pad(0.28), { maxZoom: 12 });
      }
    }

    function ensureInit() {
      if (!opts.containerEl) return;
      loadLeafletOnce().then(function (L) {
        if (!map) {
          map = L.map(opts.containerEl, { zoomControl: true, scrollWheelZoom: false }).setView([baseInfo.lat, baseInfo.lng], 10);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap',
            maxZoom: 18
          }).addTo(map);
          baseMarker = L.circleMarker([baseInfo.lat, baseInfo.lng], {
            radius: 8,
            color: '#FFFFFF',
            weight: 2,
            fillColor: opts.accentColor,
            fillOpacity: 1
          }).addTo(map).bindTooltip('Base: ' + baseInfo.baseLocation, { direction: 'top' });
          map.on('click', function (ev) {
            if (!isFullscreen) return;
            placeCustomerPin(ev.latlng.lat, ev.latlng.lng, 'Location pinned — drag marker to adjust.');
          });
          syncMapInteractionLock();
        }
        setTimeout(function () { if (map) map.invalidateSize(); }, 80);
        var cur = opts.getPin ? opts.getPin() : null;
        if (cur) placeCustomerPin(cur.lat, cur.lng, '');
      }).catch(function () {
        setStatus('Map tiles unavailable right now — enter ZIP above for distance estimate.', true);
      });
    }

    function reset() {
      if (isFullscreen) setFullscreen(false);
      if (map && custMarker) { map.removeLayer(custMarker); custMarker = null; }
      if (map && routeLine) { map.removeLayer(routeLine); routeLine = null; }
      if (map) map.setView([baseInfo.lat, baseInfo.lng], 10);
      updateReadout(null);
      setStatus('', false);
    }

    function useGps() {
      if (!navigator.geolocation) {
        setStatus('GPS is not supported in this browser. Tap the map or enter a ZIP code.', true);
        return;
      }
      if (opts.gpsBtn) opts.gpsBtn.disabled = true;
      setStatus('Getting your GPS location\u2026', false);
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          if (opts.gpsBtn) opts.gpsBtn.disabled = false;
          placeCustomerPin(pos.coords.latitude, pos.coords.longitude, 'GPS location pinned — distance calculated.');
          if (opts.onGpsPinned) opts.onGpsPinned(pos.coords.latitude, pos.coords.longitude);
        },
        function () {
          if (opts.gpsBtn) opts.gpsBtn.disabled = false;
          setStatus('Location access was denied or timed out. Tap the map or enter a ZIP code instead.', true);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
      );
    }

    function locateQuery(queryText) {
      setFullscreen(true);
      var q = String(queryText || '').trim();
      if (!q) {
        setStatus('Tap anywhere on the map to drop your pin, or enter a NE OK / SE KS ZIP.', false);
        return Promise.resolve(null);
      }
      if (opts.findBtn) opts.findBtn.disabled = true;
      setStatus('Finding "' + q + '" on the map\u2026', false);
      return geocodeQueryToCoords(q).then(function (hit) {
        if (opts.findBtn) opts.findBtn.disabled = false;
        if (!hit) {
          setStatus('Could not locate "' + q + '". Tap the map directly to drop your pin.', true);
          return null;
        }
        placeCustomerPin(hit.lat, hit.lng, 'Pinned "' + q + '" — drag pin to fine-tune.');
        return hit;
      });
    }

    return {
      ensureInit: ensureInit,
      placeCustomerPin: placeCustomerPin,
      locateQuery: locateQuery,
      useGps: useGps,
      reset: reset,
      setFullscreen: setFullscreen
    };
  }

  var activeDispatchCount = 0;
  function modalDispatchBeforeUnload(e) {
    e.preventDefault();
    e.returnValue = '';
    return '';
  }

  function setModalDispatching(dialogEl, isBusy, opts) {
    if (!dialogEl) return;
    var wasBusy = dialogEl.dataset.dispatching === 'true';
    if (dialogEl._dispatchStageTimer) {
      clearTimeout(dialogEl._dispatchStageTimer);
      dialogEl._dispatchStageTimer = null;
    }

    if (!dialogEl._dispatchGuardsBound) {
      dialogEl._dispatchGuardsBound = true;
      dialogEl.addEventListener('cancel', function (ev) {
        if (dialogEl.dataset.dispatching === 'true') {
          ev.preventDefault();
        }
      });
    }

    var overlay = dialogEl.querySelector(':scope > .modal-dispatch-overlay');
    if (!overlay && isBusy) {
      overlay = document.createElement('div');
      overlay.className = 'modal-dispatch-overlay';
      overlay.setAttribute('role', 'status');
      overlay.setAttribute('aria-live', 'assertive');
      overlay.setAttribute('aria-busy', 'true');
      overlay.hidden = true;
      var card = document.createElement('div');
      card.className = 'modal-dispatch-card';
      var spin = document.createElement('div');
      spin.className = 'modal-dispatch-spinner';
      spin.setAttribute('aria-hidden', 'true');
      var h = document.createElement('p');
      h.className = 'modal-dispatch-title';
      var sub = document.createElement('p');
      sub.className = 'modal-dispatch-sub';
      card.appendChild(spin);
      card.appendChild(h);
      card.appendChild(sub);
      overlay.appendChild(card);
      dialogEl.appendChild(overlay);
    }

    if (isBusy) {
      if (!wasBusy) {
        dialogEl.dataset.dispatching = 'true';
        activeDispatchCount++;
        if (activeDispatchCount === 1) {
          window.addEventListener('beforeunload', modalDispatchBeforeUnload);
        }
      }
      if (overlay) {
        var titleEl = overlay.querySelector('.modal-dispatch-title');
        var subEl = overlay.querySelector('.modal-dispatch-sub');
        if (titleEl) titleEl.textContent = (opts && opts.title) || 'Sending your request...';
        if (subEl) subEl.textContent = (opts && opts.subtitle) || "Please don't refresh or close this window \u2014 this only takes a few seconds.";
        overlay.setAttribute('aria-busy', 'true');
        overlay.hidden = false;
      }
    } else {
      if (wasBusy) {
        delete dialogEl.dataset.dispatching;
        activeDispatchCount = Math.max(0, activeDispatchCount - 1);
        if (activeDispatchCount === 0) {
          window.removeEventListener('beforeunload', modalDispatchBeforeUnload);
        }
      }
      if (overlay) {
        overlay.setAttribute('aria-busy', 'false');
        overlay.hidden = true;
      }
    }
  }

  var tlcModal = document.getElementById('tlcNotaryGuidedModal');
  if (tlcModal) {
    var TLC_API_BASE = 'https://api.noelayala.dev';

    var TLC_NOTARY_PRICING_CONFIG = {
      perActFee: 5.0,
      loanSigningBasePackage: 150.0,
      standardRegionalTravelFee: 55.0,
      extendedRegionalTravelFee: 75.0,
      biStateCorridorTravelFee: 95.0,
      facilityCoordinationFee: 25.0,
      afterHoursEmergencyFee: 35.0,
      witnessCoordinationFee: 35.0,
      multiDocHandlingFee: 20.0,
      serviceZipPrefixes: ['740', '741', '743', '744', '667', '673']
    };

    function calculateTlcNotaryQuote(state) {
      var cfg = TLC_NOTARY_PRICING_CONFIG;
      if (!cfg || typeof cfg.perActFee !== 'number') {
        return { requiresManualQuote: true, reason: 'Pricing configuration unavailable.' };
      }

      var isMoreThan10 = state.docCount === 'More than 10';
      var idIssue = state.hasValidId === 'No';
      var availIssue = state.allAvailable === 'No' || state.allAvailable === 'Some Unavailable';

      var docCountMap = {
        '1 Document': 1,
        '2 - 3 Documents': 3,
        '4 - 6 Documents': 5,
        '7 - 10 Documents': 8,
        'More than 10': 11
      };
      var signerCountMap = {
        '1 Signer': 1,
        '2 Signers': 2,
        '3 Signers': 3,
        '4 or More Signers': 4
      };
      var docs = docCountMap[state.docCount] || 1;
      var signers = signerCountMap[state.signerCount] || 1;
      var isLoanSigning = state.docTypes.indexOf('Loan Documents') !== -1;
      var hasTitle42 = state.docTypes.indexOf('Title 42 (OK Only)') !== -1;

      var notarialFee = isLoanSigning
        ? cfg.loanSigningBasePackage
        : docs * signers * cfg.perActFee;

      var zipTrimmed = String(state.zip || '').trim();
      var distanceKm = typeof state.distanceKm === 'number' && isFinite(state.distanceKm)
        ? state.distanceKm
        : (COMMON_ZIP_COORDS[zipTrimmed]
          ? estimateDrivingKm(TLC_BASE_INFO.lat, TLC_BASE_INFO.lng, COMMON_ZIP_COORDS[zipTrimmed][0], COMMON_ZIP_COORDS[zipTrimmed][1])
          : null);
      var zipPrefix = zipTrimmed.slice(0, 3);
      var isRegionalPrefix = cfg.serviceZipPrefixes.indexOf(zipPrefix) !== -1;
      var isOutOfArea = distanceKm !== null ? distanceKm > 130 : !isRegionalPrefix;
      var isFacility = state.locationType === 'Hospital / Medical Facility' || state.locationType === 'Nursing Home / Assisted Living';

      var baseDistanceTravel = isOutOfArea
        ? null
        : distanceKm !== null
        ? (distanceKm <= 40 ? cfg.standardRegionalTravelFee : distanceKm <= 80 ? cfg.extendedRegionalTravelFee : cfg.biStateCorridorTravelFee)
        : cfg.standardRegionalTravelFee;

      var travelTierLabel = isOutOfArea
        ? (distanceKm !== null ? distanceKm.toFixed(1) + ' km (>130 km manual quote)' : 'Outside NE OK & SE KS')
        : distanceKm !== null
        ? (distanceKm <= 40 ? distanceKm.toFixed(1) + ' km (0\u201340 km standard NE OK)' : distanceKm <= 80 ? distanceKm.toFixed(1) + ' km (40.1\u201380 km extended NE OK / SE KS)' : distanceKm.toFixed(1) + ' km (80.1\u2013130 km bi-state corridor)')
        : 'NE Oklahoma / SE Kansas regional';

      var travelFee = isOutOfArea ? null : baseDistanceTravel + (isFacility ? cfg.facilityCoordinationFee : 0);

      var additionalFee = 0;
      var addNotes = [];
      if (isOutOfArea && isFacility) {
        additionalFee += cfg.facilityCoordinationFee;
        addNotes.push('Hospital / facility coordination');
      }
      var urgentDate = String(state.dateOption || '').indexOf('ASAP') !== -1 ||
        String(state.dateOption || '').indexOf('2') !== -1;
      var afterHoursTime = String(state.timeOption || '').indexOf('Evening') !== -1 ||
        String(state.timeOption || '').indexOf('Late Night') !== -1;
      if (urgentDate || afterHoursTime) {
        additionalFee += cfg.afterHoursEmergencyFee;
        addNotes.push('After-hours / urgent dispatch');
      }
      if (state.witnesses === 'Yes, I Need Witnesses') {
        additionalFee += cfg.witnessCoordinationFee;
        addNotes.push('Witness coordination');
      }
      if (!isLoanSigning && (docs === 5 || docs === 8)) {
        additionalFee += cfg.multiDocHandlingFee;
        addNotes.push('Multi-document handling');
      }

      var reviewReasons = [];
      if (isOutOfArea) {
        reviewReasons.push(
          (distanceKm !== null ? distanceKm.toFixed(1) + ' km from ' + TLC_BASE_INFO.baseLocation + ' (>130 km radius)' : 'ZIP ' + state.zip) +
          ' is outside our standard NE Oklahoma & SE Kansas service area \u2014 travel fee requires a manual quote from Trinette Collier.'
        );
      }
      if (hasTitle42) {
        reviewReasons.push(
          'Title 42 (OK Only) selected \u2014 applicable to Oklahoma vehicle/lien procedures only; please have all Oklahoma Title 42 forms ready for verification.'
        );
      }
      if (idIssue) {
        reviewReasons.push(
          'Signer photo ID verification needed \u2014 Oklahoma & Kansas law requires an unexpired government-issued photo ID.'
        );
      }
      if (availIssue) {
        reviewReasons.push(
          'Signer availability review \u2014 all signers must appear in person before the notary; Trinette Collier will confirm split or alternate scheduling.'
        );
      }
      if (isMoreThan10) {
        reviewReasons.push(
          'High-volume signing (10+ documents) \u2014 base estimate shown for 11 acts; final multi-package rate will be confirmed directly.'
        );
      }

      var serviceSubtotal = notarialFee + additionalFee;
      var total = isOutOfArea ? serviceSubtotal : serviceSubtotal + travelFee;

      var fallbackTips = [
        isLoanSigning
          ? 'Includes mobile loan signing package; statutory notarial acts are itemized separately from NE OK / SE KS travel.'
          : 'Base notarial fee ($5/act) is itemized separately from mobile travel across NE Oklahoma & SE Kansas.'
      ];
      if (hasTitle42) {
        fallbackTips.push('Title 42 notarizations apply to Oklahoma transactions only; confirm all Oklahoma title/lien forms are complete.');
      }
      if (state.hasValidId === 'Not Sure' || state.hasValidId === 'No') {
        fallbackTips.push('Oklahoma & Kansas notarizations require an unexpired government-issued photo ID (Driver License, State ID, or US Passport).');
      }
      if (state.witnesses === "I'm Not Sure" || state.witnesses === 'Yes, I Need Witnesses') {
        fallbackTips.push('Please confirm witness requirements with your document preparer; TLC Mobile Notary can coordinate witnesses if requested.');
      }
      if (availIssue) {
        fallbackTips.push('All signers must appear in person before the notary; Trinette Collier will coordinate scheduling options.');
      }

      var formattedTotal = isOutOfArea
        ? '$' + serviceSubtotal.toFixed(2) + ' + Travel Fee (TBD)'
        : '$' + total.toFixed(2);

      return {
        requiresManualQuote: false,
        isOutOfArea: isOutOfArea,
        hasTitle42: hasTitle42,
        distanceKm: distanceKm,
        baseLocation: TLC_BASE_INFO.baseLocation,
        travelTierLabel: travelTierLabel,
        reviewReasons: reviewReasons,
        notarialFee: notarialFee,
        travelFee: travelFee,
        additionalFee: additionalFee,
        serviceSubtotal: serviceSubtotal,
        total: total,
        additionalNotes: addNotes,
        fallbackTips: fallbackTips,
        formattedTotal: formattedTotal
      };
    }

    var tlcState = {
      step: 1,
      docTypes: [],
      docCount: '',
      signerCount: '',
      locationType: '',
      zip: '',
      pinLat: null,
      pinLng: null,
      distanceKm: null,
      dateOption: '',
      customDate: '',
      timeOption: '',
      hasValidId: '',
      allAvailable: '',
      witnesses: '',
      notes: '',
      name: '',
      phone: '',
      email: '',
      quote: null,
      aiNotes: []
    };

    var tlcTriggerEl = null;
    var tlcCloseBtn = document.getElementById('closeTlcGuidedBtn');
    var tlcProgressWrap = document.getElementById('tlcGuidedProgressWrap');
    var tlcStepCounter = document.getElementById('tlcGuidedStepCounter');
    var tlcPctEl = document.getElementById('tlcGuidedPct');
    var tlcNav = document.getElementById('tlcGuidedNav');
    var tlcBackBtn = document.getElementById('tlcBackBtn');
    var tlcNextBtn = document.getElementById('tlcNextBtn');
    var tlcStepErr = document.getElementById('tlcStepError');
    var tlcZipInput = document.getElementById('tlcZipInput');
    var tlcSampleZipBtn = document.getElementById('tlcSampleZipBtn');
    var tlcCustomDateWrap = document.getElementById('tlcCustomDateWrap');
    var tlcCustomDate = document.getElementById('tlcCustomDate');
    var tlcNotesInput = document.getElementById('tlcNotesInput');
    var tlcContactName = document.getElementById('tlcContactName');
    var tlcContactPhone = document.getElementById('tlcContactPhone');
    var tlcContactEmail = document.getElementById('tlcContactEmail');
    var tlcStepQuote = document.getElementById('tlcStepQuote');
    var tlcStepSuccess = document.getElementById('tlcStepSuccess');
    var tlcSummaryGrid = document.getElementById('tlcSummaryGrid');
    var tlcManualNotice = document.getElementById('tlcManualNotice');
    var tlcCostTable = document.getElementById('tlcCostTable');
    var tlcOutOfAreaNote = document.getElementById('tlcOutOfAreaNote');
    var tlcFeeNotarial = document.getElementById('tlcFeeNotarial');
    var tlcFeeTravel = document.getElementById('tlcFeeTravel');
    var tlcFeeAdditional = document.getElementById('tlcFeeAdditional');
    var tlcFeeTotal = document.getElementById('tlcFeeTotal');
    var tlcStreetAddress = document.getElementById('tlcStreetAddress');
    var tlcQuoteActionErr = document.getElementById('tlcQuoteActionErr');
    var tlcBookThinking = document.getElementById('tlcBookThinking');
    var tlcRequestApptBtn = document.getElementById('tlcRequestApptBtn');
    var tlcSpeakNotaryBtn = document.getElementById('tlcSpeakNotaryBtn');
    var tlcQuoteEditBtn = document.getElementById('tlcQuoteEditBtn');
    var tlcSuccessTitle = document.getElementById('tlcSuccessTitle');
    var tlcSuccessMsg = document.getElementById('tlcSuccessMsg');
    var tlcSuccessLeadId = document.getElementById('tlcSuccessLeadId');
    var tlcSuccessCloseBtn = document.getElementById('tlcSuccessCloseBtn');

    if (tlcCustomDate) {
      tlcCustomDate.min = new Date().toISOString().split('T')[0];
    }

    var tlcUseGpsBtn = document.getElementById('tlcUseGpsBtn');
    var tlcFindOnMapBtn = document.getElementById('tlcFindOnMapBtn');
    var tlcMapCtrl = createTlcMapController({
      containerEl: document.getElementById('tlcLocationMap'),
      baseNameEl: document.getElementById('tlcDistanceBaseName'),
      kmEl: document.getElementById('tlcDistanceKm'),
      pillEl: document.getElementById('tlcDistanceTierPill'),
      statusEl: document.getElementById('tlcMapStatus'),
      gpsBtn: tlcUseGpsBtn,
      findBtn: tlcFindOnMapBtn,
      accentColor: '#1E40AF',
      emptyHint: 'Tap map, drag pin, or enter ZIP for km distance',
      defaultPill: '0\u201340 km: $55.00',
      describeTier: function (km) {
        if (km <= 40) return { label: '$55.00 (0\u201340 km)', isManual: false };
        if (km <= 80) return { label: '$75.00 (40.1\u201380 km)', isManual: false };
        if (km <= 130) return { label: '$95.00 (80.1\u2013130 km)', isManual: false };
        return { label: '>130 km: Manual Quote', isManual: true };
      },
      getPin: function () {
        return tlcState.pinLat != null ? { lat: tlcState.pinLat, lng: tlcState.pinLng } : null;
      },
      onPinChange: function (lat, lng, km) {
        tlcState.pinLat = lat;
        tlcState.pinLng = lng;
        tlcState.distanceKm = km;
        setTlcErr(tlcStepErr, '');
      },
      onGpsPinned: function () {
        if (tlcZipInput && !tlcZipInput.value.trim()) {
          tlcZipInput.value = '74103';
          tlcState.zip = '74103';
        }
      }
    });

    if (tlcUseGpsBtn) tlcUseGpsBtn.addEventListener('click', function () { tlcMapCtrl.useGps(); });
    if (tlcFindOnMapBtn) {
      tlcFindOnMapBtn.addEventListener('click', function () {
        tlcMapCtrl.locateQuery(tlcZipInput ? tlcZipInput.value : '');
      });
    }
    if (tlcSampleZipBtn && tlcZipInput) {
      tlcSampleZipBtn.addEventListener('click', function () {
        tlcZipInput.value = '74103';
        tlcState.zip = '74103';
        setTlcErr(tlcStepErr, '');
        tlcMapCtrl.locateQuery('74103');
      });
    }

    function setTlcErr(el, msg) {
      if (!el) return;
      if (!msg) { el.textContent = ''; el.hidden = true; }
      else { el.textContent = msg; el.hidden = false; }
    }

    function renderTlcView(view) {
      setTlcErr(tlcStepErr, '');
      setTlcErr(tlcQuoteActionErr, '');
      for (var i = 1; i <= 6; i++) {
        var sec = document.getElementById('tlcStep' + i);
        if (sec) sec.hidden = view !== i;
      }
      if (tlcStepQuote) tlcStepQuote.hidden = view !== 'quote';
      if (tlcStepSuccess) tlcStepSuccess.hidden = view !== 'success';

      var isWizard = typeof view === 'number';
      if (tlcProgressWrap) tlcProgressWrap.hidden = !isWizard;
      if (tlcNav) tlcNav.hidden = !isWizard;

      if (isWizard) {
        tlcState.step = view;
        if (tlcStepCounter) tlcStepCounter.textContent = 'Step ' + view + ' of 6';
        if (tlcPctEl) tlcPctEl.hidden = true;
        tlcModal.querySelectorAll('[data-tlc-seg]').forEach(function (seg) {
          var n = Number(seg.getAttribute('data-tlc-seg'));
          seg.classList.toggle('is-filled', n <= view);
        });
        if (tlcBackBtn) {
          tlcBackBtn.hidden = false;
          tlcBackBtn.disabled = view === 1;
          tlcBackBtn.textContent = view === 1 ? 'Back' : '\u2190 Back';
        }
        if (tlcNextBtn) tlcNextBtn.textContent = view === 6 ? 'Get My Estimated Quote \u2192' : 'Continue \u2192';
        if (view === 3) tlcMapCtrl.ensureInit();
      }
      var tlcBody = tlcModal.querySelector('.tlc-guided-body');
      if (tlcBody) tlcBody.scrollTop = 0;
      tlcModal.scrollTop = 0;
    }

    function resetTlcState() {
      tlcState.step = 1;
      tlcState.docTypes = [];
      tlcState.docCount = '';
      tlcState.signerCount = '';
      tlcState.locationType = '';
      tlcState.zip = '';
      tlcState.pinLat = null;
      tlcState.pinLng = null;
      tlcState.distanceKm = null;
      if (tlcMapCtrl) tlcMapCtrl.reset();
      tlcState.dateOption = '';
      tlcState.customDate = '';
      tlcState.timeOption = '';
      tlcState.hasValidId = '';
      tlcState.allAvailable = '';
      tlcState.witnesses = '';
      tlcState.notes = '';
      tlcState.name = '';
      tlcState.phone = '';
      tlcState.email = '';
      tlcState.quote = null;
      tlcState.aiNotes = [];
      tlcModal.querySelectorAll('.tlc-opt-card').forEach(function (c) {
        c.classList.remove('is-selected');
        c.setAttribute('aria-pressed', 'false');
      });
      if (tlcZipInput) tlcZipInput.value = '';
      if (tlcCustomDate) tlcCustomDate.value = '';
      if (tlcCustomDateWrap) tlcCustomDateWrap.hidden = true;
      if (tlcNotesInput) tlcNotesInput.value = '';
      if (tlcContactName) tlcContactName.value = '';
      if (tlcContactPhone) tlcContactPhone.value = '';
      if (tlcContactEmail) tlcContactEmail.value = '';
      if (tlcStreetAddress) tlcStreetAddress.value = '';
    }

    tlcModal.querySelectorAll('[data-tlc-multi]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-value') || '';
        var idx = tlcState.docTypes.indexOf(val);
        if (idx === -1) {
          tlcState.docTypes.push(val);
          btn.classList.add('is-selected');
          btn.setAttribute('aria-pressed', 'true');
        } else {
          tlcState.docTypes.splice(idx, 1);
          btn.classList.remove('is-selected');
          btn.setAttribute('aria-pressed', 'false');
        }
        setTlcErr(tlcStepErr, '');
      });
    });

    tlcModal.querySelectorAll('[data-tlc-single]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var field = btn.getAttribute('data-tlc-single');
        var val = btn.getAttribute('data-value') || '';
        tlcState[field] = val;
        tlcModal.querySelectorAll('[data-tlc-single="' + field + '"]').forEach(function (sib) {
          var active = sib === btn;
          sib.classList.toggle('is-selected', active);
          sib.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (field === 'dateOption' && tlcCustomDateWrap) {
          tlcCustomDateWrap.hidden = val !== 'Another Day';
        }
        setTlcErr(tlcStepErr, '');
      });
    });

    function validateTlcStep(step) {
      if (step === 1 && tlcState.docTypes.length === 0) {
        return 'Please select at least one document type to continue.';
      }
      if (step === 2 && (!tlcState.docCount || !tlcState.signerCount)) {
        return 'Please select both the number of documents and the number of signers.';
      }
      if (step === 3) {
        tlcState.zip = tlcZipInput ? tlcZipInput.value.replace(/\D/g, '').slice(0, 5) : '';
        if (tlcZipInput) tlcZipInput.value = tlcState.zip;
        if (!tlcState.locationType) return 'Please choose where you would like the notary to meet you.';
        if (!/^\d{5}$/.test(tlcState.zip) && tlcState.pinLat == null) {
          return 'Please enter a valid 5-digit ZIP code or drop a pin on the map.';
        }
        if (!tlcState.zip && tlcState.pinLat != null) tlcState.zip = 'Pinned';
      }
      if (step === 4) {
        if (!tlcState.dateOption) return 'Please select when you need the notary.';
        if (tlcState.dateOption === 'Another Day') {
          tlcState.customDate = tlcCustomDate ? tlcCustomDate.value.trim() : '';
          if (!tlcState.customDate) return 'Please pick your preferred date.';
        }
        if (!tlcState.timeOption) return 'Please select your preferred time window.';
      }
      if (step === 5 && (!tlcState.hasValidId || !tlcState.allAvailable || !tlcState.witnesses)) {
        return 'Please answer all three signing requirement questions.';
      }
      if (step === 6) {
        tlcState.notes = tlcNotesInput ? tlcNotesInput.value.trim() : '';
        tlcState.name = tlcContactName ? tlcContactName.value.trim() : '';
        tlcState.phone = tlcContactPhone ? tlcContactPhone.value.trim() : '';
        tlcState.email = tlcContactEmail ? tlcContactEmail.value.trim() : '';
        if (!tlcState.name) return 'Please enter your full name.';
        if (!tlcState.phone) return 'Please enter your phone number so Trinette Collier can reach you.';
      }
      return '';
    }

    function formatTlcDateSummary() {
      var d = tlcState.dateOption === 'Another Day' && tlcState.customDate
        ? tlcState.customDate
        : tlcState.dateOption;
      return d + ' \u2022 ' + tlcState.timeOption;
    }

    function buildTlcStructuredPrompt(quote) {
      return [
        'Guided Mobile Notary Intake (TLC Mobile Notary Services \u2014 Trinette Collier, NE Oklahoma & SE Kansas):',
        '- Document Types: ' + tlcState.docTypes.join(', '),
        '- Documents: ' + tlcState.docCount + ' | Signers: ' + tlcState.signerCount,
        '- Location: ' + tlcState.locationType + ' (ZIP ' + tlcState.zip + (quote.distanceKm !== null ? ', ' + quote.distanceKm.toFixed(1) + ' km from ' + quote.baseLocation : '') + ')',
        '- Travel Tier: ' + quote.travelTierLabel,
        '- Schedule: ' + formatTlcDateSummary(),
        '- Valid Photo ID: ' + tlcState.hasValidId + ' | Physically Available: ' + tlcState.allAvailable + ' | Witnesses: ' + tlcState.witnesses,
        tlcState.notes ? '- Additional Notes: ' + tlcState.notes : '',
        '- Deterministic NE OK / SE KS Quote Result: ' + (quote.isOutOfArea
          ? 'Notarial $' + quote.notarialFee.toFixed(2) + ', Travel Manual Quote (Outside NE OK / SE KS), Additional $' + quote.additionalFee.toFixed(2) + ', Estimated Total ' + quote.formattedTotal
          : 'Notarial $' + quote.notarialFee.toFixed(2) + ', Travel $' + quote.travelFee.toFixed(2) + ', Additional $' + quote.additionalFee.toFixed(2) + ', Estimated Total ' + quote.formattedTotal),
        '- Coordinator Instruction: Summarize practical Oklahoma/Kansas preparation tips only in summaryBullets (mention Title 42 OK-only if selected); do NOT invent raw dollar numbers.'
      ].filter(Boolean).join('\n');
    }

    var tlcScopeCatcherCard = document.getElementById('tlcScopeCatcherCard');
    var tlcScopeCatcherList = document.getElementById('tlcScopeCatcherList');
    var tlcScopeFixWitnessBtn = document.getElementById('tlcScopeFixWitnessBtn');
    var tlcReasoningDetails = document.getElementById('tlcReasoningDetails');
    var tlcReasoningTraceList = document.getElementById('tlcReasoningTraceList');
    var tlcInsightStatus = document.getElementById('tlcInsightStatus');
    var tlcRequestSeq = 0;
    var tlcInsightPending = false;
    var tlcLastInsight = { alerts: [], trace: [], source: 'Instant Compliance Check' };

    function buildTlcScopeCatcherAlerts(state, quote) {
      var alerts = [];
      var needsWitnessFix = state.witnesses === "I'm Not Sure";
      if (quote.hasTitle42) {
        alerts.push('**Title 42 (OK Only):** Oklahoma-only lien & vehicle procedure \u2014 bring complete OK Title 42 forms.');
      }
      if (state.hasValidId === 'No' || state.hasValidId === 'Not Sure') {
        alerts.push('**OK / KS ID Rule:** Signers need an unexpired government-issued photo ID.');
      }
      if (state.allAvailable === 'No' || state.allAvailable === 'Some Unavailable') {
        alerts.push('**In-Person Rule:** All signers must appear physically before the notary; split visits need coordination.');
      }
      if (state.locationType === 'Hospital / Medical Facility' || state.locationType === 'Nursing Home / Assisted Living') {
        alerts.push('**Facility Access:** Confirm visitor badge, room number, and bedside signer alertness.');
      }
      if (needsWitnessFix) {
        alerts.push('**Witness Check:** Unsure on witnesses; add witness coordination (+$35) if your document requires them.');
      }
      if (state.docCount === 'More than 10') {
        alerts.push('**High Volume:** 10+ documents estimated at 11 acts; multi-package rate confirmed on call.');
      }
      if (quote.isOutOfArea) {
        alerts.push(
          quote.distanceKm !== null
            ? '**Travel Radius:** ' + quote.distanceKm.toFixed(1) + ' km from ' + quote.baseLocation + ' (>130 km); travel quoted manually.'
            : '**Travel Area:** ZIP ' + state.zip + ' is outside NE OK & SE KS; travel quoted manually by Trinette Collier.'
        );
      }
      return { alerts: alerts.slice(0, 4), needsWitnessFix: needsWitnessFix };
    }

    function buildTlcReasoningTrace(state, quote) {
      var isLoan = state.docTypes.indexOf('Loan Documents') !== -1;
      var trace = [
        isLoan
          ? '**Loan Package:** $' + quote.notarialFee.toFixed(2) + ' mobile loan signing package base.'
          : '**Notarial Acts:** $' + quote.notarialFee.toFixed(2) + ' (' + state.docCount + ', ' + state.signerCount + ' at $5/act).',
        quote.isOutOfArea
          ? '**Mobile Travel:** ' + (quote.distanceKm !== null ? quote.distanceKm.toFixed(1) + ' km (>130 km)' : 'ZIP ' + state.zip) + ' from ' + quote.baseLocation + '; manual travel quote.'
          : '**Mobile Travel:** $' + quote.travelFee.toFixed(2) + ' (' + quote.travelTierLabel + ').',
        quote.additionalFee > 0
          ? '**Add-Ons:** +$' + quote.additionalFee.toFixed(2) + ' for ' + (quote.additionalNotes.join(', ') || 'additional services') + '.'
          : '**Add-Ons:** $0.00 \u2014 standard daytime schedule with no rush or witness add-ons.',
        '**Estimated Total:** ' + quote.formattedTotal + ' (preliminary estimate, non-attorney notary service).'
      ];
      return trace.slice(0, 5);
    }

    function renderTlcInsightCards(quote, liveData) {
      var det = buildTlcScopeCatcherAlerts(tlcState, quote);
      var detTrace = buildTlcReasoningTrace(tlcState, quote);
      var liveAlerts = liveData && Array.isArray(liveData.scopeAlerts) ? liveData.scopeAlerts.slice(0, 3) : [];
      var liveTrace = liveData && Array.isArray(liveData.reasoningTrace) ? liveData.reasoningTrace.slice(0, 5) : [];
      var alerts = det.alerts.length === 0 ? [] : (liveAlerts.length > 0 ? liveAlerts : det.alerts);
      var trace = liveTrace.length >= 3 ? liveTrace : detTrace;
      var source = liveData && (alerts === liveAlerts || trace === liveTrace) ? 'Live AI Coordinator' : 'Instant Compliance Check';

      fillScannableInsightList(tlcScopeCatcherList, alerts);
      fillScannableInsightList(tlcReasoningTraceList, trace);
      if (tlcScopeCatcherCard) tlcScopeCatcherCard.hidden = alerts.length === 0;
      if (tlcScopeFixWitnessBtn) tlcScopeFixWitnessBtn.hidden = !det.needsWitnessFix;
      if (tlcInsightStatus) {
        tlcInsightStatus.textContent = tlcInsightPending
          ? 'AI coordinator is verifying NE Oklahoma & SE Kansas requirements\u2026'
          : source === 'Live AI Coordinator'
          ? 'Reviewed live by the AI notary coordinator.'
          : 'Instant Oklahoma & Kansas compliance & fee trace based on your selections.';
      }
      tlcLastInsight = { alerts: stripMdBold(alerts), trace: stripMdBold(trace), source: source };
    }

    function requestTlcAiReview(quote) {
      var seq = ++tlcRequestSeq;
      tlcInsightPending = true;
      renderTlcInsightCards(quote, null);

      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 18000) : null;

      fetch(TLC_API_BASE + '/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          clientId: 'tlc-notary',
          prompt: buildTlcStructuredPrompt(quote),
          zip: tlcState.zip
        }),
        signal: controller ? controller.signal : undefined
      })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (data) {
          if (seq !== tlcRequestSeq) return;
          tlcInsightPending = false;
          if (data && data.ok) {
            tlcState.aiNotes = Array.isArray(data.summaryBullets) && data.summaryBullets.length ? data.summaryBullets : quote.fallbackTips;
            renderTlcInsightCards(quote, data);
          } else {
            tlcState.aiNotes = quote.fallbackTips;
            renderTlcInsightCards(quote, null);
          }
        })
        .catch(function () {
          if (seq !== tlcRequestSeq) return;
          tlcInsightPending = false;
          tlcState.aiNotes = quote.fallbackTips;
          renderTlcInsightCards(quote, null);
        })
        .finally(function () {
          if (timer) clearTimeout(timer);
        });
    }

    function renderTlcQuoteScreen(quote, liveData) {
      if (tlcSummaryGrid) {
        var items = [
          ['Document Type(s)', tlcState.docTypes.join(', ')],
          ['Documents & Signers', tlcState.docCount + ' \u2022 ' + tlcState.signerCount],
          ['Service Location & ZIP', tlcState.locationType + ' (' + tlcState.zip + ')'],
          ['Preferred Date & Time', formatTlcDateSummary()]
        ];
        tlcSummaryGrid.innerHTML = '';
        items.forEach(function (pair) {
          var div = document.createElement('div');
          div.className = 'tlc-summary-item';
          var sp = document.createElement('span');
          sp.textContent = pair[0];
          var st = document.createElement('strong');
          st.textContent = pair[1];
          div.appendChild(sp);
          div.appendChild(st);
          tlcSummaryGrid.appendChild(div);
        });
      }

      if (quote.requiresManualQuote) {
        if (tlcManualNotice) tlcManualNotice.hidden = false;
        if (tlcCostTable) tlcCostTable.hidden = true;
        if (tlcOutOfAreaNote) tlcOutOfAreaNote.hidden = true;
      } else {
        if (tlcManualNotice) tlcManualNotice.hidden = true;
        if (tlcCostTable) tlcCostTable.hidden = false;
        if (tlcFeeNotarial) tlcFeeNotarial.textContent = '$' + quote.notarialFee.toFixed(2);
        if (tlcFeeTravel) {
          tlcFeeTravel.textContent = quote.isOutOfArea
            ? 'Manual Quote (' + (quote.distanceKm !== null ? quote.distanceKm.toFixed(1) + ' km \u2014 >130 km' : 'Outside NE OK / SE KS') + ')'
            : '$' + quote.travelFee.toFixed(2) + (quote.distanceKm !== null ? ' (' + quote.distanceKm.toFixed(1) + ' km)' : '');
        }
        if (tlcFeeAdditional) tlcFeeAdditional.textContent = '$' + quote.additionalFee.toFixed(2);
        if (tlcFeeTotal) tlcFeeTotal.textContent = quote.formattedTotal;
        if (tlcOutOfAreaNote) {
          var reasons = Array.isArray(quote.reviewReasons) ? quote.reviewReasons : [];
          if (reasons.length > 0) {
            tlcOutOfAreaNote.innerHTML = '';
            reasons.forEach(function (msg) {
              var p = document.createElement('p');
              p.textContent = msg;
              tlcOutOfAreaNote.appendChild(p);
            });
            tlcOutOfAreaNote.hidden = false;
          } else {
            tlcOutOfAreaNote.hidden = true;
          }
        }
      }

      renderTlcInsightCards(quote, liveData || null);
      renderTlcView('quote');
    }

    if (tlcScopeFixWitnessBtn) {
      tlcScopeFixWitnessBtn.addEventListener('click', function () {
        tlcState.witnesses = 'Yes, I Need Witnesses';
        tlcModal.querySelectorAll('[data-tlc-single="witnesses"]').forEach(function (btn) {
          var match = btn.getAttribute('data-value') === 'Yes, I Need Witnesses';
          btn.classList.toggle('is-selected', match);
          btn.setAttribute('aria-pressed', match ? 'true' : 'false');
        });
        var quote = calculateTlcNotaryQuote(tlcState);
        tlcState.quote = quote;
        renderTlcQuoteScreen(quote, null);
        requestTlcAiReview(quote);
      });
    }

    if (tlcBackBtn) {
      tlcBackBtn.addEventListener('click', function () {
        if (tlcState.step > 1) renderTlcView(tlcState.step - 1);
      });
    }

    if (tlcNextBtn) {
      tlcNextBtn.addEventListener('click', function () {
        var err = validateTlcStep(tlcState.step);
        if (err) {
          setTlcErr(tlcStepErr, err);
          return;
        }
        if (tlcState.step < 6) {
          renderTlcView(tlcState.step + 1);
          return;
        }

        var quote = calculateTlcNotaryQuote(tlcState);
        tlcState.quote = quote;
        tlcState.aiNotes = quote.fallbackTips;
        syncInsightDetails(tlcReasoningDetails);
        renderTlcQuoteScreen(quote, null);
        requestTlcAiReview(quote);
      });
    }

    if (tlcQuoteEditBtn) {
      tlcQuoteEditBtn.addEventListener('click', function () {
        renderTlcView(6);
      });
    }

    function submitTlcBooking(mode) {
      setTlcErr(tlcQuoteActionErr, '');
      if (!tlcState.name || !tlcState.phone) {
        setTlcErr(tlcQuoteActionErr, 'Missing contact name or phone. Tap Edit Answers to update.');
        return;
      }
      if (tlcRequestApptBtn) tlcRequestApptBtn.disabled = true;
      if (tlcSpeakNotaryBtn) tlcSpeakNotaryBtn.disabled = true;
      if (tlcQuoteEditBtn) tlcQuoteEditBtn.disabled = true;
      if (tlcBookThinking) tlcBookThinking.hidden = false;

      var prefix = mode === 'callback'
        ? '[DEMO: TLC Mobile Notary Services \u2014 Speak With Notary] '
        : '[DEMO: TLC Mobile Notary Services] ';
      var street = tlcStreetAddress ? tlcStreetAddress.value.trim() : '';
      var outOfAreaFlag = tlcState.quote && tlcState.quote.isOutOfArea
        ? ' [Outside Standard NE OK / SE KS Area \u2014 Verify Coverage & Distance]'
        : '';
      var summaryText = prefix +
        'Docs: ' + tlcState.docTypes.join(', ') +
        ' (' + tlcState.docCount + ', ' + tlcState.signerCount + ') | ' +
        'Location: ' + tlcState.locationType + (street ? ' - ' + street : '') +
        (tlcState.quote && tlcState.quote.distanceKm !== null ? ' (' + tlcState.quote.distanceKm.toFixed(1) + ' km from ' + tlcState.quote.baseLocation + ')' : '') + ' | ' +
        'ID: ' + tlcState.hasValidId + ', Avail: ' + tlcState.allAvailable + ', Witnesses: ' + tlcState.witnesses +
        (tlcState.notes ? ' | Notes: ' + tlcState.notes : '') +
        outOfAreaFlag;

      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      var zipWithTz = tlcState.zip + (tz ? ' (' + tz + ')' : '');

      var tlcAiNotesParts = [];
      var renderedBullets = (tlcState.aiNotes && tlcState.aiNotes.length)
        ? tlcState.aiNotes
        : (tlcState.quote && tlcState.quote.fallbackTips ? tlcState.quote.fallbackTips : []);
      if (renderedBullets.length) {
        tlcAiNotesParts.push('Coordinator Notes: ' + renderedBullets.join(' | '));
      }
      if (tlcState.quote && Array.isArray(tlcState.quote.reviewReasons) && tlcState.quote.reviewReasons.length) {
        tlcAiNotesParts.push('Review Notices: ' + tlcState.quote.reviewReasons.join(' | '));
      }
      tlcAiNotesParts.push('AI Scope & Compliance Catcher (' + tlcLastInsight.source + '): ' + (tlcLastInsight.alerts.length ? tlcLastInsight.alerts.join(' | ') : 'No compliance issues flagged'));
      tlcAiNotesParts.push('How the AI Scoped This: ' + tlcLastInsight.trace.join(' | '));
      tlcAiNotesParts.push('Disclaimer: Non-attorney mobile notary service. Preliminary estimate only; final pricing and availability will be verified by Trinette Collier (TLC Mobile Notary Services).');

      setModalDispatching(tlcModal, true, {
        title: 'Sending your appointment request...',
        subtitle: "Please don't refresh or close this window \u2014 this only takes a few seconds."
      });

      fetch(TLC_API_BASE + '/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          name: tlcState.name,
          phone: tlcState.phone,
          email: tlcState.email,
          zip: zipWithTz,
          pinnedCoords: tlcState.pinLat != null && tlcState.pinLng != null
            ? tlcState.pinLat.toFixed(5) + ',' + tlcState.pinLng.toFixed(5)
            : '',
          mapsQuery: (street ? street + ', ' : '') + (tlcState.zip && tlcState.zip !== 'Pinned' ? tlcState.zip + ', OK/KS' : 'Tulsa, OK'),
          summary: summaryText,
          estimateRange: tlcState.quote ? tlcState.quote.formattedTotal : 'Requires Manual Quote',
          grandTotal: tlcState.quote ? tlcState.quote.formattedTotal : 'Requires Manual Quote',
          preferredWindow: formatTlcDateSummary() + (tz ? ' (' + tz + ')' : ''),
          aiNotes: tlcAiNotesParts.join(' || ')
        })
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
        })
        .then(function (res) {
          if (!res.ok || !res.data || !res.data.ok) {
            setTlcErr(tlcQuoteActionErr, (res.data && res.data.error) || 'Could not submit request right now. Please try again.');
            return;
          }
          if (tlcSuccessTitle) {
            tlcSuccessTitle.textContent = mode === 'callback'
              ? 'Notary Callback Request Received'
              : 'Preliminary Appointment Request Received';
          }
          if (tlcSuccessMsg) {
            tlcSuccessMsg.textContent = mode === 'callback'
              ? 'Trinette Collier at TLC Mobile Notary Services will call you shortly to discuss your signing and confirm availability across NE Oklahoma & SE Kansas.'
              : 'Your preliminary request has been submitted for verification by Trinette Collier at TLC Mobile Notary Services. This is not an automatic final booking \u2014 we will confirm final pricing and notary availability shortly.';
          }
          if (tlcSuccessLeadId) {
            tlcSuccessLeadId.textContent = res.data.leadId ? 'Reference: ' + res.data.leadId : '';
          }
          renderTlcView('success');
          if (tlcSuccessCloseBtn) tlcSuccessCloseBtn.focus({ preventScroll: true });
        })
        .catch(function () {
          setTlcErr(tlcQuoteActionErr, 'Connection issue while sending request. Please try again.');
        })
        .finally(function () {
          setModalDispatching(tlcModal, false);
          if (tlcBookThinking) tlcBookThinking.hidden = true;
          if (tlcRequestApptBtn) tlcRequestApptBtn.disabled = false;
          if (tlcSpeakNotaryBtn) tlcSpeakNotaryBtn.disabled = false;
          if (tlcQuoteEditBtn) tlcQuoteEditBtn.disabled = false;
        });
    }

    if (tlcRequestApptBtn) tlcRequestApptBtn.addEventListener('click', function () { submitTlcBooking('appointment'); });
    if (tlcSpeakNotaryBtn) tlcSpeakNotaryBtn.addEventListener('click', function () { submitTlcBooking('callback'); });

    function closeTlcModal() {
      if (typeof tlcModal.close === 'function' && tlcModal.open) tlcModal.close();
      else tlcModal.removeAttribute('open');
      document.body.classList.remove('tlc-modal-open');
      if (tlcTriggerEl && typeof tlcTriggerEl.focus === 'function') tlcTriggerEl.focus();
    }

    if (tlcCloseBtn) tlcCloseBtn.addEventListener('click', closeTlcModal);
    if (tlcSuccessCloseBtn) tlcSuccessCloseBtn.addEventListener('click', closeTlcModal);
    tlcModal.addEventListener('close', function () {
      document.body.classList.remove('tlc-modal-open');
    });
    tlcModal.addEventListener('cancel', function (e) { e.preventDefault(); });

    window.__openTlcNotaryGuidedModal = function (trigger) {
      tlcTriggerEl = trigger || document.activeElement;
      resetTlcState();
      renderTlcView(1);
      if (typeof tlcModal.showModal === 'function') tlcModal.showModal();
      else tlcModal.setAttribute('open', '');
      document.body.classList.add('tlc-modal-open');
      if (tlcCloseBtn) tlcCloseBtn.focus();
    };

    document.querySelectorAll('[data-open-tlc-notary-quote]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (typeof window.__openTlcNotaryGuidedModal === 'function') {
          window.__openTlcNotaryGuidedModal(btn);
        }
      });
    });
  }
})();
