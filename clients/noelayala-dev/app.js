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
  });
})();
