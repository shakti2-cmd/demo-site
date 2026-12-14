(function () {
  'use strict';

  var CALENDAR_FALLBACK_URL = 'https://calendar.app.google/Q2oPX485GmtjhGrF7';
  var root = document.documentElement;
  var defaultTheme = root.getAttribute('data-default-theme') || 'light';
  var storageKey = 'na_theme_v2_' + (root.getAttribute('data-site-id') || 'webservices');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    var toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      var label = toggleBtn.querySelector('.theme-label');
      if (label) {
        label.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
      }
      toggleBtn.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
      toggleBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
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
    if (navLinks.length) {
      var sectionMap = [];
      navLinks.forEach(function (link) {
        var id = link.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (target) sectionMap.push({ link: link, target: target });
      });
      if (sectionMap.length) {
        var spyTicking = false;
        var updateScrollSpy = function () {
          spyTicking = false;
          if (window.scrollY < 40) {
            sectionMap.forEach(function (item) {
              item.link.classList.remove('is-active');
            });
            return;
          }
          var siteHeader = document.querySelector('.site-header');
          var headerHeight = siteHeader ? siteHeader.offsetHeight : 68;
          var triggerY = headerHeight + Math.min(140, window.innerHeight * 0.18);
          var activeTarget = null;
          sectionMap.forEach(function (item) {
            if (item.target.getBoundingClientRect().top <= triggerY) {
              activeTarget = item.target;
            }
          });
          sectionMap.forEach(function (item) {
            item.link.classList.toggle('is-active', activeTarget !== null && item.target === activeTarget);
          });
        };
        var scheduleScrollSpy = function () {
          if (!spyTicking) {
            spyTicking = true;
            window.requestAnimationFrame(updateScrollSpy);
          }
        };
        updateScrollSpy();
        window.addEventListener('scroll', scheduleScrollSpy, { passive: true });
        window.addEventListener('resize', scheduleScrollSpy, { passive: true });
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

    // Restrained compositor-only scroll reveal (respects prefers-reduced-motion + instant hash jumps)
    var revealEls = document.querySelectorAll('[data-reveal]');
    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function revealInOrAboveViewport() {
      var vh = window.innerHeight || 900;
      revealEls.forEach(function (el) {
        if (el.classList.contains('is-revealed')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top <= vh * 1.05) {
          el.classList.add('is-revealed');
        }
      });
    }
    if (revealEls.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
      root.classList.add('js-reveal');
      revealInOrAboveViewport();
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -20px 0px', threshold: 0.04 });
      revealEls.forEach(function (el) {
        if (!el.classList.contains('is-revealed')) {
          revealObserver.observe(el);
        }
      });
      window.addEventListener('hashchange', function () {
        setTimeout(revealInOrAboveViewport, 60);
      });
    } else {
      revealEls.forEach(function (el) {
        el.classList.add('is-revealed');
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

        [nameInput, emailInput, messageInput].forEach(function (field) {
          if (field) field.removeAttribute('aria-invalid');
        });

        var nameVal = nameInput ? nameInput.value.trim() : '';
        var emailVal = emailInput ? emailInput.value.trim() : '';
        var messageVal = messageInput ? messageInput.value.trim() : '';
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!nameVal) {
          setFormStatus('Please enter your name before sending.', 'is-error');
          if (nameInput) {
            nameInput.setAttribute('aria-invalid', 'true');
            nameInput.focus();
          }
          return;
        }
        if (!emailPattern.test(emailVal)) {
          setFormStatus('Please enter a valid email address so we can reply.', 'is-error');
          if (emailInput) {
            emailInput.setAttribute('aria-invalid', 'true');
            emailInput.focus();
          }
          return;
        }
        if (!messageVal) {
          setFormStatus('Please share a brief note about your business or website needs.', 'is-error');
          if (messageInput) {
            messageInput.setAttribute('aria-invalid', 'true');
            messageInput.focus();
          }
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
              if (submitLabel) submitLabel.textContent = 'Send Inquiry';
            }
          });
      });

      ['name', 'email', 'message'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) {
          el.addEventListener('input', function () {
            el.removeAttribute('aria-invalid');
          });
        }
      });
    }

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

    // v0.157.0 / v0.158.0: Lazy Leaflet + OpenStreetMap Pin-Drop Map, GPS, km Distance & Live Sheet Pricing
    var DEMO_BASES_CACHE = {
      'sj-notary': { baseLocation: 'Downtown Houston, TX', baseCoords: '29.7604,-95.3698', lat: 29.7604, lng: -95.3698, items: [], synced: false },
      'many-men': { baseLocation: 'Downtown Atlanta, GA', baseCoords: '33.7490,-84.3880', lat: 33.7490, lng: -84.3880, items: [], synced: false },
      'amy-fitzpatrick': { baseLocation: 'Charleston, SC', baseCoords: '32.7765,-79.9311', lat: 32.7765, lng: -79.9311, items: [], synced: false },
      'apex-haul': { baseLocation: 'Downtown Phoenix, AZ (85004)', baseCoords: '33.4484,-112.0740', lat: 33.4484, lng: -112.0740, items: [], synced: false }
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

    function fmtShortK(n) {
      if (!isFinite(n) || n <= 0) return '$0';
      return n >= 1000 ? '$' + Math.round(n / 1000) + 'k' : '$' + Math.round(n);
    }
    var COMMON_ZIP_COORDS = {
      // Greater Houston
      '77002': [29.7568, -95.3657], '77004': [29.7261, -95.3635], '77005': [29.7174, -95.4240],
      '77006': [29.7408, -95.3913], '77007': [29.7722, -95.4090], '77008': [29.7995, -95.4083],
      '77019': [29.7524, -95.4088], '77024': [29.7720, -95.5150], '77030': [29.7079, -95.4018],
      '77056': [29.7478, -95.4694], '77057': [29.7440, -95.4890], '77077': [29.7470, -95.6160],
      '77079': [29.7730, -95.6020], '77339': [30.0447, -95.1977], '77379': [30.0258, -95.5305],
      '77380': [30.1558, -95.4694], '77401': [29.7058, -95.4588], '77429': [29.9746, -95.6579],
      '77449': [29.8355, -95.7361], '77459': [29.5635, -95.5608], '77478': [29.6225, -95.6144],
      '77479': [29.5750, -95.6410], '77494': [29.7438, -95.8058], '77546': [29.5294, -95.2010],
      '77573': [29.5074, -95.0949], '77584': [29.5553, -95.3522],
      // Metro Atlanta
      '30301': [33.7490, -84.3880], '30303': [33.7550, -84.3900], '30305': [33.8315, -84.3860],
      '30306': [33.7826, -84.3536], '30307': [33.7654, -84.3360], '30308': [33.7717, -84.3812],
      '30309': [33.7980, -84.3880], '30312': [33.7457, -84.3712], '30318': [33.7891, -84.4426],
      '30319': [33.8732, -84.3316], '30324': [33.8211, -84.3611], '30326': [33.8505, -84.3627],
      '30327': [33.8648, -84.4269], '30328': [33.9242, -84.3802], '30338': [33.9462, -84.3346],
      '30339': [33.8780, -84.4620], '30342': [33.8886, -84.3792], '30004': [34.1290, -84.2940],
      '30005': [34.0790, -84.2220], '30009': [34.0754, -84.2941], '30022': [34.0170, -84.2190],
      '30030': [33.7748, -84.2963], '30033': [33.8165, -84.2874], '30060': [33.9526, -84.5499],
      '30062': [34.0068, -84.4844], '30067': [33.9302, -84.4765], '30075': [34.0345, -84.3616],
      '30080': [33.8839, -84.5144], '30092': [33.9631, -84.2215], '30096': [34.0029, -84.1446],
      '30269': [33.3968, -84.5958],
      // Phoenix Metro
      '85003': [33.4500, -112.0820], '85004': [33.4484, -112.0740], '85016': [33.5090, -112.0430],
      '85032': [33.6210, -112.0110], '85251': [33.4942, -111.9261], '85281': [33.4255, -111.9400],
      '85201': [33.4290, -111.8390], '85224': [33.3180, -111.8600], '85296': [33.3320, -111.7710],
      '85301': [33.5387, -112.1860], '85382': [33.6430, -112.2380]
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
            ['sj-notary', 'many-men', 'amy-fitzpatrick', 'apex-haul'].forEach(function (id) {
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
    // 2-Step AI Quote & Booking Modal (https://api.noelayala.dev)
    // -----------------------------------------------------------------------
    var aiQuoteModal = document.getElementById('aiQuoteModal');
    if (aiQuoteModal) {
      var AI_API_BASE = 'https://api.noelayala.dev';
      var QUOTE_TIMEOUT_MS = 18000;

      var closeAiBtn = document.getElementById('closeAiQuoteModalBtn');
      var modalTitleEl = document.getElementById('aiQuoteModalTitle');
      var modalSubEl = document.getElementById('aiQuoteModalSub');
      var stepperEl = document.getElementById('aiQuoteStepper');
      var stepperNodes = stepperEl ? stepperEl.querySelectorAll('[data-ai-step-jump]') : [];
      var stepperLines = stepperEl ? stepperEl.querySelectorAll('[data-ai-line]') : [];

      var step1El = document.getElementById('aiQuoteStep1');
      var step2El = document.getElementById('aiQuoteStep2');
      var step3El = document.getElementById('aiQuoteStep3');
      var step4El = document.getElementById('aiQuoteStep4');
      var step5Form = document.getElementById('aiQuoteBookForm');
      var successEl = document.getElementById('aiQuoteSuccess');

      var planCards = aiQuoteModal.querySelectorAll('[data-ai-plan]');
      var promptInput = document.getElementById('aiQuotePrompt');
      var urlInput = document.getElementById('aiQuoteUrl');
      var businessTypeSel = document.getElementById('aiBusinessType');
      var extraPagesSel = document.getElementById('aiExtraPages');
      var quoteGenPriceTag = document.getElementById('aiQuoteGenPriceTag');

      var step1Err = document.getElementById('aiQuoteStep1Error');
      var step5Err = document.getElementById('aiQuoteStep5Error');

      var step1NextBtn = document.getElementById('aiStep1NextBtn');
      var step2BackBtn = document.getElementById('aiStep2BackBtn');
      var step2NextBtn = document.getElementById('aiStep2NextBtn');
      var step3BackBtn = document.getElementById('aiStep3BackBtn');
      var step3NextBtn = document.getElementById('aiStep3NextBtn');
      var step3NextLabel = document.getElementById('aiStep3NextLabel');
      var step4BackBtn = document.getElementById('aiStep4BackBtn');
      var openProposalBtn = document.getElementById('aiOpenProposalBtn');
      var step5BackBtn = document.getElementById('aiStep5BackBtn');

      var thinkingPanel = document.getElementById('aiQuoteThinkingPanel');
      var thinkingTitle = document.getElementById('aiQuoteThinkingTitle');
      var thinkingSub = document.getElementById('aiQuoteThinkingSub');
      var bookThinkingPanel = document.getElementById('aiBookThinkingPanel');

      var recPkgNameEl = document.getElementById('aiRecPkgName');
      var recPkgSubEl = document.getElementById('aiRecPkgSub');
      var recPkgPriceEl = document.getElementById('aiRecPkgPrice');
      var recPkgMonthlyEl = document.getElementById('aiRecPkgMonthly');
      var recSummaryEl = document.getElementById('aiRecSummaryList');
      var recLineItemsEl = document.getElementById('aiRecLineItems');
      var recTotalAmountEl = document.getElementById('aiRecTotalAmount');
      var recPaymentRowsEl = document.getElementById('aiRecPaymentRows');
      var recCarePriceEl = document.getElementById('aiRecCarePrice');
      var estEnrichStatusEl = document.getElementById('aiEstEnrichStatus');

      var capturePlanNameEl = document.getElementById('aiCapturePlanName');
      var capturePlanPriceEl = document.getElementById('aiCapturePlanPrice');
      var bookName = document.getElementById('aiBookName');
      var bookPhone = document.getElementById('aiBookPhone');
      var bookEmail = document.getElementById('aiBookEmail');
      var bookWindow = document.getElementById('aiBookWindow');
      var bookBtn = document.getElementById('aiBookSubmitBtn');
      var bookBtnLabel = document.getElementById('aiBookSubmitLabel');
      var leadIdEl = document.getElementById('aiBookLeadId');
      var doneBtn = document.getElementById('aiQuoteDoneBtn');

      var floatingBtn = document.getElementById('aiQuoteFloatingBtn');
      var heroActionsEl = document.getElementById('heroActions');
      var calendarModalEl = document.getElementById('calendarBookingModal');
      var tzNoteEl = document.getElementById('aiQuoteTzNote');

      var stageTimers = [];
      var lastTriggerEl = null;
      var lastEdgeGeo = null;
      var currentStep = 1;
      var maxReachedStep = 1;
      var aiEnrichment = null;
      var selectedPlan = 'option-a';

      var detectedTz = '';
      try {
        detectedTz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').trim();
      } catch (e) {
        detectedTz = '';
      }

      function syncFloatingModalState() {
        if (!floatingBtn) return;
        var sjModalEl = document.getElementById('sjNotaryGuidedModal');
        var mmModalEl = document.getElementById('manyMenGuidedModal');
        var amyModalEl = document.getElementById('amyFitzpatrickGuidedModal');
        var anyOpen = Boolean(
          aiQuoteModal.open ||
          (calendarModalEl && calendarModalEl.open) ||
          (sjModalEl && sjModalEl.open) ||
          (mmModalEl && mmModalEl.open) ||
          (amyModalEl && amyModalEl.open)
        );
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

      function formatLocalHourToPht(localHour) {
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
        if (!cfg) return rawWindow + (tz ? ' (' + tz + ')' : '');
        var phtStart = formatLocalHourToPht(cfg.start);
        var phtEnd = formatLocalHourToPht(cfg.end);
        if (phtStart && phtEnd) {
          return cfg.label + ' (' + cfg.local + ' ' + tz + ' | ' + phtStart + ' \u2013 ' + phtEnd + ' PHT)';
        }
        return cfg.label + ' (' + cfg.local + ' ' + tz + ')';
      }

      function buildLocationWithTimezone() {
        var tz = detectedTz || (lastEdgeGeo && lastEdgeGeo.timezone) || '';
        if (lastEdgeGeo) {
          var place = [lastEdgeGeo.city, lastEdgeGeo.country].filter(Boolean).join(', ');
          if (place && tz) return place + ' (' + tz + ')';
          if (place) return place;
        }
        return tz;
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

      function fmtUsd(n) {
        return '$' + Math.round(Number(n)).toLocaleString('en-US');
      }

      function fmtRange(low, high, suffix) {
        var s = suffix ? ' ' + suffix : '';
        if (low === high) return fmtUsd(low) + s;
        return fmtUsd(low) + ' \u2013 ' + fmtUsd(high) + s;
      }

      function getCheckedValues(selector) {
        var arr = [];
        aiQuoteModal.querySelectorAll(selector + ':checked').forEach(function (el) {
          arr.push(el.value || el.getAttribute('data-ai-feature') || el.getAttribute('data-ai-addon'));
        });
        return arr;
      }

      function getCheckedRadio(name, fallback) {
        var el = aiQuoteModal.querySelector('input[name="' + name + '"]:checked');
        return el ? el.value : fallback;
      }

      // v0.159.0: Live Google Sheets agency_pricing hydration (?fresh=1) with instant hardcoded fallbacks
      var AGENCY_PRICING_LIVE = { items: [], synced: false };

      function findAgencyItemPrice(pattern, fallback) {
        if (!AGENCY_PRICING_LIVE.items.length) return fallback;
        for (var i = 0; i < AGENCY_PRICING_LIVE.items.length; i++) {
          var it = AGENCY_PRICING_LIVE.items[i];
          var hay = String(it.item || '') + ' ' + String(it.category || '') + ' ' + String(it.billing || '');
          var matched = pattern instanceof RegExp
            ? pattern.test(hay)
            : hay.toLowerCase().indexOf(String(pattern).toLowerCase()) !== -1;
          if (matched && typeof it.price === 'number' && isFinite(it.price)) {
            return it.price;
          }
        }
        return fallback;
      }

      function getAgencyPrices() {
        var optABuild = findAgencyItemPrice(/option\s*a.*(classic|hybrid|build|website)|classic\s*hybrid(?!.*care|.*month)/i, 497);
        var optACare = findAgencyItemPrice(/option\s*a.*(care|month|hosting)|monthly\s*care.*option\s*a/i, 49);
        var optBSetup = findAgencyItemPrice(/option\s*b.*setup|zero-upfront.*setup/i, 99);
        var optBMonthly = findAgencyItemPrice(/option\s*b.*(month|sub)|zero-upfront.*month/i, 79);
        var optCBuild = findAgencyItemPrice(/option\s*c.*(one-and-done|owner|build)|one-and-done(?!.*care)/i, 697);
        var optCCare = findAgencyItemPrice(/option\s*c.*care|optional.*care/i, 39);
        var aiAddonBase = findAgencyItemPrice(/standalone\s*ai|existing\s*website.*ai|ai\s*quote\s*engine\s*add-?on/i, 950);
        return {
          optABuild: optABuild,
          optACare: optACare,
          optBSetupLow: optBSetup === 99 ? 0 : optBSetup,
          optBSetupHigh: optBSetup,
          optBMonthlyLow: optBMonthly,
          optBMonthlyHigh: optBMonthly === 79 ? 99 : optBMonthly,
          optCBuildLow: optCBuild,
          optCBuildHigh: optCBuild === 697 ? 797 : optCBuild,
          optCCare: optCCare,
          aiAddonLow: aiAddonBase,
          aiAddonHigh: aiAddonBase === 950 ? 1250 : aiAddonBase,
          quoteGen: findAgencyItemPrice(/ai\s*instant\s*quote\s*generator|bundled\s*ai\s*quote/i, 350),
          chatbot: findAgencyItemPrice(/ai\s*chatbot|virtual\s*assistant/i, 250),
          leadQual: findAgencyItemPrice(/ai\s*lead\s*qualification/i, 200),
          apptAsst: findAgencyItemPrice(/ai\s*appointment\s*assistant/i, 250),
          branding: findAgencyItemPrice(/custom\s*branding|logo\s*polish/i, 200),
          rush: findAgencyItemPrice(/rush\s*delivery|48\s*h/i, 250),
          extraPage: findAgencyItemPrice(/extra\s*page|additional\s*page/i, 150),
          enterprise: findAgencyItemPrice(/custom\s*enterprise|15\+\s*page|bulk\s*migration/i, 2500)
        };
      }

      function syncAgencyLivePriceLabels() {
        var p = getAgencyPrices();
        var setPlanPrice = function (planKey, text) {
          var el = aiQuoteModal.querySelector('.ai-plan-opt[data-ai-plan="' + planKey + '"] .ai-plan-opt-price');
          if (el) el.textContent = text;
        };
        setPlanPrice('option-a', fmtUsd(p.optABuild) + ' one-time + ' + fmtUsd(p.optACare) + '/mo');
        setPlanPrice('option-b', fmtRange(p.optBSetupLow, p.optBSetupHigh) + ' setup + ' + fmtRange(p.optBMonthlyLow, p.optBMonthlyHigh, '/mo'));
        setPlanPrice('option-c', fmtRange(p.optCBuildLow, p.optCBuildHigh) + ' one-time + $0/mo to us');
        setPlanPrice('ai-addon', fmtRange(p.aiAddonLow, p.aiAddonHigh) + ' one-time');

        if (quoteGenPriceTag) {
          quoteGenPriceTag.textContent = selectedPlan === 'ai-addon' ? 'Included' : '+' + fmtUsd(p.quoteGen);
        }
        var chipMap = { chatbot: p.chatbot, 'lead-qual': p.leadQual, 'appt-asst': p.apptAsst, branding: p.branding, rush: p.rush };
        Object.keys(chipMap).forEach(function (k) {
          var chip = aiQuoteModal.querySelector('[data-ai-price-chip="' + k + '"]');
          if (chip) chip.textContent = '+' + fmtUsd(chipMap[k]);
        });
        if (extraPagesSel) {
          Array.prototype.forEach.call(extraPagesSel.options, function (opt) {
            if (opt.value === '6-10') opt.textContent = '6 \u2013 10 pages (+' + fmtUsd(p.extraPage) + '/extra pg)';
            else if (opt.value === '11-15') opt.textContent = '11 \u2013 15 pages (+' + fmtUsd(p.extraPage) + '/extra pg)';
            else if (opt.value === '15-plus') opt.textContent = '15+ pages (Custom Enterprise ' + fmtUsd(p.enterprise) + '+)';
          });
        }
        var aiSyncPill = document.getElementById('aiSheetSyncPill');
        if (aiSyncPill) aiSyncPill.hidden = !AGENCY_PRICING_LIVE.synced;
        if (currentStep === 4 || currentStep === 5) renderReceiptView();
      }

      function fetchAgencyPricingFresh() {
        fetch(AI_API_BASE + '/agency-pricing?fresh=1', { headers: { Accept: 'application/json' }, cache: 'no-store' })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (data) {
            if (data && data.ok && Array.isArray(data.items) && data.items.length) {
              AGENCY_PRICING_LIVE = { items: data.items, synced: true };
              syncAgencyLivePriceLabels();
            }
          })
          .catch(function () { /* keep hardcoded defaults */ });
      }

      function syncPlanCardsUI() {
        planCards.forEach(function (btn) {
          var sel = btn.getAttribute('data-ai-plan') === selectedPlan;
          btn.classList.toggle('is-selected', sel);
          btn.setAttribute('aria-checked', sel ? 'true' : 'false');
        });
        if (quoteGenPriceTag) {
          var p = getAgencyPrices();
          quoteGenPriceTag.textContent = selectedPlan === 'ai-addon' ? 'Included' : '+' + fmtUsd(p.quoteGen);
        }
      }

      function collectSelections() {
        var aiFeats = {};
        aiQuoteModal.querySelectorAll('[data-ai-feature]').forEach(function (cb) {
          aiFeats[cb.getAttribute('data-ai-feature')] = cb.checked;
        });
        var addons = {};
        aiQuoteModal.querySelectorAll('[data-ai-addon]').forEach(function (cb) {
          addons[cb.getAttribute('data-ai-addon')] = cb.checked;
        });
        return {
          plan: selectedPlan,
          context: promptInput ? promptInput.value.trim() : '',
          url: urlInput ? urlInput.value.trim() : '',
          businessType: businessTypeSel ? businessTypeSel.value : 'Local Service / Contractor',
          goals: getCheckedValues('[data-ai-goal-cb]'),
          structure: getCheckedRadio('aiStructure', 'Multi-page (Standard — 5 core + 3 utility pages)'),
          extraPages: extraPagesSel ? extraPagesSel.value : 'up-to-5',
          design: getCheckedRadio('aiDesign', 'Standard professional design'),
          readiness: getCheckedRadio('aiReadiness', 'Yes, I have a logo, branding, and content ready.'),
          aiFeats: aiFeats,
          extraFeats: getCheckedValues('[data-ai-extra-feat]'),
          addons: addons
        };
      }

      function calculateReceipt(sel) {
        var p = getAgencyPrices();
        var isEnterprise = sel.extraPages === '15-plus' || sel.addons.migration;
        var pkgName = '';
        var pkgSub = '';
        var pkgPriceHero = '';
        var pkgMonthlyHero = '';
        var careLabel = '';
        var baseLow = 0;
        var baseHigh = 0;
        var baseLineDesc = '';
        var lines = [];

        if (isEnterprise) {
          pkgName = 'Custom Enterprise Scope';
          pkgSub = 'Large-scale multi-page architecture or bulk migration scoped to your exact catalog.';
          pkgPriceHero = fmtUsd(p.enterprise) + '+ custom build';
          pkgMonthlyHero = 'Care & hosting options tailored to project volume';
          careLabel = 'Custom / Optional ' + fmtUsd(p.optACare) + '/mo';
          baseLow = p.enterprise;
          baseHigh = p.enterprise;
          baseLineDesc = sel.extraPages === '15-plus'
            ? '15+ custom pages + responsive architecture'
            : 'Custom build + bulk content migration discovery';
          lines.push({ label: 'Custom Enterprise Base Scope', desc: baseLineDesc, amount: fmtUsd(p.enterprise) + '+', low: p.enterprise, high: p.enterprise });
        } else if (sel.plan === 'option-b') {
          pkgName = 'Option B: Zero-Upfront Subscription';
          pkgSub = 'Low upfront launch with fully managed hosting, SSL, and ongoing updates.';
          pkgPriceHero = fmtRange(p.optBSetupLow, p.optBSetupHigh) + ' setup';
          pkgMonthlyHero = '+ ' + fmtRange(p.optBMonthlyLow, p.optBMonthlyHigh, ' / month') + ' \u2014 Managed subscription, updates & support';
          careLabel = fmtRange(p.optBMonthlyLow, p.optBMonthlyHigh, ' / month') + ' (Managed)';
          baseLow = p.optBSetupLow;
          baseHigh = p.optBSetupHigh;
          lines.push({ label: 'Option B: Zero-Upfront Setup', desc: 'Managed subscription launch + core pages', amount: fmtRange(p.optBSetupLow, p.optBSetupHigh), low: p.optBSetupLow, high: p.optBSetupHigh });
        } else if (sel.plan === 'option-c') {
          pkgName = 'Option C: One-and-Done Ownership';
          pkgSub = 'Full website files & account ownership with $0/mo paid to us.';
          pkgPriceHero = fmtRange(p.optCBuildLow, p.optCBuildHigh) + ' one-time';
          pkgMonthlyHero = '$0 / month to us \u2014 Optional ' + fmtUsd(p.optCCare) + '/mo care plan available';
          careLabel = '$0/mo (Optional ' + fmtUsd(p.optCCare) + '/mo care)';
          baseLow = p.optCBuildLow;
          baseHigh = p.optCBuildHigh;
          lines.push({ label: 'Option C: One-and-Done Build', desc: '5 core pages + 3 utility pages + full ownership', amount: fmtRange(p.optCBuildLow, p.optCBuildHigh), low: p.optCBuildLow, high: p.optCBuildHigh });
        } else if (sel.plan === 'ai-addon') {
          pkgName = 'Existing Website: AI Quote Engine Add-On';
          pkgSub = 'Drop-in interactive AI estimator & lead capture wired into your live site.';
          pkgPriceHero = fmtRange(p.aiAddonLow, p.aiAddonHigh) + ' one-time';
          pkgMonthlyHero = '$0 / month hosting \u2014 Runs on Cloudflare free-tier edge';
          careLabel = 'Optional ' + fmtUsd(p.optCCare) + ' / month';
          baseLow = p.aiAddonLow;
          baseHigh = p.aiAddonHigh;
          lines.push({ label: 'Standalone AI Quote Engine Add-On', desc: 'Custom-branded AI estimator + Google Sheets CRM + alerts', amount: fmtRange(p.aiAddonLow, p.aiAddonHigh), low: p.aiAddonLow, high: p.aiAddonHigh });
        } else {
          pkgName = 'Option A: Classic Hybrid';
          pkgSub = '5 core pages + 3 utility pages with managed hosting, SSL, and monthly updates.';
          pkgPriceHero = fmtUsd(p.optABuild) + ' one-time build';
          pkgMonthlyHero = '+ ' + fmtUsd(p.optACare) + ' / month \u2014 Website care, updates & support';
          careLabel = fmtUsd(p.optACare) + ' / month';
          baseLow = p.optABuild;
          baseHigh = p.optABuild;
          lines.push({ label: 'Option A: Classic Hybrid Build', desc: '5 core pages + 3 legal/utility pages + responsive design', amount: fmtUsd(p.optABuild), low: p.optABuild, high: p.optABuild });
        }

        // Extra pages (6-10 or 11-15) if not enterprise and not standalone AI add-on
        if (!isEnterprise && sel.plan !== 'ai-addon') {
          if (sel.extraPages === '6-10') {
            lines.push({ label: 'Additional Pages (6 \u2013 10 pages)', desc: '1\u20135 extra pages at ' + fmtUsd(p.extraPage) + '/page', amount: '+' + fmtRange(p.extraPage, p.extraPage * 5), low: p.extraPage, high: p.extraPage * 5 });
          } else if (sel.extraPages === '11-15') {
            lines.push({ label: 'Additional Pages (11 \u2013 15 pages)', desc: '6\u201310 extra pages at ' + fmtUsd(p.extraPage) + '/page', amount: '+' + fmtRange(p.extraPage * 6, p.extraPage * 10), low: p.extraPage * 6, high: p.extraPage * 10 });
          }
        }

        // Individual AI Features
        var selectedAiNames = [];
        if (sel.aiFeats['quote-gen']) {
          selectedAiNames.push('AI Instant Quote Generator');
          if (sel.plan === 'ai-addon') {
            lines.push({ label: 'AI Instant Quote Generator', desc: 'Included in Standalone AI Add-On', amount: 'Included', low: 0, high: 0 });
          } else {
            lines.push({ label: 'AI Instant Quote Generator', desc: 'Bundled interactive estimator + lead logging', amount: '+' + fmtUsd(p.quoteGen), low: p.quoteGen, high: p.quoteGen });
          }
        }
        if (sel.aiFeats.chatbot) {
          selectedAiNames.push('AI Chatbot / Virtual Assistant');
          lines.push({ label: 'AI Chatbot / Virtual Assistant', desc: '24/7 FAQ & lead capture assistant', amount: '+' + fmtUsd(p.chatbot), low: p.chatbot, high: p.chatbot });
        }
        if (sel.aiFeats['lead-qual']) {
          selectedAiNames.push('AI Lead Qualification');
          lines.push({ label: 'AI Lead Qualification', desc: 'Automated scoring & routing notes', amount: '+' + fmtUsd(p.leadQual), low: p.leadQual, high: p.leadQual });
        }
        if (sel.aiFeats['appt-asst']) {
          selectedAiNames.push('AI Appointment Assistant');
          lines.push({ label: 'AI Appointment Assistant', desc: 'Guided slot selection & calendar handoff', amount: '+' + fmtUsd(p.apptAsst), low: p.apptAsst, high: p.apptAsst });
        }

        // Branding / Content / Rush / Migration Add-ons
        var addonSummaryNames = [];
        if (sel.addons.branding) {
          addonSummaryNames.push('Custom branding / logo polish (+' + fmtUsd(p.branding) + ')');
          lines.push({ label: 'Custom Branding / Logo Polish', desc: 'Palette refinement, typography & logo cleanup', amount: '+' + fmtUsd(p.branding), low: p.branding, high: p.branding });
        }
        if (sel.addons.content) {
          addonSummaryNames.push('Content creation (scoped)');
          lines.push({ label: 'Content Creation (Text & Images)', desc: 'Confirmed during discovery call', amount: 'Scoped', low: 0, high: 0 });
        }
        if (sel.addons.rush) {
          addonSummaryNames.push('Rush delivery 48h (+' + fmtUsd(p.rush) + ')');
          lines.push({ label: 'Rush Delivery (48 Hours)', desc: 'Priority production queue', amount: '+' + fmtUsd(p.rush), low: p.rush, high: p.rush });
        }
        if (sel.addons.migration) {
          addonSummaryNames.push('Bulk content migration (Custom scope)');
          if (!isEnterprise) {
            lines.push({ label: 'Content Migration (Existing Site)', desc: 'Custom scope based on page/media volume', amount: 'Custom scope', low: 0, high: 0 });
          }
        }

        var totalLow = 0;
        var totalHigh = 0;
        lines.forEach(function (ln) {
          totalLow += ln.low;
          totalHigh += ln.high;
        });

        var totalStr = isEnterprise
          ? fmtUsd(totalLow) + '+'
          : fmtRange(totalLow, totalHigh);

        var paymentRows = [];
        if (sel.plan === 'option-b' && !isEnterprise) {
          paymentRows.push({ label: 'Initial Setup + One-Time Add-Ons', value: totalStr });
          paymentRows.push({ label: 'Monthly Managed Subscription', value: '$79 \u2013 $99 / mo' });
        } else if (isEnterprise) {
          var depEnt = Math.round(totalLow * 0.5);
          paymentRows.push({ label: '50% Deposit (to start)', value: fmtUsd(depEnt) + '+' });
          paymentRows.push({ label: 'Remaining Balance (upon completion)', value: fmtUsd(totalLow - depEnt) + '+' });
        } else {
          var depLow = Math.round(totalLow * 0.5);
          var depHigh = Math.round(totalHigh * 0.5);
          var balLow = totalLow - depLow;
          var balHigh = totalHigh - depHigh;
          paymentRows.push({ label: '50% Deposit (to start)', value: fmtRange(depLow, depHigh) });
          paymentRows.push({ label: 'Remaining Balance (upon completion)', value: fmtRange(balLow, balHigh) });
        }

        return {
          pkgName: pkgName,
          pkgSub: pkgSub,
          pkgPriceHero: pkgPriceHero,
          pkgMonthlyHero: pkgMonthlyHero,
          careLabel: careLabel,
          lines: lines,
          totalStr: totalStr,
          paymentRows: paymentRows,
          summaryRows: [
            { label: 'Website Type', value: sel.businessType },
            { label: 'Structure', value: sel.structure.indexOf('One-page') !== -1 ? 'One-page (Scrolling)' : 'Multi-page (' + (sel.extraPages === 'up-to-5' ? 'Up to 5 core' : sel.extraPages) + ')' },
            { label: 'Design', value: sel.design },
            { label: 'Selected Features', value: sel.extraFeats.length ? sel.extraFeats.slice(0, 4).join(', ') + (sel.extraFeats.length > 4 ? ' +' + (sel.extraFeats.length - 4) + ' more' : '') : 'Core pages included' },
            { label: 'AI Integration', value: selectedAiNames.length ? selectedAiNames.join(', ') : 'None selected' },
            { label: 'Add-ons', value: addonSummaryNames.length ? addonSummaryNames.join(', ') : 'None' }
          ]
        };
      }

      // v0.155.0 / v0.156.0: AI Scope & Compliance Catcher + "How the AI Scoped This"
      var MULTI_PAGE_STRUCTURE_VALUE = 'Multi-page (5 Core Pages + Contact Form + 3 Legal Pages)';
      var scopeCatcherCardEl = document.getElementById('aiScopeCatcherCard');
      var scopeCatcherListEl = document.getElementById('aiScopeCatcherList');
      var scopeFixMultiPageBtn = document.getElementById('aiScopeFixMultiPageBtn');
      var reasoningDetailsEl = document.getElementById('aiReasoningDetails');
      var reasoningTraceListEl = document.getElementById('aiReasoningTraceList');
      var aiInsightStatusEl = document.getElementById('aiInsightStatus');
      var copySummaryBtn = document.getElementById('aiCopySummaryBtn');
      var copySummaryLabel = document.getElementById('aiCopySummaryLabel');
      var aiInsightPending = false;
      var aiQuoteRequestSeq = 0;
      var lastAiInsight = { alerts: [], trace: [], source: 'Instant Scope Check' };

      function selectionSignature(sel) {
        return JSON.stringify([sel.plan, sel.businessType, sel.goals, sel.structure, sel.extraPages, sel.design, sel.readiness, sel.aiFeats, sel.extraFeats, sel.addons, sel.url, sel.context]);
      }

      function pagesLabel(extraPages) {
        if (extraPages === '6-10') return '6\u201310 pages';
        if (extraPages === '11-15') return '11\u201315 pages';
        if (extraPages === '15-plus') return '15+ pages';
        return 'up to 5 pages';
      }

      function findLine(rec, prefix) {
        for (var i = 0; i < rec.lines.length; i++) {
          if (rec.lines[i].label.indexOf(prefix) === 0) return rec.lines[i];
        }
        return null;
      }

      function buildAgencyScopeCatcherAlerts(sel) {
        var alerts = [];
        var feats = sel.extraFeats || [];
        var hasBlog = feats.indexOf('Blog / News Section') !== -1;
        var hasPortal = feats.indexOf('Customer Portal / Member Login') !== -1;
        var hasPay = feats.indexOf('Payment Integration (Stripe / PayPal)') !== -1;
        var onePage = sel.structure.indexOf('One-page') !== -1;
        var manyPages = sel.extraPages !== 'up-to-5';
        var isAddon = sel.plan === 'ai-addon';
        var needsMultiPage = false;

        if (!isAddon && onePage && (hasBlog || hasPortal || manyPages)) {
          var reasons = [];
          if (hasBlog) reasons.push('Blog');
          if (hasPortal) reasons.push('Customer Portal');
          if (manyPages) reasons.push(pagesLabel(sel.extraPages));
          alerts.push('**Structure Conflict:** One-page clashes with ' + reasons.join(' & ') + '; switch to Multi-page.');
          needsMultiPage = true;
        }
        if (sel.addons.rush) {
          var rushIssues = [];
          if (sel.addons.migration) rushIssues.push('bulk migration');
          if (sel.readiness.indexOf('Yes, I have') !== 0) rushIssues.push('unready copy/branding');
          if (rushIssues.length) {
            alerts.push('**Rush Clock:** 48h delivery starts after ' + rushIssues.join(' and ') + ' are finalized.');
          }
        }
        if (isAddon && (manyPages || hasBlog || hasPortal || sel.addons.branding || sel.addons.content || sel.addons.migration)) {
          alerts.push('**Plan Mismatch:** Standalone AI Add-On fits existing sites; full builds need Option A/B/C.');
        }
        if (hasPay || hasPortal) {
          var acct = [];
          if (hasPay) acct.push('Stripe/PayPal');
          if (hasPortal) acct.push('auth/member login');
          alerts.push('**Account Setup:** Client must verify ' + acct.join(' & ') + ' accounts before launch.');
        }
        return { alerts: alerts.slice(0, 3), needsMultiPage: needsMultiPage };
      }

      function buildAgencyReasoningTrace(sel, rec) {
        var trace = [];
        var base = rec.lines[0];
        var shortPkg = rec.pkgName.replace(/^Existing Website:\s*/, '');
        trace.push('**Base Plan:** ' + shortPkg + ' (' + (base ? base.amount : rec.pkgPriceHero) + ') for ' + sel.businessType + '.');

        var structureName = sel.structure.indexOf('One-page') !== -1 ? 'One-page' : 'Multi-page';
        var pagesLine = findLine(rec, 'Additional Pages');
        if (rec.pkgName === 'Custom Enterprise Scope') {
          trace.push('**Enterprise Tier:** ' + pagesLabel(sel.extraPages) + (sel.addons.migration ? ' + migration' : '') + ' routed to $2,500+ custom scope.');
        } else if (sel.plan === 'ai-addon') {
          trace.push('**Existing Site:** Drops into your current pages with $0 extra page fees.');
        } else if (pagesLine) {
          trace.push('**Page Tier:** ' + structureName + ' (' + pagesLabel(sel.extraPages) + ') adds ' + pagesLine.amount + ' at $150/page.');
        } else {
          trace.push('**Page Tier:** ' + structureName + ' (' + pagesLabel(sel.extraPages) + ') stays inside included pages.');
        }

        var paidAddons = rec.lines.slice(1).filter(function (ln) {
          return ln !== pagesLine && ln.low > 0 && ln.label.indexOf('Custom Enterprise') !== 0;
        });
        if (paidAddons.length) {
          trace.push('**Add-Ons:** ' + paidAddons.map(function (ln) { return ln.label.replace('AI Instant Quote Generator', 'AI Quote Gen') + ' (' + ln.amount + ')'; }).join(', ') + '.');
        } else {
          trace.push('**Add-Ons:** None added beyond base build' + (sel.aiFeats['quote-gen'] && sel.plan === 'ai-addon' ? ' (AI Quote included)' : '') + '.');
        }

        var firstPay = rec.paymentRows[0] ? rec.paymentRows[0].label + ' ' + rec.paymentRows[0].value : rec.totalStr;
        trace.push('**Total & Split:** ' + rec.totalStr + ' total (' + firstPay + '; care ' + rec.careLabel + ').');
        return trace.slice(0, 5);
      }

      function renderAiInsightCards(sel, rec) {
        var det = buildAgencyScopeCatcherAlerts(sel);
        var detTrace = buildAgencyReasoningTrace(sel, rec);
        var live = aiEnrichment && aiEnrichment.sig === selectionSignature(sel) ? aiEnrichment : null;
        var liveAlerts = live && Array.isArray(live.scopeAlerts) ? live.scopeAlerts.slice(0, 3) : [];
        var liveTrace = live && Array.isArray(live.reasoningTrace) ? live.reasoningTrace.slice(0, 5) : [];
        var alerts = det.alerts.length === 0 ? [] : (live && liveAlerts.length > 0 ? liveAlerts : det.alerts);
        var trace = liveTrace.length >= 3 ? liveTrace : detTrace;
        var source = live && (alerts === liveAlerts || trace === liveTrace) ? 'Live AI Consultant' : 'Instant Scope Check';

        fillScannableInsightList(scopeCatcherListEl, alerts);
        fillScannableInsightList(reasoningTraceListEl, trace);
        if (scopeCatcherCardEl) scopeCatcherCardEl.hidden = alerts.length === 0;
        if (scopeFixMultiPageBtn) scopeFixMultiPageBtn.hidden = !det.needsMultiPage;
        if (aiInsightStatusEl) {
          aiInsightStatusEl.textContent = aiInsightPending
            ? 'AI consultant is double-checking your selections\u2026'
            : source === 'Live AI Consultant'
            ? 'Reviewed live by the AI consultant.'
            : 'Instant rule-based scope check based on your exact selections.';
        }
        lastAiInsight = { alerts: stripMdBold(alerts), trace: stripMdBold(trace), source: source };
      }

      function renderReceiptView() {
        var sel = collectSelections();
        var rec = calculateReceipt(sel);

        if (recPkgNameEl) recPkgNameEl.textContent = rec.pkgName;
        if (recPkgSubEl) recPkgSubEl.textContent = rec.pkgSub;
        if (recPkgPriceEl) recPkgPriceEl.textContent = rec.pkgPriceHero;
        if (recPkgMonthlyEl) recPkgMonthlyEl.textContent = rec.pkgMonthlyHero;
        if (recTotalAmountEl) recTotalAmountEl.textContent = rec.totalStr;
        if (recCarePriceEl) recCarePriceEl.textContent = rec.careLabel;
        if (capturePlanNameEl) capturePlanNameEl.textContent = rec.pkgName;
        if (capturePlanPriceEl) capturePlanPriceEl.textContent = rec.totalStr;

        if (recSummaryEl) {
          recSummaryEl.innerHTML = '';
          rec.summaryRows.forEach(function (row) {
            var div = document.createElement('div');
            div.className = 'ai-summary-row';
            var dt = document.createElement('dt');
            dt.textContent = row.label;
            var dd = document.createElement('dd');
            dd.textContent = row.value;
            div.appendChild(dt);
            div.appendChild(dd);
            recSummaryEl.appendChild(div);
          });
        }

        if (recLineItemsEl) {
          recLineItemsEl.innerHTML = '';
          rec.lines.forEach(function (ln) {
            var row = document.createElement('div');
            row.className = 'ai-receipt-line';
            var left = document.createElement('div');
            left.className = 'ai-receipt-line-copy';
            var st = document.createElement('strong');
            st.textContent = ln.label;
            left.appendChild(st);
            var amt = document.createElement('span');
            amt.className = 'ai-receipt-line-amt';
            amt.textContent = ln.amount;
            row.appendChild(left);
            row.appendChild(amt);
            recLineItemsEl.appendChild(row);
          });
        }

        if (recPaymentRowsEl) {
          recPaymentRowsEl.innerHTML = '';
          rec.paymentRows.forEach(function (pr) {
            var row = document.createElement('div');
            row.className = 'ai-pay-row';
            var sp = document.createElement('span');
            sp.textContent = pr.label;
            var st = document.createElement('strong');
            st.textContent = pr.value;
            row.appendChild(sp);
            row.appendChild(st);
            recPaymentRowsEl.appendChild(row);
          });
        }

        renderAiInsightCards(sel, rec);
        return { sel: sel, rec: rec };
      }

      function syncStep2ToStep3() {
        var readiness = getCheckedRadio('aiReadiness', 'Yes, I have a logo, branding, and content ready.');
        var brandCb = aiQuoteModal.querySelector('[data-ai-addon="branding"]');
        var contentCb = aiQuoteModal.querySelector('[data-ai-addon="content"]');
        if (brandCb) {
          brandCb.checked = readiness.indexOf('need branding') !== -1 || readiness.indexOf('help with everything') !== -1;
        }
        if (contentCb) {
          contentCb.checked = readiness.indexOf('help with content') !== -1 || readiness.indexOf('help with everything') !== -1;
        }
        var migCb = aiQuoteModal.querySelector('[data-ai-addon="migration"]');
        if (migCb && extraPagesSel && extraPagesSel.value === '15-plus') {
          migCb.checked = true;
        }
      }

      aiQuoteModal.querySelectorAll('input[name="aiReadiness"]').forEach(function (r) {
        r.addEventListener('change', syncStep2ToStep3);
      });
      if (extraPagesSel) {
        extraPagesSel.addEventListener('change', syncStep2ToStep3);
      }

      function updateStepperUI(step) {
        if (!stepperEl) return;
        stepperEl.hidden = step === 6;
        stepperNodes.forEach(function (node) {
          var n = Number(node.getAttribute('data-ai-step-jump'));
          var isActive = n === step;
          var isDone = step > n || (step === 5 && n <= 4);
          node.classList.toggle('is-active', isActive);
          node.classList.toggle('is-done', isDone && !isActive);
          if (isActive) node.setAttribute('aria-current', 'step');
          else node.removeAttribute('aria-current');
          node.disabled = !(isDone || n <= maxReachedStep);
        });
        stepperLines.forEach(function (ln) {
          var idx = Number(ln.getAttribute('data-ai-line'));
          ln.classList.toggle('is-done', step > idx || step === 5);
        });
      }

      function showAiStep(step) {
        currentStep = step;
        if (step <= 4 && step > maxReachedStep) maxReachedStep = step;

        if (step1El) step1El.hidden = step !== 1;
        if (step2El) step2El.hidden = step !== 2;
        if (step3El) step3El.hidden = step !== 3;
        if (step4El) step4El.hidden = step !== 4;
        if (step5Form) step5Form.hidden = step !== 5;
        if (successEl) successEl.hidden = step !== 6;

        if (modalTitleEl) {
          if (step === 1) {
            modalTitleEl.textContent = 'Choose Your Website Plan';
          } else if (step === 2) {
            modalTitleEl.textContent = 'Tell Us About Your Project';
          } else if (step === 3) {
            modalTitleEl.textContent = 'Select Your Website Features';
          } else if (step === 4) {
            modalTitleEl.textContent = 'Your Website Estimate';
          } else if (step === 5) {
            modalTitleEl.textContent = 'Request Formal Proposal';
          } else {
            modalTitleEl.textContent = 'Formal Proposal Requested!';
          }
        }

        updateStepperUI(step);
        if (step === 4 || step === 5) renderReceiptView();

        var aiBody = aiQuoteModal.querySelector('.ai-quote-body');
        if (aiBody) aiBody.scrollTop = 0;
        aiQuoteModal.scrollTop = 0;
      }

      function clearStageTimers() {
        while (stageTimers.length) clearTimeout(stageTimers.pop());
      }

      function startThinkingStages() {
        clearStageTimers();
        if (thinkingPanel) thinkingPanel.hidden = false;
        if (thinkingTitle) thinkingTitle.textContent = 'Dusting off our latest studio rate sheet...';
        if (thinkingSub) thinkingSub.textContent = 'Preparing your itemized estimate & payment breakdown';
        stageTimers.push(setTimeout(function () {
          if (thinkingTitle) thinkingTitle.textContent = 'Crunching numbers on a pocket abacus...';
        }, 1800));
        stageTimers.push(setTimeout(function () {
          if (thinkingTitle) thinkingTitle.textContent = 'Formatting your itemized project receipt...';
        }, 4200));
      }

      function detectPlanFromPrefill(prefillText) {
        var low = String(prefillText || '').toLowerCase();
        if (!low) return 'option-a';
        if (low.indexOf('tier 1') !== -1 || low.indexOf('add-on') !== -1 || low.indexOf('existing') !== -1 || low.indexOf('demo ai quote engine') !== -1) {
          return 'ai-addon';
        }
        if (low.indexOf('option b') !== -1 || low.indexOf('zero-upfront') !== -1 || low.indexOf('subscription') !== -1) {
          return 'option-b';
        }
        if (low.indexOf('option c') !== -1 || low.indexOf('one-and-done') !== -1 || low.indexOf('ownership') !== -1) {
          return 'option-c';
        }
        return 'option-a';
      }

      function openAiQuoteModal(trigger, demoId, prefillPrompt) {
        lastTriggerEl = trigger || document.activeElement;
        aiEnrichment = null;
        aiQuoteRequestSeq++;
        aiInsightPending = false;
        maxReachedStep = 1;
        selectedPlan = detectPlanFromPrefill(prefillPrompt);
        if (promptInput) promptInput.value = prefillPrompt || '';
        if (urlInput) urlInput.value = '';
        if (estEnrichStatusEl) estEnrichStatusEl.hidden = true;
        setErr(step1Err, '');
        setErr(step5Err, '');
        syncPlanCardsUI();
        syncAgencyLivePriceLabels();
        fetchAgencyPricingFresh();
        showAiStep(1);

        if (typeof aiQuoteModal.showModal === 'function') {
          aiQuoteModal.showModal();
        } else {
          aiQuoteModal.setAttribute('open', '');
        }
        syncFloatingModalState();
      }

      function closeAiQuoteModal() {
        clearStageTimers();
        if (thinkingPanel) thinkingPanel.hidden = true;
        if (typeof aiQuoteModal.close === 'function' && aiQuoteModal.open) {
          aiQuoteModal.close();
        } else {
          aiQuoteModal.removeAttribute('open');
        }
        syncFloatingModalState();
        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
          lastTriggerEl.focus({ preventScroll: true });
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
          if (cid === 'sj-notary' && typeof window.__openSjNotaryGuidedModal === 'function') {
            window.__openSjNotaryGuidedModal(btn);
            return;
          }
          if (cid === 'many-men' && typeof window.__openManyMenGuidedModal === 'function') {
            window.__openManyMenGuidedModal(btn);
            return;
          }
          if (cid === 'amy-fitzpatrick' && typeof window.__openAmyGuidedModal === 'function') {
            window.__openAmyGuidedModal(btn);
            return;
          }
          if (cid === 'apex-haul' && typeof window.__openApexHaulGuidedModal === 'function') {
            window.__openApexHaulGuidedModal(btn);
            return;
          }
          openAiQuoteModal(btn, cid);
        });
      });

      if (closeAiBtn) closeAiBtn.addEventListener('click', closeAiQuoteModal);
      if (doneBtn) doneBtn.addEventListener('click', closeAiQuoteModal);

      aiQuoteModal.addEventListener('cancel', function (e) {
        e.preventDefault();
      });

      stepperNodes.forEach(function (node) {
        node.addEventListener('click', function () {
          var targetStep = Number(node.getAttribute('data-ai-step-jump'));
          if (targetStep && targetStep <= maxReachedStep && targetStep !== currentStep) {
            showAiStep(targetStep);
          }
        });
      });

      planCards.forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedPlan = btn.getAttribute('data-ai-plan') || 'option-a';
          syncPlanCardsUI();
        });
      });

      if (step1NextBtn) step1NextBtn.addEventListener('click', function () { showAiStep(2); });
      if (step2BackBtn) step2BackBtn.addEventListener('click', function () { showAiStep(1); });
      if (step2NextBtn) step2NextBtn.addEventListener('click', function () { showAiStep(3); });
      if (step3BackBtn) step3BackBtn.addEventListener('click', function () { showAiStep(2); });
      if (step4BackBtn) step4BackBtn.addEventListener('click', function () { showAiStep(3); });
      if (openProposalBtn) {
        openProposalBtn.addEventListener('click', function () {
          setErr(step5Err, '');
          showAiStep(5);
          if (bookName) bookName.focus({ preventScroll: true });
        });
      }
      if (step5BackBtn) {
        step5BackBtn.addEventListener('click', function () {
          setErr(step5Err, '');
          showAiStep(4);
        });
      }

      // Step 3 -> Step 4: instant deterministic receipt + cards, then non-blocking live POST /quote enrichment
      function requestAiScopeReview() {
        var seq = ++aiQuoteRequestSeq;
        aiEnrichment = null;
        aiInsightPending = true;
        if (estEnrichStatusEl) estEnrichStatusEl.hidden = true;
        var data = renderReceiptView();
        var sel = data.sel;
        var rec = data.rec;
        var sig = selectionSignature(sel);
        var aiNames = Object.keys(sel.aiFeats).filter(function (k) { return sel.aiFeats[k]; });
        var addonNames = Object.keys(sel.addons).filter(function (k) { return sel.addons[k]; });
        var promptLines = [
          'STRUCTURED WEBSITE ESTIMATOR SELECTIONS (Steps 1-3):',
          'Selected Plan: ' + rec.pkgName + ' [' + sel.plan + ']',
          'Industry / Business Type: ' + sel.businessType,
          'Goals: ' + (sel.goals.length ? sel.goals.join(', ') : 'None selected'),
          'Structure: ' + sel.structure,
          'Page Count Tier: ' + pagesLabel(sel.extraPages) + ' [' + sel.extraPages + ']',
          'Design Needs: ' + sel.design,
          'Branding / Content Status: ' + sel.readiness,
          'Selected Website Features: ' + (sel.extraFeats.length ? sel.extraFeats.join(', ') : 'Core pages only'),
          'Selected AI Features: ' + (aiNames.length ? aiNames.join(', ') : 'None'),
          'Add-Ons: ' + (addonNames.length ? addonNames.join(', ') : 'None'),
          'Rush 48h: ' + (sel.addons.rush ? 'Yes' : 'No') + ' | Bulk Migration: ' + (sel.addons.migration ? 'Yes' : 'No'),
          'Itemized Lines: ' + rec.lines.map(function (ln) { return ln.label + ' (' + ln.amount + ')'; }).join(' | '),
          'Deterministic Total: ' + rec.totalStr,
          'Payment Breakdown: ' + rec.paymentRows.map(function (pr) { return pr.label + ': ' + pr.value; }).join(' | '),
          'Care Plan: ' + rec.careLabel,
          'Current Website URL: ' + (sel.url || 'Not provided'),
          'Visitor Context: ' + (sel.context || 'Not provided'),
          'Return scopeAlerts and reasoningTrace citing these exact selections and numbers.'
        ];

        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timeoutId = controller ? setTimeout(function () { controller.abort(); }, QUOTE_TIMEOUT_MS) : null;

        fetch(AI_API_BASE + '/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ prompt: promptLines.join('\n'), zip: buildLocationWithTimezone() }),
          signal: controller ? controller.signal : undefined
        })
          .then(function (resp) {
            return resp.json().catch(function () { return {}; }).then(function (json) {
              return { ok: resp.ok, data: json };
            });
          })
          .then(function (res) {
            if (seq !== aiQuoteRequestSeq) return;
            if (res.ok && res.data && res.data.ok) {
              aiEnrichment = res.data;
              aiEnrichment.sig = sig;
              if (res.data.edgeGeo) {
                lastEdgeGeo = res.data.edgeGeo;
                updateTzNote();
              }
              if (estEnrichStatusEl) estEnrichStatusEl.hidden = false;
            }
          })
          .catch(function () { /* deterministic fallback already rendered */ })
          .finally(function () {
            if (timeoutId) clearTimeout(timeoutId);
            if (seq !== aiQuoteRequestSeq) return;
            aiInsightPending = false;
            if (currentStep === 4 || currentStep === 5) renderReceiptView();
          });
      }

      if (scopeFixMultiPageBtn) {
        scopeFixMultiPageBtn.addEventListener('click', function () {
          var multiRadio = aiQuoteModal.querySelector('input[name="aiStructure"][value="' + MULTI_PAGE_STRUCTURE_VALUE + '"]')
            || aiQuoteModal.querySelector('input[name="aiStructure"]:not([value^="One-page"])');
          if (multiRadio) {
            multiRadio.checked = true;
            multiRadio.dispatchEvent(new Event('change', { bubbles: true }));
          }
          requestAiScopeReview();
          if (openProposalBtn) openProposalBtn.focus({ preventScroll: true });
        });
      }

      if (step3NextBtn) {
        step3NextBtn.addEventListener('click', function () {
          syncInsightDetails(reasoningDetailsEl);
          showAiStep(4);
          requestAiScopeReview();
        });
      }

      if (copySummaryBtn) {
        copySummaryBtn.addEventListener('click', function () {
          var sel = collectSelections();
          var rec = calculateReceipt(sel);
          var addOnList = rec.lines.slice(1).map(function (ln) { return ln.label + ' (' + ln.amount + ')'; }).join(', ') || 'None';
          var summary5 = [
            'Noel Ayala Web Services — Preliminary Estimate',
            'Plan: ' + rec.pkgName + ' (' + sel.businessType + ', ' + pagesLabel(sel.extraPages) + ')',
            'Add-Ons: ' + addOnList,
            'Total: ' + rec.totalStr + ' | Care: ' + rec.careLabel,
            'Link: https://noelayala.dev/'
          ].join('\n');
          var markCopied = function () {
            copySummaryBtn.classList.add('is-copied');
            if (copySummaryLabel) copySummaryLabel.textContent = 'Copied!';
            setTimeout(function () {
              copySummaryBtn.classList.remove('is-copied');
              if (copySummaryLabel) copySummaryLabel.textContent = 'Copy Summary';
            }, 2200);
          };
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(summary5).then(markCopied).catch(function () {});
          } else {
            var ta = document.createElement('textarea');
            ta.value = summary5;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); markCopied(); } catch (e) {}
            document.body.removeChild(ta);
          }
        });
      }

      // Step 5 Submit -> POST /book with full itemized receipt + Column J aiNotes
      if (step5Form) {
        step5Form.addEventListener('submit', function (e) {
          e.preventDefault();
          setErr(step5Err, '');

          var nameVal = bookName ? bookName.value.trim() : '';
          var phoneVal = bookPhone ? bookPhone.value.trim() : '';
          var emailVal = bookEmail ? bookEmail.value.trim() : '';
          var windowVal = bookWindow ? bookWindow.value.trim() : '';

          if (!nameVal || (!phoneVal && !emailVal)) {
            setErr(step5Err, 'Please enter your name and at least a phone number or email.');
            if (!nameVal && bookName) bookName.focus({ preventScroll: true });
            else if (bookPhone) bookPhone.focus({ preventScroll: true });
            return;
          }

          if (bookBtn) bookBtn.disabled = true;
          if (step5BackBtn) step5BackBtn.disabled = true;
          if (bookBtnLabel) bookBtnLabel.textContent = 'Sending Proposal Request...';
          if (bookThinkingPanel) bookThinkingPanel.hidden = false;

          var data = renderReceiptView();
          var sel = data.sel;
          var rec = data.rec;

          var summaryParts = [
            'Plan: ' + rec.pkgName,
            'Business: ' + sel.businessType,
            'Structure: ' + sel.structure,
            'Pages: ' + sel.extraPages
          ];
          if (sel.goals.length) summaryParts.push('Goals: ' + sel.goals.join(', '));
          if (sel.url) summaryParts.push('URL: ' + sel.url);
          if (sel.context) summaryParts.push('Context: ' + sel.context);

          var lineSummary = rec.lines.map(function (ln) {
            return '• ' + ln.label + ': ' + ln.amount;
          }).join('\n');
          var paySummary = rec.paymentRows.map(function (pr) {
            return pr.label + ': ' + pr.value;
          }).join(' | ');

          var grandTotalStr = rec.pkgName === 'Custom Enterprise Scope'
            ? rec.totalStr + ' (Custom Enterprise Scope)'
            : sel.plan === 'option-b'
            ? rec.totalStr + ' setup + $79 \u2013 $99/mo'
            : sel.plan === 'option-a'
            ? rec.totalStr + ' one-time (+ $49/mo Care Plan)'
            : rec.totalStr + ' one-time (' + rec.careLabel + ')';

          var emailSummaryLines = [
            'Plan: ' + rec.pkgName,
            'Business: ' + sel.businessType + ' | ' + sel.structure + ' (' + sel.extraPages + ')',
            '--- Itemized Receipt ---',
            lineSummary,
            'Grand Total: ' + grandTotalStr
          ];
          if (sel.goals.length) emailSummaryLines.push('Goals: ' + sel.goals.join(', '));
          if (sel.url) emailSummaryLines.push('URL: ' + sel.url);
          if (sel.context) emailSummaryLines.push('Context: ' + sel.context);

          var aiNotesParts = [
            'Package: ' + rec.pkgName,
            'Grand Total: ' + grandTotalStr,
            'Itemized: ' + rec.lines.map(function (ln) { return ln.label + ' (' + ln.amount + ')'; }).join(' | '),
            'Payments: ' + paySummary,
            'Care Plan: ' + rec.careLabel,
            'Design: ' + sel.design,
            'Branding/Content: ' + sel.readiness
          ];
          if (sel.extraFeats.length) aiNotesParts.push('Features: ' + sel.extraFeats.join(', '));
          if (aiEnrichment && Array.isArray(aiEnrichment.summaryBullets) && aiEnrichment.summaryBullets.length) {
            aiNotesParts.push('AI Notes: ' + aiEnrichment.summaryBullets.join(' | '));
          }
          aiNotesParts.push('AI Scope Catcher (' + lastAiInsight.source + '): ' + (lastAiInsight.alerts.length ? lastAiInsight.alerts.join(' | ') : 'No contradictions flagged'));
          aiNotesParts.push('How the AI Scoped This: ' + lastAiInsight.trace.join(' | '));

          var browserTz = '';
          try { browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (tzErr) {}
          var bookPayload = {
            name: nameVal,
            phone: phoneVal,
            email: emailVal,
            zip: buildLocationWithTimezone(),
            clientTimezone: browserTz,
            summary: emailSummaryLines.join('\n'),
            estimateRange: rec.totalStr + ' (' + rec.careLabel + ')',
            grandTotal: grandTotalStr,
            preferredWindow: formatPreferredWindowWithPht(windowVal),
            aiNotes: aiNotesParts.join(' || ')
          };

          setModalDispatching(aiQuoteModal, true, {
            title: 'Sending your proposal request...',
            subtitle: "Please don't refresh or close this window \u2014 this only takes a few seconds."
          });

          fetch(AI_API_BASE + '/book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(bookPayload)
          })
            .then(function (resp) {
              return resp.json().catch(function () { return {}; }).then(function (json) {
                return { ok: resp.ok, data: json };
              });
            })
            .then(function (res) {
              if (!res.ok || !res.data || !res.data.ok) {
                setErr(step5Err, (res.data && res.data.error) || 'Could not submit proposal request right now. Please try again.');
                return;
              }
              if (leadIdEl) {
                leadIdEl.textContent = res.data.leadId ? 'Reference: ' + res.data.leadId : '';
              }
              step5Form.reset();
              showAiStep(6);
              if (doneBtn) doneBtn.focus({ preventScroll: true });
            })
            .catch(function () {
              setErr(step5Err, 'Connection issue while sending request. Please try again or email support@noelayala.dev.');
            })
            .finally(function () {
              setModalDispatching(aiQuoteModal, false);
              if (bookThinkingPanel) bookThinkingPanel.hidden = true;
              if (bookBtn) bookBtn.disabled = false;
              if (step5BackBtn) step5BackBtn.disabled = false;
              if (bookBtnLabel) bookBtnLabel.textContent = 'Send Formal Proposal Request \u2192';
            });
        });
      }

      window.__openAgencyQuotePrefilled = function (triggerEl, prefillText) {
        openAiQuoteModal(triggerEl, '', prefillText);
      };
      window.__syncFloatingModalState = syncFloatingModalState;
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
        if (typeof window.__syncFloatingModalState === 'function') window.__syncFloatingModalState();
        if (sjTriggerEl && typeof sjTriggerEl.focus === 'function') sjTriggerEl.focus();
      }

      if (sjCloseBtn) sjCloseBtn.addEventListener('click', closeSjModal);
      if (sjSuccessCloseBtn) sjSuccessCloseBtn.addEventListener('click', closeSjModal);
      if (sjSuccessConvertBtn) {
        sjSuccessConvertBtn.addEventListener('click', function () {
          closeSjModal();
          if (typeof window.__openAgencyQuotePrefilled === 'function') {
            window.__openAgencyQuotePrefilled(
              sjTriggerEl,
              "I just tested SJ's Guided Mobile Notary AI Quote Assistant and want a custom AI Quote Engine built for my own business website."
            );
          }
        });
      }

      sjModal.addEventListener('cancel', function (e) { e.preventDefault(); });

      window.__openSjNotaryGuidedModal = function (trigger) {
        sjTriggerEl = trigger || document.activeElement;
        fetchDemoBasesOnce(true);
        resetSjState();
        renderSjView(1);
        if (typeof sjModal.showModal === 'function') sjModal.showModal();
        else sjModal.setAttribute('open', '');
        if (typeof window.__syncFloatingModalState === 'function') window.__syncFloatingModalState();
        if (sjCloseBtn) sjCloseBtn.focus();
      };
    }

    // -----------------------------------------------------------------------
    // Dedicated 5-Step Guided Cleaning Assistant (#manyMenGuidedModal)
    // Crisp White & Safety Orange Wizard + Separated Pricing Engine
    // -----------------------------------------------------------------------
    var mmModal = document.getElementById('manyMenGuidedModal');
    if (mmModal) {
      var MM_API_BASE = 'https://api.noelayala.dev';

      var MANY_MEN_PRICING_CONFIG = {
        serviceBaseRates: {
          'Home Cleaning': 140,
          'Apartment Cleaning': 120,
          'Move-In / Move-Out Cleaning': 260,
          'Custom Cleaning': 175
        },
        spaceSizeAdders: {
          'Under 1,000 sq ft': 0,
          '1,000 - 2,000 sq ft': 45,
          '2,001 - 3,000 sq ft': 95,
          'Over 3,000 sq ft': 155
        },
        bedroomAdders: {
          'Studio': 0,
          '1': 10,
          '2': 25,
          '3': 45,
          '4+': 70
        },
        extraBathFee: 25,
        bathroomCounts: { '1': 1, '2': 2, '3': 3, '4+': 4 },
        conditionAdders: {
          'Regular': 0,
          'Heavier Cleaning': 50,
          'Move-In / Move-Out': 75
        },
        commercialAdder: 35,
        metroAtlantaPrefixes: ['300', '301', '302', '303', '311']
      };

      function extractZip5(str) {
        var m = String(str || '').match(/\b(\d{5})\b/);
        return m ? m[1] : '';
      }

      function calculateManyMenQuote(state) {
        var cfg = MANY_MEN_PRICING_CONFIG;
        var liveBaseRates = {
          'Home Cleaning': findLiveItemPrice('many-men', /home cleaning/i, cfg.serviceBaseRates['Home Cleaning']),
          'Apartment Cleaning': findLiveItemPrice('many-men', /apartment\s*\/?\s*condo/i, cfg.serviceBaseRates['Apartment Cleaning']),
          'Deep Cleaning': findLiveItemPrice('many-men', /deep cleaning/i, 220),
          'Move-In / Move-Out Cleaning': findLiveItemPrice('many-men', /move-in\s*\/?\s*move-out/i, cfg.serviceBaseRates['Move-In / Move-Out Cleaning']),
          'Custom Cleaning': findLiveItemPrice('many-men', /custom\s*\/?\s*commercial/i, cfg.serviceBaseRates['Custom Cleaning'])
        };
        var liveExtraBed = findLiveItemPrice('many-men', /extra bedroom/i, 25);
        var liveExtraBath = findLiveItemPrice('many-men', /extra bathroom/i, cfg.extraBathFee);
        var liveHeavier = findLiveItemPrice('many-men', /heavier cleaning|pet hair/i, cfg.conditionAdders['Heavier Cleaning']);
        var liveTravelLocal = findLiveItemPrice('many-men', /metro atlanta local travel/i, 0);
        var liveTravelExt = findLiveItemPrice('many-men', /extended metro travel/i, 25);
        var liveTravelOuter = findLiveItemPrice('many-men', /outer-metro travel/i, 45);

        var baseCleaning = liveBaseRates[state.serviceType] != null ? liveBaseRates[state.serviceType] : liveBaseRates['Home Cleaning'];
        var bedAdder = DEMO_BASES_CACHE['many-men'] && DEMO_BASES_CACHE['many-men'].synced
          ? (state.bedrooms === '3' ? liveExtraBed : state.bedrooms === '4+' ? liveExtraBed * 2 : 0)
          : (cfg.bedroomAdders[state.bedrooms] || 0);
        var sizeAdj = (cfg.spaceSizeAdders[state.spaceSize] || 0) +
          bedAdder +
          (state.spaceType === 'Commercial' ? cfg.commercialAdder : 0);
        var bathCount = cfg.bathroomCounts[state.bathrooms] || 1;
        var extraBaths = Math.max(0, bathCount - 2) * liveExtraBath;
        var liveConditionAdders = {
          'Regular': 0,
          'Heavier Cleaning': liveHeavier,
          'Move-In / Move-Out': cfg.conditionAdders['Move-In / Move-Out']
        };
        var conditionAdder = state.serviceType === 'Move-In / Move-Out Cleaning' && state.condition === 'Move-In / Move-Out'
          ? 0
          : (liveConditionAdders[state.condition] || 0);
        var extrasTotal = extraBaths + conditionAdder;

        var mmBase = DEMO_BASES_CACHE['many-men'];
        var zip5 = extractZip5(state.location);
        var distanceKm = typeof state.distanceKm === 'number' && isFinite(state.distanceKm)
          ? state.distanceKm
          : (zip5 && COMMON_ZIP_COORDS[zip5]
            ? estimateDrivingKm(mmBase.lat, mmBase.lng, COMMON_ZIP_COORDS[zip5][0], COMMON_ZIP_COORDS[zip5][1])
            : null);
        var isOutOfArea = distanceKm !== null
          ? distanceKm > 65
          : Boolean(zip5 && cfg.metroAtlantaPrefixes.indexOf(zip5.slice(0, 3)) === -1);
        var travelFee = isOutOfArea
          ? null
          : distanceKm !== null
          ? (distanceKm <= 25 ? liveTravelLocal : distanceKm <= 45 ? liveTravelExt : liveTravelOuter)
          : liveTravelLocal;
        var travelTierLabel = isOutOfArea
          ? (distanceKm !== null ? distanceKm.toFixed(1) + ' km (>65 km manual quote)' : 'Outside Metro Atlanta')
          : distanceKm !== null
          ? (distanceKm <= 25 ? distanceKm.toFixed(1) + ' km (0\u201325 km $' + liveTravelLocal + ')' : distanceKm <= 45 ? distanceKm.toFixed(1) + ' km (25.1\u201345 km +$' + liveTravelExt + ')' : distanceKm.toFixed(1) + ' km (45.1\u201365 km +$' + liveTravelOuter + ')')
          : 'Metro Atlanta included';

        var subtotal = baseCleaning + sizeAdj + extrasTotal;
        var total = isOutOfArea ? subtotal : subtotal + travelFee;
        var formattedTotal = isOutOfArea
          ? '$' + subtotal.toFixed(2) + ' + Travel Fee (TBD)'
          : '$' + total.toFixed(2);

        var reviewReasons = [];
        if (isOutOfArea) {
          reviewReasons.push(
            (distanceKm !== null ? distanceKm.toFixed(1) + ' km from ' + mmBase.baseLocation + ' (>65 km radius)' : 'ZIP ' + zip5) +
            ' is outside our standard Metro Atlanta radius \u2014 travel fee requires a manual quote.'
          );
        }
        if (state.spaceSize === 'Over 3,000 sq ft' || state.bedrooms === '4+') {
          reviewReasons.push('Larger space selected \u2014 our team will confirm final crew size and scope before arrival.');
        }

        var fallbackTips = [
          'Our team arrives with full cleaning supplies; clearing loose countertop items helps maximize detail time.',
          'Please share any gate codes, parking notes, or pet details when our coordinator confirms your slot.'
        ];
        if (state.serviceType === 'Move-In / Move-Out Cleaning' || state.condition === 'Move-In / Move-Out') {
          fallbackTips.push('Move-in/move-out cleanings work best when the property is empty with water and power on.');
        }

        return {
          baseCleaning: baseCleaning,
          sizeAdj: sizeAdj,
          extrasTotal: extrasTotal,
          travelFee: travelFee,
          isOutOfArea: isOutOfArea,
          distanceKm: distanceKm,
          baseLocation: mmBase.baseLocation,
          travelTierLabel: travelTierLabel,
          zip5: zip5,
          subtotal: subtotal,
          total: total,
          formattedTotal: formattedTotal,
          reviewReasons: reviewReasons,
          fallbackTips: fallbackTips
        };
      }

      var mmState = {
        step: 1,
        maxStepReached: 1,
        serviceType: '',
        spaceType: '',
        spaceSize: '',
        bedrooms: '',
        bathrooms: '',
        condition: '',
        notes: '',
        location: '',
        dateVal: '',
        timeOption: '',
        name: '',
        phone: '',
        email: '',
        quote: null,
        aiNotes: []
      };

      var mmTriggerEl = null;
      var mmCloseBtn = document.getElementById('closeMmGuidedBtn');
      var mmSubEl = document.getElementById('mmGuidedSub');
      var mmStepperWrap = document.getElementById('mmStepperWrap');
      var mmStepPill = document.getElementById('mmStepPill');
      var mmNav = document.getElementById('mmGuidedNav');
      var mmBackBtn = document.getElementById('mmBackBtn');
      var mmNextBtn = document.getElementById('mmNextBtn');
      var mmStepErr = document.getElementById('mmStepError');
      var mmNotesInput = document.getElementById('mmNotesInput');
      var mmLocationInput = document.getElementById('mmLocationInput');
      var mmSampleZipBtn = document.getElementById('mmSampleZipBtn');
      var mmDateInput = document.getElementById('mmDateInput');
      var mmContactName = document.getElementById('mmContactName');
      var mmContactPhone = document.getElementById('mmContactPhone');
      var mmContactEmail = document.getElementById('mmContactEmail');
      var mmThinkingPanel = document.getElementById('mmGuidedThinkingPanel');
      var mmSummaryList = document.getElementById('mmSummaryList');
      var mmFeeBase = document.getElementById('mmFeeBase');
      var mmFeeSize = document.getElementById('mmFeeSize');
      var mmFeeExtras = document.getElementById('mmFeeExtras');
      var mmFeeTravel = document.getElementById('mmFeeTravel');
      var mmFeeTotal = document.getElementById('mmFeeTotal');
      var mmReviewNote = document.getElementById('mmReviewNote');
      var mmCoordWrap = document.getElementById('mmCoordWrap');
      var mmCoordinatorNotes = document.getElementById('mmCoordinatorNotes');
      var mmQuoteActionErr = document.getElementById('mmQuoteActionErr');
      var mmBookThinking = document.getElementById('mmBookThinking');
      var mmQuoteBackBtn = document.getElementById('mmQuoteBackBtn');
      var mmRequestCleanBtn = document.getElementById('mmRequestCleanBtn');
      var mmStepSuccess = document.getElementById('mmStepSuccess');
      var mmSuccessLeadId = document.getElementById('mmSuccessLeadId');
      var mmSuccessCloseBtn = document.getElementById('mmSuccessCloseBtn');
      var mmSuccessConvertBtn = document.getElementById('mmSuccessConvertBtn');

      if (mmDateInput) {
        mmDateInput.min = new Date().toISOString().split('T')[0];
      }
      var mmUseGpsBtn = document.getElementById('mmUseGpsBtn');
      var mmFindOnMapBtn = document.getElementById('mmFindOnMapBtn');
      var mmMapCtrl = createDemoMapController({
        clientId: 'many-men',
        accentColor: '#F28C28',
        containerEl: document.getElementById('mmLocationMap'),
        baseNameEl: document.getElementById('mmDistanceBaseName'),
        kmEl: document.getElementById('mmDistanceKm'),
        pillEl: document.getElementById('mmDistanceTierPill'),
        statusEl: document.getElementById('mmMapStatus'),
        gpsBtn: mmUseGpsBtn,
        findBtn: mmFindOnMapBtn,
        emptyHint: 'Tap map, drag pin, or enter address/ZIP for km distance',
        defaultPill: '0\u201325 km: $0.00',
        describeTier: function (km) {
          var loc = findLiveItemPrice('many-men', /metro atlanta local travel/i, 0);
          var ext = findLiveItemPrice('many-men', /extended metro travel/i, 25);
          var out = findLiveItemPrice('many-men', /outer-metro travel/i, 45);
          if (km <= 25) return { label: '$' + loc.toFixed(2) + ' Included (0\u201325 km)', isManual: false };
          if (km <= 45) return { label: '+$' + ext.toFixed(2) + ' (25.1\u201345 km)', isManual: false };
          if (km <= 65) return { label: '+$' + out.toFixed(2) + ' (45.1\u201365 km)', isManual: false };
          return { label: '>65 km: Manual Quote', isManual: true };
        },
        getPin: function () {
          return mmState.pinLat != null ? { lat: mmState.pinLat, lng: mmState.pinLng } : null;
        },
        onPinChange: function (lat, lng, km) {
          mmState.pinLat = lat;
          mmState.pinLng = lng;
          mmState.distanceKm = km;
          setMmErr(mmStepErr, '');
        },
        onGpsPinned: function (lat, lng) {
          if (mmLocationInput && !mmLocationInput.value.trim()) {
            mmLocationInput.value = 'Pinned GPS (' + lat.toFixed(4) + ', ' + lng.toFixed(4) + ')';
            mmState.location = mmLocationInput.value;
          }
        }
      });

      if (mmUseGpsBtn) mmUseGpsBtn.addEventListener('click', function () { mmMapCtrl.useGps(); });
      if (mmFindOnMapBtn) {
        mmFindOnMapBtn.addEventListener('click', function () {
          mmMapCtrl.locateQuery(mmLocationInput ? mmLocationInput.value : '');
        });
      }
      if (mmSampleZipBtn && mmLocationInput) {
        mmSampleZipBtn.addEventListener('click', function () {
          mmLocationInput.value = '30301';
          mmState.location = '30301';
          setMmErr(mmStepErr, '');
          mmMapCtrl.locateQuery('30301');
        });
      }

      function setMmErr(el, msg) {
        if (!el) return;
        if (!msg) { el.textContent = ''; el.hidden = true; }
        else { el.textContent = msg; el.hidden = false; }
      }

      function formatNiceDate(isoDate) {
        if (!isoDate) return 'Flexible';
        var parts = isoDate.split('-');
        if (parts.length !== 3) return isoDate;
        var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        if (isNaN(dt.getTime())) return isoDate;
        try {
          return new Intl.DateTimeFormat('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          }).format(dt);
        } catch (e) {
          return isoDate;
        }
      }

      function updateMmStepper(stepNum) {
        mmModal.querySelectorAll('[data-mm-node]').forEach(function (li) {
          var n = Number(li.getAttribute('data-mm-node'));
          li.classList.toggle('is-completed', n < stepNum);
          li.classList.toggle('is-active', n === stepNum);
        });
        if (mmStepPill) mmStepPill.hidden = true;
      }

      function renderMmView(view) {
        setMmErr(mmStepErr, '');
        setMmErr(mmQuoteActionErr, '');
        for (var i = 1; i <= 5; i++) {
          var sec = document.getElementById('mmStep' + i);
          if (sec) sec.hidden = view !== i;
        }
        if (mmStepSuccess) mmStepSuccess.hidden = view !== 'success';

        var isStep = typeof view === 'number';
        if (mmStepperWrap) mmStepperWrap.hidden = !isStep;
        if (mmNav) {
          mmNav.hidden = !(isStep && view < 5);
          mmNav.classList.toggle('is-step1', view === 1);
        }
        if (mmSubEl) {
          mmSubEl.textContent = view === 5
            ? "Here's your estimated cleaning quote based on your answers."
            : 'Answer a few quick questions about your cleaning needs.';
        }

        if (isStep) {
          mmState.step = view;
          if (view > mmState.maxStepReached) mmState.maxStepReached = view;
          updateMmStepper(view);
          if (mmBackBtn) mmBackBtn.hidden = view === 1;
          if (mmNextBtn) mmNextBtn.textContent = 'Continue \u2192';
          if (view === 4) mmMapCtrl.ensureInit();
        }
        var mmBody = mmModal.querySelector('.mm-guided-body');
        if (mmBody) mmBody.scrollTop = 0;
        mmModal.scrollTop = 0;
      }

      function resetMmState() {
        mmState.step = 1;
        mmState.maxStepReached = 1;
        mmState.serviceType = '';
        mmState.spaceType = '';
        mmState.spaceSize = '';
        mmState.bedrooms = '';
        mmState.bathrooms = '';
        mmState.condition = '';
        mmState.notes = '';
        mmState.location = '';
        mmState.pinLat = null;
        mmState.pinLng = null;
        mmState.distanceKm = null;
        if (mmMapCtrl) mmMapCtrl.reset();
        mmState.dateVal = '';
        mmState.timeOption = '';
        mmState.name = '';
        mmState.phone = '';
        mmState.email = '';
        mmState.quote = null;
        mmState.aiNotes = [];
        mmModal.querySelectorAll('.mm-opt-card').forEach(function (c) {
          c.classList.remove('is-selected');
          c.setAttribute('aria-pressed', 'false');
        });
        if (mmNotesInput) mmNotesInput.value = '';
        if (mmLocationInput) mmLocationInput.value = '';
        if (mmDateInput) mmDateInput.value = '';
        if (mmContactName) mmContactName.value = '';
        if (mmContactPhone) mmContactPhone.value = '';
        if (mmContactEmail) mmContactEmail.value = '';
      }

      mmModal.querySelectorAll('[data-mm-jump]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = Number(btn.getAttribute('data-mm-jump'));
          if (target < mmState.step) {
            renderMmView(target);
          }
        });
      });

      mmModal.querySelectorAll('[data-mm-single]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var field = btn.getAttribute('data-mm-single');
          var val = btn.getAttribute('data-value') || '';
          mmState[field] = val;
          mmModal.querySelectorAll('[data-mm-single="' + field + '"]').forEach(function (sib) {
            var active = sib === btn;
            sib.classList.toggle('is-selected', active);
            sib.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          setMmErr(mmStepErr, '');
        });
      });

      function validateMmStep(step) {
        if (step === 1 && !mmState.serviceType) return 'Please select a cleaning service to get started.';
        if (step === 2 && (!mmState.spaceType || !mmState.spaceSize)) return 'Please select both your space type and approximate size.';
        if (step === 3) {
          mmState.notes = mmNotesInput ? mmNotesInput.value.trim() : '';
          if (!mmState.bedrooms || !mmState.bathrooms || !mmState.condition) {
            return 'Please select bedrooms, bathrooms, and current condition.';
          }
        }
        if (step === 4) {
          mmState.location = mmLocationInput ? mmLocationInput.value.trim() : '';
          mmState.dateVal = mmDateInput ? mmDateInput.value.trim() : '';
          mmState.name = mmContactName ? mmContactName.value.trim() : '';
          mmState.phone = mmContactPhone ? mmContactPhone.value.trim() : '';
          mmState.email = mmContactEmail ? mmContactEmail.value.trim() : '';
          if (!mmState.location && mmState.pinLat != null) {
            mmState.location = 'Pinned location (' + (mmState.distanceKm != null ? mmState.distanceKm.toFixed(1) + ' km' : 'map pin') + ')';
            if (mmLocationInput) mmLocationInput.value = mmState.location;
          }
          if (!mmState.location) return 'Please enter your cleaning address/ZIP or drop a pin on the map.';
          if (!mmState.dateVal) return 'Please pick your preferred cleaning date.';
          if (!mmState.timeOption) return 'Please select a preferred time window.';
          if (!mmState.name) return 'Please enter your full name.';
          if (!mmState.phone) return 'Please enter your phone number so our team can confirm.';
        }
        return '';
      }

      function buildMmStructuredPrompt(quote) {
        return [
          'Guided Cleaning Intake (Many Men Services — Metro Atlanta):',
          '- Service: ' + mmState.serviceType + ' | Space: ' + mmState.spaceType + ' (' + mmState.spaceSize + ')',
          '- Bedrooms: ' + mmState.bedrooms + ' | Bathrooms: ' + mmState.bathrooms + ' | Condition: ' + mmState.condition,
          '- Location: ' + mmState.location + (quote.distanceKm !== null ? ' (' + quote.distanceKm.toFixed(1) + ' km from ' + quote.baseLocation + ')' : '') + ' | Date: ' + formatNiceDate(mmState.dateVal) + ' | Time: ' + mmState.timeOption,
          '- Travel Tier: ' + quote.travelTierLabel,
          mmState.notes ? '- Special Requests: ' + mmState.notes : '',
          '- Deterministic Cleaning Quote: Base $' + quote.baseCleaning.toFixed(2) +
            ', Size Adj $' + quote.sizeAdj.toFixed(2) +
            ', Extras $' + quote.extrasTotal.toFixed(2) +
            ', Travel ' + (quote.isOutOfArea ? 'Manual Quote (Outside Metro Atlanta)' : '$0.00') +
            ', Estimated Total ' + quote.formattedTotal,
          '- Coordinator Instruction: Summarize practical preparation tips only in summaryBullets; do NOT repeat raw dollar numbers.'
        ].filter(Boolean).join('\n');
      }

      var mmScopeCatcherCard = document.getElementById('mmScopeCatcherCard');
      var mmScopeCatcherList = document.getElementById('mmScopeCatcherList');
      var mmScopeFixHeavyBtn = document.getElementById('mmScopeFixHeavyBtn');
      var mmReasoningDetails = document.getElementById('mmReasoningDetails');
      var mmReasoningTraceList = document.getElementById('mmReasoningTraceList');
      var mmInsightStatus = document.getElementById('mmInsightStatus');
      var mmRequestSeq = 0;
      var mmInsightPending = false;
      var mmLastInsight = { alerts: [], trace: [], source: 'Instant Prep Check' };

      function buildMmScopeCatcherAlerts(state, quote) {
        var alerts = [];
        var deepKw = /\b(oven|fridge|refrigerator|baseboard|cabinet|grout|pet hair|window|deep|heavy|buildup|grease|blinds|post.?construction|hoarder)\b/i;
        var needsHeavyFix = state.condition === 'Regular' && deepKw.test(state.notes || '');
        if (needsHeavyFix) {
          alerts.push('**Deep-Clean Request:** Notes mention detail work; upgrade condition to Heavier Cleaning.');
        }
        if (state.condition === 'Heavier Cleaning') {
          alerts.push('**Heavy Detail Prep:** Extra crew time allotted; clear floors and note pet-hair zones.');
        }
        if (state.condition === 'Move-In / Move-Out' || state.serviceType === 'Move-In / Move-Out Cleaning') {
          alerts.push('**Move-Out Ready:** Ensure space is empty with power, water, and appliance access.');
        }
        if (state.spaceSize === 'Over 3,000 sq ft' || state.bedrooms === '4+') {
          alerts.push('**Large Property:** 3,000+ sq ft or 4+ bedrooms; crew count confirmed before arrival.');
        }
        if (quote.isOutOfArea) {
          alerts.push(
            quote.distanceKm !== null
              ? '**Travel Radius:** ' + quote.distanceKm.toFixed(1) + ' km from ' + quote.baseLocation + ' (>65 km); travel quoted manually.'
              : '**Travel Zone:** ZIP ' + quote.zip5 + ' is outside Metro Atlanta; travel quoted manually.'
          );
        }
        return { alerts: alerts.slice(0, 3), needsHeavyFix: needsHeavyFix };
      }

      function buildMmReasoningTrace(state, quote) {
        var trace = [
          '**Base Service:** ' + state.serviceType + ' starts at $' + quote.baseCleaning.toFixed(2) + '.',
          '**Space & Size:** ' + state.spaceType + ' (' + state.spaceSize + ', ' + state.bedrooms + ' bed) adds $' + quote.sizeAdj.toFixed(2) + '.',
          '**Baths & Condition:** ' + state.bathrooms + ' bath + ' + state.condition + ' condition adds $' + quote.extrasTotal.toFixed(2) + '.',
          quote.isOutOfArea
            ? '**Travel Distance:** ' + (quote.distanceKm !== null ? quote.distanceKm.toFixed(1) + ' km (>65 km)' : 'Outside Metro Atlanta') + '; total ' + quote.formattedTotal + '.'
            : '**Travel Distance:** $' + quote.travelFee.toFixed(2) + ' (' + quote.travelTierLabel + ' from ' + quote.baseLocation + '); total ' + quote.formattedTotal + '.'
        ];
        return trace.slice(0, 5);
      }

      function renderMmInsightCards(quote, liveData) {
        var det = buildMmScopeCatcherAlerts(mmState, quote);
        var detTrace = buildMmReasoningTrace(mmState, quote);
        var liveAlerts = liveData && Array.isArray(liveData.scopeAlerts) ? liveData.scopeAlerts.slice(0, 3) : [];
        var liveTrace = liveData && Array.isArray(liveData.reasoningTrace) ? liveData.reasoningTrace.slice(0, 5) : [];
        var alerts = det.alerts.length === 0 ? [] : (liveAlerts.length > 0 ? liveAlerts : det.alerts);
        var trace = liveTrace.length >= 3 ? liveTrace : detTrace;
        var source = liveData && (alerts === liveAlerts || trace === liveTrace) ? 'Live AI Coordinator' : 'Instant Prep Check';

        fillScannableInsightList(mmScopeCatcherList, alerts);
        fillScannableInsightList(mmReasoningTraceList, trace);
        if (mmScopeCatcherCard) mmScopeCatcherCard.hidden = alerts.length === 0;
        if (mmScopeFixHeavyBtn) mmScopeFixHeavyBtn.hidden = !det.needsHeavyFix;
        if (mmInsightStatus) {
          mmInsightStatus.textContent = mmInsightPending
            ? 'AI coordinator is verifying scope & prep\u2026'
            : source === 'Live AI Coordinator'
            ? 'Reviewed live by the AI cleaning coordinator.'
            : 'Instant Metro Atlanta scope check based on your selections.';
        }
        mmLastInsight = { alerts: stripMdBold(alerts), trace: stripMdBold(trace), source: source };
      }

      function requestMmAiReview(quote) {
        var seq = ++mmRequestSeq;
        mmInsightPending = true;
        renderMmInsightCards(quote, null);

        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 18000) : null;

        fetch(MM_API_BASE + '/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            clientId: 'many-men',
            prompt: buildMmStructuredPrompt(quote),
            zip: quote.zip5 || mmState.location
          }),
          signal: controller ? controller.signal : undefined
        })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (data) {
            if (seq !== mmRequestSeq) return;
            mmInsightPending = false;
            if (data && data.ok) {
              mmState.aiNotes = Array.isArray(data.summaryBullets) && data.summaryBullets.length ? data.summaryBullets : quote.fallbackTips;
              renderMmInsightCards(quote, data);
            } else {
              mmState.aiNotes = quote.fallbackTips;
              renderMmInsightCards(quote, null);
            }
          })
          .catch(function () {
            if (seq !== mmRequestSeq) return;
            mmInsightPending = false;
            mmState.aiNotes = quote.fallbackTips;
            renderMmInsightCards(quote, null);
          })
          .finally(function () {
            if (timer) clearTimeout(timer);
          });
      }

      function renderMmQuoteScreen(quote, liveData) {
        if (mmSummaryList) {
          var rows = [
            ['Service', mmState.serviceType],
            ['Space Type', mmState.spaceType],
            ['Space Size', mmState.spaceSize],
            ['Bedrooms', mmState.bedrooms],
            ['Bathrooms', mmState.bathrooms],
            ['Condition', mmState.condition],
            ['Location', mmState.location],
            ['Preferred Date', formatNiceDate(mmState.dateVal)],
            ['Preferred Time', mmState.timeOption]
          ];
          mmSummaryList.innerHTML = '';
          rows.forEach(function (pair) {
            var wrap = document.createElement('div');
            wrap.className = 'mm-summary-row';
            var dt = document.createElement('dt');
            dt.textContent = pair[0];
            var dd = document.createElement('dd');
            dd.textContent = pair[1];
            wrap.appendChild(dt);
            wrap.appendChild(dd);
            mmSummaryList.appendChild(wrap);
          });
        }

        if (mmFeeBase) mmFeeBase.textContent = '$' + quote.baseCleaning.toFixed(2);
        if (mmFeeSize) mmFeeSize.textContent = '$' + quote.sizeAdj.toFixed(2);
        if (mmFeeExtras) mmFeeExtras.textContent = '$' + quote.extrasTotal.toFixed(2);
        if (mmFeeTravel) {
          mmFeeTravel.textContent = quote.isOutOfArea
            ? 'Manual Quote (' + (quote.distanceKm !== null ? quote.distanceKm.toFixed(1) + ' km — >65 km' : 'Outside Metro Atlanta') + ')'
            : '$' + quote.travelFee.toFixed(2) + (quote.distanceKm !== null ? ' (' + quote.distanceKm.toFixed(1) + ' km)' : ' (Included)');
        }
        if (mmFeeTotal) mmFeeTotal.textContent = quote.formattedTotal;

        if (mmReviewNote) {
          if (quote.reviewReasons && quote.reviewReasons.length) {
            mmReviewNote.innerHTML = '';
            quote.reviewReasons.forEach(function (msg) {
              var p = document.createElement('p');
              p.textContent = msg;
              mmReviewNote.appendChild(p);
            });
            mmReviewNote.hidden = false;
          } else {
            mmReviewNote.hidden = true;
          }
        }

        var mmSyncPill = document.getElementById('mmSheetSyncPill');
        if (mmSyncPill) mmSyncPill.hidden = !Boolean(DEMO_BASES_CACHE['many-men'] && DEMO_BASES_CACHE['many-men'].synced);
        renderMmInsightCards(quote, liveData || null);
        renderMmView(5);
      }

      if (mmScopeFixHeavyBtn) {
        mmScopeFixHeavyBtn.addEventListener('click', function () {
          mmState.condition = 'Heavier Cleaning';
          mmModal.querySelectorAll('[data-mm-single="condition"]').forEach(function (btn) {
            var match = btn.getAttribute('data-value') === 'Heavier Cleaning';
            btn.classList.toggle('is-selected', match);
            btn.setAttribute('aria-pressed', match ? 'true' : 'false');
          });
          var quote = calculateManyMenQuote(mmState);
          mmState.quote = quote;
          renderMmQuoteScreen(quote, null);
          requestMmAiReview(quote);
        });
      }

      if (mmBackBtn) {
        mmBackBtn.addEventListener('click', function () {
          if (mmState.step > 1) renderMmView(mmState.step - 1);
        });
      }
      if (mmQuoteBackBtn) {
        mmQuoteBackBtn.addEventListener('click', function () { renderMmView(4); });
      }

      if (mmNextBtn) {
        mmNextBtn.addEventListener('click', function () {
          var err = validateMmStep(mmState.step);
          if (err) { setMmErr(mmStepErr, err); return; }
          if (mmState.step < 4) { renderMmView(mmState.step + 1); return; }

          // Step 4 -> Instant deterministic quote + non-blocking live AI check -> Step 5
          var quote = calculateManyMenQuote(mmState);
          mmState.quote = quote;
          mmState.aiNotes = quote.fallbackTips;
          syncInsightDetails(mmReasoningDetails);
          renderMmQuoteScreen(quote, null);
          requestMmAiReview(quote);
        });
      }

      if (mmRequestCleanBtn) {
        mmRequestCleanBtn.addEventListener('click', function () {
          setMmErr(mmQuoteActionErr, '');
          if (!mmState.name || !mmState.phone) {
            setMmErr(mmQuoteActionErr, 'Missing contact name or phone. Click Back to update.');
            return;
          }
          mmRequestCleanBtn.disabled = true;
          if (mmQuoteBackBtn) mmQuoteBackBtn.disabled = true;
          if (mmBookThinking) mmBookThinking.hidden = false;

          var outFlag = mmState.quote && mmState.quote.isOutOfArea
            ? ' [Outside Metro Atlanta \u2014 Verify Travel Fee]'
            : '';
          var summaryText = '[DEMO: Many Men Services] ' +
            mmState.serviceType + ' | ' + mmState.spaceType + ' (' + mmState.spaceSize + ') | ' +
            'Beds: ' + mmState.bedrooms + ', Baths: ' + mmState.bathrooms + ', Condition: ' + mmState.condition +
            (mmState.notes ? ' | Requests: ' + mmState.notes : '') +
            outFlag;

          var tz = '';
          try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
          var locWithTz = mmState.location +
            (mmState.quote && mmState.quote.distanceKm !== null ? ' [' + mmState.quote.distanceKm.toFixed(1) + ' km from ' + mmState.quote.baseLocation + ']' : '') +
            (tz ? ' (' + tz + ')' : '');

          var aiNotesParts = [];
          var renderedBullets = (mmState.aiNotes && mmState.aiNotes.length)
            ? mmState.aiNotes
            : (mmState.quote && mmState.quote.fallbackTips ? mmState.quote.fallbackTips : []);
          if (renderedBullets.length) aiNotesParts.push('Coordinator Notes: ' + renderedBullets.join(' | '));
          if (mmState.quote && mmState.quote.reviewReasons && mmState.quote.reviewReasons.length) {
            aiNotesParts.push('Review Notices: ' + mmState.quote.reviewReasons.join(' | '));
          }
          aiNotesParts.push('AI Scope & Prep Check (' + mmLastInsight.source + '): ' + (mmLastInsight.alerts.length ? mmLastInsight.alerts.join(' | ') : 'No prep flags'));
          aiNotesParts.push('How the AI Scoped This: ' + mmLastInsight.trace.join(' | '));
          aiNotesParts.push('Disclaimer: This is an estimated quote based on the information you provided. Final pricing may vary after confirming the full scope, access, and any special requests.');

          var phtWindow = formatNiceDate(mmState.dateVal) + ' \u2022 ' + mmState.timeOption + (tz ? ' (' + tz + ')' : '');

          setModalDispatching(mmModal, true, {
            title: 'Sending your cleaning request...',
            subtitle: "Please don't refresh or close this window \u2014 this only takes a few seconds."
          });

          fetch(MM_API_BASE + '/book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
              name: mmState.name,
              phone: mmState.phone,
              email: mmState.email,
              zip: locWithTz,
              pinnedCoords: mmState.pinLat != null && mmState.pinLng != null
                ? mmState.pinLat.toFixed(5) + ',' + mmState.pinLng.toFixed(5)
                : '',
              mapsQuery: mmState.location && mmState.location.indexOf('Pinned') !== 0
                ? mmState.location
                : 'Atlanta, GA',
              summary: summaryText,
              estimateRange: mmState.quote ? mmState.quote.formattedTotal : '',
              grandTotal: mmState.quote ? mmState.quote.formattedTotal : '',
              preferredWindow: phtWindow,
              aiNotes: aiNotesParts.join(' || ')
            })
          })
            .then(function (r) {
              return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
            })
            .then(function (res) {
              if (!res.ok || !res.data || !res.data.ok) {
                setMmErr(mmQuoteActionErr, (res.data && res.data.error) || 'Could not submit request right now. Please try again.');
                return;
              }
              if (mmSuccessLeadId) {
                mmSuccessLeadId.textContent = res.data.leadId ? 'Reference: ' + res.data.leadId : '';
              }
              renderMmView('success');
              if (mmSuccessConvertBtn) mmSuccessConvertBtn.focus({ preventScroll: true });
            })
            .catch(function () {
              setMmErr(mmQuoteActionErr, 'Connection issue while sending request. Please try again.');
            })
            .finally(function () {
              setModalDispatching(mmModal, false);
              if (mmBookThinking) mmBookThinking.hidden = true;
              mmRequestCleanBtn.disabled = false;
              if (mmQuoteBackBtn) mmQuoteBackBtn.disabled = false;
            });
        });
      }

      function closeMmModal() {
        if (typeof mmModal.close === 'function' && mmModal.open) mmModal.close();
        else mmModal.removeAttribute('open');
        if (typeof window.__syncFloatingModalState === 'function') window.__syncFloatingModalState();
        if (mmTriggerEl && typeof mmTriggerEl.focus === 'function') mmTriggerEl.focus();
      }

      if (mmCloseBtn) mmCloseBtn.addEventListener('click', closeMmModal);
      if (mmSuccessCloseBtn) mmSuccessCloseBtn.addEventListener('click', closeMmModal);
      if (mmSuccessConvertBtn) {
        mmSuccessConvertBtn.addEventListener('click', function () {
          closeMmModal();
          if (typeof window.__openAgencyQuotePrefilled === 'function') {
            window.__openAgencyQuotePrefilled(
              mmTriggerEl,
              'I just tested the Many Men Services 5-Step Guided Cleaning AI Quote Assistant and want a custom AI Quote Engine built for my own business website.'
            );
          }
        });
      }

      mmModal.addEventListener('cancel', function (e) { e.preventDefault(); });

      window.__openManyMenGuidedModal = function (trigger) {
        mmTriggerEl = trigger || document.activeElement;
        fetchDemoBasesOnce(true);
        resetMmState();
        renderMmView(1);
        if (typeof mmModal.showModal === 'function') mmModal.showModal();
        else mmModal.setAttribute('open', '');
        if (typeof window.__syncFloatingModalState === 'function') window.__syncFloatingModalState();
        if (mmCloseBtn) mmCloseBtn.focus();
      };
    }

    // -----------------------------------------------------------------------
    // Dedicated 3-Step Lowcountry Real Estate Modal (#amyFitzpatrickGuidedModal)
    // -----------------------------------------------------------------------
    var amyModal = document.getElementById('amyFitzpatrickGuidedModal');
    if (amyModal) {
      var AMY_API_BASE = 'https://api.noelayala.dev';

      var AMY_GOAL_COPY = {
        'Buy a home': {
          badge: 'BUYING A HOME',
          strip: 'Looking for a home in the Charleston area.',
          propQ: 'What type of property are you looking for?',
          budgetQ: "What's your estimated budget?",
          timeQ: 'When are you hoping to buy?',
          benchmark: 'Buyer Consultation: $0 upfront (representation structured at closing). Includes curated Charleston MLS & off-market Lowcountry matches.',
          estimateLabel: 'Buyer Consultation ($0 Upfront)'
        },
        'Sell a property': {
          badge: 'SELLING A PROPERTY',
          strip: 'Planning a home sale & valuation in Charleston.',
          propQ: 'What type of property are you selling?',
          budgetQ: "What's your estimated property value?",
          timeQ: 'When are you hoping to sell?',
          benchmark: 'Seller Consultation: Complimentary comparative market analysis, staging guidance, and custom net-sheet estimate.',
          estimateLabel: 'Seller Valuation & Net-Sheet Consultation'
        },
        'Invest in real estate': {
          badge: 'INVESTING IN REAL ESTATE',
          strip: 'Exploring Charleston short-term rental & investment opportunities.',
          propQ: 'What type of investment property interests you?',
          budgetQ: "What's your target investment budget?",
          timeQ: 'When are you hoping to invest?',
          benchmark: 'Investor & STR Review: Complimentary 1-on-1 Charleston & coastal rental ROI review, zoning check, and revenue projection.',
          estimateLabel: 'Charleston Investment / STR ROI Review'
        }
      };

      var AMY_STEP_HEADERS = {
        1: {
          title: "Let\u2019s talk about your next move.",
          sub: 'A few quick questions will help Amy understand your goals and how best to help.'
        },
        2: {
          title: 'Tell me a bit more about your plans.',
          sub: 'This helps me give you relevant recommendations and next steps.'
        },
        3: {
          title: 'Almost there!',
          sub: 'Share a few details so Amy can reach out with personalized recommendations.'
        }
      };

      var amyState = {
        step: 1,
        goal: '',
        readiness: '',
        propertyType: '',
        budget: '',
        timeline: '',
        areas: [],
        name: '',
        email: '',
        phone: '',
        contactMethod: 'Email',
        notes: ''
      };

      var amyTriggerEl = null;
      var amyCloseBtn = document.getElementById('closeAmyGuidedBtn');
      var amyTitleEl = document.getElementById('amyGuidedTitle');
      var amySubEl = document.getElementById('amyGuidedSub');
      var amyStepperWrap = document.getElementById('amyStepperWrap');
      var amyGoalStripBadge = document.getElementById('amyGoalStripBadge');
      var amyGoalStripText = document.getElementById('amyGoalStripText');
      var amyChangeGoalBtn = document.getElementById('amyChangeGoalBtn');
      var amyPropHeading = document.getElementById('amyPropHeading');
      var amyBudgetLabel = document.getElementById('amyBudgetLabel');
      var amyBudgetSelect = document.getElementById('amyBudgetSelect');
      var amyTimelineHeading = document.getElementById('amyTimelineHeading');
      var amyContactName = document.getElementById('amyContactName');
      var amyContactEmail = document.getElementById('amyContactEmail');
      var amyContactPhone = document.getElementById('amyContactPhone');
      var amyNotesInput = document.getElementById('amyNotesInput');
      var amySummaryDl = document.getElementById('amySummaryDl');
      var amyBenchmarkNote = document.getElementById('amyBenchmarkNote');
      var amyBookThinking = document.getElementById('amyBookThinking');
      var amyStepSuccess = document.getElementById('amyStepSuccess');
      var amySuccessLeadId = document.getElementById('amySuccessLeadId');
      var amySuccessCloseBtn = document.getElementById('amySuccessCloseBtn');
      var amySuccessConvertBtn = document.getElementById('amySuccessConvertBtn');
      var amyStepErr = document.getElementById('amyStepError');
      var amyNav = document.getElementById('amyGuidedNav');
      var amyPrivacyText = document.getElementById('amyPrivacyFooterText');
      var amyBackBtn = document.getElementById('amyBackBtn');
      var amyNextBtn = document.getElementById('amyNextBtn');

      function setAmyErr(msg) {
        if (!amyStepErr) return;
        if (!msg) { amyStepErr.textContent = ''; amyStepErr.hidden = true; }
        else { amyStepErr.textContent = msg; amyStepErr.hidden = false; }
      }

      function syncAmyGoalCopy() {
        var cfg = AMY_GOAL_COPY[amyState.goal] || AMY_GOAL_COPY['Buy a home'];
        if (amyGoalStripBadge) amyGoalStripBadge.textContent = cfg.badge;
        if (amyGoalStripText) amyGoalStripText.textContent = cfg.strip;
        if (amyPropHeading) amyPropHeading.textContent = cfg.propQ;
        if (amyBudgetLabel) amyBudgetLabel.textContent = cfg.budgetQ;
        if (amyTimelineHeading) amyTimelineHeading.textContent = cfg.timeQ;
      }

      var amyScopeCatcherCard = document.getElementById('amyScopeCatcherCard');
      var amyScopeCatcherList = document.getElementById('amyScopeCatcherList');
      var amyReasoningDetails = document.getElementById('amyReasoningDetails');
      var amyReasoningTraceList = document.getElementById('amyReasoningTraceList');
      var amyInsightStatus = document.getElementById('amyInsightStatus');
      var amyRequestSeq = 0;
      var amyInsightPending = false;
      var amyLastInsight = { alerts: [], trace: [], source: 'Instant Market Check' };

      function buildAmyScopeCatcherAlerts(state) {
        var alerts = [];
        var areas = state.areas || [];
        var lowBudget = state.budget === 'Under $350,000' || state.budget === '$350,000 - $500,000';
        var premiumArea = areas.indexOf('Mount Pleasant') !== -1 || areas.indexOf('Charleston') !== -1;
        var mpBench = fmtShortK(findLiveItemPrice('amy-fitzpatrick', /mount pleasant|downtown/i, 850000));
        var waBench = fmtShortK(findLiveItemPrice('amy-fitzpatrick', /west ashley|johns island/i, 385000));
        if (lowBudget && premiumArea) {
          alerts.push('**Price Alignment:** Mount Pleasant/Downtown avg ' + mpBench + '; West Ashley/Johns Island avg ' + waBench + '.');
        }
        if (state.readiness === 'Ready now' || state.timeline === 'Within 3 months') {
          alerts.push(
            state.goal && state.goal.indexOf('Sell') !== -1
              ? '**Fast Timeline:** Ready now — Amy will prep a live CMA & net-proceeds sheet.'
              : '**Fast Timeline:** Ready now — have lender pre-approval ready for fast Lowcountry offers.'
          );
        }
        if (areas.length >= 3) {
          alerts.push('**Multi-Area Search:** Comparing ' + areas.length + ' neighborhoods; prioritize commute, flood zones, and HOA rules.');
        }
        if (state.goal && state.goal.indexOf('Invest') !== -1) {
          alerts.push('**STR Compliance:** Verify Charleston municipal short-term rental permits and HOA caps early.');
        }
        return alerts.slice(0, 3);
      }

      function buildAmyReasoningTrace(state, cfg) {
        var areasStr = state.areas.length ? state.areas.join(', ') : 'Charleston Area';
        var metroBench = fmtShortK(findLiveItemPrice('amy-fitzpatrick', /charleston metro median/i, 600000));
        return [
          '**Client Goal:** ' + (state.goal || 'Buy a home') + ' (' + (state.readiness || 'Flexible') + ') sets consultation focus.',
          '**Property & Areas:** ' + (state.propertyType || 'Flexible') + ' across ' + areasStr + '.',
          '**Market Benchmark:** ' + (state.budget || 'Flexible') + ' vs. ' + metroBench + ' Charleston metro median.',
          '**Consultation Fee:** ' + cfg.estimateLabel + ' with tailored SC Lowcountry strategy.'
        ];
      }

      function renderAmyInsightCards(cfg, liveData) {
        var detAlerts = buildAmyScopeCatcherAlerts(amyState);
        var detTrace = buildAmyReasoningTrace(amyState, cfg);
        var liveAlerts = liveData && Array.isArray(liveData.scopeAlerts) ? liveData.scopeAlerts.slice(0, 3) : [];
        var liveTrace = liveData && Array.isArray(liveData.reasoningTrace) ? liveData.reasoningTrace.slice(0, 5) : [];
        var alerts = detAlerts.length === 0 ? [] : (liveAlerts.length > 0 ? liveAlerts : detAlerts);
        var trace = liveTrace.length >= 3 ? liveTrace : detTrace;
        var source = liveData && (alerts === liveAlerts || trace === liveTrace) ? 'Live AI Advisor' : 'Instant Market Check';

        fillScannableInsightList(amyScopeCatcherList, alerts);
        fillScannableInsightList(amyReasoningTraceList, trace);
        if (amyScopeCatcherCard) amyScopeCatcherCard.hidden = alerts.length === 0;
        if (amyInsightStatus) {
          amyInsightStatus.textContent = amyInsightPending
            ? 'AI advisor is reviewing Lowcountry market fit\u2026'
            : source === 'Live AI Advisor'
            ? 'Reviewed live by the AI Lowcountry real estate advisor.'
            : 'Instant Charleston market check based on your selections.';
        }
        amyLastInsight = { alerts: stripMdBold(alerts), trace: stripMdBold(trace), source: source };
      }

      function requestAmyAiReview(cfg) {
        var seq = ++amyRequestSeq;
        amyInsightPending = true;
        renderAmyInsightCards(cfg, null);

        var promptLines = [
          'Guided Charleston Real Estate Consultation (Amy FitzPatrick):',
          '- Goal: ' + amyState.goal + ' | Readiness: ' + amyState.readiness,
          '- Property Type: ' + amyState.propertyType + ' | Budget/Value: ' + amyState.budget,
          '- Timeline: ' + amyState.timeline + ' | Target Areas: ' + (amyState.areas.join(', ') || 'Charleston Area'),
          '- Benchmark: ' + cfg.benchmark
        ];

        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 18000) : null;

        fetch(AMY_API_BASE + '/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            clientId: 'amy-fitzpatrick',
            prompt: promptLines.join('\n'),
            zip: '29401'
          }),
          signal: controller ? controller.signal : undefined
        })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (data) {
            if (seq !== amyRequestSeq) return;
            amyInsightPending = false;
            renderAmyInsightCards(cfg, data && data.ok ? data : null);
          })
          .catch(function () {
            if (seq !== amyRequestSeq) return;
            amyInsightPending = false;
            renderAmyInsightCards(cfg, null);
          })
          .finally(function () {
            if (timer) clearTimeout(timer);
          });
      }

      function renderAmySummaryCard() {
        var cfg = AMY_GOAL_COPY[amyState.goal] || AMY_GOAL_COPY['Buy a home'];
        if (amySummaryDl) {
          var rows = [
            ['Goal', amyState.goal || 'Not selected'],
            ['Areas', amyState.areas.length ? amyState.areas.join(', ') : 'Charleston Area'],
            ['Property Type', amyState.propertyType || 'Flexible'],
            ['Budget / Value', amyState.budget || 'Flexible'],
            ['Timeline', amyState.timeline || amyState.readiness || 'Flexible']
          ];
          amySummaryDl.innerHTML = '';
          rows.forEach(function (pair) {
            var div = document.createElement('div');
            div.className = 'amy-summary-row';
            var dt = document.createElement('dt');
            dt.textContent = pair[0];
            var dd = document.createElement('dd');
            dd.textContent = pair[1];
            div.appendChild(dt);
            div.appendChild(dd);
            amySummaryDl.appendChild(div);
          });
        }
        if (amyBenchmarkNote) amyBenchmarkNote.textContent = cfg.benchmark;
        var amySyncPill = document.getElementById('amySheetSyncPill');
        if (amySyncPill) amySyncPill.hidden = !Boolean(DEMO_BASES_CACHE['amy-fitzpatrick'] && DEMO_BASES_CACHE['amy-fitzpatrick'].synced);
        syncInsightDetails(amyReasoningDetails);
        requestAmyAiReview(cfg);
      }

      function renderAmyView(view) {
        setAmyErr('');
        for (var i = 1; i <= 3; i++) {
          var sec = document.getElementById('amyStep' + i);
          if (sec) sec.hidden = view !== i;
        }
        if (amyStepSuccess) amyStepSuccess.hidden = view !== 'success';

        var isStep = typeof view === 'number';
        if (amyStepperWrap) amyStepperWrap.hidden = !isStep;
        if (amyNav) amyNav.hidden = !isStep;

        if (isStep) {
          amyState.step = view;
          var hdr = AMY_STEP_HEADERS[view] || AMY_STEP_HEADERS[1];
          if (amyTitleEl) amyTitleEl.textContent = hdr.title;
          if (amySubEl) amySubEl.textContent = hdr.sub;

          amyModal.querySelectorAll('[data-amy-node]').forEach(function (li) {
            var n = Number(li.getAttribute('data-amy-node'));
            li.classList.toggle('is-completed', n < view);
            li.classList.toggle('is-active', n === view);
          });

          if (view === 2) syncAmyGoalCopy();
          if (view === 3) renderAmySummaryCard();

          if (amyBackBtn) amyBackBtn.hidden = view === 1;
          if (amyNextBtn) amyNextBtn.textContent = view === 3 ? 'Request My Consultation \u2192' : 'Continue \u2192';
          if (amyPrivacyText) {
            amyPrivacyText.textContent = view === 3
              ? 'Your information is always private and secure.'
              : 'Your answers stay private.';
          }
        }
        var amyBody = amyModal.querySelector('.amy-guided-body');
        if (amyBody) amyBody.scrollTop = 0;
        amyModal.scrollTop = 0;
      }

      function resetAmyState() {
        amyState.step = 1;
        amyState.goal = '';
        amyState.readiness = '';
        amyState.propertyType = '';
        amyState.budget = '';
        amyState.timeline = '';
        amyState.areas = [];
        amyState.name = '';
        amyState.email = '';
        amyState.phone = '';
        amyState.contactMethod = 'Email';
        amyState.notes = '';
        amyModal.querySelectorAll('.amy-opt-card').forEach(function (c) {
          var isDefEmail = c.getAttribute('data-amy-single') === 'contactMethod' && c.getAttribute('data-value') === 'Email';
          c.classList.toggle('is-selected', isDefEmail);
          c.setAttribute('aria-pressed', isDefEmail ? 'true' : 'false');
        });
        if (amyBudgetSelect) amyBudgetSelect.value = '';
        if (amyContactName) amyContactName.value = '';
        if (amyContactEmail) amyContactEmail.value = '';
        if (amyContactPhone) amyContactPhone.value = '';
        if (amyNotesInput) amyNotesInput.value = '';
      }

      amyModal.querySelectorAll('[data-amy-jump]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = Number(btn.getAttribute('data-amy-jump'));
          if (target < amyState.step) renderAmyView(target);
        });
      });

      if (amyChangeGoalBtn) {
        amyChangeGoalBtn.addEventListener('click', function () { renderAmyView(1); });
      }

      amyModal.querySelectorAll('[data-amy-single]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var field = btn.getAttribute('data-amy-single');
          var val = btn.getAttribute('data-value') || '';
          amyState[field] = val;
          amyModal.querySelectorAll('[data-amy-single="' + field + '"]').forEach(function (sib) {
            var active = sib === btn;
            sib.classList.toggle('is-selected', active);
            sib.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          setAmyErr('');
        });
      });

      amyModal.querySelectorAll('[data-amy-multi]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-value') || '';
          var idx = amyState.areas.indexOf(val);
          if (idx === -1) {
            amyState.areas.push(val);
            btn.classList.add('is-selected');
            btn.setAttribute('aria-pressed', 'true');
          } else {
            amyState.areas.splice(idx, 1);
            btn.classList.remove('is-selected');
            btn.setAttribute('aria-pressed', 'false');
          }
          setAmyErr('');
        });
      });

      if (amyBudgetSelect) {
        amyBudgetSelect.addEventListener('change', function () {
          amyState.budget = amyBudgetSelect.value;
          setAmyErr('');
        });
      }

      function validateAmyStep(step) {
        if (step === 1 && (!amyState.goal || !amyState.readiness)) {
          return 'Please select what brings you here today and where you are in the process.';
        }
        if (step === 2) {
          amyState.budget = amyBudgetSelect ? amyBudgetSelect.value : '';
          if (!amyState.propertyType) return 'Please choose a property type.';
          if (!amyState.budget) return 'Please select an estimated budget or property value range.';
          if (!amyState.timeline) return 'Please select your target timeline.';
          if (!amyState.areas.length) return 'Please select at least one area of interest.';
        }
        if (step === 3) {
          amyState.name = amyContactName ? amyContactName.value.trim() : '';
          amyState.email = amyContactEmail ? amyContactEmail.value.trim() : '';
          amyState.phone = amyContactPhone ? amyContactPhone.value.trim() : '';
          amyState.notes = amyNotesInput ? amyNotesInput.value.trim() : '';
          if (!amyState.name) return 'Please enter your full name.';
          if (!amyState.email) return 'Please enter your email address.';
          if (!amyState.phone) return 'Please enter your phone number.';
        }
        return '';
      }

      if (amyBackBtn) {
        amyBackBtn.addEventListener('click', function () {
          if (amyState.step > 1) renderAmyView(amyState.step - 1);
        });
      }

      if (amyNextBtn) {
        amyNextBtn.addEventListener('click', function () {
          var err = validateAmyStep(amyState.step);
          if (err) { setAmyErr(err); return; }
          if (amyState.step < 3) { renderAmyView(amyState.step + 1); return; }

          // Step 3 -> Submit consultation request to POST /book
          var cfg = AMY_GOAL_COPY[amyState.goal] || AMY_GOAL_COPY['Buy a home'];
          amyNextBtn.disabled = true;
          if (amyBackBtn) amyBackBtn.disabled = true;
          if (amyBookThinking) amyBookThinking.hidden = false;

          var tz = '';
          try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
          var areasStr = amyState.areas.join(', ');
          var locWithTz = areasStr + (tz ? ' (' + tz + ')' : '');

          var summaryText = '[DEMO: Amy FitzPatrick Real Estate] ' +
            amyState.goal + ' (' + amyState.readiness + ') | ' +
            amyState.propertyType + ' | Budget/Value: ' + amyState.budget +
            ' | Areas: ' + areasStr +
            (amyState.notes ? ' | Notes: ' + amyState.notes : '');

          var aiNotesStr = [
            'Benchmark: ' + cfg.benchmark,
            'Preferred Contact: ' + amyState.contactMethod,
            'Timeline: ' + amyState.timeline,
            'AI Market & Goal Check (' + amyLastInsight.source + '): ' + (amyLastInsight.alerts.length ? amyLastInsight.alerts.join(' | ') : 'No market conflicts flagged'),
            'How the AI Scoped This: ' + amyLastInsight.trace.join(' | '),
            'Disclaimer: Personalized Charleston real estate guidance provided by Amy FitzPatrick; consultation does not constitute legal, tax, or mortgage advice.'
          ].join(' || ');

          setModalDispatching(amyModal, true, {
            title: 'Sending your consultation request...',
            subtitle: "Please don't refresh or close this window \u2014 this only takes a few seconds."
          });

          fetch(AMY_API_BASE + '/book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
              name: amyState.name,
              phone: amyState.phone,
              email: amyState.email,
              zip: locWithTz,
              mapsQuery: (areasStr || 'Charleston') + ', SC',
              summary: summaryText,
              estimateRange: cfg.estimateLabel + ' (' + amyState.budget + ')',
              grandTotal: cfg.estimateLabel + ' (' + amyState.budget + ')',
              preferredWindow: 'Prefer ' + amyState.contactMethod + ' \u2022 ' + amyState.timeline + (tz ? ' (' + tz + ')' : ''),
              aiNotes: aiNotesStr
            })
          })
            .then(function (r) {
              return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
            })
            .then(function (res) {
              if (!res.ok || !res.data || !res.data.ok) {
                setAmyErr((res.data && res.data.error) || 'Could not submit consultation request right now. Please try again.');
                return;
              }
              if (amySuccessLeadId) {
                amySuccessLeadId.textContent = res.data.leadId ? 'Reference: ' + res.data.leadId : '';
              }
              renderAmyView('success');
              if (amySuccessConvertBtn) amySuccessConvertBtn.focus({ preventScroll: true });
            })
            .catch(function () {
              setAmyErr('Connection issue while sending request. Please try again.');
            })
            .finally(function () {
              setModalDispatching(amyModal, false);
              if (amyBookThinking) amyBookThinking.hidden = true;
              amyNextBtn.disabled = false;
              if (amyBackBtn) amyBackBtn.disabled = false;
            });
        });
      }

      function closeAmyModal() {
        if (typeof amyModal.close === 'function' && amyModal.open) amyModal.close();
        else amyModal.removeAttribute('open');
        if (typeof window.__syncFloatingModalState === 'function') window.__syncFloatingModalState();
        if (amyTriggerEl && typeof amyTriggerEl.focus === 'function') amyTriggerEl.focus();
      }

      if (amyCloseBtn) amyCloseBtn.addEventListener('click', closeAmyModal);
      if (amySuccessCloseBtn) amySuccessCloseBtn.addEventListener('click', closeAmyModal);
      if (amySuccessConvertBtn) {
        amySuccessConvertBtn.addEventListener('click', function () {
          closeAmyModal();
          if (typeof window.__openAgencyQuotePrefilled === 'function') {
            window.__openAgencyQuotePrefilled(
              amyTriggerEl,
              'I just tested the Amy FitzPatrick 3-Step Real Estate Guided Consultation Wizard and want a custom AI Quote & Consultation Engine built for my own business website.'
            );
          }
        });
      }

      amyModal.addEventListener('cancel', function (e) { e.preventDefault(); });

      window.__openAmyGuidedModal = function (trigger) {
        amyTriggerEl = trigger || document.activeElement;
        fetchDemoBasesOnce(true);
        resetAmyState();
        renderAmyView(1);
        if (typeof amyModal.showModal === 'function') amyModal.showModal();
        else amyModal.setAttribute('open', '');
        if (typeof window.__syncFloatingModalState === 'function') window.__syncFloatingModalState();
        if (amyCloseBtn) amyCloseBtn.focus({ preventScroll: true });
      };
    }

    // -----------------------------------------------------------------------
    // v0.163.0: Dedicated 4-Step Photo-to-Quote Guided Modal (#apexHaulGuidedModal)
    // Industrial Forest Green & Safety Amber + Dual-Resolution Photo Engine
    // -----------------------------------------------------------------------
    var apexModal = document.getElementById('apexHaulGuidedModal');
    if (apexModal) {
      var APEX_API_BASE = 'https://api.noelayala.dev';
      var APEX_DRIVE_PATH = '01_Apps_Automations/04_website_factory/_websites/00_demo-sites/clients/apex-haul-junk-removal/lead-photos';
      var APEX_LOAD_META = {
        'Single-Item': { pct: '~12% of 16-ft Box Truck', yds: '~2 cu yds', fallback: 89, pat: /single-item/i },
        'Quarter-Truck': { pct: '~25% of 16-ft Box Truck', yds: '~4 cu yds', fallback: 165, pat: /quarter-truck/i },
        'Half-Truck': { pct: '~50% of 16-ft Box Truck', yds: '~8 cu yds', fallback: 310, pat: /half-truck/i },
        'Three-Quarter Truck': { pct: '~75% of 16-ft Box Truck', yds: '~12 cu yds', fallback: 445, pat: /three-quarter/i },
        'Full 16-ft Box Truck': { pct: '~100% of 16-ft Box Truck', yds: '~16 cu yds', fallback: 575, pat: /full 16-ft/i }
      };

      var APEX_FLOWS = {
        photo: [
          { view: 'method', label: 'Photos' },
          { view: 'review', label: 'AI Review' },
          { view: 'location', label: 'Location' },
          { view: 'quote', label: 'AI Quote' }
        ],
        manual: [
          { view: 'method', label: 'Method' },
          { view: 'load', label: 'Truck Load' },
          { view: 'items', label: 'Items & Access' },
          { view: 'location', label: 'Location' },
          { view: 'quote', label: 'Quote' }
        ]
      };

      var APEX_DEFAULT_FOLLOWUPS = [
        { question: 'Where are the items currently staged?', options: ['Curbside / Driveway', 'Garage / Ground Floor', 'Upstairs / Inside Stairs'], answer: '' },
        { question: 'Are any liquids, paint, fuel, or hazardous materials mixed in?', options: ['No hazardous items', 'Yes, paint/chemicals included', 'Not sure'], answer: '' },
        { question: 'If appliances are present, are they unplugged & emptied?', options: ['Yes, ready to haul', 'No appliances', 'Will unplug before pickup'], answer: '' }
      ];

      var apexState = {
        mode: 'photo',
        view: 'method',
        loadTier: 'Half-Truck',
        specialty: [],
        access: 'Standard Ground / Garage',
        notes: '',
        location: '',
        pinLat: null,
        pinLng: null,
        distanceKm: null,
        dateVal: '',
        timeOption: 'Morning (8 AM - 12 PM)',
        name: '',
        phone: '',
        email: '',
        photos: [],
        detectedItems: [],
        followups: [],
        hazardFlag: false,
        manualOverride: false,
        visionMeta: null,
        visionData: null,
        visionLoading: false,
        quote: null
      };

      var apexTriggerEl = null;
      var apexRequestSeq = 0;
      var apexInsightPending = false;
      var apexLastInsight = { alerts: [], trace: [], source: 'Instant Load Check' };

      var apexCloseBtn = document.getElementById('closeApexModalBtn');
      var apexStepperWrap = document.getElementById('apexStepperWrap');
      var apexNav = document.getElementById('apexGuidedNav');
      var apexBackBtn = document.getElementById('apexBackBtn');
      var apexNextBtn = document.getElementById('apexNextBtn');
      var apexStepErr = document.getElementById('apexStepError');
      var apexBookErr = document.getElementById('apexBookErr');
      var apexBookThinking = document.getElementById('apexBookThinking');
      var apexPhotoInput = document.getElementById('apexPhotoInput');
      var apexPhotoDropzone = document.getElementById('apexPhotoDropzone');
      var apexDropzoneTitle = document.getElementById('apexDropzoneTitle');
      var apexDropzoneSub = document.getElementById('apexDropzoneSub');
      var apexPhotoGallery = document.getElementById('apexPhotoGallery');
      var apexReviewScanStatus = document.getElementById('apexReviewScanStatus');
      var apexReviewVolumeSummary = document.getElementById('apexReviewVolumeSummary');
      var apexReviewAdjustLoadBtn = document.getElementById('apexReviewAdjustLoadBtn');
      var apexReviewLoadGrid = document.getElementById('apexReviewLoadGrid');
      var apexDetectedItemsList = document.getElementById('apexDetectedItemsList');
      var apexCustomItemInput = document.getElementById('apexCustomItemInput');
      var apexAddCustomItemBtn = document.getElementById('apexAddCustomItemBtn');
      var apexFollowupList = document.getElementById('apexFollowupList');
      var apexLocationVisionPill = document.getElementById('apexLocationVisionPill');
      var apexChooseManualBtn = document.getElementById('apexChooseManualBtn');
      var apexContinuePhotoBtn = document.getElementById('apexContinuePhotoBtn');
      var apexStep1ScanHint = document.getElementById('apexStep1ScanHint');
      var apexVisionThinkingBar = document.getElementById('apexVisionThinkingBar');
      var apexThinkingTitle = document.getElementById('apexThinkingTitle');
      var apexThinkingSub = document.getElementById('apexThinkingSub');
      var apexSwitchModeBtn = document.getElementById('apexSwitchModeBtn');
      var apexStepperList = document.getElementById('apexStepperList');
      var apexStepPill = document.getElementById('apexStepPill');
      var apexSuccessDriveNote = document.getElementById('apexSuccessDriveNote');
      var apexNotesInput = document.getElementById('apexNotesInput');
      var apexLocationInput = document.getElementById('apexLocationInput');
      var apexDateInput = document.getElementById('apexDateInput');
      var apexContactName = document.getElementById('apexContactName');
      var apexContactPhone = document.getElementById('apexContactPhone');
      var apexContactEmail = document.getElementById('apexContactEmail');
      var apexVolumeHeadline = document.getElementById('apexVolumeHeadline');
      var apexVolumeSub = document.getElementById('apexVolumeSub');
      var apexConfidencePill = document.getElementById('apexConfidencePill');
      var apexSummaryList = document.getElementById('apexSummaryList');
      var apexFeeBase = document.getElementById('apexFeeBase');
      var apexFeeSpecialty = document.getElementById('apexFeeSpecialty');
      var apexFeeAccess = document.getElementById('apexFeeAccess');
      var apexFeeTravel = document.getElementById('apexFeeTravel');
      var apexFeeTotal = document.getElementById('apexFeeTotal');
      var apexScopeCatcherCard = document.getElementById('apexScopeCatcherCard');
      var apexScopeCatcherList = document.getElementById('apexScopeCatcherList');
      var apexReasoningDetails = document.getElementById('apexReasoningDetails');
      var apexReasoningTraceList = document.getElementById('apexReasoningTraceList');
      var apexInsightStatus = document.getElementById('apexInsightStatus');
      var apexSheetSyncPill = document.getElementById('apexSheetSyncPill');
      var apexQuoteBackBtn = document.getElementById('apexQuoteBackBtn');
      var apexRequestHaulBtn = document.getElementById('apexRequestHaulBtn');
      var apexStepSuccess = document.getElementById('apexStepSuccess');
      var apexSuccessLeadId = document.getElementById('apexSuccessLeadId');
      var apexSuccessConvertBtn = document.getElementById('apexSuccessConvertBtn');
      var apexSuccessCloseBtn = document.getElementById('apexSuccessCloseBtn');

      if (apexDateInput) apexDateInput.min = new Date().toISOString().split('T')[0];

      function setApexErr(el, msg) {
        if (!el) return;
        el.textContent = msg || '';
        el.hidden = !msg;
      }

      function readBlobAsDataUrl(blob) {
        return new Promise(function (resolve, reject) {
          var fr = new FileReader();
          fr.onload = function () { resolve(String(fr.result || '')); };
          fr.onerror = reject;
          fr.readAsDataURL(blob);
        });
      }

      function processDualResPhotoEntry(fileOrBlob) {
        var safeName = (fileOrBlob && fileOrBlob.name) || 'junk-pile.jpg';
        return readBlobAsDataUrl(fileOrBlob).then(function (origDataUrl) {
          return new Promise(function (resolve, reject) {
            var img = new Image();
            img.onload = function () {
              var w = img.naturalWidth || img.width || 1024;
              var h = img.naturalHeight || img.height || 768;

              // (a) Scaled-down AI Vision JPEG (max 1024px, < 250 KB)
              var scale = Math.min(1, 1024 / Math.max(w, h));
              var vw = Math.max(1, Math.round(w * scale));
              var vh = Math.max(1, Math.round(h * scale));
              var vCanvas = document.createElement('canvas');
              vCanvas.width = vw;
              vCanvas.height = vh;
              var vCtx = vCanvas.getContext('2d');
              vCtx.fillStyle = '#FFFFFF';
              vCtx.fillRect(0, 0, vw, vh);
              vCtx.drawImage(img, 0, 0, vw, vh);
              var q = 0.78;
              var visionUrl = vCanvas.toDataURL('image/jpeg', q);
              while (visionUrl.length * 0.75 > 250000 && q > 0.42) {
                q -= 0.08;
                visionUrl = vCanvas.toDataURL('image/jpeg', q);
              }

              // (b) Full-resolution original-dimension JPEG (0.92 on #FFFFFF) + optional original .webp
              var origMime = (fileOrBlob.type || 'image/jpeg').toLowerCase();
              var isWebp = origMime === 'image/webp' || /\.webp$/i.test(safeName);
              var baseName = safeName.replace(/\.[^.]+$/, '') || 'junk-pile';

              var fCanvas = document.createElement('canvas');
              fCanvas.width = w;
              fCanvas.height = h;
              var fCtx = fCanvas.getContext('2d');
              fCtx.fillStyle = '#FFFFFF';
              fCtx.fillRect(0, 0, w, h);
              fCtx.drawImage(img, 0, 0, w, h);
              var fq = 0.92;
              var fullUrl = fCanvas.toDataURL('image/jpeg', fq);
              var maxJpgBytes = isWebp ? 1.8 * 1024 * 1024 : 2.4 * 1024 * 1024;
              while (fullUrl.length * 0.75 > maxJpgBytes && fq > 0.52) {
                fq -= 0.1;
                fullUrl = fCanvas.toDataURL('image/jpeg', fq);
              }

              var aiB64 = visionUrl.replace(/^data:[^;]+;base64,/i, '');
              var fullB64 = fullUrl.replace(/^data:[^;]+;base64,/i, '');
              var webpB64 = isWebp ? origDataUrl.replace(/^data:[^;]+;base64,/i, '') : '';
              var fullKb = Math.round((fullB64.length * 0.75) / 1024);
              resolve({
                previewUrl: visionUrl,
                aiVisionBase64: aiB64,
                fullResJpgBase64: fullB64,
                originalWebpBase64: webpB64,
                filename: baseName + '.jpg',
                webpFilename: isWebp ? (baseName + '.webp') : '',
                dimensionsLabel: w + '\u00D7' + h + ' (' + fullKb + ' KB)'
              });
            };
            img.onerror = reject;
            img.src = origDataUrl;
          });
        });
      }

      function renderApexPhotoGallery() {
        var count = apexState.photos.length;
        if (apexDropzoneTitle) {
          apexDropzoneTitle.textContent = count === 0
            ? 'Snap or Upload 1\u20133 Photos'
            : count < 3
            ? 'Add Another Angle (' + count + '/3)'
            : '3/3 Angles Ready (Remove one to replace)';
        }
        if (apexDropzoneSub) {
          apexDropzoneSub.textContent = count > 0
            ? 'Ready! Click "Continue with AI Rough Quote" below'
            : 'JPEG, PNG, WebP \u2022 Full-res .jpg archived to Drive';
        }
        if (apexContinuePhotoBtn) {
          apexContinuePhotoBtn.disabled = count === 0;
          apexContinuePhotoBtn.textContent = count > 0
            ? 'Continue with AI Rough Quote (' + count + ' photo' + (count > 1 ? 's' : '') + ') \u2192'
            : 'Continue with AI Rough Quote \u2192';
        }
        if (apexPhotoGallery) {
          apexPhotoGallery.innerHTML = '';
          apexPhotoGallery.hidden = count === 0;
          apexState.photos.forEach(function (ph, idx) {
            var card = document.createElement('div');
            card.className = 'apex-photo-thumb';
            var im = document.createElement('img');
            im.src = ph.previewUrl;
            im.alt = 'Angle ' + (idx + 1) + ' preview';
            var meta = document.createElement('span');
            meta.className = 'apex-photo-thumb-meta';
            meta.textContent = 'Angle ' + (idx + 1) + ' \u2022 ' + ph.dimensionsLabel;
            var rm = document.createElement('button');
            rm.type = 'button';
            rm.className = 'apex-photo-thumb-rm';
            rm.setAttribute('aria-label', 'Remove angle ' + (idx + 1));
            rm.textContent = '\u00D7';
            rm.addEventListener('click', function () {
              apexState.photos.splice(idx, 1);
              apexState.visionData = null;
              apexState.visionMeta = null;
              renderApexPhotoGallery();
              renderApexView('method');
            });
            card.appendChild(im);
            card.appendChild(meta);
            card.appendChild(rm);
            apexPhotoGallery.appendChild(card);
          });
        }
        if (apexState.view === 'method' && apexNav) {
          apexNav.hidden = true;
          apexNav.classList.add('is-step1');
        }
      }

      function handleApexPhotoFiles(fileList) {
        if (!fileList || !fileList.length) return;
        setApexErr(apexStepErr, '');
        var remaining = Math.max(0, 3 - apexState.photos.length);
        if (remaining === 0) {
          setApexErr(apexStepErr, 'Maximum 3 angle photos reached. Remove one to add another.');
          return;
        }
        var batch = Array.prototype.slice.call(fileList, 0, remaining);
        Promise.all(batch.map(processDualResPhotoEntry))
          .then(function (entries) {
            entries.forEach(function (e) { if (e && apexState.photos.length < 3) apexState.photos.push(e); });
            apexState.mode = 'photo';
            apexState.visionData = null;
            apexState.visionMeta = null;
            renderApexPhotoGallery();
            renderApexView('method');
          })
          .catch(function () {
            setApexErr(apexStepErr, 'Could not read one of the selected images. Use JPEG, PNG, or WebP.');
          });
      }

      if (apexPhotoInput) {
        apexPhotoInput.addEventListener('change', function () {
          handleApexPhotoFiles(apexPhotoInput.files);
          apexPhotoInput.value = '';
        });
      }
      if (apexPhotoDropzone) {
        apexPhotoDropzone.addEventListener('dragover', function (e) { e.preventDefault(); });
        apexPhotoDropzone.addEventListener('drop', function (e) {
          e.preventDefault();
          if (e.dataTransfer && e.dataTransfer.files) handleApexPhotoFiles(e.dataTransfer.files);
        });
      }

      function setApexVisionPills(text, isDone, show) {
        [apexReviewScanStatus, apexLocationVisionPill].forEach(function (el) {
          if (!el) return;
          el.hidden = !show;
          el.classList.toggle('is-done', Boolean(isDone));
          if (text) el.textContent = text;
        });
      }

      function syncApexTierPrices() {
        Object.keys(APEX_LOAD_META).forEach(function (k) {
          var meta = APEX_LOAD_META[k];
          var price = findLiveItemPrice('apex-haul', meta.pat, meta.fallback);
          apexModal.querySelectorAll('[data-apex-tier-price="' + k + '"]').forEach(function (el) {
            el.textContent = meta.yds + ' \u2022 $' + Math.round(price);
          });
        });
      }

      function detectApexSpecialtyForLabel(txt) {
        var low = String(txt || '').toLowerCase();
        if (/\b(fridge|refrigerator|freezer|ac unit|air conditioner)\b/i.test(low)) return 'Refrigerator / Freon';
        if (/\b(mattress|box spring)\b/i.test(low)) return 'Mattress';
        if (/\b(crt|tube tv|television|\btv\b|monitor|e-waste)\b/i.test(low)) return 'CRT TV / E-Waste';
        if (/\b(concrete|tile|shingle|brick|dirt|rock|paver|rubble)\b/i.test(low)) return 'Heavy Debris';
        return '';
      }

      function formatApexItemLabel(it) {
        var lbl = String(it && it.label || '').trim();
        if (!lbl) return '';
        var qty = Number(it && it.qty) || 1;
        return qty > 1 ? qty + 'x ' + lbl : lbl;
      }

      function applyCustomItemSignals(txt) {
        var low = String(txt || '').toLowerCase();
        if (/\b(paint|fuel|gas|oil|asbestos|chemical|propane|battery|batteries|hazard|solvent|bleach)\b/i.test(low)) {
          apexState.hazardFlag = true;
        }
        var spec = detectApexSpecialtyForLabel(low);
        if (spec && apexState.specialty.indexOf(spec) === -1) {
          apexState.specialty.push(spec);
        }
        if (/\b(basement|upstairs|2nd floor|3rd floor|stairs|attic)\b/i.test(low)) {
          apexState.access = 'Inside Carry / Stairs';
        }
        syncApexCardSelections();
      }

      function syncApexThinkingLocks() {
        var locked = Boolean(apexState.visionLoading);
        var photoCount = apexState.photos.length;
        if (apexVisionThinkingBar) {
          apexVisionThinkingBar.hidden = !locked;
        }
        if (locked && apexThinkingTitle) {
          apexThinkingTitle.textContent = 'Gemini AI Vision is inspecting ' + photoCount + ' photo' + (photoCount > 1 ? 's' : '') + '...';
        }
        if (apexStep1ScanHint) {
          if (photoCount > 0 && locked) {
            apexStep1ScanHint.hidden = false;
            apexStep1ScanHint.textContent = 'AI Vision is analyzing your photo' + (photoCount > 1 ? 's' : '') + ' \u2014 click below to watch live progress on Step 2.';
          } else if (photoCount > 0 && apexState.visionData) {
            apexStep1ScanHint.hidden = false;
            apexStep1ScanHint.textContent = '\u2713 AI Vision scan ready \u2014 click below to review spotted items.';
          } else if (photoCount > 0) {
            apexStep1ScanHint.hidden = false;
            apexStep1ScanHint.textContent = photoCount + '/3 photo' + (photoCount > 1 ? 's' : '') + ' attached \u2014 add more angles or click below to start AI Vision scan.';
          } else {
            apexStep1ScanHint.hidden = true;
          }
        }
        var lockStep2Nav = locked && apexState.view === 'review';
        [apexBackBtn, apexNextBtn].forEach(function (btn) {
          if (!btn) return;
          btn.disabled = lockStep2Nav;
          btn.setAttribute('aria-disabled', lockStep2Nav ? 'true' : 'false');
          btn.classList.toggle('is-thinking-locked', lockStep2Nav);
        });
        if (apexNextBtn && apexState.view === 'review') {
          apexNextBtn.textContent = lockStep2Nav ? 'Analyzing Photo(s)...' : 'Continue \u2192';
        }
        if (apexContinuePhotoBtn) {
          var noPhotos = photoCount === 0;
          apexContinuePhotoBtn.disabled = noPhotos;
          apexContinuePhotoBtn.setAttribute('aria-disabled', noPhotos ? 'true' : 'false');
        }
      }

      function deriveApexDetectedItems(data) {
        var multiAngle = apexState.photos.length > 1;
        var out = [];
        var byKey = {};
        function isGenericPlaceholder(str) {
          return /^(mixed|general|misc|various|assorted)\b.*\b(pile|junk|items|load|debris)\b/i.test(str) ||
            /^(single-item|quarter-truck|half-truck|three-quarter truck|full 16-ft box truck)\b/i.test(str);
        }
        function pushItem(rawLabel, rawAngle, rawQty, rawCat) {
          var lbl = String(rawLabel || '').replace(/\*\*[^*]+:\*\*\s*/g, '').replace(/^[\-\*\u2022\s]+/, '').trim();
          var angle = String(rawAngle || '').trim();
          var qty = Number(rawQty);
          qty = Number.isFinite(qty) && qty >= 1 ? Math.min(99, Math.round(qty)) : 1;

          var prefixMatch = lbl.match(/^(Angle\s*\d+|Multiple Angles)\s*[:\-]\s*(.+)$/i);
          if (prefixMatch) {
            if (!angle) angle = prefixMatch[1];
            lbl = prefixMatch[2].trim();
          }
          var suffixMatch = lbl.match(/^(.+?)\s*\((Angle\s*\d+|Multiple Angles)\)$/i);
          if (suffixMatch) {
            lbl = suffixMatch[1].trim();
            if (!angle) angle = suffixMatch[2];
          }
          var qtyMatch = lbl.match(/^(?:~|approx\.?\s*)?(\d{1,2})\s*(?:x|\u00D7)?\s+(.+)$/i);
          if (qtyMatch && qty === 1) {
            var parsedQ = parseInt(qtyMatch[1], 10);
            if (parsedQ >= 2 && parsedQ <= 99 && !/^(ft|foot|seat|seater|drawer|door|piece|tier|shelf|gallon|inch|lb)/i.test(qtyMatch[2])) {
              qty = parsedQ;
              lbl = qtyMatch[2].trim();
            }
          }
          if (!lbl) return;
          lbl = lbl.charAt(0).toUpperCase() + lbl.slice(1);
          var key = lbl.toLowerCase();
          if (byKey[key]) {
            byKey[key].qty = Math.min(99, (byKey[key].qty || 1) + qty);
            if (multiAngle && angle && byKey[key].angle && byKey[key].angle !== angle) {
              byKey[key].angle = 'Multiple Angles';
            }
            return;
          }
          var entry = {
            label: lbl,
            qty: qty,
            category: String(rawCat || '').trim(),
            angle: multiAngle ? (angle || ('Angle ' + ((out.length % apexState.photos.length) + 1))) : '',
            isCustom: false,
            checked: true
          };
          byKey[key] = entry;
          out.push(entry);
        }
        if (data && Array.isArray(data.detectedItemDetails) && data.detectedItemDetails.length) {
          data.detectedItemDetails.forEach(function (d) {
            if (d && typeof d === 'object') pushItem(d.label, d.angle, d.qty, d.category);
          });
        }
        if (!out.length && data && Array.isArray(data.detectedItems) && data.detectedItems.length) {
          data.detectedItems.forEach(function (lbl) { pushItem(lbl, '', 1, ''); });
        }
        var concrete = out.filter(function (x) { return !isGenericPlaceholder(x.label); });
        if (concrete.length) out = concrete;

        if (!out.length && data && Array.isArray(data.detectedSpecialtyItems) && data.detectedSpecialtyItems.length) {
          data.detectedSpecialtyItems.forEach(function (lbl) { pushItem(lbl, '', 1, 'Specialty'); });
        }
        if (!out.length && data && Array.isArray(data.summaryBullets) && data.summaryBullets.length) {
          data.summaryBullets.slice(0, 6).forEach(function (b) { pushItem(b, '', 1, ''); });
        }
        if (!out.length && data && data.recommendedLoadTier) {
          pushItem(data.recommendedLoadTier + ' mixed haul items', '', 1, '');
        }
        if (!out.length) {
          pushItem('Mixed household / garage pile items (edit or add specifics)', '', 1, '');
        }
        return out;
      }

      function renderApexDetectedItems() {
        if (!apexDetectedItemsList) return;
        apexDetectedItemsList.innerHTML = '';
        if (!apexState.detectedItems.length) {
          var empty = document.createElement('span');
          empty.className = 'apex-q-hint';
          empty.textContent = (apexInsightPending || apexState.visionLoading)
            ? 'Gemini Vision is scanning your photo(s) for individual items...'
            : 'No items listed yet \u2014 add any items below.';
          apexDetectedItemsList.appendChild(empty);
          return;
        }
        var showAngle = apexState.photos.length > 1;
        apexState.detectedItems.forEach(function (it, idx) {
          var isChecked = it.checked !== false;
          var qty = Number(it.qty) || 1;
          var matchedSpec = detectApexSpecialtyForLabel(it.label);
          var row = document.createElement('div');
          row.className = 'apex-item-row' +
            (it.isCustom ? ' is-custom' : '') +
            (matchedSpec && isChecked ? ' is-specialty' : '') +
            (isChecked ? '' : ' is-unchecked');

          var cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'apex-item-check';
          cb.checked = isChecked;
          cb.setAttribute('aria-label', 'Include ' + it.label);
          cb.addEventListener('change', function () {
            it.checked = cb.checked;
            row.classList.toggle('is-unchecked', !it.checked);
            row.classList.toggle('is-specialty', Boolean(matchedSpec && it.checked));
          });

          var inp = document.createElement('input');
          inp.type = 'text';
          inp.className = 'apex-item-edit-input';
          inp.value = it.label;
          inp.setAttribute('aria-label', 'Edit item name');
          inp.addEventListener('input', function () {
            it.label = inp.value;
          });
          inp.addEventListener('change', function () {
            it.label = inp.value.trim() || it.label;
            applyCustomItemSignals(it.label);
            renderApexDetectedItems();
          });

          var stepper = document.createElement('div');
          stepper.className = 'apex-qty-stepper';
          var decBtn = document.createElement('button');
          decBtn.type = 'button';
          decBtn.className = 'apex-qty-btn';
          decBtn.setAttribute('aria-label', 'Decrease quantity for ' + it.label);
          decBtn.textContent = '\u2212';
          var qtyVal = document.createElement('span');
          qtyVal.className = 'apex-qty-val';
          qtyVal.textContent = '\u00D7' + qty;
          var incBtn = document.createElement('button');
          incBtn.type = 'button';
          incBtn.className = 'apex-qty-btn';
          incBtn.setAttribute('aria-label', 'Increase quantity for ' + it.label);
          incBtn.textContent = '+';
          decBtn.addEventListener('click', function () {
            it.qty = Math.max(1, (Number(it.qty) || 1) - 1);
            qtyVal.textContent = '\u00D7' + it.qty;
          });
          incBtn.addEventListener('click', function () {
            it.qty = Math.min(99, (Number(it.qty) || 1) + 1);
            qtyVal.textContent = '\u00D7' + it.qty;
          });
          stepper.appendChild(decBtn);
          stepper.appendChild(qtyVal);
          stepper.appendChild(incBtn);

          row.appendChild(cb);
          row.appendChild(inp);
          row.appendChild(stepper);

          if (matchedSpec) {
            var specBadge = document.createElement('span');
            specBadge.className = 'apex-item-specialty-badge';
            specBadge.textContent = matchedSpec;
            row.appendChild(specBadge);
          }

          if (showAngle && it.angle && !it.isCustom) {
            var angBadge = document.createElement('span');
            angBadge.className = 'apex-item-angle-badge';
            angBadge.textContent = it.angle;
            row.appendChild(angBadge);
          }

          var tag = document.createElement('span');
          tag.className = 'apex-item-tag';
          tag.textContent = it.isCustom ? 'Added' : 'AI';

          var rm = document.createElement('button');
          rm.type = 'button';
          rm.className = 'apex-item-rm-btn';
          rm.setAttribute('aria-label', 'Remove ' + it.label);
          rm.textContent = '\u00D7';
          rm.addEventListener('click', function () {
            apexState.detectedItems.splice(idx, 1);
            renderApexDetectedItems();
          });

          row.appendChild(tag);
          row.appendChild(rm);
          apexDetectedItemsList.appendChild(row);
        });
      }

      function renderApexFollowups() {
        if (!apexFollowupList) return;
        apexFollowupList.innerHTML = '';
        var list = apexState.followups.length ? apexState.followups : APEX_DEFAULT_FOLLOWUPS.map(function (q) {
          return { question: q.question, options: q.options.slice(), answer: '' };
        });
        if (!apexState.followups.length) apexState.followups = list;
        list.forEach(function (qObj) {
          var card = document.createElement('div');
          card.className = 'apex-followup-card';
          var p = document.createElement('p');
          p.className = 'apex-followup-q';
          p.textContent = qObj.question;
          var optsWrap = document.createElement('div');
          optsWrap.className = 'apex-followup-opts';
          (qObj.options || ['Yes', 'No', 'Not sure']).forEach(function (opt) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'apex-followup-opt' + (qObj.answer === opt ? ' is-selected' : '');
            b.textContent = opt;
            b.addEventListener('click', function () {
              qObj.answer = opt;
              if (/curbside|driveway/i.test(opt)) apexState.access = 'Curbside / Driveway Ready';
              else if (/upstairs|stairs|basement/i.test(opt)) apexState.access = 'Inside Carry / Stairs';
              else if (/garage|ground/i.test(opt)) apexState.access = 'Standard Ground / Garage';
              if (/paint|chemical|hazard/i.test(opt)) apexState.hazardFlag = true;
              syncApexCardSelections();
              renderApexFollowups();
            });
            optsWrap.appendChild(b);
          });
          card.appendChild(p);
          card.appendChild(optsWrap);
          apexFollowupList.appendChild(card);
        });
      }

      function addCustomApexItem() {
        var val = apexCustomItemInput ? apexCustomItemInput.value.trim() : '';
        if (!val) return;
        apexState.detectedItems.push({ label: val, qty: 1, isCustom: true, checked: true });
        if (apexCustomItemInput) apexCustomItemInput.value = '';
        applyCustomItemSignals(val);
        renderApexDetectedItems();
      }
      if (apexAddCustomItemBtn) apexAddCustomItemBtn.addEventListener('click', addCustomApexItem);
      if (apexCustomItemInput) {
        apexCustomItemInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); addCustomApexItem(); }
        });
      }
      if (apexReviewAdjustLoadBtn && apexReviewLoadGrid) {
        apexReviewAdjustLoadBtn.addEventListener('click', function () {
          apexReviewLoadGrid.hidden = !apexReviewLoadGrid.hidden;
          apexState.manualOverride = !apexReviewLoadGrid.hidden;
          syncApexTierPrices();
        });
      }

      function analyzeApexPhotosWithVision() {
        if (!apexState.photos.length) return;
        var seq = ++apexRequestSeq;
        apexInsightPending = true;
        apexState.visionLoading = true;
        setApexVisionPills('AI Vision analyzing ' + apexState.photos.length + ' photo' + (apexState.photos.length > 1 ? 's' : '') + '...', false, true);
        if (apexReviewVolumeSummary) apexReviewVolumeSummary.textContent = 'Detecting truck-load volume, cubic yards & visible items...';
        syncApexThinkingLocks();
        renderApexDetectedItems();
        renderApexFollowups();

        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 25000) : null;

        fetch(APEX_API_BASE + '/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            clientId: 'apex-haul',
            prompt: 'Inspect all ' + apexState.photos.length + ' uploaded Phoenix junk pile angle photo(s) together (avoid double-counting items across angles). You MUST return concrete visible item names in detectedItems[] and detectedItemDetails[] (with Angle 1/Angle 2/Angle 3 tags when multiple photos are provided), 2-3 practical clarifyingQuestions with quick-tap options, recommendedLoadTier, truckLoadPercent, estimatedCubicYards, photoConfidence, and detectedSpecialtyItems[].',
            zip: apexState.location || 'Phoenix, AZ 85004',
            images: apexState.photos.map(function (p) { return { imageBase64: p.aiVisionBase64, imageMimeType: 'image/jpeg' }; })
          }),
          signal: controller ? controller.signal : undefined
        })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (data) {
            if (seq !== apexRequestSeq) return;
            apexInsightPending = false;
            apexState.visionLoading = false;
            if (data && data.ok) {
              apexState.visionData = data;
              apexState.visionMeta = {
                recommendedLoadTier: data.recommendedLoadTier || '',
                truckLoadPercent: data.truckLoadPercent || '',
                estimatedCubicYards: data.estimatedCubicYards || '',
                detectedSpecialtyItems: Array.isArray(data.detectedSpecialtyItems) ? data.detectedSpecialtyItems : [],
                photoConfidence: data.photoConfidence || 'Medium'
              };
              if (!apexState.manualOverride && data.recommendedLoadTier && APEX_LOAD_META[data.recommendedLoadTier]) {
                apexState.loadTier = data.recommendedLoadTier;
              }
              var customs = apexState.detectedItems.filter(function (x) { return x.isCustom; });
              apexState.detectedItems = deriveApexDetectedItems(data).concat(customs);
              apexState.detectedItems.forEach(function (it) { applyCustomItemSignals(it.label); });
              if (Array.isArray(data.clarifyingQuestions) && data.clarifyingQuestions.length) {
                apexState.followups = data.clarifyingQuestions.map(function (q) {
                  return { question: q.question || String(q), options: Array.isArray(q.options) && q.options.length ? q.options : ['Yes', 'No', 'Not sure'], answer: '' };
                });
              }
              if (Array.isArray(data.detectedSpecialtyItems)) {
                data.detectedSpecialtyItems.forEach(function (item) { applyCustomItemSignals(item); });
              }
              syncApexCardSelections();
              apexState.quote = calculateApexHaulQuote(apexState);
              var volLabel = apexState.loadTier + ' (' + (apexState.visionMeta.estimatedCubicYards || apexState.quote.loadMeta.yds) + ' \u2022 ' + apexState.visionMeta.photoConfidence + ' Confidence)';
              setApexVisionPills('\u2713 AI Vision complete: ' + volLabel, true, true);
              if (apexReviewVolumeSummary) apexReviewVolumeSummary.textContent = 'Estimated Load: ' + (apexState.visionMeta.truckLoadPercent || apexState.quote.loadMeta.pct) + ' \u2022 ' + (apexState.visionMeta.estimatedCubicYards || apexState.quote.loadMeta.yds);
              syncApexThinkingLocks();
              renderApexDetectedItems();
              renderApexFollowups();
              if (apexState.view === 'quote') renderApexQuoteScreen(apexState.quote, data);
            } else {
              var errReason = (data && data.error) ? String(data.error) : 'AI Vision temporarily unavailable';
              var customsFallback = apexState.detectedItems.filter(function (x) { return x.isCustom; });
              if (!apexState.detectedItems.length) {
                apexState.detectedItems = deriveApexDetectedItems(null).concat(customsFallback);
              }
              setApexVisionPills('Photos saved \u2014 ' + errReason, false, true);
              if (apexReviewVolumeSummary) apexReviewVolumeSummary.textContent = 'Photos saved safely. Review or add items below, or click Adjust truck load.';
              syncApexThinkingLocks();
              renderApexDetectedItems();
              renderApexFollowups();
            }
          })
          .catch(function () {
            if (seq !== apexRequestSeq) return;
            apexInsightPending = false;
            apexState.visionLoading = false;
            var customsErr = apexState.detectedItems.filter(function (x) { return x.isCustom; });
            if (!apexState.detectedItems.length) {
              apexState.detectedItems = deriveApexDetectedItems(null).concat(customsErr);
            }
            setApexVisionPills('Photos saved \u2014 AI Vision timed out; edit items below.', false, true);
            if (apexReviewVolumeSummary) apexReviewVolumeSummary.textContent = 'Photos saved safely. Review or add items below, or click Adjust truck load.';
            syncApexThinkingLocks();
            renderApexDetectedItems();
            renderApexFollowups();
          })
          .finally(function () { if (timer) clearTimeout(timer); });
      }

      if (apexContinuePhotoBtn) {
        apexContinuePhotoBtn.addEventListener('click', function () {
          if (!apexState.photos.length) return;
          apexState.mode = 'photo';
          renderApexView('review');
        });
      }

      if (apexChooseManualBtn) {
        apexChooseManualBtn.addEventListener('click', function () {
          apexState.mode = 'manual';
          syncApexTierPrices();
          renderApexView('load');
        });
      }

      if (apexSwitchModeBtn) {
        apexSwitchModeBtn.addEventListener('click', function () {
          if (apexState.mode === 'photo') {
            apexState.mode = 'manual';
            syncApexTierPrices();
            renderApexView('load');
          } else {
            apexState.mode = 'photo';
            renderApexView('method');
          }
        });
      }

      var apexUseGpsBtn = document.getElementById('apexUseGpsBtn');
      var apexFindOnMapBtn = document.getElementById('apexFindOnMapBtn');
      var apexSampleZipBtn = document.getElementById('apexSampleZipBtn');
      var apexMapCtrl = createDemoMapController({
        clientId: 'apex-haul',
        accentColor: '#166534',
        containerEl: document.getElementById('apexLocationMap'),
        baseNameEl: document.getElementById('apexDistanceBaseName'),
        kmEl: document.getElementById('apexDistanceKm'),
        pillEl: document.getElementById('apexDistanceTierPill'),
        statusEl: document.getElementById('apexMapStatus'),
        gpsBtn: apexUseGpsBtn,
        findBtn: apexFindOnMapBtn,
        emptyHint: 'Tap map, drag pin, or enter Phoenix ZIP for km distance',
        defaultPill: '0\u201330 km: $0.00',
        describeTier: function (km) {
          var loc = findLiveItemPrice('apex-haul', /phoenix metro local travel/i, 0);
          var ext = findLiveItemPrice('apex-haul', /extended valley travel|30\.1-50/i, 25);
          var out = findLiveItemPrice('apex-haul', /outer-metro travel|50\.1-75/i, 45);
          if (km <= 30) return { label: '$' + loc.toFixed(2) + ' Included (0\u201330 km)', isManual: false };
          if (km <= 50) return { label: '+$' + ext.toFixed(2) + ' (30.1\u201350 km)', isManual: false };
          if (km <= 75) return { label: '+$' + out.toFixed(2) + ' (50.1\u201375 km)', isManual: false };
          return { label: '>75 km: Manual Quote', isManual: true };
        },
        getPin: function () {
          return apexState.pinLat != null ? { lat: apexState.pinLat, lng: apexState.pinLng } : null;
        },
        onPinChange: function (lat, lng, km) {
          apexState.pinLat = lat;
          apexState.pinLng = lng;
          apexState.distanceKm = km;
          setApexErr(apexStepErr, '');
        },
        onGpsPinned: function (lat, lng) {
          if (apexLocationInput && !apexLocationInput.value.trim()) {
            apexLocationInput.value = 'Pinned GPS (' + lat.toFixed(4) + ', ' + lng.toFixed(4) + ')';
            apexState.location = apexLocationInput.value;
          }
        }
      });

      if (apexUseGpsBtn) apexUseGpsBtn.addEventListener('click', function () { apexMapCtrl.useGps(); });
      if (apexFindOnMapBtn) apexFindOnMapBtn.addEventListener('click', function () { apexMapCtrl.locateQuery(apexLocationInput ? apexLocationInput.value : ''); });
      if (apexSampleZipBtn && apexLocationInput) {
        apexSampleZipBtn.addEventListener('click', function () {
          apexLocationInput.value = '85004';
          apexState.location = '85004';
          setApexErr(apexStepErr, '');
          apexMapCtrl.locateQuery('85004');
        });
      }

      function calculateApexHaulQuote(state) {
        var meta = APEX_LOAD_META[state.loadTier] || APEX_LOAD_META['Half-Truck'];
        var baseLoad = findLiveItemPrice('apex-haul', meta.pat, meta.fallback);

        var specFees = {
          'Refrigerator / Freon': findLiveItemPrice('apex-haul', /refrigerator|freon/i, 35),
          'Mattress': findLiveItemPrice('apex-haul', /mattress/i, 25),
          'CRT TV / E-Waste': findLiveItemPrice('apex-haul', /crt tv|e-waste/i, 20),
          'Heavy Debris': findLiveItemPrice('apex-haul', /heavy debris|concrete/i, 75)
        };
        var specialtyTotal = 0;
        (state.specialty || []).forEach(function (s) { specialtyTotal += specFees[s] || 0; });

        var accessAdj = 0;
        if (state.access === 'Curbside / Driveway Ready') {
          accessAdj = findLiveItemPrice('apex-haul', /curbside|driveway ready/i, -20);
        } else if (state.access === 'Inside Carry / Stairs') {
          accessAdj = findLiveItemPrice('apex-haul', /inside carry|stairs/i, 30);
        }

        var baseInfo = DEMO_BASES_CACHE['apex-haul'];
        var zipM = String(state.location || '').match(/\b(\d{5})\b/);
        var zip5 = zipM ? zipM[1] : '';
        var distanceKm = typeof state.distanceKm === 'number' && isFinite(state.distanceKm)
          ? state.distanceKm
          : (zip5 && COMMON_ZIP_COORDS[zip5]
            ? estimateDrivingKm(baseInfo.lat, baseInfo.lng, COMMON_ZIP_COORDS[zip5][0], COMMON_ZIP_COORDS[zip5][1])
            : null);
        var isOutOfArea = distanceKm !== null ? distanceKm > 75 : false;
        var locFee = findLiveItemPrice('apex-haul', /phoenix metro local travel/i, 0);
        var extFee = findLiveItemPrice('apex-haul', /extended valley travel|30\.1-50/i, 25);
        var outFee = findLiveItemPrice('apex-haul', /outer-metro travel|50\.1-75/i, 45);
        var travelFee = isOutOfArea
          ? null
          : distanceKm !== null
          ? (distanceKm <= 30 ? locFee : distanceKm <= 50 ? extFee : outFee)
          : locFee;
        var travelTierLabel = isOutOfArea
          ? distanceKm.toFixed(1) + ' km (>75 km manual quote)'
          : distanceKm !== null
          ? (distanceKm <= 30 ? distanceKm.toFixed(1) + ' km (0\u201330 km $' + locFee + ')' : distanceKm <= 50 ? distanceKm.toFixed(1) + ' km (30.1\u201350 km +$' + extFee + ')' : distanceKm.toFixed(1) + ' km (50.1\u201375 km +$' + outFee + ')')
          : 'Phoenix local (0\u201330 km)';

        var subtotal = Math.max(0, baseLoad + specialtyTotal + accessAdj);
        var total = isOutOfArea ? subtotal : subtotal + travelFee;
        var formattedTotal = isOutOfArea
          ? '$' + subtotal.toFixed(2) + ' + Travel Fee (TBD)'
          : '$' + total.toFixed(2);

        return {
          baseLoad: baseLoad,
          specialtyTotal: specialtyTotal,
          accessAdj: accessAdj,
          travelFee: travelFee,
          isOutOfArea: isOutOfArea,
          distanceKm: distanceKm,
          baseLocation: baseInfo.baseLocation,
          travelTierLabel: travelTierLabel,
          total: total,
          formattedTotal: formattedTotal,
          loadMeta: meta
        };
      }

      function buildApexScopeAlerts(state, quote) {
        var alerts = [];
        if (state.hazardFlag) {
          alerts.push('**Hazardous Materials:** Paint, fuel, or chemicals cannot be hauled under standard Phoenix pricing.');
        }
        if ((state.specialty || []).indexOf('Refrigerator / Freon') !== -1) {
          alerts.push('**Freon Handling:** Empty fridge/freezer before pickup for certified refrigerant disposal.');
        }
        if ((state.specialty || []).indexOf('Heavy Debris') !== -1) {
          alerts.push('**Heavy Material Limit:** Concrete/tile loads are bed-height capped for axle safety.');
        }
        if (state.access === 'Inside Carry / Stairs') {
          alerts.push('**Stair Carry:** Clear hallways and doorways for safe 2-person crew navigation.');
        }
        if (quote.isOutOfArea) {
          alerts.push('**Travel Radius:** ' + quote.distanceKm.toFixed(1) + ' km from Phoenix (>75 km); travel quoted manually.');
        }
        return alerts.slice(0, 3);
      }

      function buildApexReasoningTrace(state, quote) {
        return [
          '**Truck Load:** ' + state.loadTier + ' (' + quote.loadMeta.yds + ') sets base at $' + quote.baseLoad.toFixed(2) + '.',
          state.specialty.length
            ? '**Specialty Items:** ' + state.specialty.join(', ') + ' adds +$' + quote.specialtyTotal.toFixed(2) + '.'
            : '**Specialty Items:** $0.00 — no Freon, mattress, e-waste, or heavy debris.',
          '**Access:** ' + state.access + ' adjusts total by ' + (quote.accessAdj < 0 ? '-$' + Math.abs(quote.accessAdj).toFixed(2) : '+$' + quote.accessAdj.toFixed(2)) + '.',
          quote.isOutOfArea
            ? '**Phoenix Travel:** ' + quote.travelTierLabel + '; subtotal ' + quote.formattedTotal + '.'
            : '**Phoenix Travel:** $' + quote.travelFee.toFixed(2) + ' (' + quote.travelTierLabel + '); total ' + quote.formattedTotal + '.'
        ];
      }

      function syncApexCardSelections() {
        apexModal.querySelectorAll('[data-apex-single="loadTier"]').forEach(function (b) {
          var on = b.getAttribute('data-value') === apexState.loadTier;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        apexModal.querySelectorAll('[data-apex-single="access"]').forEach(function (b) {
          var on = b.getAttribute('data-value') === apexState.access;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        apexModal.querySelectorAll('[data-apex-multi="specialty"]').forEach(function (b) {
          var on = apexState.specialty.indexOf(b.getAttribute('data-value')) !== -1;
          b.classList.toggle('is-selected', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }

      function renderApexQuoteScreen(quote, liveData) {
        var vm = apexState.visionMeta;
        var photoCount = apexState.photos.length;
        if (apexVolumeHeadline && apexVolumeSub && apexConfidencePill) {
          if (vm && photoCount) {
            apexVolumeHeadline.textContent = 'AI Vision Estimate: ' + (vm.truckLoadPercent || quote.loadMeta.pct) + ' \u2022 ' + (vm.estimatedCubicYards || quote.loadMeta.yds);
            apexVolumeSub.textContent = 'Analyzed from ' + photoCount + ' angle photo' + (photoCount > 1 ? 's' : '') + (vm.detectedSpecialtyItems && vm.detectedSpecialtyItems.length ? ' \u2022 Spotted: ' + vm.detectedSpecialtyItems.join(', ') : '');
            apexConfidencePill.textContent = (vm.photoConfidence || 'High') + ' Confidence';
            apexConfidencePill.classList.toggle('is-amber', vm.photoConfidence !== 'High');
          } else if (photoCount && apexInsightPending) {
            apexVolumeHeadline.textContent = 'Analyzing ' + photoCount + ' Photo' + (photoCount > 1 ? 's' : '') + ' with Gemini Vision\u2026';
            apexVolumeSub.textContent = 'Detecting truck-load percentage, cubic yards, and specialty items';
            apexConfidencePill.textContent = 'Scanning';
            apexConfidencePill.classList.add('is-amber');
          } else {
            apexVolumeHeadline.textContent = 'Estimated Volume: ' + quote.loadMeta.pct + ' \u2022 ' + quote.loadMeta.yds;
            apexVolumeSub.textContent = photoCount ? photoCount + ' angle photo' + (photoCount > 1 ? 's' : '') + ' attached for Drive archiving' : 'Manual selection (upload photos on Step 1 for live Gemini Vision analysis)';
            apexConfidencePill.textContent = photoCount ? 'Photos Ready' : 'Manual';
            apexConfidencePill.classList.remove('is-amber');
          }
        }

        if (apexSwitchModeBtn) {
          apexSwitchModeBtn.textContent = apexState.mode === 'photo'
            ? 'Switch to Manual Truck Size'
            : 'Upload Photos Instead';
        }
        if (apexSummaryList) {
          var rows = [
            ['Load Size', apexState.loadTier],
            ['Specialty Items', apexState.specialty.length ? apexState.specialty.join(', ') : 'None'],
            ['Access', apexState.access],
            ['Photos Attached', photoCount ? photoCount + ' angle' + (photoCount > 1 ? 's' : '') : 'None'],
            ['Location', apexState.location],
            ['Window', (apexState.dateVal || 'Flexible') + ' \u2022 ' + apexState.timeOption]
          ];
          apexSummaryList.innerHTML = '';
          rows.forEach(function (pair) {
            var div = document.createElement('div');
            div.className = 'apex-summary-row';
            var dt = document.createElement('dt'); dt.textContent = pair[0];
            var dd = document.createElement('dd'); dd.textContent = pair[1];
            div.appendChild(dt); div.appendChild(dd);
            apexSummaryList.appendChild(div);
          });
        }

        if (apexFeeBase) apexFeeBase.textContent = '$' + quote.baseLoad.toFixed(2);
        if (apexFeeSpecialty) apexFeeSpecialty.textContent = '$' + quote.specialtyTotal.toFixed(2);
        if (apexFeeAccess) apexFeeAccess.textContent = quote.accessAdj < 0 ? '-$' + Math.abs(quote.accessAdj).toFixed(2) : '$' + quote.accessAdj.toFixed(2);
        if (apexFeeTravel) {
          apexFeeTravel.textContent = quote.isOutOfArea
            ? 'Manual Quote (' + quote.distanceKm.toFixed(1) + ' km)'
            : '$' + quote.travelFee.toFixed(2) + (quote.distanceKm !== null ? ' (' + quote.distanceKm.toFixed(1) + ' km)' : '');
        }
        if (apexFeeTotal) apexFeeTotal.textContent = quote.formattedTotal;
        if (apexSheetSyncPill) apexSheetSyncPill.hidden = !Boolean(DEMO_BASES_CACHE['apex-haul'] && DEMO_BASES_CACHE['apex-haul'].synced);

        var detAlerts = buildApexScopeAlerts(apexState, quote);
        var detTrace = buildApexReasoningTrace(apexState, quote);
        var liveAlerts = liveData && Array.isArray(liveData.scopeAlerts) ? liveData.scopeAlerts.slice(0, 3) : [];
        var liveTrace = liveData && Array.isArray(liveData.reasoningTrace) ? liveData.reasoningTrace.slice(0, 5) : [];
        var alerts = (detAlerts.length === 0 && !photoCount) ? [] : (detAlerts.length ? detAlerts : liveAlerts);
        var trace = liveTrace.length >= 3 ? liveTrace : detTrace;
        var source = liveData && (alerts === liveAlerts || trace === liveTrace) ? 'Live Gemini Vision' : 'Instant Load Check';

        fillScannableInsightList(apexScopeCatcherList, alerts);
        fillScannableInsightList(apexReasoningTraceList, trace);
        if (apexScopeCatcherCard) apexScopeCatcherCard.hidden = alerts.length === 0;
        if (apexInsightStatus) {
          apexInsightStatus.textContent = apexInsightPending
            ? (photoCount ? 'Gemini Vision is inspecting your photos\u2026' : 'AI estimator is verifying Phoenix scope\u2026')
            : source === 'Live Gemini Vision'
            ? 'Reviewed live by Gemini Vision AI.'
            : 'Instant Phoenix load & distance check based on your selections.';
        }
        apexLastInsight = { alerts: stripMdBold(alerts), trace: stripMdBold(trace), source: source };
      }

      function requestApexAiReview(quote) {
        var seq = ++apexRequestSeq;
        apexInsightPending = true;
        renderApexQuoteScreen(quote, null);

        var promptLines = [
          'Guided Junk Removal Intake (Apex Haul & Junk Removal — Phoenix, AZ):',
          '- Selected Load Tier: ' + apexState.loadTier + ' (' + quote.loadMeta.yds + ')',
          '- Specialty Items: ' + (apexState.specialty.length ? apexState.specialty.join(', ') : 'None'),
          '- Access: ' + apexState.access,
          (function () {
            var activeItems = apexState.detectedItems.filter(function (x) { return x.checked !== false && String(x.label || '').trim(); });
            return activeItems.length ? '- Confirmed Items: ' + activeItems.map(formatApexItemLabel).join(', ') : '';
          })(),
          '- Location: ' + apexState.location + (quote.distanceKm !== null ? ' (' + quote.distanceKm.toFixed(1) + ' km from ' + quote.baseLocation + ')' : ''),
          '- Travel Tier: ' + quote.travelTierLabel,
          apexState.notes ? '- Notes: ' + apexState.notes : '',
          '- Deterministic Total: ' + quote.formattedTotal
        ].filter(Boolean);

        var bodyObj = {
          clientId: 'apex-haul',
          prompt: promptLines.join('\n'),
          zip: apexState.location || '85004'
        };
        if (apexState.photos.length) {
          bodyObj.images = apexState.photos.map(function (p) { return { imageBase64: p.aiVisionBase64, imageMimeType: 'image/jpeg' }; });
        }

        var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 22000) : null;

        fetch(APEX_API_BASE + '/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(bodyObj),
          signal: controller ? controller.signal : undefined
        })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (data) {
            if (seq !== apexRequestSeq) return;
            apexInsightPending = false;
            renderApexQuoteScreen(quote, data && data.ok ? data : null);
          })
          .catch(function () {
            if (seq !== apexRequestSeq) return;
            apexInsightPending = false;
            renderApexQuoteScreen(quote, null);
          })
          .finally(function () { if (timer) clearTimeout(timer); });
      }

      function renderApexView(view) {
        setApexErr(apexStepErr, '');
        setApexErr(apexBookErr, '');
        apexState.view = view;
        apexModal.querySelectorAll('[data-apex-view]').forEach(function (sec) {
          sec.hidden = sec.getAttribute('data-apex-view') !== view;
        });

        var isSuccess = view === 'success';
        var flow = APEX_FLOWS[apexState.mode] || APEX_FLOWS.photo;
        var idx = -1;
        for (var i = 0; i < flow.length; i++) {
          if (flow[i].view === view) { idx = i; break; }
        }

        if (apexStepperWrap) apexStepperWrap.hidden = isSuccess;
        if (apexStepperList && !isSuccess) {
          apexStepperList.innerHTML = '';
          flow.forEach(function (stepObj, stepIdx) {
            var li = document.createElement('li');
            li.className = 'apex-step-node' + (stepIdx < idx ? ' is-completed' : stepIdx === idx ? ' is-active' : '');
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'apex-stepper-btn';
            btn.setAttribute('aria-label', 'Step ' + (stepIdx + 1) + ': ' + stepObj.label);
            var numSp = document.createElement('span');
            numSp.className = 'apex-node-num';
            numSp.textContent = String(stepIdx + 1);
            var chkSp = document.createElement('span');
            chkSp.className = 'apex-node-check';
            chkSp.setAttribute('aria-hidden', 'true');
            chkSp.innerHTML = '&#10003;';
            btn.appendChild(numSp);
            btn.appendChild(chkSp);
            if (stepIdx < idx) {
              btn.addEventListener('click', function () {
                if (apexState.visionLoading && apexState.view === 'review') return;
                renderApexView(stepObj.view);
              });
            }
            var lbl = document.createElement('span');
            lbl.className = 'apex-stepper-label';
            lbl.textContent = stepObj.label;
            li.appendChild(btn);
            li.appendChild(lbl);
            apexStepperList.appendChild(li);
          });
        }
        if (apexStepPill) {
          apexStepPill.hidden = true;
        }

        if (apexNav) {
          var isStep1 = view === 'method';
          var hideNav = isSuccess || view === 'quote' || isStep1;
          apexNav.hidden = hideNav;
          apexNav.classList.toggle('is-step1', isStep1);
        }
        if (apexBackBtn) apexBackBtn.hidden = idx <= 0;
        if (apexNextBtn) {
          apexNextBtn.textContent = view === 'location' ? 'Calculate Instant Quote \u2192' : 'Continue \u2192';
        }
        if (view === 'load') syncApexTierPrices();
        if (view === 'review') {
          syncApexTierPrices();
          syncApexCardSelections();
          renderApexDetectedItems();
          renderApexFollowups();
          if (apexState.photos.length && !apexState.visionData && !apexInsightPending) {
            analyzeApexPhotosWithVision();
          }
        }
        syncApexThinkingLocks();
        if (view === 'location') {
          if (apexLocationVisionPill) apexLocationVisionPill.hidden = !(apexState.mode === 'photo' && apexState.photos.length > 0);
          apexMapCtrl.ensureInit();
        }
        var b = apexModal.querySelector('.apex-guided-body');
        if (b) b.scrollTop = 0;
      }

      function resetApexState() {
        apexState.mode = 'photo';
        apexState.view = 'method';
        apexState.loadTier = 'Half-Truck';
        apexState.specialty = [];
        apexState.access = 'Standard Ground / Garage';
        apexState.notes = '';
        apexState.location = '';
        apexState.pinLat = null;
        apexState.pinLng = null;
        apexState.distanceKm = null;
        apexState.dateVal = '';
        apexState.timeOption = 'Morning (8 AM - 12 PM)';
        apexState.name = '';
        apexState.phone = '';
        apexState.email = '';
        apexState.photos = [];
        apexState.detectedItems = [];
        apexState.followups = [];
        apexState.hazardFlag = false;
        apexState.manualOverride = false;
        apexState.visionMeta = null;
        apexState.visionData = null;
        apexState.visionLoading = false;
        apexState.quote = null;
        if (apexPhotoInput) apexPhotoInput.value = '';
        if (apexReviewLoadGrid) apexReviewLoadGrid.hidden = true;
        renderApexPhotoGallery();
        setApexVisionPills('', false, false);
        if (apexSuccessDriveNote) apexSuccessDriveNote.hidden = true;
        if (apexNotesInput) apexNotesInput.value = '';
        if (apexLocationInput) apexLocationInput.value = '';
        if (apexDateInput) apexDateInput.value = '';
        if (apexContactName) apexContactName.value = '';
        if (apexContactPhone) apexContactPhone.value = '';
        if (apexContactEmail) apexContactEmail.value = '';
        syncApexCardSelections();
        apexMapCtrl.reset();
      }

      apexModal.querySelectorAll('[data-apex-single]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var field = btn.getAttribute('data-apex-single');
          apexState[field] = btn.getAttribute('data-value') || '';
          apexModal.querySelectorAll('[data-apex-single="' + field + '"]').forEach(function (sib) {
            var on = sib === btn;
            sib.classList.toggle('is-selected', on);
            sib.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          setApexErr(apexStepErr, '');
        });
      });

      apexModal.querySelectorAll('[data-apex-multi="specialty"]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var val = btn.getAttribute('data-value') || '';
          var idx = apexState.specialty.indexOf(val);
          if (idx === -1) apexState.specialty.push(val);
          else apexState.specialty.splice(idx, 1);
          syncApexCardSelections();
        });
      });

      if (apexBackBtn) {
        apexBackBtn.addEventListener('click', function () {
          if (apexState.visionLoading && apexState.view === 'review') return;
          var flow = APEX_FLOWS[apexState.mode] || APEX_FLOWS.photo;
          for (var i = 0; i < flow.length; i++) {
            if (flow[i].view === apexState.view && i > 0) {
              renderApexView(flow[i - 1].view);
              return;
            }
          }
        });
      }
      if (apexQuoteBackBtn) apexQuoteBackBtn.addEventListener('click', function () { renderApexView('location'); });

      if (apexNextBtn) {
        apexNextBtn.addEventListener('click', function () {
          if (apexState.visionLoading && apexState.view === 'review') return;
          if (apexState.view === 'items') {
            apexState.notes = apexNotesInput ? apexNotesInput.value.trim() : '';
          }
          if (apexState.view === 'location') {
            apexState.location = apexLocationInput ? apexLocationInput.value.trim() : '';
            if (!apexState.location && apexState.pinLat != null) {
              apexState.location = 'Pinned location (' + (apexState.distanceKm != null ? apexState.distanceKm.toFixed(1) + ' km' : 'Phoenix pin') + ')';
              if (apexLocationInput) apexLocationInput.value = apexState.location;
            }
            apexState.dateVal = apexDateInput ? apexDateInput.value.trim() : '';
            apexState.name = apexContactName ? apexContactName.value.trim() : '';
            apexState.phone = apexContactPhone ? apexContactPhone.value.trim() : '';
            apexState.email = apexContactEmail ? apexContactEmail.value.trim() : '';
            if (!apexState.location) { setApexErr(apexStepErr, 'Please enter a Phoenix address/ZIP or drop a pin on the map.'); return; }
            if (!apexState.dateVal) { setApexErr(apexStepErr, 'Please select your preferred pickup date.'); return; }
            if (!apexState.name || !apexState.phone) { setApexErr(apexStepErr, 'Please enter your name and phone number.'); return; }

            var quote = calculateApexHaulQuote(apexState);
            apexState.quote = quote;
            syncInsightDetails(apexReasoningDetails);
            renderApexView('quote');
            if (apexState.mode === 'photo' && apexState.photos.length && apexState.visionData && !apexInsightPending) {
              renderApexQuoteScreen(quote, apexState.visionData);
            } else if (!apexInsightPending) {
              requestApexAiReview(quote);
            } else {
              renderApexQuoteScreen(quote, null);
            }
            return;
          }
          var flow = APEX_FLOWS[apexState.mode] || APEX_FLOWS.photo;
          for (var i = 0; i < flow.length; i++) {
            if (flow[i].view === apexState.view && i + 1 < flow.length) {
              renderApexView(flow[i + 1].view);
              return;
            }
          }
        });
      }

      if (apexRequestHaulBtn) {
        apexRequestHaulBtn.addEventListener('click', function () {
          setApexErr(apexBookErr, '');
          apexRequestHaulBtn.disabled = true;
          if (apexQuoteBackBtn) apexQuoteBackBtn.disabled = true;
          if (apexBookThinking) apexBookThinking.hidden = false;

          var q = apexState.quote || calculateApexHaulQuote(apexState);
          var tz = '';
          try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
          var locWithTz = apexState.location +
            (q.distanceKm !== null ? ' [' + q.distanceKm.toFixed(1) + ' km from ' + q.baseLocation + ']' : '') +
            (tz ? ' (' + tz + ')' : '');
          var activeBookItems = apexState.detectedItems.filter(function (x) { return x.checked !== false && String(x.label || '').trim(); });
          var itemsSummary = activeBookItems.length
            ? ' | Items: ' + activeBookItems.map(formatApexItemLabel).join(', ')
            : '';
          var qaSummary = apexState.followups
            .filter(function (q) { return q.answer; })
            .map(function (q) { return q.question + ' -> ' + q.answer; })
            .join('; ');
          var summaryText = '[DEMO: Apex Haul & Junk Removal] ' +
            apexState.loadTier + ' (' + q.loadMeta.yds + ') | ' +
            'Specialty: ' + (apexState.specialty.length ? apexState.specialty.join(', ') : 'None') + ' | ' +
            'Access: ' + apexState.access + itemsSummary +
            (apexState.notes ? ' | Notes: ' + apexState.notes : '');
          var aiNotesStr = [
            apexState.visionMeta ? 'AI Vision: ' + (apexState.visionMeta.truckLoadPercent || q.loadMeta.pct) + ' / ' + (apexState.visionMeta.estimatedCubicYards || q.loadMeta.yds) + ' (' + apexState.visionMeta.photoConfidence + ' Confidence)' : '',
            qaSummary ? 'Follow-Up Q&A: ' + qaSummary : '',
            'AI Scope Check (' + apexLastInsight.source + '): ' + (apexLastInsight.alerts.length ? apexLastInsight.alerts.join(' | ') : 'No compliance flags'),
            'How the AI Scoped This: ' + apexLastInsight.trace.join(' | ')
          ].filter(Boolean).join(' || ');

          var payload = {
            leadType: 'demo',
            name: apexState.name,
            phone: apexState.phone,
            email: apexState.email,
            zip: locWithTz,
            pinnedCoords: apexState.pinLat != null && apexState.pinLng != null ? apexState.pinLat.toFixed(5) + ',' + apexState.pinLng.toFixed(5) : '',
            mapsQuery: apexState.location && apexState.location.indexOf('Pinned') !== 0 ? apexState.location : 'Phoenix, AZ',
            summary: summaryText,
            estimateRange: q.formattedTotal,
            grandTotal: q.formattedTotal,
            preferredWindow: apexState.dateVal + ' \u2022 ' + apexState.timeOption + (tz ? ' (' + tz + ')' : ''),
            aiNotes: aiNotesStr
          };
          if (apexState.photos.length) {
            payload.images = apexState.photos.map(function (p, i) {
              return {
                imageBase64: p.fullResJpgBase64,
                imageMimeType: 'image/jpeg',
                imageFilename: 'angle-' + (i + 1) + '-pile.jpg',
                originalWebpBase64: p.originalWebpBase64 || '',
                originalWebpFilename: p.originalWebpBase64 ? ('angle-' + (i + 1) + '-original.webp') : ''
              };
            });
            payload.imageBase64 = apexState.photos[0].fullResJpgBase64;
            payload.imageMimeType = 'image/jpeg';
            payload.imageFilename = apexState.photos[0].filename || 'angle-1-pile.jpg';
            if (apexState.photos[0].originalWebpBase64) {
              payload.originalWebpBase64 = apexState.photos[0].originalWebpBase64;
              payload.originalWebpFilename = apexState.photos[0].webpFilename || 'angle-1-original.webp';
            }
            payload.driveFolderPath = APEX_DRIVE_PATH;
          }

          var hasApexPhotos = apexState.photos.length > 0;
          setModalDispatching(apexModal, true, {
            title: hasApexPhotos ? 'Uploading photos & sending your request...' : 'Sending your pickup request...',
            subtitle: hasApexPhotos
              ? "Uploading your photos... Please don't refresh or close this window."
              : "Please don't refresh or close this window \u2014 this only takes a few seconds.",
            stageSubtitle: hasApexPhotos ? "Finalizing your pickup request... Please don't refresh or close this window." : '',
            stageDelayMs: 2500
          });

          fetch(APEX_API_BASE + '/book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(payload)
          })
            .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; }); })
            .then(function (res) {
              if (!res.ok || !res.data || !res.data.ok) {
                setApexErr(apexBookErr, (res.data && res.data.error) || 'Could not submit pickup request. Please try again.');
                return;
              }
              if (apexSuccessLeadId) apexSuccessLeadId.textContent = res.data.leadId ? 'Reference: ' + res.data.leadId : '';
              if (apexSuccessDriveNote) {
                if (res.data.driveFolderUrl) {
                  apexSuccessDriveNote.innerHTML = '';
                  var a = document.createElement('a');
                  a.href = res.data.driveFolderUrl;
                  a.target = '_blank';
                  a.rel = 'noopener noreferrer';
                  a.textContent = '\u2713 Full-resolution photo filed in Google Drive \u2197';
                  apexSuccessDriveNote.appendChild(a);
                  apexSuccessDriveNote.hidden = false;
                } else {
                  apexSuccessDriveNote.hidden = true;
                }
              }
              renderApexView('success');
            })
            .catch(function () { setApexErr(apexBookErr, 'Connection issue while sending request. Please try again.'); })
            .finally(function () {
              setModalDispatching(apexModal, false);
              if (apexBookThinking) apexBookThinking.hidden = true;
              apexRequestHaulBtn.disabled = false;
              if (apexQuoteBackBtn) apexQuoteBackBtn.disabled = false;
            });
        });
      }

      function closeApexModal() {
        if (typeof apexModal.close === 'function' && apexModal.open) apexModal.close();
        else apexModal.removeAttribute('open');
        if (typeof window.__syncFloatingModalState === 'function') window.__syncFloatingModalState();
        if (apexTriggerEl && typeof apexTriggerEl.focus === 'function') apexTriggerEl.focus();
      }
      if (apexCloseBtn) apexCloseBtn.addEventListener('click', closeApexModal);
      if (apexSuccessCloseBtn) apexSuccessCloseBtn.addEventListener('click', closeApexModal);
      if (apexSuccessConvertBtn) {
        apexSuccessConvertBtn.addEventListener('click', function () {
          closeApexModal();
          if (typeof window.__openAgencyQuotePrefilled === 'function') {
            window.__openAgencyQuotePrefilled(
              apexTriggerEl,
              'I just tested the Apex Haul Photo-to-Quote AI Estimator and want a custom AI Vision Quote Engine built for my own business.'
            );
          }
        });
      }
      apexModal.addEventListener('cancel', function (e) { e.preventDefault(); });

      window.__openApexHaulGuidedModal = function (trigger) {
        apexTriggerEl = trigger || document.activeElement;
        fetchDemoBasesOnce(true).then(function () { syncApexTierPrices(); });
        resetApexState();
        renderApexView('method');
        if (typeof apexModal.showModal === 'function') apexModal.showModal();
        else apexModal.setAttribute('open', '');
        if (typeof window.__syncFloatingModalState === 'function') window.__syncFloatingModalState();
        if (apexCloseBtn) apexCloseBtn.focus({ preventScroll: true });
      };
    }
  });
})();
