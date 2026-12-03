(function () {
  'use strict';

  var CALENDAR_FALLBACK_URL = 'https://calendar.app.google/Q2oPX485GmtjhGrF7';
  var root = document.documentElement;
  var defaultTheme = root.getAttribute('data-default-theme') || 'dark';
  var storageKey = 'na_theme_' + (root.getAttribute('data-site-id') || 'webservices');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var preloadLink = document.getElementById('hero-bg-preload');
    if (preloadLink) {
      preloadLink.setAttribute(
        'href',
        theme === 'light' ? '/clients/noelayala-dev/assets/1st_section_BG_light.webp' : '/clients/noelayala-dev/assets/1st_section_BG.webp'
      );
    }
    var toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      var label = toggleBtn.querySelector('.theme-label');
      if (label) {
        label.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
      }
      toggleBtn.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
    }
  }

  var savedTheme = null;
  try {
    savedTheme = localStorage.getItem(storageKey);
  } catch (e) {}
  applyTheme(savedTheme || defaultTheme);

  document.addEventListener('DOMContentLoaded', function () {
    var activeTheme = root.getAttribute('data-theme') || defaultTheme;
    applyTheme(activeTheme);
    var altHeroBg = new Image();
    altHeroBg.src = activeTheme === 'light' ? '/clients/noelayala-dev/assets/1st_section_BG.webp' : '/clients/noelayala-dev/assets/1st_section_BG_light.webp';

    var toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
          localStorage.setItem(storageKey, next);
        } catch (e) {}
      });
    }

    // Mobile nav toggle
    var menuBtn = document.getElementById('mobile-menu-btn');
    var navMenu = document.getElementById('nav-menu');
    if (menuBtn && navMenu) {
      menuBtn.addEventListener('click', function () {
        var expanded = menuBtn.getAttribute('aria-expanded') === 'true';
        menuBtn.setAttribute('aria-expanded', String(!expanded));
        navMenu.classList.toggle('is-open');
      });
      navMenu.querySelectorAll('a, button').forEach(function (item) {
        item.addEventListener('click', function () {
          menuBtn.setAttribute('aria-expanded', 'false');
          navMenu.classList.remove('is-open');
        });
      });
    }

    // Active section scroll-spy highlight on top nav links
    var navLinks = document.querySelectorAll('#nav-menu .nav-link[href^="#"]');
    if (navLinks.length && 'IntersectionObserver' in window) {
      var sectionMap = [];
      navLinks.forEach(function (link) {
        var id = link.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (target) sectionMap.push({ link: link, target: target });
      });
      if (sectionMap.length) {
        var spyObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              sectionMap.forEach(function (item) {
                item.link.classList.toggle('is-active', item.target === entry.target);
              });
            }
          });
        }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
        sectionMap.forEach(function (item) { spyObserver.observe(item.target); });
      }
    }

    // Google Calendar booking modal + package pre-selection
    var calendarModal = document.getElementById('calendarBookingModal');
    var closeCalendarBtn = document.getElementById('closeCalendarModalBtn');
    var calendarSelectedBadge = document.getElementById('calendarSelectedBadge');
    var calendarModalSub = document.getElementById('calendarModalSub');
    var engagementSelect = document.getElementById('engagement');
    var defaultModalSub = 'Pick a time for a free website consultation.';

    function preselectPackage(selectedPackage) {
      if (!selectedPackage || !engagementSelect) return;
      for (var i = 0; i < engagementSelect.options.length; i++) {
        if (engagementSelect.options[i].value === selectedPackage) {
          engagementSelect.selectedIndex = i;
          break;
        }
      }
    }

    function openCalendarModal(selectedPackage) {
      preselectPackage(selectedPackage);

      if (calendarSelectedBadge) {
        if (selectedPackage) {
          calendarSelectedBadge.textContent = 'Selected: ' + selectedPackage;
          calendarSelectedBadge.hidden = false;
        } else {
          calendarSelectedBadge.textContent = '';
          calendarSelectedBadge.hidden = true;
        }
      }

      if (calendarModalSub) {
        calendarModalSub.textContent = selectedPackage
          ? 'Pick a convenient time below to discuss this package.'
          : defaultModalSub;
      }

      if (calendarModal && typeof calendarModal.showModal === 'function') {
        if (!calendarModal.open) {
          calendarModal.showModal();
        }
      } else {
        window.open(CALENDAR_FALLBACK_URL, '_blank', 'noopener,noreferrer');
      }
    }

    document.querySelectorAll('[data-open-calendar]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var selectedPackage = trigger.getAttribute('data-package') || '';
        openCalendarModal(selectedPackage);
      });
    });

    if (closeCalendarBtn && calendarModal) {
      closeCalendarBtn.addEventListener('click', function () {
        calendarModal.close();
      });
    }

    if (calendarModal) {
      calendarModal.addEventListener('click', function (e) {
        if (e.target === calendarModal) {
          calendarModal.close();
        }
      });
    }

    var calendarModalBody = document.getElementById('calendarModalBody');
    var calendarBookingIframe = document.getElementById('calendarBookingIframe');
    if (calendarBookingIframe && calendarModalBody) {
      calendarBookingIframe.addEventListener('load', function () {
        calendarModalBody.classList.add('is-loaded');
      });
    }

    var calendarSwitchToEmailBtn = document.getElementById('calendarSwitchToEmailBtn');
    if (calendarSwitchToEmailBtn && calendarModal) {
      calendarSwitchToEmailBtn.addEventListener('click', function () {
        calendarModal.close();
        var contactSection = document.getElementById('contact');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        var firstField = document.querySelector('#contact-form input, #contact-form select, #contact-form textarea');
        if (firstField) {
          setTimeout(function () {
            firstField.focus({ preventScroll: true });
          }, 350);
        }
      });
    }

    // Interactive Recommended Fit filter pills above Rate Card
    var fitPills = document.querySelectorAll('[data-fit-filter]');
    var rateCards = document.querySelectorAll('.rate-card[data-tier]');
    if (fitPills.length && rateCards.length) {
      fitPills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          var clickedTier = pill.getAttribute('data-fit-filter') || 'all';
          var wasActive = pill.classList.contains('is-active');
          var targetTier = (wasActive && clickedTier !== 'all') ? 'all' : clickedTier;
          fitPills.forEach(function (p) {
            var pTier = p.getAttribute('data-fit-filter') || 'all';
            var active = pTier === targetTier;
            p.classList.toggle('is-active', active);
            p.setAttribute('aria-pressed', String(active));
          });
          var spotlightCard = null;
          rateCards.forEach(function (card) {
            var tier = card.getAttribute('data-tier');
            if (targetTier === 'all') {
              card.classList.remove('is-dimmed', 'is-spotlight');
            } else if (tier === targetTier) {
              card.classList.remove('is-dimmed');
              card.classList.add('is-spotlight');
              spotlightCard = card;
            } else {
              card.classList.add('is-dimmed');
              card.classList.remove('is-spotlight');
            }
          });
          if (spotlightCard && window.innerWidth <= 980) {
            spotlightCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });
    }

    // Sticky Mobile Bottom Action Bar (<= 767px) after scrolling past Hero
    var mobilePkgBar = document.getElementById('mobilePackagesBar');
    var heroSection = document.querySelector('.hero');
    var contactSection = document.getElementById('contact');
    if (mobilePkgBar && heroSection && 'IntersectionObserver' in window) {
      var inHero = true;
      var inContact = false;
      var syncMobileBar = function () {
        mobilePkgBar.hidden = (inHero || inContact);
      };
      var barObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === heroSection) inHero = entry.isIntersecting;
          if (entry.target === contactSection) inContact = entry.isIntersecting;
        });
        syncMobileBar();
      }, { threshold: 0.08 });
      barObserver.observe(heroSection);
      if (contactSection) barObserver.observe(contactSection);
    }

    // Fade mobile horizontal swipe hint once #comparison table is scrolled
    var comparisonWrap = document.querySelector('.comparison-table-wrap');
    var swipeHint = document.getElementById('comparisonSwipeHint');
    if (comparisonWrap && swipeHint) {
      comparisonWrap.addEventListener('scroll', function () {
        if (comparisonWrap.scrollLeft > 12) {
          swipeHint.classList.add('is-scrolled');
        }
      }, { passive: true });
    }

    // Single-open FAQ accordion with aria-expanded + smooth height transition
    var faqAccordion = document.querySelector('[data-faq-accordion]');
    if (faqAccordion) {
      var faqItems = faqAccordion.querySelectorAll('.faq-accordion-item');
      faqItems.forEach(function (item) {
        var trigger = item.querySelector('.faq-trigger');
        if (!trigger) return;
        trigger.addEventListener('click', function () {
          var isCurrentlyOpen = item.classList.contains('is-open');
          faqItems.forEach(function (other) {
            other.classList.remove('is-open');
            var otherBtn = other.querySelector('.faq-trigger');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          });
          if (!isCurrentlyOpen) {
            item.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      });
    }

    // "Ask a Question ->" smooth-scroll + focus inquiry textarea
    var askQuestionBtn = document.getElementById('askQuestionBtn');
    if (askQuestionBtn) {
      askQuestionBtn.addEventListener('click', function () {
        var contactEl = document.getElementById('contact');
        var msgInput = document.getElementById('message');
        if (contactEl) {
          contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (msgInput) {
          setTimeout(function () {
            msgInput.focus({ preventScroll: true });
          }, 420);
        }
      });
    }

    // Contact form validation + FormSubmit AJAX handler
    var contactForm = document.getElementById('contact-form');
    var formStatus = document.getElementById('form-status');
    var submitBtn = document.getElementById('submit-btn');

    function setFormStatus(message, type) {
      if (!formStatus) return;
      formStatus.textContent = message;
      formStatus.className = type ? 'form-status ' + type : 'form-status';
    }

    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        var honeyField = contactForm.querySelector('input[name="botcheck"]');
        if (honeyField && honeyField.checked) {
          return;
        }

        var nameInput = document.getElementById('name');
        var emailInput = document.getElementById('email');
        var messageInput = document.getElementById('message');

        var nameVal = nameInput ? nameInput.value.trim() : '';
        var emailVal = emailInput ? emailInput.value.trim() : '';
        var messageVal = messageInput ? messageInput.value.trim() : '';
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!nameVal) {
          setFormStatus('Please enter your name before sending.', 'is-error');
          if (nameInput) nameInput.focus();
          return;
        }
        if (!emailPattern.test(emailVal)) {
          setFormStatus('Please enter a valid email address so we can reply.', 'is-error');
          if (emailInput) emailInput.focus();
          return;
        }
        if (!messageVal) {
          setFormStatus('Please share a brief note about your business or website needs.', 'is-error');
          if (messageInput) messageInput.focus();
          return;
        }

        var submitLabel = submitBtn ? submitBtn.querySelector('.submit-btn-label') : null;
        if (submitBtn) {
          submitBtn.disabled = true;
          if (submitLabel) submitLabel.textContent = 'Sending Inquiry...';
        }
        setFormStatus('', '');

        var accessKeyInput = contactForm.querySelector('input[name="access_key"]');
        var orgVal = document.getElementById('organization') ? document.getElementById('organization').value.trim() : '';
        var pkgVal = document.getElementById('engagement') ? document.getElementById('engagement').value : '';
        var payload = {
          access_key: accessKeyInput ? accessKeyInput.value : 'f209d553-d938-409f-97e4-0d90b692a578',
          subject: 'Small & Medium Business Website Inquiry (noelayala.dev)',
          from_name: nameVal,
          name: nameVal,
          email: emailVal,
          business_name: orgVal || 'Not provided',
          package_interest: pkgVal,
          message: messageVal,
          botcheck: ''
        };

        function buildInquiryPlainText() {
          return [
            'Name: ' + nameVal,
            'Email: ' + emailVal,
            orgVal ? 'Business Name: ' + orgVal : '',
            pkgVal ? 'Package Interest: ' + pkgVal : '',
            '',
            'Project Needs:',
            messageVal
          ].filter(function (line, idx) { return line !== '' || idx === 4; }).join('\n');
        }

        function showEmailFallback(reasonText) {
          if (!formStatus) return;
          var subject = encodeURIComponent('Website Inquiry - ' + (orgVal || nameVal));
          var plainBody = buildInquiryPlainText();
          var mailtoHref = 'mailto:support@noelayala.dev?subject=' + subject + '&body=' + encodeURIComponent(plainBody);

          formStatus.className = 'form-status is-error';
          formStatus.innerHTML = '';

          var note = document.createElement('div');
          note.textContent = reasonText;
          formStatus.appendChild(note);

          var actions = document.createElement('div');
          actions.className = 'form-fallback-actions';

          var mailLink = document.createElement('a');
          mailLink.href = mailtoHref;
          mailLink.className = 'form-fallback-btn form-fallback-btn--primary';
          mailLink.textContent = 'Send via Email App \u2192';
          actions.appendChild(mailLink);

          var copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'form-fallback-btn';
          copyBtn.textContent = 'Copy Inquiry Details';
          copyBtn.addEventListener('click', function () {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText('To: support@noelayala.dev\n\n' + plainBody).then(function () {
                copyBtn.textContent = 'Copied! Paste into Email';
              });
            }
          });
          actions.appendChild(copyBtn);

          formStatus.appendChild(actions);
        }

        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timeoutId = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;

        fetch(contactForm.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload),
          signal: controller ? controller.signal : undefined
        })
          .then(function (response) {
            return response.json().catch(function () { return {}; }).then(function (data) {
              return { ok: response.ok, data: data };
            });
          })
          .then(function (res) {
            var isSuccess = res.ok && (res.data.success === true || res.data.success === 'true');
            if (isSuccess) {
              contactForm.reset();
              setFormStatus('Thank you! Your inquiry has been sent to Noel Ayala (support@noelayala.dev).', 'is-success');
            } else {
              showEmailFallback('Could not send via form right now. Send your pre-filled inquiry in one click below:');
            }
          })
          .catch(function () {
            showEmailFallback('Connection issue while sending. Send your pre-filled inquiry in one click below:');
          })
          .finally(function () {
            if (timeoutId) clearTimeout(timeoutId);
            if (submitBtn) {
              submitBtn.disabled = false;
              if (submitLabel) submitLabel.textContent = 'Send Website Inquiry';
            }
          });
      });
    }

    // -----------------------------------------------------------------------
    // 2-Step AI Quote & Booking Modal (https://api.noelayala.dev)
    // -----------------------------------------------------------------------
    var aiQuoteModal = document.getElementById('aiQuoteModal');
    if (aiQuoteModal) {
      var AI_API_BASE = 'https://api.noelayala.dev';
      var MAX_IMG_BYTES = 800 * 1024;
      var MAX_IMG_DIM = 1400;

      var closeAiBtn = document.getElementById('closeAiQuoteModalBtn');
      var brandLogoEl = document.getElementById('aiQuoteBrandLogo');
      var modalTitleEl = document.getElementById('aiQuoteModalTitle');
      var modalSubEl = document.getElementById('aiQuoteModalSub');
      var stepBadge = document.getElementById('aiQuoteStepBadge');
      var step1Form = document.getElementById('aiQuoteStep1');
      var step2Wrap = document.getElementById('aiQuoteStep2');
      var successWrap = document.getElementById('aiQuoteSuccess');
      var successAgencyWrap = document.getElementById('aiQuoteSuccessAgency');
      var successDemoWrap = document.getElementById('aiQuoteSuccessDemo');
      var demoLeadIdEl = document.getElementById('aiDemoLeadId');
      var demoDoneBtn = document.getElementById('aiDemoDoneBtn');
      var demoConvertBtn = document.getElementById('aiDemoConvertBtn');
      var promptInput = document.getElementById('aiQuotePrompt');
      var zipInput = document.getElementById('aiQuoteZip');
      var fileInput = document.getElementById('aiQuoteFile');
      var previewWrap = document.getElementById('aiQuoteImgPreviewWrap');
      var previewImg = document.getElementById('aiQuoteImgPreview');
      var previewMeta = document.getElementById('aiQuoteImgMeta');
      var removeImgBtn = document.getElementById('aiQuoteImgRemoveBtn');
      var step1Err = document.getElementById('aiQuoteStep1Error');
      var step1Btn = document.getElementById('aiQuoteSubmitBtn');
      var step1BtnLabel = document.getElementById('aiQuoteSubmitLabel');
      var thinkingPanel = document.getElementById('aiQuoteThinkingPanel');
      var thinkingTitle = document.getElementById('aiQuoteThinkingTitle');
      var thinkingSub = document.getElementById('aiQuoteThinkingSub');
      var bookThinkingPanel = document.getElementById('aiBookThinkingPanel');
      var quoteChips = document.querySelectorAll('[data-quote-chip]');
      var floatingBtn = document.getElementById('aiQuoteFloatingBtn');
      var heroActionsEl = document.getElementById('heroActions');
      var calendarModalEl = document.getElementById('calendarBookingModal');
      var tzNoteEl = document.getElementById('aiQuoteTzNote');
      var stageTimers = [];
      var QUOTE_TIMEOUT_MS = 25000;
      var detectedTz = '';
      try {
        detectedTz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').trim();
      } catch (e) {
        detectedTz = '';
      }
      var lastEdgeGeo = null;

      function syncFloatingModalState() {
        if (!floatingBtn) return;
        var anyOpen = Boolean(aiQuoteModal.open || (calendarModalEl && calendarModalEl.open));
        floatingBtn.classList.toggle('is-modal-open', anyOpen);
        floatingBtn.setAttribute('aria-hidden', anyOpen ? 'true' : 'false');
        floatingBtn.tabIndex = anyOpen ? -1 : 0;
      }

      if (floatingBtn) {
        if (heroActionsEl && typeof IntersectionObserver !== 'undefined') {
          var fabObserver = new IntersectionObserver(function (entries) {
            var inView = entries.some(function (entry) { return entry.isIntersecting; });
            floatingBtn.classList.toggle('is-visible', !inView);
          }, { threshold: 0.1 });
          fabObserver.observe(heroActionsEl);
        } else {
          floatingBtn.classList.add('is-visible');
        }
        if (calendarModalEl) {
          calendarModalEl.addEventListener('close', syncFloatingModalState);
          document.querySelectorAll('[data-open-calendar]').forEach(function (btn) {
            btn.addEventListener('click', function () { setTimeout(syncFloatingModalState, 0); });
          });
        }
      }

      function updateTzNote() {
        if (!tzNoteEl) return;
        var tz = detectedTz || (lastEdgeGeo && lastEdgeGeo.timezone) || '';
        tzNoteEl.textContent = tz
          ? 'Detected timezone: ' + tz + ' \u2014 we\u2019ll call in your local time'
          : 'Times shown in your local time';
      }
      updateTzNote();

      function formatLocalHourToPht(localHour, timeZone) {
        try {
          var now = new Date();
          var targetLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate(), localHour, 0, 0);
          var phtFmt = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Manila',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          });
          return phtFmt.format(targetLocal);
        } catch (e) {
          return '';
        }
      }

      function formatPreferredWindowWithPht(rawWindow) {
        var tz = detectedTz || (lastEdgeGeo && lastEdgeGeo.timezone) || 'Local';
        var ranges = {
          'Morning (9 AM - 12 PM)': { label: 'Morning', local: '9 AM \u2013 12 PM', start: 9, end: 12 },
          'Afternoon (12 PM - 4 PM)': { label: 'Afternoon', local: '12 PM \u2013 4 PM', start: 12, end: 16 },
          'Evening (4 PM - 7 PM)': { label: 'Evening', local: '4 PM \u2013 7 PM', start: 16, end: 19 }
        };
        var cfg = ranges[rawWindow];
        if (!cfg) {
          return rawWindow + (tz ? ' (' + tz + ')' : '');
        }
        var phtStart = formatLocalHourToPht(cfg.start, tz);
        var phtEnd = formatLocalHourToPht(cfg.end, tz);
        if (phtStart && phtEnd) {
          return cfg.label + ' (' + cfg.local + ' ' + tz + ' | ' + phtStart + ' \u2013 ' + phtEnd + ' PHT)';
        }
        return cfg.label + ' (' + cfg.local + ' ' + tz + ')';
      }

      function buildLocationWithTimezone(typedLocation) {
        var clean = String(typedLocation || '').trim();
        var tz = detectedTz || (lastEdgeGeo && lastEdgeGeo.timezone) || '';
        if (clean) {
          if (tz && clean.indexOf(tz) === -1) return clean + ' (' + tz + ')';
          return clean;
        }
        if (lastEdgeGeo) {
          var place = [lastEdgeGeo.city, lastEdgeGeo.country].filter(Boolean).join(', ');
          if (place && tz) return place + ' (' + tz + ')';
          if (place) return place;
        }
        return tz;
      }

      var rangeEl = document.getElementById('aiQuoteRange');
      var tierEl = document.getElementById('aiQuoteTier');
      var bulletsEl = document.getElementById('aiQuoteBullets');
      var disclaimerEl = document.getElementById('aiQuoteDisclaimer');
      var clarifyBox = document.getElementById('aiQuoteClarifyBox');
      var clarifyList = document.getElementById('aiQuoteClarifyList');
      var refineInput = document.getElementById('aiQuoteRefineInput');
      var refineBtn = document.getElementById('aiQuoteRefineBtn');
      var refineStatus = document.getElementById('aiQuoteRefineStatus');
      var bookForm = document.getElementById('aiQuoteBookForm');
      var bookName = document.getElementById('aiBookName');
      var bookPhone = document.getElementById('aiBookPhone');
      var bookEmail = document.getElementById('aiBookEmail');
      var bookWindow = document.getElementById('aiBookWindow');
      var step2Err = document.getElementById('aiQuoteStep2Error');
      var backBtn = document.getElementById('aiQuoteBackBtn');
      var bookBtn = document.getElementById('aiBookSubmitBtn');
      var bookBtnLabel = document.getElementById('aiBookSubmitLabel');
      var leadIdEl = document.getElementById('aiBookLeadId');
      var doneBtn = document.getElementById('aiQuoteDoneBtn');

      var lastTriggerEl = null;
      var compressedImage = null; // { base64, mimeType, bytes }
      var lastEstimate = null;
      var lastCombinedPrompt = '';
      var hasRefined = false;
      var activeDemoId = '';

      var AGENCY_CONFIG = {
        title: 'Get an Instant AI Website Quote',
        sub: 'Describe your project or upload a screenshot of your current site for a live ballpark estimate.',
        placeholder: 'Example: 5-page roofing website in Atlanta with quote request form, service areas, and Google reviews...',
        chips: [
          { label: 'New 5-page business website', prompt: 'I need a new 5-page business website with mobile-first design, contact form, and fast loading.' },
          { label: 'Modernize my existing site', prompt: 'I want to modernize my existing small business website so it looks clean on mobile and converts more leads.' },
          { label: 'Add AI Quote Engine to my site', prompt: 'I want to add an AI Quote Engine to my website so customers get instant estimates and book calls automatically.' }
        ]
      };

      var DEMO_CONFIGS = {
        'sj-notary': {
          name: "SJ's Mobile Notary Service",
          logo: '/clients/sj-notary-mobile-notary-service/assets/logo-nav.webp',
          title: "SJ's Mobile Notary — Live AI Quote Demo",
          sub: 'Test how a 24/7 mobile notary prospect gets an instant travel + signing estimate.',
          placeholder: 'Example: Need a mobile notary tonight at 8 PM in Atlanta for a Power of Attorney + 2 witnesses...',
          chips: [
            { label: '24/7 Hospital POA Signing', prompt: 'Need an urgent mobile notary at an Atlanta hospital tonight for a Power of Attorney with 1 witness.' },
            { label: 'Real Estate Loan Closing', prompt: 'Looking for a mobile loan signing agent for a refinance package in Marietta this Friday afternoon.' },
            { label: 'Apostille & Courier', prompt: 'Need apostille handling and mobile notarization for 2 birth certificates in Metro Atlanta.' }
          ]
        },
        'many-men': {
          name: 'Many Men Services',
          logo: '/clients/many-men-services/assets/logo.webp',
          title: 'Many Men Services — Live AI Quote Demo',
          sub: 'Test how a cleaning prospect gets an instant residential or commercial estimate.',
          placeholder: 'Example: 3-bedroom, 2.5-bath move-out deep clean in Atlanta plus inside oven and fridge...',
          chips: [
            { label: '3-Bed Move-Out Deep Clean', prompt: 'Need a move-out deep clean for a 3-bedroom, 2.5-bath home in Atlanta including inside fridge and oven.' },
            { label: 'Bi-Weekly Home Cleaning', prompt: 'Looking for recurring bi-weekly standard cleaning for a 2,100 sq ft house with 1 dog.' },
            { label: 'Commercial Office Clean', prompt: 'Need weekly evening cleaning for a 3,500 sq ft office suite in Midtown Atlanta.' }
          ]
        },
        'amy-fitzpatrick': {
          name: 'Amy FitzPatrick Real Estate',
          logo: '/clients/amyfitzpatrick/assets/amy-logo.webp',
          title: 'Amy FitzPatrick — Live AI Quote Demo',
          sub: 'Test how a Charleston buyer, seller, or investor gets instant Lowcountry guidance.',
          placeholder: 'Example: Relocating to Mount Pleasant, SC looking for a 4-bed home around $850k this summer...',
          chips: [
            { label: 'Charleston Buyer Search', prompt: 'Relocating to Charleston, SC and looking for a 3-4 bedroom home near Mount Pleasant with a $750k-$900k budget.' },
            { label: 'Vacation Rental ROI Review', prompt: 'Interested in buying a short-term vacation rental near Folly Beach or Isle of Palms and want an ROI review.' },
            { label: 'Home Selling & Net Sheet', prompt: 'Planning to sell our 3-bedroom home in West Ashley this spring and want a listing strategy and net-sheet estimate.' }
          ]
        }
      };

      function applyModalTheme(demoId, prefillPrompt) {
        activeDemoId = demoId && DEMO_CONFIGS[demoId] ? demoId : '';
        var cfg = activeDemoId ? DEMO_CONFIGS[activeDemoId] : AGENCY_CONFIG;
        if (activeDemoId) {
          aiQuoteModal.setAttribute('data-demo-theme', activeDemoId);
          if (brandLogoEl) {
            brandLogoEl.src = cfg.logo;
            brandLogoEl.alt = cfg.name;
            brandLogoEl.hidden = false;
          }
        } else {
          aiQuoteModal.removeAttribute('data-demo-theme');
          if (brandLogoEl) {
            brandLogoEl.src = '';
            brandLogoEl.hidden = true;
          }
        }
        if (modalTitleEl) modalTitleEl.textContent = cfg.title;
        if (modalSubEl) modalSubEl.textContent = cfg.sub;
        if (promptInput) {
          promptInput.placeholder = cfg.placeholder;
          promptInput.value = prefillPrompt || '';
        }
        quoteChips.forEach(function (chip, idx) {
          var item = cfg.chips[idx];
          if (item) {
            chip.textContent = item.label;
            chip.setAttribute('data-quote-chip', item.prompt);
            chip.hidden = false;
          } else {
            chip.hidden = true;
          }
        });
      }

      function renderQuoteResult(data, allowClarify) {
        lastEstimate = data;
        if (data.edgeGeo) {
          lastEdgeGeo = data.edgeGeo;
          updateTzNote();
        }
        if (rangeEl) rangeEl.textContent = data.estimateRange || 'Custom Estimate';
        if (tierEl) tierEl.textContent = data.recommendedTier || 'Recommended Package';
        if (bulletsEl) {
          bulletsEl.innerHTML = '';
          (data.summaryBullets || []).forEach(function (b) {
            var li = document.createElement('li');
            li.textContent = b;
            bulletsEl.appendChild(li);
          });
        }
        if (disclaimerEl) {
          disclaimerEl.textContent = data.disclaimer || 'Non-binding ballpark estimate. Final pricing is confirmed after a brief discovery call.';
        }
        if (clarifyBox && clarifyList) {
          var questions = Array.isArray(data.clarifyingQuestions) ? data.clarifyingQuestions.filter(Boolean) : [];
          if (allowClarify && !hasRefined && questions.length > 0) {
            clarifyList.innerHTML = '';
            questions.forEach(function (q) {
              var li = document.createElement('li');
              li.textContent = q;
              clarifyList.appendChild(li);
            });
            if (refineInput) refineInput.value = '';
            if (refineStatus) {
              refineStatus.textContent = '';
              refineStatus.hidden = true;
              refineStatus.classList.remove('is-error');
            }
            clarifyBox.hidden = false;
          } else {
            clarifyBox.hidden = true;
          }
        }
      }

      function showAiStep(step) {
        step1Form.hidden = step !== 1;
        step2Wrap.hidden = step !== 2;
        successWrap.hidden = step !== 3;
        if (stepBadge) {
          if (step === 1) stepBadge.textContent = 'STEP 1 OF 2 \u2022 INSTANT AI ESTIMATE';
          else if (step === 2) stepBadge.textContent = 'STEP 2 OF 2 \u2022 YOUR ESTIMATE & BOOKING';
          else stepBadge.textContent = 'CONFIRMED \u2022 ESTIMATE LOCKED IN';
        }
      }

      function setErr(el, msg) {
        if (!el) return;
        if (!msg) {
          el.textContent = '';
          el.hidden = true;
        } else {
          el.textContent = msg;
          el.hidden = false;
        }
      }

      function clearImage() {
        compressedImage = null;
        if (fileInput) fileInput.value = '';
        if (previewImg) previewImg.src = '';
        if (previewWrap) previewWrap.hidden = true;
      }

      function compressImageFile(file) {
        return new Promise(function (resolve, reject) {
          var reader = new FileReader();
          reader.onerror = function () { reject(new Error('Could not read image file.')); };
          reader.onload = function (ev) {
            var img = new Image();
            img.onerror = function () { reject(new Error('Unsupported or corrupted image.')); };
            img.onload = function () {
              var w = img.naturalWidth || img.width;
              var h = img.naturalHeight || img.height;
              var scale = Math.min(1, MAX_IMG_DIM / Math.max(w, h));
              var cw = Math.max(1, Math.round(w * scale));
              var ch = Math.max(1, Math.round(h * scale));

              var canvas = document.createElement('canvas');
              canvas.width = cw;
              canvas.height = ch;
              var ctx2d = canvas.getContext('2d');
              ctx2d.drawImage(img, 0, 0, cw, ch);

              var mime = 'image/jpeg';
              var quality = 0.85;
              var dataUrl = canvas.toDataURL(mime, quality);
              var estBytes = Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);

              while (estBytes > MAX_IMG_BYTES && quality > 0.35) {
                quality -= 0.12;
                dataUrl = canvas.toDataURL(mime, quality);
                estBytes = Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);
              }
              if (estBytes > MAX_IMG_BYTES) {
                reject(new Error('Image is still over 800 KB after compression. Try a smaller screenshot.'));
                return;
              }
              resolve({
                dataUrl: dataUrl,
                base64: dataUrl.split(',')[1] || '',
                mimeType: mime,
                bytes: estBytes
              });
            };
            img.src = ev.target.result;
          };
          reader.readAsDataURL(file);
        });
      }

      function openAiQuoteModal(trigger, demoId, prefillPrompt) {
        lastTriggerEl = trigger || document.activeElement;
        applyModalTheme(demoId || '', prefillPrompt || '');
        setErr(step1Err, '');
        setErr(step2Err, '');
        showAiStep(1);
        if (typeof aiQuoteModal.showModal === 'function') {
          aiQuoteModal.showModal();
        } else {
          aiQuoteModal.setAttribute('open', '');
        }
        syncFloatingModalState();
        if (promptInput) promptInput.focus();
      }

      function closeAiQuoteModal() {
        if (typeof aiQuoteModal.close === 'function' && aiQuoteModal.open) {
          aiQuoteModal.close();
        } else {
          aiQuoteModal.removeAttribute('open');
        }
        syncFloatingModalState();
        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
          lastTriggerEl.focus();
        }
      }

      document.querySelectorAll('[data-open-ai-quote]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openAiQuoteModal(btn, '');
        });
      });

      document.querySelectorAll('[data-open-demo-ai]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cid = btn.getAttribute('data-demo-client') || '';
          openAiQuoteModal(btn, cid);
        });
      });

      if (closeAiBtn) closeAiBtn.addEventListener('click', closeAiQuoteModal);
      if (doneBtn) doneBtn.addEventListener('click', closeAiQuoteModal);
      if (demoDoneBtn) demoDoneBtn.addEventListener('click', closeAiQuoteModal);
      if (demoConvertBtn) {
        demoConvertBtn.addEventListener('click', function () {
          openAiQuoteModal(
            lastTriggerEl,
            '',
            'I just tested the live Demo AI Quote Engine and want to add a Tier 1 AI Quote Engine Add-On to my own business website.'
          );
        });
      }

      // Lock Escape & outside clicks so visitors only close via X or explicit modal buttons
      aiQuoteModal.addEventListener('cancel', function (e) {
        e.preventDefault();
      });

      document.querySelectorAll('[data-quote-chip]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          if (promptInput) {
            promptInput.value = chip.getAttribute('data-quote-chip') || '';
            promptInput.focus();
          }
        });
      });

      if (fileInput) {
        fileInput.addEventListener('change', function () {
          setErr(step1Err, '');
          var file = fileInput.files && fileInput.files[0];
          if (!file) {
            clearImage();
            return;
          }
          compressImageFile(file)
            .then(function (res) {
              compressedImage = res;
              if (previewImg) previewImg.src = res.dataUrl;
              if (previewMeta) {
                var kb = Math.max(1, Math.round(res.bytes / 1024));
                previewMeta.innerHTML = '<span class="ai-quote-ready-badge">&#10003; Ready (' + kb + ' KB)</span> ' +
                  file.name.replace(/[<>&"]/g, '');
              }
              if (previewWrap) previewWrap.hidden = false;
            })
            .catch(function (err) {
              clearImage();
              setErr(step1Err, err.message || 'Could not process image.');
            });
        });
      }

      if (removeImgBtn) removeImgBtn.addEventListener('click', clearImage);

      if (backBtn) {
        backBtn.addEventListener('click', function () {
          setErr(step2Err, '');
          showAiStep(1);
          if (promptInput) promptInput.focus();
        });
      }

      function clearStageTimers() {
        while (stageTimers.length) {
          clearTimeout(stageTimers.pop());
        }
      }

      function setStep1Locked(locked) {
        if (step1Btn) step1Btn.disabled = locked;
        if (promptInput) promptInput.disabled = locked;
        if (zipInput) zipInput.disabled = locked;
        if (fileInput) fileInput.disabled = locked;
        if (removeImgBtn) removeImgBtn.disabled = locked;
        quoteChips.forEach(function (c) { c.disabled = locked; });
      }

      function startThinkingStages(hasImg) {
        clearStageTimers();
        if (thinkingPanel) thinkingPanel.hidden = false;
        if (thinkingSub) thinkingSub.textContent = 'Usually takes 3\u20138 seconds';

        if (hasImg) {
          if (thinkingTitle) thinkingTitle.textContent = 'My dog is squinting at your screenshot...';
          stageTimers.push(setTimeout(function () {
            if (thinkingTitle) thinkingTitle.textContent = 'My dog is digging up our latest studio rates...';
          }, 800));
        } else {
          if (thinkingTitle) thinkingTitle.textContent = 'My dog is digging up our latest studio rates...';
        }

        stageTimers.push(setTimeout(function () {
          if (thinkingTitle) thinkingTitle.textContent = 'My dog is thinking really hard about your quote...';
        }, 2200));

        stageTimers.push(setTimeout(function () {
          if (thinkingTitle) thinkingTitle.textContent = 'Almost there \u2014 my dog is double-checking the math with his paws...';
        }, 5500));
      }

      if (step1Form) {
        step1Form.addEventListener('submit', function (e) {
          e.preventDefault();
          setErr(step1Err, '');
          var promptVal = promptInput ? promptInput.value.trim() : '';
          var zipVal = zipInput ? zipInput.value.trim() : '';

          if (!promptVal && !compressedImage) {
            setErr(step1Err, 'Please describe your project or upload a screenshot first.');
            if (promptInput) promptInput.focus();
            return;
          }

          setStep1Locked(true);
          if (step1BtnLabel) step1BtnLabel.textContent = 'Estimating...';
          startThinkingStages(Boolean(compressedImage));
          hasRefined = false;
          lastCombinedPrompt = promptVal;

          var payload = {
            prompt: promptVal,
            zip: zipVal
          };
          if (activeDemoId) payload.clientId = activeDemoId;
          if (compressedImage) {
            payload.imageBase64 = compressedImage.base64;
            payload.imageMimeType = compressedImage.mimeType;
          }

          var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
          var timeoutId = controller ? setTimeout(function () { controller.abort(); }, QUOTE_TIMEOUT_MS) : null;

          fetch(AI_API_BASE + '/quote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller ? controller.signal : undefined
          })
            .then(function (resp) {
              return resp.json().catch(function () { return {}; }).then(function (data) {
                return { ok: resp.ok, status: resp.status, data: data };
              });
            })
            .then(function (res) {
              if (!res.ok || !res.data || !res.data.ok) {
                var msg = (res.data && res.data.error) || 'Could not generate an estimate right now. Please try again.';
                setErr(step1Err, msg);
                return;
              }
              renderQuoteResult(res.data, true);
              showAiStep(2);
              if (bookName) bookName.focus();
            })
            .catch(function (err) {
              if (err && err.name === 'AbortError') {
                setErr(step1Err, 'My dog got distracted by a squirrel (timed out) \u2014 tap Calculate AI Estimate to try again!');
              } else {
                setErr(step1Err, 'My dog lost the scent (network issue). Please check your connection and try again.');
              }
            })
            .finally(function () {
              if (timeoutId) clearTimeout(timeoutId);
              clearStageTimers();
              if (thinkingPanel) thinkingPanel.hidden = true;
              setStep1Locked(false);
              if (step1BtnLabel) step1BtnLabel.textContent = 'Calculate AI Estimate';
            });
        });
      }

      if (refineBtn) {
        refineBtn.addEventListener('click', function () {
          var answers = refineInput ? refineInput.value.trim() : '';
          if (!answers) {
            if (refineStatus) {
              refineStatus.textContent = 'Add a quick note above first, or go ahead and book below!';
              refineStatus.classList.add('is-error');
              refineStatus.hidden = false;
            }
            if (refineInput) refineInput.focus();
            return;
          }

          var basePrompt = promptInput ? promptInput.value.trim() : lastCombinedPrompt;
          var combined = (basePrompt ? basePrompt + '\n\nAdditional details:\n' : '') + answers;
          lastCombinedPrompt = combined;

          refineBtn.disabled = true;
          if (refineInput) refineInput.disabled = true;
          if (refineStatus) {
            refineStatus.textContent = 'My dog is re-calculating your tighter estimate with his paws...';
            refineStatus.classList.remove('is-error');
            refineStatus.hidden = false;
          }

          var payload = {
            prompt: combined,
            zip: buildLocationWithTimezone(zipInput ? zipInput.value : '')
          };
          if (activeDemoId) payload.clientId = activeDemoId;
          if (compressedImage) {
            payload.imageBase64 = compressedImage.base64;
            payload.imageMimeType = compressedImage.mimeType;
          }

          fetch(AI_API_BASE + '/quote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
          })
            .then(function (resp) {
              return resp.json().catch(function () { return {}; }).then(function (data) {
                return { ok: resp.ok, data: data };
              });
            })
            .then(function (res) {
              if (!res.ok || !res.data || !res.data.ok) {
                if (refineStatus) {
                  refineStatus.textContent = (res.data && res.data.error) || 'Could not update estimate right now. Your original estimate is still ready below.';
                  refineStatus.classList.add('is-error');
                  refineStatus.hidden = false;
                }
                return;
              }
              hasRefined = true;
              renderQuoteResult(res.data, false);
            })
            .catch(function () {
              if (refineStatus) {
                refineStatus.textContent = 'My dog lost the scent (network issue). Your original estimate is still ready below.';
                refineStatus.classList.add('is-error');
                refineStatus.hidden = false;
              }
            })
            .finally(function () {
              refineBtn.disabled = false;
              if (refineInput) refineInput.disabled = false;
            });
        });
      }

      if (bookForm) {
        bookForm.addEventListener('submit', function (e) {
          e.preventDefault();
          setErr(step2Err, '');

          var nameVal = bookName ? bookName.value.trim() : '';
          var phoneVal = bookPhone ? bookPhone.value.trim() : '';
          var emailVal = bookEmail ? bookEmail.value.trim() : '';
          var windowVal = bookWindow ? bookWindow.value.trim() : '';

          if (!nameVal || (!phoneVal && !emailVal)) {
            setErr(step2Err, 'Please enter your name and at least a phone number or email.');
            if (!nameVal && bookName) bookName.focus();
            else if (bookPhone) bookPhone.focus();
            return;
          }

          if (bookBtn) bookBtn.disabled = true;
          if (backBtn) backBtn.disabled = true;
          if (bookBtnLabel) bookBtnLabel.textContent = 'Locking In Estimate...';
          if (bookThinkingPanel) bookThinkingPanel.hidden = false;

          var demoPrefix = activeDemoId && DEMO_CONFIGS[activeDemoId]
            ? '[DEMO: ' + DEMO_CONFIGS[activeDemoId].name + '] '
            : '';
          var summaryText = demoPrefix +
            (lastCombinedPrompt || (promptInput ? promptInput.value.trim() : '')) +
            (compressedImage ? ' [Screenshot attached during AI quote]' : '');

          var bookPayload = {
            name: nameVal,
            phone: phoneVal,
            email: emailVal,
            zip: buildLocationWithTimezone(zipInput ? zipInput.value : ''),
            summary: summaryText.trim(),
            estimateRange: (lastEstimate && lastEstimate.estimateRange) || '',
            preferredWindow: formatPreferredWindowWithPht(windowVal)
          };

          fetch(AI_API_BASE + '/book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(bookPayload)
          })
            .then(function (resp) {
              return resp.json().catch(function () { return {}; }).then(function (data) {
                return { ok: resp.ok, data: data };
              });
            })
            .then(function (res) {
              if (!res.ok || !res.data || !res.data.ok) {
                setErr(step2Err, (res.data && res.data.error) || 'Could not submit booking right now. Please try again.');
                return;
              }
              var refText = res.data.leadId ? 'Reference: ' + res.data.leadId : '';
              if (leadIdEl) leadIdEl.textContent = refText;
              if (demoLeadIdEl) demoLeadIdEl.textContent = refText;
              if (successAgencyWrap) successAgencyWrap.hidden = Boolean(activeDemoId);
              if (successDemoWrap) successDemoWrap.hidden = !activeDemoId;
              bookForm.reset();
              step1Form.reset();
              clearImage();
              showAiStep(3);
              if (activeDemoId && demoConvertBtn) demoConvertBtn.focus();
              else if (doneBtn) doneBtn.focus();
            })
            .catch(function () {
              setErr(step2Err, 'Connection issue while booking. Please try again or email support@noelayala.dev.');
            })
            .finally(function () {
              if (bookThinkingPanel) bookThinkingPanel.hidden = true;
              if (bookBtn) bookBtn.disabled = false;
              if (backBtn) backBtn.disabled = false;
              if (bookBtnLabel) bookBtnLabel.textContent = 'Lock In Estimate & Book Call';
            });
        });
      }
    }
  });
})();
