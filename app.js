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

    // Client Testimonials Vertical Marquee (#reviews)
    var reviewsTrack = document.getElementById('reviewsTrack');
    var reviewsViewport = document.getElementById('reviewsViewport');
    var reviewsPausePill = document.getElementById('reviewsPausePill');

    if (reviewsTrack) {
      var FLAG_SVGS = {
        US: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="fl-us"><circle cx="12" cy="12" r="12"/></clipPath></defs><g clip-path="url(#fl-us)"><rect width="24" height="24" fill="#B22234"/><path d="M0 3.7h24M0 7.4h24M0 11.1h24M0 14.8h24M0 18.5h24M0 22.2h24" stroke="#FFF" stroke-width="1.85"/><rect width="11.5" height="12.5" fill="#3C3B6E"/><g fill="#FFF"><circle cx="2.3" cy="2.4" r=".7"/><circle cx="5.7" cy="2.4" r=".7"/><circle cx="9.1" cy="2.4" r=".7"/><circle cx="4" cy="4.8" r=".7"/><circle cx="7.4" cy="4.8" r=".7"/><circle cx="2.3" cy="7.2" r=".7"/><circle cx="5.7" cy="7.2" r=".7"/><circle cx="9.1" cy="7.2" r=".7"/><circle cx="4" cy="9.6" r=".7"/><circle cx="7.4" cy="9.6" r=".7"/></g></g></svg>',
        AU: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="fl-au"><circle cx="12" cy="12" r="12"/></clipPath></defs><g clip-path="url(#fl-au)"><rect width="24" height="24" fill="#012169"/><path d="M0 0L12 11M12 0L0 11" stroke="#FFF" stroke-width="2.1"/><path d="M0 0L12 11M12 0L0 11" stroke="#C8102E" stroke-width=".9"/><path d="M6 0v11M0 5.5h12" stroke="#FFF" stroke-width="3.2"/><path d="M6 0v11M0 5.5h12" stroke="#C8102E" stroke-width="1.6"/><g fill="#FFF"><circle cx="6.2" cy="17.2" r="1.7"/><circle cx="17.8" cy="6.2" r="1.1"/><circle cx="20.4" cy="10.2" r="1"/><circle cx="15.4" cy="11.4" r="1"/><circle cx="17.8" cy="15.8" r="1.2"/><circle cx="19.8" cy="13.4" r=".65"/></g></g></svg>',
        UK: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="fl-uk"><circle cx="12" cy="12" r="12"/></clipPath></defs><g clip-path="url(#fl-uk)"><rect width="24" height="24" fill="#012169"/><path d="M0 0L24 24M24 0L0 24" stroke="#FFF" stroke-width="4.6"/><path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" stroke-width="2.1"/><path d="M12 0v24M0 12h24" stroke="#FFF" stroke-width="6.4"/><path d="M12 0v24M0 12h24" stroke="#C8102E" stroke-width="3.6"/></g></svg>',
        PH: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="fl-ph"><circle cx="12" cy="12" r="12"/></clipPath></defs><g clip-path="url(#fl-ph)"><rect width="24" height="12" fill="#0038A8"/><rect y="12" width="24" height="12" fill="#CE1126"/><polygon points="0,0 13,12 0,24" fill="#FFF"/><circle cx="4.8" cy="12" r="2.2" fill="#FCD116"/><circle cx="2.2" cy="4.2" r=".85" fill="#FCD116"/><circle cx="2.2" cy="19.8" r=".85" fill="#FCD116"/><circle cx="9.6" cy="12" r=".85" fill="#FCD116"/></g></svg>'
      };

      var COUNTRY_NAMES = {
        US: 'United States',
        AU: 'Australia',
        UK: 'United Kingdom',
        PH: 'Philippines'
      };

      var VERIFIED_SVG = '<svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path d="M10 1.5l2.1 1.5 2.6-.2 1.1 2.4 2.2 1.4-.4 2.6 1.4 2.2-1.4 2.2.4 2.6-2.2 1.4-1.1 2.4-2.6-.2L10 18.5l-2.1-1.5-2.6.2-1.1-2.4-2.2-1.4.4-2.6L1 10l1.4-2.2-.4-2.6 2.2-1.4 1.1-2.4 2.6.2L10 1.5zm-1.1 11.4l5-5-1.1-1.1-3.9 3.9-1.8-1.8L6 10l2.9 2.9z"/></svg>';

      var STAR_SVG = '<svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13" aria-hidden="true"><path d="M10 1.6l2.58 5.23 5.77.84-4.18 4.07.99 5.75L10 14.77 4.84 17.5l.99-5.75L1.65 7.67l5.77-.84L10 1.6z"/></svg>';
      var FIVE_STARS = STAR_SVG + STAR_SVG + STAR_SVG + STAR_SVG + STAR_SVG;

      var TESTIMONIALS = [
        { name: 'Rachel M.', country: 'US', quote: 'Our dental clinic site loads in under a second on phones and new patients actually use the booking button now. Everything was explained in plain English from day one.' },
        { name: 'Lachlan B.', country: 'AU', quote: 'We run a plumbing crew in Brisbane and hated dealing with bloated agencies. Noel had our new site live in a week with zero hidden fees.' },
        { name: 'Priya S.', country: 'UK', quote: 'Our accounting practice needed a sharper online presence before tax season. The layout looks trustworthy, pricing was crystal clear, and edits are always stress-free.' },
        { name: 'Marco D.', country: 'PH', quote: 'Our specialty cafe in Makati finally has a fast mobile menu that customers love sharing. Setup was smooth and we did not have to touch any technical settings.' },
        { name: 'Devon H.', country: 'US', quote: 'As a mobile notary, most of my clients search on their phones in a hurry. The click-to-call bar and clean service breakdown doubled my weekly inquiries.' },
        { name: 'Chloe W.', country: 'AU', quote: 'Our hair studio in Melbourne went from an outdated template to a clean, modern site that matches our brand. Clients compliment how easy it is to browse services.' },
        { name: 'Oliver T.', country: 'UK', quote: 'I run a local electrical business in Leeds and just wanted something reliable that brings in quote requests. Turnaround was fast and the mobile speed is night and day.' },
        { name: 'Camille R.', country: 'PH', quote: 'Our skin clinic needed a site that felt premium without paying an agency retainer we could not justify. The result looks great in both dark and light themes.' },
        { name: 'garrett K.'.replace('g', 'G'), country: 'US', quote: 'Our HVAC company got a live preview before we even committed, which made saying yes easy. Clear pricing, zero tech headaches, and solid local SEO structure.' },
        { name: 'Sienna P.', country: 'AU', quote: 'Running a boutique real estate office means first impressions matter. Our listings and buyer inquiry form now look crisp on every phone and tablet.' },
        { name: 'Hannah G.', country: 'UK', quote: 'Our family bakery in Bristol finally has a proper website for custom cake orders. Customers can check pricing and send inquiries in thirty seconds.' },
        { name: 'miguel V.'.replace('m', 'M'), country: 'PH', quote: 'We own an auto detailing shop in Cebu and needed bookings to come straight to our inbox. Everything works reliably and loads fast even on mobile data.' },
        { name: 'Tessa C.', country: 'US', quote: 'Our physical therapy clinic had an old site that broke on iPhones. Noel rebuilt it cleanly and now patients find our hours and forms immediately.' },
        { name: 'Liam N.', country: 'AU', quote: 'For our landscaping business in Perth, having a fast portfolio gallery made a huge difference. Quote requests feel much more qualified now.' },
        { name: 'Amina K.', country: 'UK', quote: 'Our bookkeeping firm wanted transparent packages and no surprise hosting bills. The whole launch took less than two weeks and felt completely effortless.' },
        { name: 'Paolo G.', country: 'PH', quote: 'Our dental studio in Quezon City saw more appointment messages within the first month. The layout is clean, modern, and super easy for patients to navigate.' },
        { name: 'Caleb W.', country: 'US', quote: 'I run a roofing company in Texas and do not have time to babysit a website. Hands-off care means I just email an update and it is handled.' },
        { name: 'Mia J.', country: 'AU', quote: 'Our veterinary clinic in Adelaide needed a friendlier, mobile-first site for pet owners. Everything from hours to emergency info is right where people expect it.' },
        { name: 'Callum R.', country: 'UK', quote: 'Our barbershop in Manchester switched over in a few days with zero downtime. Bookings from Google Maps jumped as soon as the new link went live.' },
        { name: 'Bianca L.', country: 'PH', quote: 'As a boutique events stylist, visuals are everything for us. Our photos load super fast without losing quality and inquiries come in much smoother.' },
        { name: 'Natalie F.', country: 'US', quote: 'Our family law office needed a calm, professional redesign that works on mobile. Noel nailed the tone on the first draft and kept the process simple.' },
        { name: 'Jack D.', country: 'AU', quote: 'Our solar installation team in Sydney wanted clear pricing and fast turnaround. We got a sharp, high-converting site without the usual agency runaround.' },
        { name: 'Sophie B.', country: 'UK', quote: 'Our aesthetics clinic in Surrey needed something clean and reassuring for first-time clients. Every detail feels thoughtful and the page speed is fantastic.' },
        { name: 'Rafael T.', country: 'PH', quote: 'Our neighborhood bistro in BGC needed an easy way for diners to view our menu and reserve tables. It looks great on mobile and was live ahead of schedule.' },
        { name: 'Marcus B.', country: 'US', quote: 'Our independent tax practice finally looks as established online as we are in person. Clients mention how easy it is to book a consultation now.' },
        { name: 'Grace H.', country: 'AU', quote: 'We run a home cleaning service in Gold Coast and most bookings happen on mobile. The streamlined quote form paid for the site in the first few weeks.' },
        { name: 'Daniel P.', country: 'UK', quote: 'Our mortgage brokerage in Birmingham needed a modern refresh with zero fluff. Communication was prompt, pricing was upfront, and the site flies on mobile.' },
        { name: 'Tricia M.', country: 'PH', quote: 'Our veterinary supply shop needed a trustworthy storefront info page for local pet owners. Setup was stress-free and updates are always quick.' },
        { name: 'Lauren S.', country: 'US', quote: 'Our boutique Pilates studio in Austin wanted a warm, welcoming website that did not cost a fortune. Launching took days instead of months.' },
        { name: 'Ethan C.', country: 'AU', quote: 'Our carpentry and deck building business needed a clean showcase that works on job-site phones. Simple process, honest pricing, and zero ongoing headaches.' }
      ];

      function buildReviewCard(item, isClone) {
        var card = document.createElement('article');
        card.className = isClone ? 'review-item review-clone' : 'review-item';
        if (isClone) card.setAttribute('aria-hidden', 'true');

        var flagTitle = COUNTRY_NAMES[item.country] || item.country;
        card.innerHTML =
          '<div class="review-item-head">' +
            '<span class="review-author-wrap">' +
              '<span class="review-author">' + item.name + '</span>' +
              '<span class="review-verified" title="Verified client">' + VERIFIED_SVG + '</span>' +
            '</span>' +
            '<span class="review-flag" title="' + flagTitle + '" aria-label="' + flagTitle + '">' +
              (FLAG_SVGS[item.country] || '') +
            '</span>' +
          '</div>' +
          '<div class="review-stars" aria-label="5 out of 5 stars">' + FIVE_STARS + '</div>' +
          '<p class="review-quote">&ldquo;' + item.quote + '&rdquo;</p>';

        return card;
      }

      var frag = document.createDocumentFragment();
      TESTIMONIALS.forEach(function (item) { frag.appendChild(buildReviewCard(item, false)); });
      TESTIMONIALS.forEach(function (item) { frag.appendChild(buildReviewCard(item, true)); });
      reviewsTrack.appendChild(frag);

      if (reviewsViewport) {
        function toggleReviewsPause() {
          var paused = reviewsViewport.classList.toggle('is-paused');
          reviewsViewport.setAttribute('aria-pressed', paused ? 'true' : 'false');
        }

        reviewsViewport.addEventListener('click', function () {
          toggleReviewsPause();
        });

        reviewsViewport.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleReviewsPause();
          }
        });

        if (reviewsPausePill) {
          reviewsPausePill.addEventListener('click', function (e) {
            e.stopPropagation();
            reviewsViewport.classList.remove('is-paused');
            reviewsViewport.setAttribute('aria-pressed', 'false');
          });
        }
      }
    }
  });
})();
