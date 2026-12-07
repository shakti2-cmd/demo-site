/* ==========================================================================
   Joey Ayala Official Website Redesign — Shared Interactive Engine (v2.0.0)
   Handles: Nav drawer, Brand Customizer, Modals, Cookie Banner, Audio Player,
            Discography Filters & Detail Modal, Gallery Filters & Lightbox,
            Events Tabs & Detail Modal, Journal Filters & Reader Modal,
            Contact Form Validation, and Scroll Reveal.
   ========================================================================== */

(() => {
  const STORAGE_COLOR = 'joey_ayala_palette_v2';
  const STORAGE_FONT = 'joey_ayala_font_v2';
  const STORAGE_COOKIE = 'joey_ayala_cookie_consent';
  const STORAGE_DISCLAIMER = 'joey_ayala_disclaimer_seen_v2';

  const COLOR_PRESETS = [
    { id: 'obsidian-gold', name: 'Joey Ayala Obsidian & Gold (Default)', bg: '#050505', deep: '#0a0a0a', surface: '#151515', accent: '#b99a62', ink: '#050505' },
    { id: 'warm-bronze', name: 'Mindanao Earth & Bronze', bg: '#070605', deep: '#100d0b', surface: '#1a1512', accent: '#c98a55', ink: '#070605' },
    { id: 'midnight-stage', name: 'Midnight Stage Silver', bg: '#05070a', deep: '#0b0e14', surface: '#141922', accent: '#cbd5e1', ink: '#05070a' },
    { id: 'forest-bamboo', name: 'Deep Bamboo Charcoal', bg: '#050806', deep: '#0a100c', surface: '#141c17', accent: '#9bb38f', ink: '#050806' },
    { id: 'gallery-ivory', name: 'Archival Slate & Sand', bg: '#0c0c0c', deep: '#141414', surface: '#1f1f1f', accent: '#d6c3a1', ink: '#0c0c0c' }
  ];

  const FONT_PRESETS = [
    { id: 'editorial-garamond', name: 'Cormorant Garamond + Inter', display: '"Cormorant Garamond", Georgia, serif', body: '"Inter", system-ui, sans-serif' },
    { id: 'classic-serif', name: 'Classic Georgia + System Sans', display: 'Georgia, "Times New Roman", serif', body: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
    { id: 'modern-minimal', name: 'Clean Inter Editorial', display: '"Inter", system-ui, sans-serif', body: '"Inter", system-ui, sans-serif' }
  ];

  // Year
  document.querySelectorAll('[data-year-now]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Mobile Menu
  const menuBtn = document.getElementById('mobileMenuBtn');
  const primaryNav = document.getElementById('primaryNav');
  if (menuBtn && primaryNav) {
    menuBtn.addEventListener('click', () => {
      const open = primaryNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Brand Customizer Drawer
  function applyColor(id) {
    const p = COLOR_PRESETS.find((x) => x.id === id) || COLOR_PRESETS[0];
    const r = document.documentElement;
    r.style.setProperty('--bg', p.bg);
    r.style.setProperty('--bg-deep', p.deep);
    r.style.setProperty('--surface', p.surface);
    r.style.setProperty('--accent', p.accent);
    r.style.setProperty('--accent-ink', p.ink);
    sessionStorage.setItem(STORAGE_COLOR, p.id);
    document.querySelectorAll('[data-color-preset]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.colorPreset === p.id));
    });
  }

  function applyFont(id) {
    const p = FONT_PRESETS.find((x) => x.id === id) || FONT_PRESETS[0];
    const r = document.documentElement;
    r.style.setProperty('--font-display', p.display);
    r.style.setProperty('--font-body', p.body);
    sessionStorage.setItem(STORAGE_FONT, p.id);
    document.querySelectorAll('[data-font-preset]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.fontPreset === p.id));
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

  const toggleBtn = document.getElementById('customizerToggle');
  const panel = document.getElementById('customizerPanel');
  const closeDrawerBtn = document.getElementById('customizerClose');
  if (toggleBtn && panel) {
    toggleBtn.addEventListener('click', () => {
      const hidden = panel.hasAttribute('hidden');
      panel.toggleAttribute('hidden', !hidden);
      toggleBtn.setAttribute('aria-expanded', String(hidden));
    });
  }
  if (closeDrawerBtn && panel && toggleBtn) {
    closeDrawerBtn.addEventListener('click', () => {
      panel.setAttribute('hidden', '');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  }

  // Disclaimer Modal (auto-open once per session in client preview mode)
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

  // Calendar Booking Modal
  const calendarModal = document.getElementById('calendarBookingModal');
  const closeCalendarBtn = document.getElementById('closeCalendarBtn');
  document.querySelectorAll('#bookCallBarBtn, [data-open-calendar]').forEach((el) => {
    el.addEventListener('click', () => {
      if (calendarModal) calendarModal.showModal();
    });
  });
  if (closeCalendarBtn && calendarModal) {
    closeCalendarBtn.addEventListener('click', () => calendarModal.close());
  }

  // Cookie Consent Banner
  const cookieBanner = document.getElementById('cookieConsentBanner');
  const cookieAcceptBtn = document.getElementById('cookieAcceptBtn');
  const cookieEssentialBtn = document.getElementById('cookieEssentialBtn');
  const openCookiePrefsBtn = document.getElementById('openCookiePrefsBtn');

  if (cookieBanner && !localStorage.getItem(STORAGE_COOKIE)) {
    cookieBanner.removeAttribute('hidden');
  }
  function saveCookie(val) {
    localStorage.setItem(STORAGE_COOKIE, val);
    if (cookieBanner) cookieBanner.setAttribute('hidden', '');
  }
  if (cookieAcceptBtn) cookieAcceptBtn.addEventListener('click', () => saveCookie('accepted'));
  if (cookieEssentialBtn) cookieEssentialBtn.addEventListener('click', () => saveCookie('essential'));
  if (openCookiePrefsBtn && cookieBanner) {
    openCookiePrefsBtn.addEventListener('click', () => cookieBanner.removeAttribute('hidden'));
  }

  // =========================================================================
  // Reusable Audio Player Component (works immediately when audioSrc supplied)
  // =========================================================================
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  let activeAudio = null;
  let activePlayBtn = null;

  function initAudioPlayer(root) {
    if (!root || root.dataset.audioBound) return;
    root.dataset.audioBound = '1';

    const src = (root.dataset.audioSrc || '').trim();
    const playBtn = root.querySelector('[data-audio-play]');
    const progress = root.querySelector('[data-audio-progress]');
    const currentEl = root.querySelector('[data-audio-current]');
    const durationEl = root.querySelector('[data-audio-duration]');
    const volume = root.querySelector('[data-audio-volume]');
    const statusEl = root.querySelector('[data-audio-status]');

    let audio = null;
    if (src) {
      audio = new Audio(src);
      audio.preload = 'metadata';
      audio.addEventListener('loadedmetadata', () => {
        if (durationEl) durationEl.textContent = formatTime(audio.duration);
        if (progress) progress.max = String(Math.floor(audio.duration || 100));
      });
      audio.addEventListener('timeupdate', () => {
        if (currentEl) currentEl.textContent = formatTime(audio.currentTime);
        if (progress && audio.duration) progress.value = String(Math.floor(audio.currentTime));
      });
      audio.addEventListener('ended', () => {
        if (playBtn) playBtn.textContent = '▶';
      });
    }

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (!audio) {
          if (statusEl) {
            statusEl.textContent = 'Audio file not yet supplied. Drop a licensed .mp3/.ogg file into assets/audio/ and set data-audio-src to enable playback.';
          }
          return;
        }
        if (activeAudio && activeAudio !== audio) {
          activeAudio.pause();
          if (activePlayBtn) activePlayBtn.textContent = '▶';
        }
        if (audio.paused) {
          audio.play().then(() => {
            playBtn.textContent = '❚❚';
            activeAudio = audio;
            activePlayBtn = playBtn;
          }).catch(() => {
            if (statusEl) statusEl.textContent = 'Unable to play audio source.';
          });
        } else {
          audio.pause();
          playBtn.textContent = '▶';
        }
      });
    }

    if (progress) {
      progress.addEventListener('input', () => {
        if (audio && Number.isFinite(audio.duration)) {
          audio.currentTime = Number(progress.value);
        }
      });
    }

    if (volume) {
      volume.addEventListener('input', () => {
        if (audio) audio.volume = Number(volume.value);
      });
    }
  }

  document.querySelectorAll('.audio-player').forEach(initAudioPlayer);

  // =========================================================================
  // Music Page: Discography Filters & Album Detail Modal
  // =========================================================================
  const albumFilterCat = document.getElementById('albumCategoryFilter');
  const albumFilterYear = document.getElementById('albumYearFilter');
  const albumCards = Array.from(document.querySelectorAll('[data-album-card]'));

  function filterAlbums() {
    const cat = albumFilterCat ? albumFilterCat.value : 'all';
    const yr = albumFilterYear ? albumFilterYear.value : 'all';
    albumCards.forEach((card) => {
      const okCat = cat === 'all' || card.dataset.albumCategory === cat;
      const okYr = yr === 'all' || card.dataset.albumYear === yr;
      card.hidden = !(okCat && okYr);
    });
  }
  if (albumFilterCat) albumFilterCat.addEventListener('change', filterAlbums);
  if (albumFilterYear) albumFilterYear.addEventListener('change', filterAlbums);

  const albumModal = document.getElementById('albumDetailModal');
  if (albumModal) {
    const closeAlbumBtn = document.getElementById('closeAlbumModal');
    const titleEl = document.getElementById('albumModalTitle');
    const metaEl = document.getElementById('albumModalMeta');
    const descEl = document.getElementById('albumModalDesc');
    const imgEl = document.getElementById('albumModalCover');
    const tracksEl = document.getElementById('albumModalTracks');

    document.querySelectorAll('[data-open-album]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (titleEl) titleEl.textContent = btn.dataset.albumTitle || 'Album Title Placeholder';
        if (metaEl) metaEl.textContent = btn.dataset.albumMeta || 'Release Information Pending';
        if (descEl) descEl.textContent = btn.dataset.albumDesc || 'Verified album notes will be inserted here.';
        if (imgEl) {
          imgEl.src = btn.dataset.albumCover || './assets/albums/placeholder-album-artwork-01.svg';
          imgEl.alt = btn.dataset.albumTitle || 'Album cover placeholder';
        }
        if (tracksEl) {
          const tracks = (btn.dataset.albumTracks || 'Track 01 Placeholder|0:00,Track 02 Placeholder|0:00,Track 03 Placeholder|0:00').split(',');
          tracksEl.innerHTML = tracks.map((t, i) => {
            const [name, dur] = t.split('|');
            return `<li style="display:flex;justify-content:space-between;padding:0.65rem 0;border-bottom:1px solid var(--border);font-size:0.9rem;">
              <span><strong style="color:var(--accent);margin-right:0.6rem;">0${i + 1}</strong>${name}</span>
              <span class="muted">${dur || '--:--'}</span>
            </li>`;
          }).join('');
        }
        albumModal.showModal();
      });
    });

    if (closeAlbumBtn) closeAlbumBtn.addEventListener('click', () => albumModal.close());
  }

  // =========================================================================
  // Gallery Page: Category Filter Pills & Full-Screen Lightbox
  // =========================================================================
  const galleryItems = Array.from(document.querySelectorAll('[data-gallery-item]'));
  const galleryPills = Array.from(document.querySelectorAll('[data-gallery-filter]'));

  galleryPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.galleryFilter;
      galleryPills.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));
      galleryItems.forEach((item) => {
        item.hidden = cat !== 'all' && item.dataset.galleryCategory !== cat;
      });
    });
  });

  const lightbox = document.getElementById('galleryLightbox');
  if (lightbox && galleryItems.length) {
    const lbImg = document.getElementById('lightboxImg');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbMeta = document.getElementById('lightboxMeta');
    const lbPrev = document.getElementById('lightboxPrev');
    const lbNext = document.getElementById('lightboxNext');
    const lbClose = document.getElementById('lightboxClose');
    let currentIndex = 0;

    function visibleItems() {
      return galleryItems.filter((el) => !el.hidden);
    }

    function renderLightbox(idx) {
      const list = visibleItems();
      if (!list.length) return;
      currentIndex = (idx + list.length) % list.length;
      const item = list[currentIndex];
      const img = item.querySelector('img');
      if (lbImg && img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
      }
      if (lbTitle) lbTitle.textContent = item.dataset.caption || 'Gallery Photograph Placeholder';
      if (lbMeta) lbMeta.textContent = item.dataset.meta || 'Archive metadata pending verification';
    }

    galleryItems.forEach((item) => {
      item.addEventListener('click', () => {
        const list = visibleItems();
        const idx = list.indexOf(item);
        renderLightbox(idx >= 0 ? idx : 0);
        lightbox.showModal();
      });
    });

    if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
    if (lbNext) lbNext.addEventListener('click', () => renderLightbox(currentIndex + 1));
    if (lbClose) lbClose.addEventListener('click', () => lightbox.close());

    lightbox.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
    });
  }

  // =========================================================================
  // Events Page: Upcoming / Past Toggle & Event Detail Modal
  // =========================================================================
  const eventTabBtns = Array.from(document.querySelectorAll('[data-event-tab]'));
  const eventPanels = Array.from(document.querySelectorAll('[data-event-panel]'));
  eventTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.eventTab;
      eventTabBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      eventPanels.forEach((p) => {
        p.hidden = p.dataset.eventPanel !== target;
      });
    });
  });

  const eventModal = document.getElementById('eventDetailModal');
  if (eventModal) {
    const closeEventBtn = document.getElementById('closeEventModal');
    document.querySelectorAll('[data-open-event]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        set('eventModalTitle', btn.dataset.eventTitle || 'Event Placeholder');
        set('eventModalDate', btn.dataset.eventDate || 'Date & Time To Be Confirmed');
        set('eventModalVenue', btn.dataset.eventVenue || 'Venue & Location To Be Confirmed');
        set('eventModalDesc', btn.dataset.eventDesc || 'Verified event description and registration details will be published once confirmed.');
        const img = document.getElementById('eventModalImg');
        if (img) img.src = btn.dataset.eventImg || './assets/events/placeholder-event-photo-01.svg';
        eventModal.showModal();
      });
    });
    if (closeEventBtn) closeEventBtn.addEventListener('click', () => eventModal.close());
  }

  // =========================================================================
  // Journal Page: Category Filters & Article Reader Modal
  // =========================================================================
  const journalCards = Array.from(document.querySelectorAll('[data-journal-card]'));
  const journalPills = Array.from(document.querySelectorAll('[data-journal-filter]'));
  journalPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.journalFilter;
      journalPills.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));
      journalCards.forEach((card) => {
        card.hidden = cat !== 'all' && card.dataset.journalCategory !== cat;
      });
    });
  });

  const articleModal = document.getElementById('articleReaderModal');
  if (articleModal) {
    const closeArticleBtn = document.getElementById('closeArticleModal');
    const copyLinkBtn = document.getElementById('copyArticleLinkBtn');
    document.querySelectorAll('[data-open-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
        set('articleModalCategory', btn.dataset.articleCategory || 'Journal');
        set('articleModalTitle', btn.dataset.articleTitle || 'Article Placeholder');
        set('articleModalDate', btn.dataset.articleDate || 'Publication Date Pending');
        set('articleModalBody', btn.dataset.articleBody || 'Placeholder article content. Verified essays, reflections, and interviews will be placed here.');
        const img = document.getElementById('articleModalImg');
        if (img) img.src = btn.dataset.articleImg || './assets/journal/placeholder-journal-featured-01.svg';
        articleModal.showModal();
      });
    });
    if (closeArticleBtn) closeArticleBtn.addEventListener('click', () => articleModal.close());
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(window.location.href).catch(() => {});
        copyLinkBtn.textContent = 'Link Copied';
        setTimeout(() => { copyLinkBtn.textContent = 'Copy Article Link'; }, 1800);
      });
    }
  }

  // =========================================================================
  // Contact Form Validation & Honeypot Spam Check
  // =========================================================================
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('contactFormFeedback');
  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const hp = contactForm.querySelector('input[name="website"]');
      if (hp && hp.value.trim() !== '') return;

      const name = contactForm.querySelector('#contactName')?.value.trim() || '';
      const email = contactForm.querySelector('#contactEmail')?.value.trim() || '';
      const subject = contactForm.querySelector('#contactSubject')?.value.trim() || '';
      const message = contactForm.querySelector('#contactMessage')?.value.trim() || '';

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      formFeedback.className = 'form-feedback';

      if (!name || !emailValid || !subject || message.length < 10) {
        formFeedback.classList.add('is-error');
        formFeedback.textContent = 'Please complete all fields with a valid email address and a message of at least 10 characters.';
        return;
      }

      formFeedback.classList.add('is-success');
      formFeedback.textContent = 'Thank you. Your inquiry passed validation in this preview environment. Once the official recipient email or form endpoint is connected, submissions will route directly to Joey Ayala’s team.';
      contactForm.reset();
    });
  }

  // =========================================================================
  // Scroll Reveal Observer
  // =========================================================================
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }
})();
