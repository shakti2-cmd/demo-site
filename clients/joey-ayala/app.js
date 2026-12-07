(() => {
  const STORAGE_COLOR = 'joey_ayala_palette';
  const STORAGE_FONT = 'joey_ayala_font';
  const STORAGE_COOKIE = 'joey_ayala_cookie_consent';
  const STORAGE_DISCLAIMER = 'joey_ayala_disclaimer_seen';

  const COLOR_PRESETS = [
    { id: 'joey-signature', name: 'Joey Ayala Signature (Default)', bg: '#0b0d12', surface: '#121620', surfaceAlt: '#171c28', text: '#f8fafc', muted: '#94a3b8', accent: '#d4af37', accentInk: '#0b0d12' },
    { id: 'midnight-cobalt', name: 'Midnight Cobalt', bg: '#090e1a', surface: '#11192c', surfaceAlt: '#17223a', text: '#f8fafc', muted: '#94a3b8', accent: '#38bdf8', accentInk: '#090e1a' },
    { id: 'obsidian-ember', name: 'Obsidian Ember', bg: '#120c0c', surface: '#1d1414', surfaceAlt: '#261a1a', text: '#faf5f5', muted: '#b8a5a5', accent: '#f97316', accentInk: '#120c0c' },
    { id: 'forest-studio', name: 'Forest Studio', bg: '#0a120f', surface: '#111e19', surfaceAlt: '#182a23', text: '#f4faf7', muted: '#9bb5a9', accent: '#34d399', accentInk: '#0a120f' },
    { id: 'velvet-slate', name: 'Velvet Slate', bg: '#111116', surface: '#191922', surfaceAlt: '#22222f', text: '#f7f7fb', muted: '#a1a1b5', accent: '#c084fc', accentInk: '#111116' }
  ];

  const FONT_PRESETS = [
    { id: 'editorial', name: 'Editorial Serif + Sans', display: 'Georgia, "Times New Roman", serif', body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
    { id: 'modern-sans', name: 'Modern Clean Sans', display: '"Segoe UI", system-ui, -apple-system, sans-serif', body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
    { id: 'studio-mono', name: 'Studio Sans + Mono', display: '"Trebuchet MS", system-ui, sans-serif', body: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' }
  ];

  const yearEl = document.getElementById('yearNow');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function applyColor(id) {
    const preset = COLOR_PRESETS.find((p) => p.id === id) || COLOR_PRESETS[0];
    const root = document.documentElement;
    root.style.setProperty('--bg', preset.bg);
    root.style.setProperty('--surface', preset.surface);
    root.style.setProperty('--surface-alt', preset.surfaceAlt);
    root.style.setProperty('--text', preset.text);
    root.style.setProperty('--muted', preset.muted);
    root.style.setProperty('--accent', preset.accent);
    root.style.setProperty('--accent-ink', preset.accentInk);
    sessionStorage.setItem(STORAGE_COLOR, preset.id);
    document.querySelectorAll('[data-color-preset]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.colorPreset === preset.id));
    });
  }

  function applyFont(id) {
    const preset = FONT_PRESETS.find((p) => p.id === id) || FONT_PRESETS[0];
    const root = document.documentElement;
    root.style.setProperty('--font-display', preset.display);
    root.style.setProperty('--font-body', preset.body);
    sessionStorage.setItem(STORAGE_FONT, preset.id);
    document.querySelectorAll('[data-font-preset]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.fontPreset === preset.id));
    });
  }

  const colorList = document.getElementById('colorPresetList');
  if (colorList) {
    COLOR_PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.dataset.colorPreset = p.id;
      btn.textContent = p.name;
      btn.addEventListener('click', () => applyColor(p.id));
      colorList.appendChild(btn);
    });
  }

  const fontList = document.getElementById('fontPresetList');
  if (fontList) {
    FONT_PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.dataset.fontPreset = p.id;
      btn.textContent = p.name;
      btn.addEventListener('click', () => applyFont(p.id));
      fontList.appendChild(btn);
    });
  }

  applyColor(sessionStorage.getItem(STORAGE_COLOR) || COLOR_PRESETS[0].id);
  applyFont(sessionStorage.getItem(STORAGE_FONT) || FONT_PRESETS[0].id);

  // Drawer toggle
  const toggleBtn = document.getElementById('customizerToggle');
  const panel = document.getElementById('customizerPanel');
  const closeBtn = document.getElementById('customizerClose');
  if (toggleBtn && panel) {
    toggleBtn.addEventListener('click', () => {
      const isHidden = panel.hasAttribute('hidden');
      panel.toggleAttribute('hidden', !isHidden);
      toggleBtn.setAttribute('aria-expanded', String(isHidden));
    });
  }
  if (closeBtn && panel && toggleBtn) {
    closeBtn.addEventListener('click', () => {
      panel.setAttribute('hidden', '');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  }

  // Disclaimer modal (auto-open in client preview mode)
  const disclaimerModal = document.getElementById('demoDisclaimerModal');
  const closeDisclaimerBtn = document.getElementById('closeDisclaimerBtn');
  if (
    disclaimerModal &&
    document.body.dataset.previewMode === 'client' &&
    !sessionStorage.getItem(STORAGE_DISCLAIMER)
  ) {
    disclaimerModal.showModal();
  }
  if (closeDisclaimerBtn && disclaimerModal) {
    closeDisclaimerBtn.addEventListener('click', () => {
      sessionStorage.setItem(STORAGE_DISCLAIMER, '1');
      disclaimerModal.close();
    });
  }

  // Calendar modal
  const calendarModal = document.getElementById('calendarBookingModal');
  const closeCalendarBtn = document.getElementById('closeCalendarBtn');
  ['bookCallBarBtn', 'heroBookBtn', 'bannerBookBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el && calendarModal) {
      el.addEventListener('click', () => calendarModal.showModal());
    }
  });
  if (closeCalendarBtn && calendarModal) {
    closeCalendarBtn.addEventListener('click', () => calendarModal.close());
  }

  // Cookie banner
  const cookieBanner = document.getElementById('cookieConsentBanner');
  const cookieAcceptBtn = document.getElementById('cookieAcceptBtn');
  const cookieEssentialBtn = document.getElementById('cookieEssentialBtn');
  const openCookiePrefsBtn = document.getElementById('openCookiePrefsBtn');

  if (cookieBanner && !localStorage.getItem(STORAGE_COOKIE)) {
    cookieBanner.removeAttribute('hidden');
  }
  function setCookieChoice(val) {
    localStorage.setItem(STORAGE_COOKIE, val);
    if (cookieBanner) cookieBanner.setAttribute('hidden', '');
  }
  if (cookieAcceptBtn) cookieAcceptBtn.addEventListener('click', () => setCookieChoice('accepted'));
  if (cookieEssentialBtn) cookieEssentialBtn.addEventListener('click', () => setCookieChoice('essential'));
  if (openCookiePrefsBtn && cookieBanner) {
    openCookiePrefsBtn.addEventListener('click', () => cookieBanner.removeAttribute('hidden'));
  }
})();
