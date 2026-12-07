/* Apex Haul Junk Removal — Interactive Storefront & Demo Shell v3.0.0 */
(function () {
  var COLOR_PRESETS = [
    {
      id: 'apex-brand',
      name: 'Apex Navy, Forest & Lime',
      primary: '#146B3A',
      dark: '#0F532D',
      soft: '#E6F6EC',
      bright: '#78D329',
      accent: '#F59A23',
      accentSoft: '#FCD34D'
    },
    {
      id: 'sonoran-copper',
      name: 'Sonoran Copper & Sky',
      primary: '#9A3412',
      dark: '#7C2D12',
      soft: '#FFEDD5',
      bright: '#38BDF8',
      accent: '#0284C7',
      accentSoft: '#7DD3FC'
    },
    {
      id: 'valley-navy',
      name: 'Valley Royal & Gold',
      primary: '#1E3A8A',
      dark: '#172554',
      soft: '#DBEAFE',
      bright: '#FACC15',
      accent: '#D97706',
      accentSoft: '#FCD34D'
    },
    {
      id: 'eco-teal',
      name: 'Eco Haul Teal & Lime',
      primary: '#0F766E',
      dark: '#115E59',
      soft: '#CCFBF1',
      bright: '#84CC16',
      accent: '#65A30D',
      accentSoft: '#BEF264'
    },
    {
      id: 'iron-slate',
      name: 'Heavy Slate & Safety Orange',
      primary: '#334155',
      dark: '#1E293B',
      soft: '#E2E8F0',
      bright: '#FB923C',
      accent: '#EA580C',
      accentSoft: '#FDBA74'
    }
  ];

  var FONT_PRESETS = [
    {
      id: 'jakarta-inter',
      name: 'Industrial Jakarta + Inter',
      heading: '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      body: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
    },
    {
      id: 'bold-geometric',
      name: 'Bold Geometric Sans',
      heading: '"Trebuchet MS", "Plus Jakarta Sans", "Segoe UI", sans-serif',
      body: '"Inter", system-ui, -apple-system, sans-serif'
    },
    {
      id: 'editorial-trust',
      name: 'Editorial Trust Serif',
      heading: 'Georgia, "Times New Roman", serif',
      body: '"Inter", system-ui, -apple-system, sans-serif'
    }
  ];

  function applyColor(id) {
    var p = COLOR_PRESETS.find(function (x) { return x.id === id; }) || COLOR_PRESETS[0];
    var root = document.documentElement.style;
    root.setProperty('--brand-primary', p.primary);
    root.setProperty('--brand-primary-dark', p.dark);
    root.setProperty('--brand-primary-soft', p.soft);
    root.setProperty('--brand-bright', p.bright);
    root.setProperty('--brand-accent', p.accent);
    root.setProperty('--brand-accent-soft', p.accentSoft);
    root.setProperty('--shell-accent', p.accent);
    root.setProperty('--shell-accent-soft', p.accentSoft);

    var nameEl = document.getElementById('activePaletteName');
    if (nameEl) nameEl.textContent = p.name;

    document.querySelectorAll('#paletteList .swatch-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-preset-id') === p.id);
    });

    try { sessionStorage.setItem('apex_color_preset', p.id); } catch (e) {}
  }

  function applyFont(id) {
    var f = FONT_PRESETS.find(function (x) { return x.id === id; }) || FONT_PRESETS[0];
    var root = document.documentElement.style;
    root.setProperty('--font-heading', f.heading);
    root.setProperty('--font-body', f.body);

    var nameEl = document.getElementById('activeFontName');
    if (nameEl) nameEl.textContent = f.name;

    document.querySelectorAll('#fontList .font-btn').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-font-id') === f.id);
    });

    try { sessionStorage.setItem('apex_font_preset', f.id); } catch (e) {}
  }

  function openDialog(dlg) {
    if (!dlg) return;
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }

  function closeDialog(dlg) {
    if (!dlg) return;
    if (typeof dlg.close === 'function') {
      if (dlg.open) dlg.close();
    } else {
      dlg.removeAttribute('open');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Footer year
    var yearEl = document.getElementById('footerYear');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Mobile navigation drawer
    var navBtn = document.getElementById('mobileNavBtn');
    var nav = document.getElementById('mainNav');
    if (navBtn && nav) {
      navBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          nav.classList.remove('is-open');
          navBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Active nav link highlight on scroll
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav-link]'));
    if (navLinks.length && 'IntersectionObserver' in window) {
      var sectionMap = navLinks
        .map(function (link) {
          var id = (link.getAttribute('href') || '').replace('#', '');
          return { link: link, el: id ? document.getElementById(id) : null };
        })
        .filter(function (item) { return Boolean(item.el); });

      var navObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          sectionMap.forEach(function (item) {
            item.link.classList.toggle('is-active', item.el === entry.target);
          });
        });
      }, { rootMargin: '-28% 0px -60% 0px', threshold: 0.01 });

      sectionMap.forEach(function (item) { navObserver.observe(item.el); });
    }

    // Scroll reveal (prefers-reduced-motion safe)
    var revealEls = document.querySelectorAll('.reveal-on-scroll');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (revealEls.length) {
      if (reduceMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach(function (el) { el.classList.add('is-visible'); });
      } else {
        var revealObserver = new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
        revealEls.forEach(function (el) { revealObserver.observe(el); });
      }
    }

    // Interactive Estimate Calculator (Base + Specialty Add-Ons + Travel Zone, floored at $0)
    var loadSel = document.getElementById('quickLoadSelect');
    var zoneSel = document.getElementById('travelZoneSelect');
    var totalEl = document.getElementById('quickTotalDisplay');
    var baseLabelEl = document.getElementById('breakdownBaseLabel');
    var baseValEl = document.getElementById('breakdownBaseVal');
    var addonValEl = document.getElementById('breakdownAddonVal');
    var zoneLabelEl = document.getElementById('breakdownZoneLabel');
    var zoneValEl = document.getElementById('breakdownZoneVal');
    var addonCbs = document.querySelectorAll('[data-addon-amt]');

    function formatSignedDollars(n) {
      if (n < 0) return '−$' + Math.abs(n).toLocaleString('en-US');
      if (n > 0) return '+$' + n.toLocaleString('en-US');
      return '$0';
    }

    function updateQuickTotal() {
      if (!loadSel || !totalEl) return;
      var base = Number(loadSel.value || 0);
      var selectedOpt = loadSel.options[loadSel.selectedIndex];
      var baseLabel = selectedOpt ? (selectedOpt.getAttribute('data-label') || 'Truck Load') : 'Truck Load';

      var addons = 0;
      addonCbs.forEach(function (cb) {
        if (cb.checked) addons += Number(cb.getAttribute('data-addon-amt') || 0);
      });

      var isCustomZone = zoneSel && zoneSel.value === 'custom';
      var travel = (!zoneSel || isCustomZone) ? 0 : Number(zoneSel.value || 0);
      var zoneOpt = zoneSel ? zoneSel.options[zoneSel.selectedIndex] : null;
      var zoneLabel = zoneOpt ? (zoneOpt.getAttribute('data-zone-label') || 'Travel Zone') : 'Phoenix Metro (0–30 km)';

      var total = Math.max(0, base + addons + travel);

      if (baseLabelEl) baseLabelEl.textContent = 'Base Load (' + baseLabel + ')';
      if (baseValEl) baseValEl.textContent = '$' + base.toLocaleString('en-US');
      if (addonValEl) addonValEl.textContent = formatSignedDollars(addons);
      if (zoneLabelEl) zoneLabelEl.textContent = 'Travel (' + zoneLabel + ')';
      if (zoneValEl) zoneValEl.textContent = isCustomZone ? 'Custom' : formatSignedDollars(travel);

      totalEl.textContent = '$' + total.toLocaleString('en-US') + (isCustomZone ? '+' : '');
    }

    if (loadSel) loadSel.addEventListener('change', updateQuickTotal);
    if (zoneSel) zoneSel.addEventListener('change', updateQuickTotal);
    addonCbs.forEach(function (cb) { cb.addEventListener('change', updateQuickTotal); });
    updateQuickTotal();

    // Pricing tier buttons -> select load in calculator & scroll smoothly
    document.querySelectorAll('[data-select-load]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-select-load');
        if (loadSel && val) {
          loadSel.value = val;
          updateQuickTotal();
        }
        var est = document.getElementById('estimate');
        if (est) est.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      });
    });

    // Brand Customizer Drawer (1:1 shared demo-shell.css DOM)
    var paletteList = document.getElementById('paletteList');
    var fontList = document.getElementById('fontList');
    var toggleBtn = document.getElementById('customizerToggle');
    var closeDrawerBtn = document.getElementById('customizerClose');
    var panel = document.getElementById('customizerPanel');
    var resetBtn = document.getElementById('resetStyleBtn');

    if (paletteList) {
      COLOR_PRESETS.forEach(function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn';
        b.setAttribute('data-preset-id', p.id);
        b.innerHTML =
          '<span class="swatch-dots" aria-hidden="true">' +
            '<span class="swatch-dot" style="background:' + p.primary + '"></span>' +
            '<span class="swatch-dot" style="background:' + p.accent + '"></span>' +
          '</span>' +
          '<span>' + p.name + '</span>';
        b.addEventListener('click', function () { applyColor(p.id); });
        paletteList.appendChild(b);
      });
    }

    if (fontList) {
      FONT_PRESETS.forEach(function (f) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'font-btn';
        b.setAttribute('data-font-id', f.id);
        b.textContent = f.name;
        b.addEventListener('click', function () { applyFont(f.id); });
        fontList.appendChild(b);
      });
    }

    function setDrawerOpen(isOpen) {
      if (!panel || !toggleBtn) return;
      panel.hidden = !isOpen;
      toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    if (toggleBtn && panel) {
      toggleBtn.addEventListener('click', function () { setDrawerOpen(panel.hidden); });
    }
    if (closeDrawerBtn) {
      closeDrawerBtn.addEventListener('click', function () { setDrawerOpen(false); });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyColor(COLOR_PRESETS[0].id);
        applyFont(FONT_PRESETS[0].id);
      });
    }

    try {
      applyColor(sessionStorage.getItem('apex_color_preset') || COLOR_PRESETS[0].id);
      applyFont(sessionStorage.getItem('apex_font_preset') || FONT_PRESETS[0].id);
    } catch (e) {
      applyColor(COLOR_PRESETS[0].id);
      applyFont(FONT_PRESETS[0].id);
    }

    // Client-Mode Website Concept Preview Modal (#demoDisclaimerModal)
    var demoModal = document.getElementById('demoDisclaimerModal');
    var exploreDemoBtn = document.getElementById('exploreDemoBtn');
    var closeDemoX = document.getElementById('closeDemoModalX');

    function dismissDemoModal() {
      try { sessionStorage.setItem('apex_demo_ack', '1'); } catch (e) {}
      closeDialog(demoModal);
    }

    if (demoModal && document.body.getAttribute('data-preview-mode') === 'client') {
      try {
        if (!sessionStorage.getItem('apex_demo_ack')) openDialog(demoModal);
      } catch (e) {
        openDialog(demoModal);
      }
      demoModal.addEventListener('click', function (e) {
        if (e.target === demoModal) dismissDemoModal();
      });
    }
    if (exploreDemoBtn) exploreDemoBtn.addEventListener('click', dismissDemoModal);
    if (closeDemoX) closeDemoX.addEventListener('click', dismissDemoModal);

    // Calendar Booking Modal (#calendarBookingModal)
    var bookBtn = document.getElementById('bookCallBarBtn');
    var calModal = document.getElementById('calendarBookingModal');
    var closeCalBtn = document.getElementById('closeCalendarModalBtn');
    var calIframe = document.getElementById('calendarIframe');

    if (bookBtn && calModal) {
      bookBtn.addEventListener('click', function () {
        if (calIframe && !calIframe.getAttribute('src')) {
          var ds = calIframe.getAttribute('data-src');
          if (ds) calIframe.setAttribute('src', ds);
        }
        openDialog(calModal);
      });
      calModal.addEventListener('click', function (e) {
        if (e.target === calModal) closeDialog(calModal);
      });
    }
    if (closeCalBtn && calModal) {
      closeCalBtn.addEventListener('click', function () { closeDialog(calModal); });
    }

    // Cookie & Local Cache Banner (#cookieConsentBanner) + Mobile Sticky Bar coordination
    var cookieBanner = document.getElementById('cookieConsentBanner');
    var acceptBtn = document.getElementById('cookieAcceptBtn');
    var essentialBtn = document.getElementById('cookieEssentialBtn');
    var mobileStickyBar = document.getElementById('mobileStickyBar');

    function syncStickyWithCookie() {
      if (!mobileStickyBar || !cookieBanner) return;
      mobileStickyBar.classList.toggle('is-hidden-by-cookie', !cookieBanner.hidden);
    }

    function setCookieBannerVisible(visible) {
      if (!cookieBanner) return;
      cookieBanner.hidden = !visible;
      syncStickyWithCookie();
    }

    try {
      if (cookieBanner && !localStorage.getItem('apex_cookie_pref')) {
        setCookieBannerVisible(true);
      } else {
        syncStickyWithCookie();
      }
    } catch (e) {
      syncStickyWithCookie();
    }

    function saveCookiePref(val) {
      try { localStorage.setItem('apex_cookie_pref', val); } catch (e) {}
      setCookieBannerVisible(false);
    }

    if (acceptBtn) acceptBtn.addEventListener('click', function () { saveCookiePref('accepted'); });
    if (essentialBtn) essentialBtn.addEventListener('click', function () { saveCookiePref('essential'); });

    document.querySelectorAll('.js-open-cookie-prefs').forEach(function (btn) {
      btn.addEventListener('click', function () { setCookieBannerVisible(true); });
    });
  });
})();
