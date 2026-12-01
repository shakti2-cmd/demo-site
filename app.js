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
        theme === 'light' ? './assets/1st_section_BG_light.webp' : './assets/1st_section_BG.webp'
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
    altHeroBg.src = activeTheme === 'light' ? './assets/1st_section_BG.webp' : './assets/1st_section_BG_light.webp';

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

    // Interactive Recommended Fit filter pills above Rate Card
    var fitPills = document.querySelectorAll('[data-fit-filter]');
    var rateCards = document.querySelectorAll('.rate-card[data-tier]');
    if (fitPills.length && rateCards.length) {
      fitPills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          var targetTier = pill.getAttribute('data-fit-filter') || 'all';
          fitPills.forEach(function (p) {
            var active = p === pill;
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

    // Sticky Mobile Compare / Book Mini-Bar while viewing #packages / #comparison
    var mobilePkgBar = document.getElementById('mobilePackagesBar');
    var packagesSection = document.getElementById('packages');
    var contactSection = document.getElementById('contact');
    if (mobilePkgBar && packagesSection && 'IntersectionObserver' in window) {
      var inPackages = false;
      var inContact = false;
      var syncMobileBar = function () {
        mobilePkgBar.hidden = !(inPackages && !inContact);
      };
      var pkgObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === packagesSection) inPackages = entry.isIntersecting;
          if (entry.target === contactSection) inContact = entry.isIntersecting;
        });
        syncMobileBar();
      }, { threshold: 0.08 });
      pkgObserver.observe(packagesSection);
      if (contactSection) pkgObserver.observe(contactSection);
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

        var honeyField = contactForm.querySelector('input[name="_honey"]');
        if (honeyField && honeyField.value.trim() !== '') {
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

        var payload = {
          name: nameVal,
          email: emailVal,
          organization: (document.getElementById('organization') ? document.getElementById('organization').value.trim() : ''),
          engagement: (document.getElementById('engagement') ? document.getElementById('engagement').value : ''),
          message: messageVal,
          _subject: 'Small-Business Website Inquiry (demo-site.noeljedayala.workers.dev)',
          _template: 'table',
          _captcha: 'false'
        };

        function submitViaHiddenIframe() {
          var fallbackUrl = contactForm.getAttribute('data-fallback-action');
          if (!fallbackUrl) return false;
          var frameName = 'formsubmit-hidden-frame';
          var iframe = document.getElementById(frameName);
          if (!iframe) {
            iframe = document.createElement('iframe');
            iframe.id = frameName;
            iframe.name = frameName;
            iframe.style.display = 'none';
            document.body.appendChild(iframe);
          }
          var tempForm = document.createElement('form');
          tempForm.action = fallbackUrl;
          tempForm.method = 'POST';
          tempForm.target = frameName;
          tempForm.style.display = 'none';
          Object.keys(payload).forEach(function (key) {
            var input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = payload[key];
            tempForm.appendChild(input);
          });
          document.body.appendChild(tempForm);
          tempForm.submit();
          setTimeout(function () {
            if (tempForm.parentNode) tempForm.parentNode.removeChild(tempForm);
          }, 1500);
          return true;
        }

        fetch(contactForm.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        })
          .then(function (response) {
            return response.json().catch(function () { return {}; }).then(function (data) {
              return { ok: response.ok, data: data };
            });
          })
          .then(function (res) {
            var msg = (res.data && res.data.message) ? String(res.data.message) : '';
            var isSuccess = res.ok && (res.data.success === true || res.data.success === 'true');
            if (isSuccess) {
              contactForm.reset();
              setFormStatus('Thank you! Your inquiry has been sent to Noel Ayala (noeljedayala@gmail.com).', 'is-success');
            } else if (/activation|confirm/i.test(msg)) {
              setFormStatus('Form endpoint needs one-time email activation at noeljedayala@gmail.com. Check inbox to activate, or click Book a Call Now.', 'is-error');
            } else if (submitViaHiddenIframe()) {
              contactForm.reset();
              setFormStatus('Thank you! Your inquiry has been submitted to Noel Ayala (noeljedayala@gmail.com).', 'is-success');
            } else {
              throw new Error(msg || 'Submission failed');
            }
          })
          .catch(function () {
            if (submitViaHiddenIframe()) {
              contactForm.reset();
              setFormStatus('Thank you! Your inquiry has been submitted to Noel Ayala (noeljedayala@gmail.com).', 'is-success');
            } else {
              setFormStatus('Network error while sending. Please email noeljedayala@gmail.com directly or click Book a Call Now.', 'is-error');
            }
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              if (submitLabel) submitLabel.textContent = 'Send Website Inquiry';
            }
          });
      });
    }
  });
})();
