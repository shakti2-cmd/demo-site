(function () {
  var COLOR_PRESETS = [
    { id: 'apex-forest', name: 'Apex Forest & Amber (Default)', primary: '#166534', dark: '#14532D', accent: '#D97706' },
    { id: 'desert-copper', name: 'Sonoran Copper & Slate', primary: '#9A3412', dark: '#7C2D12', accent: '#0284C7' },
    { id: 'valley-navy', name: 'Valley Navy & Gold', primary: '#1E3A8A', dark: '#1E293B', accent: '#D97706' },
    { id: 'eco-teal', name: 'Eco Haul Teal & Lime', primary: '#0F766E', dark: '#115E59', accent: '#65A30D' },
    { id: 'iron-charcoal', name: 'Heavy Duty Slate & Safety Orange', primary: '#334155', dark: '#0F172A', accent: '#EA580C' }
  ];

  var FONT_PRESETS = [
    { id: 'clean-sans', name: 'Clean Industrial Sans', heading: 'system-ui, -apple-system, "Segoe UI", sans-serif', body: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
    { id: 'bold-geometric', name: 'Bold Geometric', heading: '"Trebuchet MS", "Segoe UI", sans-serif', body: 'system-ui, -apple-system, sans-serif' },
    { id: 'editorial-trust', name: 'Editorial Trust', heading: 'Georgia, "Times New Roman", serif', body: 'system-ui, -apple-system, sans-serif' }
  ];

  function applyColor(id) {
    var p = COLOR_PRESETS.find(function (x) { return x.id === id; }) || COLOR_PRESETS[0];
    document.documentElement.style.setProperty('--brand-primary', p.primary);
    document.documentElement.style.setProperty('--brand-primary-dark', p.dark);
    document.documentElement.style.setProperty('--brand-accent', p.accent);
    try { sessionStorage.setItem('apex_color_preset', p.id); } catch (e) {}
  }

  function applyFont(id) {
    var f = FONT_PRESETS.find(function (x) { return x.id === id; }) || FONT_PRESETS[0];
    document.documentElement.style.setProperty('--font-heading', f.heading);
    document.documentElement.style.setProperty('--font-body', f.body);
    try { sessionStorage.setItem('apex_font_preset', f.id); } catch (e) {}
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Mobile nav
    var navBtn = document.getElementById('mobileNavBtn');
    var nav = document.getElementById('mainNav');
    if (navBtn && nav) {
      navBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        navBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    // Quick load calculator
    var loadSel = document.getElementById('quickLoadSelect');
    var totalEl = document.getElementById('quickTotalDisplay');
    var addonCbs = document.querySelectorAll('[data-addon-amt]');
    function updateQuickTotal() {
      if (!loadSel || !totalEl) return;
      var total = Number(loadSel.value || 0);
      addonCbs.forEach(function (cb) { if (cb.checked) total += Number(cb.getAttribute('data-addon-amt') || 0); });
      totalEl.textContent = '$' + total.toLocaleString('en-US');
    }
    if (loadSel) loadSel.addEventListener('change', updateQuickTotal);
    addonCbs.forEach(function (cb) { cb.addEventListener('change', updateQuickTotal); });
    updateQuickTotal();

    // Brand customizer drawer
    var colorList = document.getElementById('colorPresetList');
    var fontList = document.getElementById('fontPresetList');
    var toggleBtn = document.getElementById('customizerToggleBtn');
    var panel = document.getElementById('customizerPanel');
    var resetBtn = document.getElementById('customizerResetBtn');
    if (colorList) {
      COLOR_PRESETS.forEach(function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'preset-btn';
        b.textContent = p.name;
        b.addEventListener('click', function () { applyColor(p.id); });
        colorList.appendChild(b);
      });
    }
    if (fontList) {
      FONT_PRESETS.forEach(function (f) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'preset-btn';
        b.textContent = f.name;
        b.addEventListener('click', function () { applyFont(f.id); });
        fontList.appendChild(b);
      });
    }
    if (toggleBtn && panel) {
      toggleBtn.addEventListener('click', function () {
        var next = panel.hidden;
        panel.hidden = !next;
        toggleBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyColor(COLOR_PRESETS[0].id);
        applyFont(FONT_PRESETS[0].id);
      });
    }
    try {
      var savedC = sessionStorage.getItem('apex_color_preset');
      var savedF = sessionStorage.getItem('apex_font_preset');
      if (savedC) applyColor(savedC);
      if (savedF) applyFont(savedF);
    } catch (e) {}

    // Client-mode Demo Disclaimer Modal
    var demoModal = document.getElementById('demoDisclaimerModal');
    var closeDemoBtn = document.getElementById('closeDemoModalBtn');
    if (demoModal && document.body.getAttribute('data-preview-mode') === 'client') {
      try {
        if (!sessionStorage.getItem('apex_demo_ack')) {
          if (typeof demoModal.showModal === 'function') demoModal.showModal();
          else demoModal.setAttribute('open', '');
        }
      } catch (e) {}
    }
    if (closeDemoBtn && demoModal) {
      closeDemoBtn.addEventListener('click', function () {
        try { sessionStorage.setItem('apex_demo_ack', '1'); } catch (e) {}
        if (typeof demoModal.close === 'function') demoModal.close();
        else demoModal.removeAttribute('open');
      });
    }

    // Calendar Booking Modal
    var bookBtn = document.getElementById('bookCallBarBtn');
    var calModal = document.getElementById('calendarBookingModal');
    var closeCalBtn = document.getElementById('closeCalendarModalBtn');
    if (bookBtn && calModal) {
      bookBtn.addEventListener('click', function () {
        if (typeof calModal.showModal === 'function') calModal.showModal();
        else calModal.setAttribute('open', '');
      });
    }
    if (closeCalBtn && calModal) {
      closeCalBtn.addEventListener('click', function () {
        if (typeof calModal.close === 'function') calModal.close();
        else calModal.removeAttribute('open');
      });
    }

    // Cookie & Local Cache Banner
    var cookieBanner = document.getElementById('cookieConsentBanner');
    var acceptBtn = document.getElementById('acceptCookiesBtn');
    var declineBtn = document.getElementById('declineCookiesBtn');
    var reopenBtn = document.getElementById('reopenCookieBannerBtn');
    try {
      if (cookieBanner && !localStorage.getItem('apex_cookie_pref')) cookieBanner.hidden = false;
    } catch (e) {}
    function saveCookie(val) {
      try { localStorage.setItem('apex_cookie_pref', val); } catch (e) {}
      if (cookieBanner) cookieBanner.hidden = true;
    }
    if (acceptBtn) acceptBtn.addEventListener('click', function () { saveCookie('accepted'); });
    if (declineBtn) declineBtn.addEventListener('click', function () { saveCookie('essential'); });
    if (reopenBtn && cookieBanner) {
      reopenBtn.addEventListener('click', function () { cookieBanner.hidden = false; });
    }
  });
})();
