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
          status.textContent = `Thank you, ${contactName}. Your mobile notary request is logged in this demo preview — for immediate 24-hour dispatch across Harris County, call SJ's Mobile Notary Services at (404) 919-0273.`;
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
      name: "SJ Notary Navy & Crimson",
      swatches: ["#0B3052", "#B00E0E"],
      vars: {
        "--navy": "#0b3052",
        "--navy-dark": "#071d33",
        "--navy-light": "#16446e",
        "--accent": "#b00e0e",
        "--accent-hover": "#8e0b0b",
        "--accent-soft": "#fdf2f2",
        "--gold": "#b08938",
        "--gold-soft": "#e9bd76",
        "--bg": "#faf8f5"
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
        "--bg": "#faf8f4"
      }
    },
    {
      name: "Oxford Burgundy & Cream",
      swatches: ["#4A192C", "#9E1B32"],
      vars: {
        "--navy": "#4a192c",
        "--navy-dark": "#330f1d",
        "--navy-light": "#66243d",
        "--accent": "#9e1b32",
        "--accent-hover": "#7d1427",
        "--accent-soft": "#fdf2f4",
        "--gold": "#9a6b25",
        "--gold-soft": "#d4a253",
        "--bg": "#fbf9f5"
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
        "--bg": "#f9fafb"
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
        "--bg": "#f8faf7"
      }
    }
  ];

  const FONTS = [
    { name: "Editorial Serif + Clean Sans", heading: 'Georgia, "Times New Roman", serif', body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
    { name: "Modern Geometric Sans", heading: '"Segoe UI", "Helvetica Neue", Arial, system-ui, sans-serif', body: '"Segoe UI", "Helvetica Neue", Arial, system-ui, sans-serif' },
    { name: "Classic Executive Serif", heading: 'Georgia, Cambria, "Times New Roman", Times, serif', body: 'Georgia, Cambria, "Times New Roman", Times, serif' }
  ];

  const STYLE_KEY = "demo_style_sj_notary";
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
  const MODAL_KEY = "demo_modal_seen_sj_notary";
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
  const COOKIE_KEY = "demo_cookie_consent_sj_notary";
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

    // v0.156.0: Shared scannable **Bold Tag:** bullet renderer + responsive <details> sync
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

    // Lazy Leaflet + OpenStreetMap Pin-Drop Map, GPS, km Distance & Live Sheet Pricing
    var DEMO_BASES_CACHE = {
      'sj-notary': { baseLocation: 'Downtown Houston, TX', baseCoords: '29.7604,-95.3698', lat: 29.7604, lng: -95.3698, items: [], synced: false }
    };
    var demoBasesPromise = null;
    var demoBasesListeners = [];
    var leafletLoadPromise = null;

    function findLiveItemPrice(clientId, pattern, fallback) {
      var entry = DEMO_BASES_CACHE[clientId];
      if (!entry || !Array.isArray(entry.items) || !entry.items.length) return fallback;
      for (var i = 0; i < entry.items.length; i++) {
        var it = entry.items[i];
        var hay = String(it.item || '') + ' ' + String(it.category || '');
        var matched = pattern instanceof RegExp
          ? pattern.test(hay)
          : hay.toLowerCase().indexOf(String(pattern).toLowerCase()) !== -1;
        if (matched && typeof it.price === 'number' && isFinite(it.price)) {
          return it.price;
        }
      }
      return fallback;
    }

    var COMMON_ZIP_COORDS = {
      '77002': [29.7568, -95.3657], '77004': [29.7261, -95.3635], '77005': [29.7174, -95.4240],
      '77006': [29.7408, -95.3913], '77007': [29.7722, -95.4090], '77008': [29.7995, -95.4083],
      '77019': [29.7524, -95.4088], '77024': [29.7720, -95.5150], '77030': [29.7079, -95.4018],
      '77056': [29.7478, -95.4694], '77057': [29.7440, -95.4890], '77077': [29.7470, -95.6160],
      '77079': [29.7730, -95.6020], '77339': [30.0447, -95.1977], '77379': [30.0258, -95.5305],
      '77380': [30.1558, -95.4694], '77401': [29.7058, -95.4588], '77429': [29.9746, -95.6579],
      '77449': [29.8355, -95.7361], '77459': [29.5635, -95.5608], '77478': [29.6225, -95.6144],
      '77479': [29.5750, -95.6410], '77494': [29.7438, -95.8058], '77546': [29.5294, -95.2010],
      '77573': [29.5074, -95.0949], '77584': [29.5553, -95.3522]
    };

    function parseLatLng(str, fallbackLat, fallbackLng) {
      var parts = String(str || '').split(',');
      var lat = Number(parts[0]);
      var lng = Number(parts[1]);
      if (isFinite(lat) && isFinite(lng) && parts.length === 2) return { lat: lat, lng: lng };
      return { lat: fallbackLat, lng: fallbackLng };
    }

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

    function fetchDemoBasesOnce(forceFresh) {
      if (demoBasesPromise && !forceFresh) return demoBasesPromise;
      var url = 'https://api.noelayala.dev/demo-bases' + (forceFresh ? '?fresh=1' : '');
      demoBasesPromise = fetch(url, { headers: { Accept: 'application/json' }, cache: forceFresh ? 'no-store' : 'default' })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (data) {
          if (data && data.ok && data.bases) {
            ['sj-notary'].forEach(function (id) {
              var b = data.bases[id];
              if (!b) return;
              var prev = DEMO_BASES_CACHE[id];
              var ll = b.baseCoords ? parseLatLng(b.baseCoords, prev.lat, prev.lng) : { lat: prev.lat, lng: prev.lng };
              var liveItems = Array.isArray(b.items) ? b.items : prev.items;
              DEMO_BASES_CACHE[id] = {
                businessName: b.businessName || prev.businessName || '',
                baseLocation: b.baseLocation || prev.baseLocation,
                baseCoords: ll.lat + ',' + ll.lng,
                lat: ll.lat,
                lng: ll.lng,
                items: liveItems,
                synced: liveItems.length > 0
              };
            });
            demoBasesListeners.forEach(function (fn) { try { fn(DEMO_BASES_CACHE); } catch (e) {} });
          }
          return DEMO_BASES_CACHE;
        })
        .catch(function () { return DEMO_BASES_CACHE; });
      return demoBasesPromise;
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

    function createDemoMapController(opts) {
      var map = null;
      var baseMarker = null;
      var custMarker = null;
      var routeLine = null;
      var baseInfo = DEMO_BASES_CACHE[opts.clientId];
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
          map.fitBounds(window.L.latLngBounds([[baseInfo.lat, baseInfo.lng], [lat, lng]]).pad(0.28), { maxZoom: 13 });
        }
      }

      function ensureInit() {
        fetchDemoBasesOnce().then(function (bases) {
          if (bases && bases[opts.clientId]) {
            baseInfo = bases[opts.clientId];
            if (opts.baseNameEl) opts.baseNameEl.textContent = baseInfo.baseLocation;
            if (baseMarker) baseMarker.setLatLng([baseInfo.lat, baseInfo.lng]);
            var cur = opts.getPin ? opts.getPin() : null;
            if (cur) placeCustomerPin(cur.lat, cur.lng, '');
            else updateReadout(null);
          }
        });
        if (!opts.containerEl) return;
        loadLeafletOnce().then(function (L) {
          if (!map) {
            map = L.map(opts.containerEl, { zoomControl: true, scrollWheelZoom: false }).setView([baseInfo.lat, baseInfo.lng], 11);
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
          setStatus('Map tiles unavailable right now — enter ZIP/address above for km calculation.', true);
        });
      }

      function reset() {
        if (isFullscreen) setFullscreen(false);
        if (map && custMarker) { map.removeLayer(custMarker); custMarker = null; }
        if (map && routeLine) { map.removeLayer(routeLine); routeLine = null; }
        if (map) map.setView([baseInfo.lat, baseInfo.lng], 11);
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
          setStatus('Tap anywhere on the map to drop your pin, or enter an address/ZIP.', false);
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
        setFullscreen: setFullscreen,
        getBase: function () { return baseInfo; }
      };
    }

    // -----------------------------------------------------------------------
    // Shared Full-Modal Dispatch Lock Overlay (all 5 quote modals)
    // -----------------------------------------------------------------------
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
          if (opts && opts.stageSubtitle && subEl) {
            dialogEl._dispatchStageTimer = setTimeout(function () {
              if (dialogEl.dataset.dispatching === 'true' && subEl) {
                subEl.textContent = opts.stageSubtitle;
              }
            }, opts.stageDelayMs || 2500);
          }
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

    // -----------------------------------------------------------------------
    // Dedicated 6-Step Guided Mobile Notary Assistant (#sjNotaryGuidedModal)
    // Separated Texas-Compliant Pricing Engine (Tex. Gov. Code 406.024)
    // -----------------------------------------------------------------------
    var sjModal = document.getElementById('sjNotaryGuidedModal');
    if (sjModal) {
      var SJ_API_BASE = 'https://api.noelayala.dev';

      var SJ_NOTARY_PRICING_CONFIG = {
        texasStatutoryFirstAct: 10.0,
        texasStatutoryAdditionalAct: 1.0,
        loanSigningBasePackage: 150.0,
        baseHoustonTravelFee: 65.0,
        extendedTexasTravelSurcharge: 20.0,
        facilityCoordinationFee: 25.0,
        afterHoursEmergencyFee: 35.0,
        witnessCoordinationFee: 35.0,
        multiDocHandlingFee: 20.0,
        houstonZipPrefixes: ['770', '772', '773', '774', '775'],
        texasZipMin: 75000,
        texasZipMax: 79999
      };

      function calculateSjNotaryQuote(state) {
        var cfg = SJ_NOTARY_PRICING_CONFIG;
        if (!cfg || typeof cfg.texasStatutoryFirstAct !== 'number') {
          return { requiresManualQuote: true, reason: 'Pricing configuration unavailable.' };
        }

        var isMoreThan10 = state.docCount === 'More than 10';
        var idIssue = state.hasValidId === 'No';
        var availIssue = state.allAvailable === 'No' ||
          state.allAvailable === 'Some Unavailable' ||
          state.allAvailable === 'Some Signers Are Unavailable';

        var docCountMap = {
          '1 Document': 1, '1 document': 1,
          '2 - 3 Documents': 3, '2-3 documents': 3,
          '4 - 6 Documents': 5, '4-6 documents': 5,
          '7 - 10 Documents': 8, '7-10 documents': 8,
          'More than 10': 11
        };
        var signerCountMap = {
          '1 Signer': 1, '1 signer': 1,
          '2 Signers': 2, '2 signers': 2,
          '3 Signers': 3, '3 signers': 3,
          '4 or More Signers': 4, '4 or more signers': 4
        };
        var docs = docCountMap[state.docCount] || 1;
        var signers = signerCountMap[state.signerCount] || 1;
        var isLoanSigning = state.docTypes.indexOf('Loan / Mortgage Documents') !== -1;

        var liveFirstAct = findLiveItemPrice('sj-notary', /first notarial act/i, cfg.texasStatutoryFirstAct);
        var liveAddAct = findLiveItemPrice('sj-notary', /additional notarial act/i, cfg.texasStatutoryAdditionalAct);
        var liveLoanPkg = findLiveItemPrice('sj-notary', /loan signing package/i, cfg.loanSigningBasePackage);
        var liveTravelStd = findLiveItemPrice('sj-notary', /standard houston metro travel/i, cfg.baseHoustonTravelFee);
        var liveTravelExtSur = findLiveItemPrice('sj-notary', /extended metro travel/i, cfg.extendedTexasTravelSurcharge);
        var liveTravelOuterSur = findLiveItemPrice('sj-notary', /outer-metro travel/i, 40.0);
        var liveFacilityFee = findLiveItemPrice('sj-notary', /hospital|nursing home|detention/i, cfg.facilityCoordinationFee);
        var liveAfterHoursFee = findLiveItemPrice('sj-notary', /after-hours|weekend|emergency/i, cfg.afterHoursEmergencyFee);
        var liveWitnessFee = findLiveItemPrice('sj-notary', /witness coordination/i, cfg.witnessCoordinationFee);
        var liveMultiDocFee = findLiveItemPrice('sj-notary', /multi-document handling/i, cfg.multiDocHandlingFee);

        var notarialFee = isLoanSigning
          ? liveLoanPkg
          : liveFirstAct + Math.max(0, docs * signers - 1) * liveAddAct;

        var sjBase = DEMO_BASES_CACHE['sj-notary'];
        var distanceKm = typeof state.distanceKm === 'number' && isFinite(state.distanceKm)
          ? state.distanceKm
          : (COMMON_ZIP_COORDS[String(state.zip || '').trim()]
            ? estimateDrivingKm(sjBase.lat, sjBase.lng, COMMON_ZIP_COORDS[String(state.zip || '').trim()][0], COMMON_ZIP_COORDS[String(state.zip || '').trim()][1])
            : null);
        var zipPrefix = String(state.zip || '').slice(0, 3);
        var isHoustonCore = cfg.houstonZipPrefixes.indexOf(zipPrefix) !== -1;
        var isOutOfArea = distanceKm !== null ? distanceKm > 70 : !isHoustonCore;
        var isFacility = state.locationType === 'Hospital / Medical Facility' || state.locationType === 'Nursing Home / Assisted Living';
        var baseDistanceTravel = isOutOfArea
          ? null
          : distanceKm !== null
          ? (distanceKm <= 32 ? liveTravelStd : distanceKm <= 50 ? liveTravelStd + liveTravelExtSur : liveTravelStd + liveTravelOuterSur)
          : liveTravelStd;
        var travelTierLabel = isOutOfArea
          ? (distanceKm !== null ? distanceKm.toFixed(1) + ' km (>70 km manual quote)' : 'Outside Greater Houston')
          : distanceKm !== null
          ? (distanceKm <= 32 ? distanceKm.toFixed(1) + ' km (0\u201332 km standard)' : distanceKm <= 50 ? distanceKm.toFixed(1) + ' km (32.1\u201350 km extended)' : distanceKm.toFixed(1) + ' km (50.1\u201370 km outer-metro)')
          : 'Greater Houston standard';
        var travelFee = isOutOfArea ? null : baseDistanceTravel + (isFacility ? liveFacilityFee : 0);

        var additionalFee = 0;
        var addNotes = [];
        if (isOutOfArea && isFacility) {
          additionalFee += liveFacilityFee;
          addNotes.push('Hospital / facility coordination');
        }
        var urgentDate = String(state.dateOption || '').indexOf('ASAP') !== -1 ||
          String(state.dateOption || '').indexOf('2') !== -1;
        var afterHoursTime = String(state.timeOption || '').indexOf('Evening') !== -1 ||
          String(state.timeOption || '').indexOf('Late Night') !== -1;
        if (urgentDate || afterHoursTime) {
          additionalFee += liveAfterHoursFee;
          addNotes.push('After-hours / urgent dispatch');
        }
        if (state.witnesses === 'Yes, I Need Witnesses') {
          additionalFee += liveWitnessFee;
          addNotes.push('Witness coordination');
        }
        if (!isLoanSigning && (docs === 5 || docs === 8)) {
          additionalFee += liveMultiDocFee;
          addNotes.push('Multi-document handling');
        }

        // Collect any review flags (never hide the itemized cost table unless pricing config is missing)
        var reviewReasons = [];
        if (isOutOfArea) {
          reviewReasons.push(
            (distanceKm !== null ? distanceKm.toFixed(1) + ' km from ' + sjBase.baseLocation + ' (>70 km radius)' : 'ZIP ' + state.zip) +
            " is outside our standard Greater Houston service radius \u2014 travel fee requires a manual quote."
          );
        }
        if (idIssue) {
          reviewReasons.push(
            'Signer photo ID verification needed \u2014 Texas law requires an unexpired government-issued photo ID or credible witness verification.'
          );
        }
        if (availIssue) {
          reviewReasons.push(
            'Signer availability review \u2014 all signers must appear in person before the notary; our coordinator will confirm split/alternate scheduling.'
          );
        }
        if (isMoreThan10) {
          reviewReasons.push(
            'High-volume signing (10+ documents) \u2014 base estimate shown for 11 acts; final bulk discount or multi-package rate will be confirmed by our team.'
          );
        }

        var requiresManualQuote = false;
        var serviceSubtotal = notarialFee + additionalFee;
        var total = isOutOfArea ? serviceSubtotal : serviceSubtotal + travelFee;

        var fallbackTips = [];
        if (isLoanSigning) {
          fallbackTips.push('Includes mobile loan signing package; statutory Texas notarial fees are itemized separately per Tex. Gov. Code 406.024.');
        } else {
          fallbackTips.push('Notarial fees follow Texas Gov. Code 406.024, itemized separately from mobile travel.');
        }
        if (state.hasValidId === 'Not Sure' || state.hasValidId === 'No') {
          fallbackTips.push('Texas notarizations require an unexpired government-issued photo ID (TX Driver License, State ID, US Passport, or Military ID).');
        }
        if (state.witnesses === "I'm Not Sure" || state.witnesses === 'Yes, I Need Witnesses') {
          fallbackTips.push('Please confirm witness requirements with your document preparer; SJ\u2019s Mobile Notary can coordinate witnesses if requested.');
        }
        if (availIssue) {
          fallbackTips.push('All signers must appear in person before the notary; our coordinator will review scheduling options with you.');
        }

        var formattedTotal = isOutOfArea
          ? '$' + serviceSubtotal.toFixed(2) + ' + Travel Fee (TBD)'
          : '$' + total.toFixed(2);

        return {
          requiresManualQuote: requiresManualQuote,
          isOutOfArea: isOutOfArea,
          distanceKm: distanceKm,
          baseLocation: sjBase.baseLocation,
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

      var SJ_STEP_PCTS = { 1: '17%', 2: '33%', 3: '50%', 4: '67%', 5: '83%', 6: '100%' };

      var sjState = {
        step: 1,
        docTypes: [],
        docCount: '',
        signerCount: '',
        locationType: '',
        zip: '',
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

      var sjTriggerEl = null;
      var sjCloseBtn = document.getElementById('closeSjGuidedBtn');
      var sjProgressWrap = document.getElementById('sjGuidedProgressWrap');
      var sjStepCounter = document.getElementById('sjGuidedStepCounter');
      var sjPctEl = document.getElementById('sjGuidedPct');
      var sjNav = document.getElementById('sjGuidedNav');
      var sjBackBtn = document.getElementById('sjBackBtn');
      var sjNextBtn = document.getElementById('sjNextBtn');
      var sjStepErr = document.getElementById('sjStepError');
      var sjZipInput = document.getElementById('sjZipInput');
      var sjSampleZipBtn = document.getElementById('sjSampleZipBtn');
      var sjCustomDateWrap = document.getElementById('sjCustomDateWrap');
      var sjCustomDate = document.getElementById('sjCustomDate');
      var sjNotesInput = document.getElementById('sjNotesInput');
      var sjContactName = document.getElementById('sjContactName');
      var sjContactPhone = document.getElementById('sjContactPhone');
      var sjContactEmail = document.getElementById('sjContactEmail');
      var sjThinkingPanel = document.getElementById('sjGuidedThinkingPanel');
      var sjStepQuote = document.getElementById('sjStepQuote');
      var sjStepSuccess = document.getElementById('sjStepSuccess');
      var sjSummaryGrid = document.getElementById('sjSummaryGrid');
      var sjManualNotice = document.getElementById('sjManualNotice');
      var sjCostTable = document.getElementById('sjCostTable');
      var sjOutOfAreaNote = document.getElementById('sjOutOfAreaNote');
      var sjFeeNotarial = document.getElementById('sjFeeNotarial');
      var sjFeeTravel = document.getElementById('sjFeeTravel');
      var sjFeeAdditional = document.getElementById('sjFeeAdditional');
      var sjFeeTotal = document.getElementById('sjFeeTotal');
      var sjCoordinatorNotes = document.getElementById('sjCoordinatorNotes');
      var sjStreetAddress = document.getElementById('sjStreetAddress');
      var sjQuoteActionErr = document.getElementById('sjQuoteActionErr');
      var sjBookThinking = document.getElementById('sjBookThinking');
      var sjRequestApptBtn = document.getElementById('sjRequestApptBtn');
      var sjSpeakNotaryBtn = document.getElementById('sjSpeakNotaryBtn');
      var sjQuoteEditBtn = document.getElementById('sjQuoteEditBtn');
      var sjSuccessTitle = document.getElementById('sjSuccessTitle');
      var sjSuccessMsg = document.getElementById('sjSuccessMsg');
      var sjSuccessLeadId = document.getElementById('sjSuccessLeadId');
      var sjSuccessCloseBtn = document.getElementById('sjSuccessCloseBtn');
      var sjSuccessConvertBtn = document.getElementById('sjSuccessConvertBtn');

      if (sjCustomDate) {
        var todayIso = new Date().toISOString().split('T')[0];
        sjCustomDate.min = todayIso;
      }
      var sjUseGpsBtn = document.getElementById('sjUseGpsBtn');
      var sjFindOnMapBtn = document.getElementById('sjFindOnMapBtn');
      var sjMapCtrl = createDemoMapController({
        clientId: 'sj-notary',
        accentColor: '#9B111E',
        containerEl: document.getElementById('sjLocationMap'),
        baseNameEl: document.getElementById('sjDistanceBaseName'),
        kmEl: document.getElementById('sjDistanceKm'),
        pillEl: document.getElementById('sjDistanceTierPill'),
        statusEl: document.getElementById('sjMapStatus'),
        gpsBtn: sjUseGpsBtn,
        findBtn: sjFindOnMapBtn,
        emptyHint: 'Tap map, drag pin, or enter ZIP for km distance',
        defaultPill: '0\u201332 km: $65.00',
        describeTier: function (km) {
          var std = findLiveItemPrice('sj-notary', /standard houston metro travel/i, 65);
          var ext = findLiveItemPrice('sj-notary', /extended metro travel/i, 20);
          var out = findLiveItemPrice('sj-notary', /outer-metro travel/i, 40);
          if (km <= 32) return { label: '$' + std.toFixed(2) + ' (0\u201332 km)', isManual: false };
          if (km <= 50) return { label: '$' + (std + ext).toFixed(2) + ' (32.1\u201350 km)', isManual: false };
          if (km <= 70) return { label: '$' + (std + out).toFixed(2) + ' (50.1\u201370 km)', isManual: false };
          return { label: '>70 km: Manual Quote', isManual: true };
        },
        getPin: function () {
          return sjState.pinLat != null ? { lat: sjState.pinLat, lng: sjState.pinLng } : null;
        },
        onPinChange: function (lat, lng, km) {
          sjState.pinLat = lat;
          sjState.pinLng = lng;
          sjState.distanceKm = km;
          setSjErr(sjStepErr, '');
        },
        onGpsPinned: function () {
          if (sjZipInput && !sjZipInput.value.trim()) {
            sjZipInput.value = '77002';
            sjState.zip = '77002';
          }
        }
      });

      if (sjUseGpsBtn) sjUseGpsBtn.addEventListener('click', function () { sjMapCtrl.useGps(); });
      if (sjFindOnMapBtn) {
        sjFindOnMapBtn.addEventListener('click', function () {
          sjMapCtrl.locateQuery(sjZipInput ? sjZipInput.value : '');
        });
      }
      if (sjSampleZipBtn && sjZipInput) {
        sjSampleZipBtn.addEventListener('click', function () {
          sjZipInput.value = '77002';
          sjState.zip = '77002';
          setSjErr(sjStepErr, '');
          sjMapCtrl.locateQuery('77002');
        });
      }

      function setSjErr(el, msg) {
        if (!el) return;
        if (!msg) { el.textContent = ''; el.hidden = true; }
        else { el.textContent = msg; el.hidden = false; }
      }

      function renderSjView(view) {
        setSjErr(sjStepErr, '');
        setSjErr(sjQuoteActionErr, '');
        for (var i = 1; i <= 6; i++) {
          var sec = document.getElementById('sjStep' + i);
          if (sec) sec.hidden = view !== i;
        }
        if (sjStepQuote) sjStepQuote.hidden = view !== 'quote';
        if (sjStepSuccess) sjStepSuccess.hidden = view !== 'success';

        var isWizard = typeof view === 'number';
        if (sjProgressWrap) sjProgressWrap.hidden = !isWizard;
        if (sjNav) sjNav.hidden = !isWizard;

        if (isWizard) {
          sjState.step = view;
          if (sjStepCounter) sjStepCounter.textContent = 'Step ' + view + ' of 6';
          if (sjPctEl) sjPctEl.hidden = true;
          sjModal.querySelectorAll('[data-sj-seg]').forEach(function (seg) {
            var n = Number(seg.getAttribute('data-sj-seg'));
            seg.classList.toggle('is-filled', n <= view);
          });
          if (sjBackBtn) {
            sjBackBtn.hidden = false;
            sjBackBtn.disabled = view === 1;
            sjBackBtn.textContent = view === 1 ? 'Back' : '\u2190 Back';
          }
          if (sjNextBtn) sjNextBtn.textContent = view === 6 ? 'Get My Estimated Quote \u2192' : 'Continue \u2192';
          if (view === 3) sjMapCtrl.ensureInit();
        }
        var sjBody = sjModal.querySelector('.sj-guided-body');
        if (sjBody) sjBody.scrollTop = 0;
        sjModal.scrollTop = 0;
      }

      function resetSjState() {
        sjState.step = 1;
        sjState.docTypes = [];
        sjState.docCount = '';
        sjState.signerCount = '';
        sjState.locationType = '';
        sjState.zip = '';
        sjState.pinLat = null;
        sjState.pinLng = null;
        sjState.distanceKm = null;
        if (sjMapCtrl) sjMapCtrl.reset();
        sjState.dateOption = '';
        sjState.customDate = '';
        sjState.timeOption = '';
        sjState.hasValidId = '';
        sjState.allAvailable = '';
        sjState.witnesses = '';
        sjState.notes = '';
        sjState.name = '';
        sjState.phone = '';
        sjState.email = '';
        sjState.quote = null;
        sjState.aiNotes = [];
        sjModal.querySelectorAll('.sj-opt-card').forEach(function (c) {
          c.classList.remove('is-selected');
          c.setAttribute('aria-pressed', 'false');
        });
        if (sjZipInput) sjZipInput.value = '';
        if (sjCustomDate) sjCustomDate.value = '';
        if (sjCustomDateWrap) sjCustomDateWrap.hidden = true;
        if (sjNotesInput) sjNotesInput.value = '';
        if (sjContactName) sjContactName.value = '';
        if (sjContactPhone) sjContactPhone.value = '';
        if (sjContactEmail) sjContactEmail.value = '';
        if (sjStreetAddress) sjStreetAddress.value = '';
      }

      sjModal.querySelectorAll('[data-sj-multi]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-value') || '';
          var idx = sjState.docTypes.indexOf(val);
          if (idx === -1) {
            sjState.docTypes.push(val);
            btn.classList.add('is-selected');
            btn.setAttribute('aria-pressed', 'true');
          } else {
            sjState.docTypes.splice(idx, 1);
            btn.classList.remove('is-selected');
            btn.setAttribute('aria-pressed', 'false');
          }
          setSjErr(sjStepErr, '');
        });
      });

      sjModal.querySelectorAll('[data-sj-single]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var field = btn.getAttribute('data-sj-single');
          var val = btn.getAttribute('data-value') || '';
          sjState[field] = val;
          sjModal.querySelectorAll('[data-sj-single="' + field + '"]').forEach(function (sib) {
            var active = sib === btn;
            sib.classList.toggle('is-selected', active);
            sib.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          if (field === 'dateOption' && sjCustomDateWrap) {
            sjCustomDateWrap.hidden = val !== 'Another Day';
          }
          setSjErr(sjStepErr, '');
        });
      });

      function validateSjStep(step) {
        if (step === 1 && sjState.docTypes.length === 0) {
          return 'Please select at least one document type to continue.';
        }
        if (step === 2 && (!sjState.docCount || !sjState.signerCount)) {
          return 'Please select both the number of documents and the number of signers.';
        }
        if (step === 3) {
          sjState.zip = sjZipInput ? sjZipInput.value.replace(/\D/g, '').slice(0, 5) : '';
          if (sjZipInput) sjZipInput.value = sjState.zip;
          if (!sjState.locationType) return 'Please choose where you would like the notary to meet you.';
          if (!/^\d{5}$/.test(sjState.zip) && sjState.pinLat == null) {
            return 'Please enter a valid 5-digit ZIP code or drop a pin on the map.';
          }
          if (!sjState.zip && sjState.pinLat != null) sjState.zip = 'Pinned';
        }
        if (step === 4) {
          if (!sjState.dateOption) return 'Please select when you need the notary.';
          if (sjState.dateOption === 'Another Day') {
            sjState.customDate = sjCustomDate ? sjCustomDate.value.trim() : '';
            if (!sjState.customDate) return 'Please pick your preferred date.';
          }
          if (!sjState.timeOption) return 'Please select your preferred time window.';
        }
        if (step === 5 && (!sjState.hasValidId || !sjState.allAvailable || !sjState.witnesses)) {
          return 'Please answer all three signing requirement questions.';
        }
        if (step === 6) {
          sjState.notes = sjNotesInput ? sjNotesInput.value.trim() : '';
          sjState.name = sjContactName ? sjContactName.value.trim() : '';
          sjState.phone = sjContactPhone ? sjContactPhone.value.trim() : '';
          sjState.email = sjContactEmail ? sjContactEmail.value.trim() : '';
          if (!sjState.name) return 'Please enter your full name.';
          if (!sjState.phone) return 'Please enter your phone number so our notary can reach you.';
        }
        return '';
      }

      function formatSjDateSummary() {
        var d = sjState.dateOption === 'Another Day' && sjState.customDate
          ? sjState.customDate
          : sjState.dateOption;
        return d + ' \u2022 ' + sjState.timeOption;
      }

      function buildSjStructuredPrompt(quote) {
        return [
          'Guided Mobile Notary Intake (SJ\'s Mobile Notary Services):',
          '- Document Types: ' + sjState.docTypes.join(', '),
          '- Documents: ' + sjState.docCount + ' | Signers: ' + sjState.signerCount,
          '- Location: ' + sjState.locationType + ' (ZIP ' + sjState.zip + (quote.distanceKm !== null ? ', ' + quote.distanceKm.toFixed(1) + ' km from ' + quote.baseLocation : '') + ')',
          '- Travel Tier: ' + quote.travelTierLabel,
          '- Schedule: ' + formatSjDateSummary(),
          '- Valid Photo ID: ' + sjState.hasValidId + ' | Physically Available: ' + sjState.allAvailable + ' | Witnesses: ' + sjState.witnesses,
          sjState.notes ? '- Additional Notes: ' + sjState.notes : '',
          '- Deterministic Texas Quote Engine Result: ' + (quote.requiresManualQuote
            ? 'Requires Manual Quote'
            : quote.isOutOfArea
            ? 'Notarial $' + quote.notarialFee.toFixed(2) + ', Travel Manual Quote (Outside Greater Houston), Additional $' + quote.additionalFee.toFixed(2) + ', Estimated Total ' + quote.formattedTotal
            : 'Notarial $' + quote.notarialFee.toFixed(2) + ', Travel $' + quote.travelFee.toFixed(2) + ', Additional $' + quote.additionalFee.toFixed(2) + ', Estimated Total ' + quote.formattedTotal),
          '- Coordinator Instruction: Summarize practical preparation tips only in summaryBullets; do NOT repeat or invent raw dollar numbers (the itemized table already displays them).'
        ].filter(Boolean).join('\n');
      }

      var sjScopeCatcherCard = document.getElementById('sjScopeCatcherCard');
      var sjScopeCatcherList = document.getElementById('sjScopeCatcherList');
      var sjScopeFixWitnessBtn = document.getElementById('sjScopeFixWitnessBtn');
      var sjReasoningDetails = document.getElementById('sjReasoningDetails');
      var sjReasoningTraceList = document.getElementById('sjReasoningTraceList');
      var sjInsightStatus = document.getElementById('sjInsightStatus');
      var sjRequestSeq = 0;
      var sjInsightPending = false;
      var sjLastInsight = { alerts: [], trace: [], source: 'Instant Compliance Check' };

      function buildSjScopeCatcherAlerts(state, quote) {
        var alerts = [];
        var needsWitnessFix = state.witnesses === "I'm Not Sure";
        if (state.hasValidId === 'No' || state.hasValidId === 'Not Sure') {
          alerts.push('**Texas ID Rule:** Signers need unexpired government photo ID or credible witness.');
        }
        if (state.allAvailable === 'No' || state.allAvailable === 'Some Unavailable') {
          alerts.push('**In-Person Rule:** All signers must appear physically; split appointments need coordination.');
        }
        if (state.locationType === 'Hospital / Medical Facility' || state.locationType === 'Nursing Home / Assisted Living') {
          alerts.push('**Facility Access:** Confirm visitor badge, room number, and bedside signer alertness.');
        }
        if (needsWitnessFix) {
          alerts.push('**Witness Check:** Unsure on witnesses; add witness coordination (+$35) if document requires them.');
        }
        if (state.docCount === 'More than 10') {
          alerts.push('**High Volume:** 10+ documents estimated at 11 acts; bulk rate confirmed on call.');
        }
        if (quote.isOutOfArea) {
          alerts.push(
            quote.distanceKm !== null
              ? '**Travel Radius:** ' + quote.distanceKm.toFixed(1) + ' km from ' + quote.baseLocation + ' (>70 km); travel quoted manually.'
              : '**Travel Area:** ZIP ' + state.zip + ' is outside Greater Houston; travel quoted manually.'
          );
        }
        return { alerts: alerts.slice(0, 3), needsWitnessFix: needsWitnessFix };
      }

      function buildSjReasoningTrace(state, quote) {
        var isLoan = state.docTypes.indexOf('Loan / Mortgage Documents') !== -1;
        var trace = [
          isLoan
            ? '**Loan Package:** $' + quote.notarialFee.toFixed(2) + ' mobile loan signing base (Tex. Gov. Code 406.024).'
            : '**Statutory Acts:** $' + quote.notarialFee.toFixed(2) + ' (' + state.docCount + ', ' + state.signerCount + '; $10 first + $1/act).',
          quote.isOutOfArea
            ? '**Mobile Travel:** ' + (quote.distanceKm !== null ? quote.distanceKm.toFixed(1) + ' km (>70 km)' : 'ZIP ' + state.zip) + ' from ' + quote.baseLocation + '; manual travel quote.'
            : '**Mobile Travel:** $' + quote.travelFee.toFixed(2) + ' (' + quote.travelTierLabel + ' from ' + quote.baseLocation + ').',
          quote.additionalFee > 0
            ? '**Surcharges:** +$' + quote.additionalFee.toFixed(2) + ' for ' + (quote.additionalNotes.join(', ') || 'additional services') + '.'
            : '**Surcharges:** $0.00 — standard daytime window with no extra witness or rush fees.',
          '**Estimated Total:** ' + quote.formattedTotal + ' preliminary mobile notary quote.'
        ];
        return trace.slice(0, 5);
      }

      function renderSjInsightCards(quote, liveData) {
        var det = buildSjScopeCatcherAlerts(sjState, quote);
        var detTrace = buildSjReasoningTrace(sjState, quote);
        var liveAlerts = liveData && Array.isArray(liveData.scopeAlerts) ? liveData.scopeAlerts.slice(0, 3) : [];
        var liveTrace = liveData && Array.isArray(liveData.reasoningTrace) ? liveData.reasoningTrace.slice(0, 5) : [];
        var alerts = det.alerts.length === 0 ? [] : (liveAlerts.length > 0 ? liveAlerts : det.alerts);
        var trace = liveTrace.length >= 3 ? liveTrace : detTrace;
        var source = liveData && (alerts === liveAlerts || trace === liveTrace) ? 'Live AI Coordinator' : 'Instant Compliance Check';

        fillScannableInsightList(sjScopeCatcherList, alerts);
        fillScannableInsightList(sjReasoningTraceList, trace);
        if (sjScopeCatcherCard) sjScopeCatcherCard.hidden = alerts.length === 0;
        if (sjScopeFixWitnessBtn) sjScopeFixWitnessBtn.hidden = !det.needsWitnessFix;
        if (sjInsightStatus) {
          sjInsightStatus.textContent = sjInsightPending
            ? 'AI coordinator is verifying Texas compliance\u2026'
            : source === 'Live AI Coordinator'
            ? 'Reviewed live by the AI notary coordinator.'
            : 'Instant Texas compliance & fee trace based on your selections.';
        }
        sjLastInsight = { alerts: stripMdBold(alerts), trace: stripMdBold(trace), source: source };
      }

      function requestSjAiReview(quote) {
        var seq = ++sjRequestSeq;
        sjInsightPending = true;
        renderSjInsightCards(quote, null);

        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 18000) : null;

        fetch(SJ_API_BASE + '/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            clientId: 'sj-notary',
            prompt: buildSjStructuredPrompt(quote),
            zip: sjState.zip
          }),
          signal: controller ? controller.signal : undefined
        })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (data) {
            if (seq !== sjRequestSeq) return;
            sjInsightPending = false;
            if (data && data.ok) {
              sjState.aiNotes = Array.isArray(data.summaryBullets) && data.summaryBullets.length ? data.summaryBullets : quote.fallbackTips;
              renderSjInsightCards(quote, data);
            } else {
              sjState.aiNotes = quote.fallbackTips;
              renderSjInsightCards(quote, null);
            }
          })
          .catch(function () {
            if (seq !== sjRequestSeq) return;
            sjInsightPending = false;
            sjState.aiNotes = quote.fallbackTips;
            renderSjInsightCards(quote, null);
          })
          .finally(function () {
            if (timer) clearTimeout(timer);
          });
      }

      function renderSjQuoteScreen(quote, liveData) {
        if (sjSummaryGrid) {
          var items = [
            ['Document Type(s)', sjState.docTypes.join(', ')],
            ['Documents & Signers', sjState.docCount + ' \u2022 ' + sjState.signerCount],
            ['Service Location & ZIP', sjState.locationType + ' (' + sjState.zip + ')'],
            ['Preferred Date & Time', formatSjDateSummary()]
          ];
          sjSummaryGrid.innerHTML = '';
          items.forEach(function (pair) {
            var div = document.createElement('div');
            div.className = 'sj-summary-item';
            var sp = document.createElement('span');
            sp.textContent = pair[0];
            var st = document.createElement('strong');
            st.textContent = pair[1];
            div.appendChild(sp);
            div.appendChild(st);
            sjSummaryGrid.appendChild(div);
          });
        }

        if (quote.requiresManualQuote) {
          if (sjManualNotice) sjManualNotice.hidden = false;
          if (sjCostTable) sjCostTable.hidden = true;
          if (sjOutOfAreaNote) sjOutOfAreaNote.hidden = true;
        } else {
          if (sjManualNotice) sjManualNotice.hidden = true;
          if (sjCostTable) sjCostTable.hidden = false;
          if (sjFeeNotarial) sjFeeNotarial.textContent = '$' + quote.notarialFee.toFixed(2);
          if (sjFeeTravel) {
            sjFeeTravel.textContent = quote.isOutOfArea
              ? 'Manual Quote (' + (quote.distanceKm !== null ? quote.distanceKm.toFixed(1) + ' km — >70 km' : "Outside SJ's Area") + ')'
              : '$' + quote.travelFee.toFixed(2) + (quote.distanceKm !== null ? ' (' + quote.distanceKm.toFixed(1) + ' km)' : '');
          }
          if (sjFeeAdditional) sjFeeAdditional.textContent = '$' + quote.additionalFee.toFixed(2);
          if (sjFeeTotal) sjFeeTotal.textContent = quote.formattedTotal;
          if (sjOutOfAreaNote) {
            var reasons = Array.isArray(quote.reviewReasons) ? quote.reviewReasons : [];
            if (reasons.length > 0) {
              sjOutOfAreaNote.innerHTML = '';
              reasons.forEach(function (msg) {
                var p = document.createElement('p');
                p.textContent = msg;
                sjOutOfAreaNote.appendChild(p);
              });
              sjOutOfAreaNote.hidden = false;
            } else {
              sjOutOfAreaNote.hidden = true;
            }
          }
        }

        var sjSyncPill = document.getElementById('sjSheetSyncPill');
        if (sjSyncPill) sjSyncPill.hidden = !Boolean(DEMO_BASES_CACHE['sj-notary'] && DEMO_BASES_CACHE['sj-notary'].synced);
        renderSjInsightCards(quote, liveData || null);
        renderSjView('quote');
      }

      if (sjScopeFixWitnessBtn) {
        sjScopeFixWitnessBtn.addEventListener('click', function () {
          sjState.witnesses = 'Yes, I Need Witnesses';
          sjModal.querySelectorAll('[data-sj-single="witnesses"]').forEach(function (btn) {
            var match = btn.getAttribute('data-value') === 'Yes, I Need Witnesses';
            btn.classList.toggle('is-selected', match);
            btn.setAttribute('aria-pressed', match ? 'true' : 'false');
          });
          var quote = calculateSjNotaryQuote(sjState);
          sjState.quote = quote;
          renderSjQuoteScreen(quote, null);
          requestSjAiReview(quote);
        });
      }

      if (sjBackBtn) {
        sjBackBtn.addEventListener('click', function () {
          if (sjState.step > 1) renderSjView(sjState.step - 1);
        });
      }

      if (sjNextBtn) {
        sjNextBtn.addEventListener('click', function () {
          var err = validateSjStep(sjState.step);
          if (err) {
            setSjErr(sjStepErr, err);
            return;
          }
          if (sjState.step < 6) {
            renderSjView(sjState.step + 1);
            return;
          }

          // Step 6 -> Instant deterministic quote + non-blocking live AI compliance check
          var quote = calculateSjNotaryQuote(sjState);
          sjState.quote = quote;
          sjState.aiNotes = quote.fallbackTips;
          syncInsightDetails(sjReasoningDetails);
          renderSjQuoteScreen(quote, null);
          requestSjAiReview(quote);
        });
      }

      if (sjQuoteEditBtn) {
        sjQuoteEditBtn.addEventListener('click', function () {
          renderSjView(6);
        });
      }

      function submitSjBooking(mode) {
        setSjErr(sjQuoteActionErr, '');
        if (!sjState.name || !sjState.phone) {
          setSjErr(sjQuoteActionErr, 'Missing contact name or phone. Tap Edit Answers to update.');
          return;
        }
        if (sjRequestApptBtn) sjRequestApptBtn.disabled = true;
        if (sjSpeakNotaryBtn) sjSpeakNotaryBtn.disabled = true;
        if (sjQuoteEditBtn) sjQuoteEditBtn.disabled = true;
        if (sjBookThinking) sjBookThinking.hidden = false;

        var prefix = mode === 'callback'
          ? "[DEMO: SJ's Mobile Notary Service \u2014 Speak With Notary] "
          : "[DEMO: SJ's Mobile Notary Service] ";
        var street = sjStreetAddress ? sjStreetAddress.value.trim() : '';
        var outOfAreaFlag = sjState.quote && sjState.quote.isOutOfArea
          ? ' [Outside Standard Area \u2014 Verify Coverage & Distance]'
          : '';
        var summaryText = prefix +
          'Docs: ' + sjState.docTypes.join(', ') +
          ' (' + sjState.docCount + ', ' + sjState.signerCount + ') | ' +
          'Location: ' + sjState.locationType + (street ? ' - ' + street : '') +
          (sjState.quote && sjState.quote.distanceKm !== null ? ' (' + sjState.quote.distanceKm.toFixed(1) + ' km from ' + sjState.quote.baseLocation + ')' : '') + ' | ' +
          'ID: ' + sjState.hasValidId + ', Avail: ' + sjState.allAvailable + ', Witnesses: ' + sjState.witnesses +
          (sjState.notes ? ' | Notes: ' + sjState.notes : '') +
          outOfAreaFlag;

        var tz = '';
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
        var zipWithTz = sjState.zip + (tz ? ' (' + tz + ')' : '');

        var sjAiNotesParts = [];
        var renderedBullets = (sjState.aiNotes && sjState.aiNotes.length)
          ? sjState.aiNotes
          : (sjState.quote && sjState.quote.fallbackTips ? sjState.quote.fallbackTips : []);
        if (renderedBullets.length) {
          sjAiNotesParts.push('Coordinator Notes: ' + renderedBullets.join(' | '));
        }
        if (sjState.quote && Array.isArray(sjState.quote.reviewReasons) && sjState.quote.reviewReasons.length) {
          sjAiNotesParts.push('Review Notices: ' + sjState.quote.reviewReasons.join(' | '));
        }
        sjAiNotesParts.push('AI Scope & Compliance Catcher (' + sjLastInsight.source + '): ' + (sjLastInsight.alerts.length ? sjLastInsight.alerts.join(' | ') : 'No compliance issues flagged'));
        sjAiNotesParts.push('How the AI Scoped This: ' + sjLastInsight.trace.join(' | '));
        sjAiNotesParts.push("Disclaimer: This is a preliminary estimate, not a confirmed appointment or final invoice. Final pricing and availability will be verified by SJ's Mobile Notary Services.");

        setModalDispatching(sjModal, true, {
          title: 'Sending your appointment request...',
          subtitle: "Please don't refresh or close this window \u2014 this only takes a few seconds."
        });

        fetch(SJ_API_BASE + '/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            name: sjState.name,
            phone: sjState.phone,
            email: sjState.email,
            zip: zipWithTz,
            pinnedCoords: sjState.pinLat != null && sjState.pinLng != null
              ? sjState.pinLat.toFixed(5) + ',' + sjState.pinLng.toFixed(5)
              : '',
            mapsQuery: (street ? street + ', ' : '') + (sjState.zip && sjState.zip !== 'Pinned' ? sjState.zip + ', TX' : 'Houston, TX'),
            summary: summaryText,
            estimateRange: sjState.quote ? sjState.quote.formattedTotal : 'Requires Manual Quote',
            grandTotal: sjState.quote ? sjState.quote.formattedTotal : 'Requires Manual Quote',
            preferredWindow: formatSjDateSummary() + (tz ? ' (' + tz + ')' : ''),
            aiNotes: sjAiNotesParts.join(' || ')
          })
        })
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
          })
          .then(function (res) {
            if (!res.ok || !res.data || !res.data.ok) {
              setSjErr(sjQuoteActionErr, (res.data && res.data.error) || 'Could not submit request right now. Please try again.');
              return;
            }
            if (sjSuccessTitle) {
              sjSuccessTitle.textContent = mode === 'callback'
                ? 'Notary Callback Request Received'
                : 'Preliminary Appointment Request Received';
            }
            if (sjSuccessMsg) {
              sjSuccessMsg.textContent = mode === 'callback'
                ? "A mobile notary coordinator from SJ's Mobile Notary Services will call you shortly to discuss your signing and confirm availability."
                : "Your preliminary request has been submitted for verification by SJ's Mobile Notary Services. This is not an automatic final booking \u2014 our team will confirm final pricing and notary availability shortly.";
            }
            if (sjSuccessLeadId) {
              sjSuccessLeadId.textContent = res.data.leadId ? 'Reference: ' + res.data.leadId : '';
            }
            renderSjView('success');
            if (sjSuccessConvertBtn) sjSuccessConvertBtn.focus({ preventScroll: true });
          })
          .catch(function () {
            setSjErr(sjQuoteActionErr, 'Connection issue while sending request. Please try again.');
          })
          .finally(function () {
            setModalDispatching(sjModal, false);
            if (sjBookThinking) sjBookThinking.hidden = true;
            if (sjRequestApptBtn) sjRequestApptBtn.disabled = false;
            if (sjSpeakNotaryBtn) sjSpeakNotaryBtn.disabled = false;
            if (sjQuoteEditBtn) sjQuoteEditBtn.disabled = false;
          });
      }

      if (sjRequestApptBtn) sjRequestApptBtn.addEventListener('click', function () { submitSjBooking('appointment'); });
      if (sjSpeakNotaryBtn) sjSpeakNotaryBtn.addEventListener('click', function () { submitSjBooking('callback'); });

      function closeSjModal() {
        if (typeof sjModal.close === 'function' && sjModal.open) sjModal.close();
        else sjModal.removeAttribute('open');
        document.body.classList.remove('sj-modal-open');
        if (sjTriggerEl && typeof sjTriggerEl.focus === 'function') sjTriggerEl.focus();
      }

      if (sjCloseBtn) sjCloseBtn.addEventListener('click', closeSjModal);
      if (sjSuccessCloseBtn) sjSuccessCloseBtn.addEventListener('click', closeSjModal);
      if (sjSuccessConvertBtn) {
        sjSuccessConvertBtn.addEventListener('click', function () {
          resetSjState();
          renderSjView(1);
          if (sjCloseBtn) sjCloseBtn.focus();
        });
      }

      sjModal.addEventListener('close', function () {
        document.body.classList.remove('sj-modal-open');
      });

      document.querySelectorAll('[data-open-sj-quote]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (typeof window.__openSjNotaryGuidedModal === 'function') {
            window.__openSjNotaryGuidedModal(btn);
          }
        });
      });

      sjModal.addEventListener('cancel', function (e) { e.preventDefault(); });

      window.__openSjNotaryGuidedModal = function (trigger) {
        sjTriggerEl = trigger || document.activeElement;
        fetchDemoBasesOnce(true);
        resetSjState();
        renderSjView(1);
        if (typeof sjModal.showModal === 'function') sjModal.showModal();
        else sjModal.setAttribute('open', '');
        document.body.classList.add('sj-modal-open');
        if (sjCloseBtn) sjCloseBtn.focus();
      };
    }

})();
