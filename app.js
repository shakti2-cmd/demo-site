(function () {
  'use strict';

  var CALENDAR_FALLBACK_URL = 'https://calendar.app.google/Q2oPX485GmtjhGrF7';
  var root = document.documentElement;
  var defaultTheme = root.getAttribute('data-default-theme') || 'dark';
  var storageKey = 'na_theme_' + (root.getAttribute('data-site-id') || 'webservices');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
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
    applyTheme(root.getAttribute('data-theme') || defaultTheme);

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

    // Google Calendar booking modal
    var calendarModal = document.getElementById('calendarBookingModal');
    var closeCalendarBtn = document.getElementById('closeCalendarModalBtn');
    var calendarModalSub = document.getElementById('calendarModalSub');
    var engagementSelect = document.getElementById('engagement');
    var defaultModalSub = 'Pick a time for a quick 15-minute website consultation.';

    function openCalendarModal(selectedPackage) {
      if (selectedPackage && engagementSelect) {
        for (var i = 0; i < engagementSelect.options.length; i++) {
          if (engagementSelect.options[i].value === selectedPackage) {
            engagementSelect.selectedIndex = i;
            break;
          }
        }
      }
      if (calendarModalSub) {
        calendarModalSub.textContent = selectedPackage
          ? 'Selected: ' + selectedPackage + ' — pick a time below.'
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

    // FormSubmit AJAX handler
    var contactForm = document.getElementById('contact-form');
    var formStatus = document.getElementById('form-status');
    var submitBtn = document.getElementById('submit-btn');

    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending Inquiry...';
        }
        if (formStatus) {
          formStatus.textContent = '';
          formStatus.className = 'form-status';
        }

        var formData = new FormData(contactForm);
        fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        })
          .then(function (response) {
            if (response.ok) {
              contactForm.reset();
              if (formStatus) {
                formStatus.textContent = 'Thank you! Your inquiry has been sent to Noel Ayala (noeljedayala@gmail.com).';
                formStatus.className = 'form-status is-success';
              }
            } else {
              throw new Error('Submission failed');
            }
          })
          .catch(function () {
            if (formStatus) {
              formStatus.textContent = 'Could not send via form right now. Please email noeljedayala@gmail.com directly or click Book Call.';
              formStatus.className = 'form-status is-error';
            }
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'Send Website Inquiry';
            }
          });
      });
    }
  });
})();
