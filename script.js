/**
 * Atteriya CHILL — Arugam Bay
 * Interactive Experience, Navigation, Gallery Lightbox & WhatsApp Booking
 */

(function () {
  'use strict';

  // Replace with Atteriya CHILL's live WhatsApp number (international format without +)
  const WHATSAPP_NUMBER = '94770000000';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
   * 1. Progressive Reveal Animations (GPU-Accelerated)
   * --------------------------------------------------------------------- */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      revealEls.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    document.documentElement.classList.add('js-reveal');

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.classList.add('is-revealed');
            window.setTimeout(() => {
              target.style.willChange = 'auto';
            }, 900);
            obs.unobserve(target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
   * 2. Sticky Glassmorphism Navbar, Scroll Progress, Active Link & Parallax
   * --------------------------------------------------------------------- */
  function initHeaderAndParallax() {
    const header = document.getElementById('site-header');
    const heroMedia = document.getElementById('hero-parallax');
    const progressBar = document.getElementById('scroll-progress-bar');
    const navLinks = document.querySelectorAll('.nav-link[data-nav], .mobile-nav-link[data-nav]');
    const sectionTargets = [
      { id: 'home', nav: 'home' },
      { id: 'vibe', nav: 'home' },
      { id: 'stay', nav: 'stay' },
      { id: 'dining', nav: 'dining' },
      { id: 'experience', nav: 'experience' },
      { id: 'gallery', nav: 'gallery' },
      { id: 'location', nav: 'location' },
    ];

    let ticking = false;

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset;

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 36);
      }

      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
        progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (heroMedia && !prefersReducedMotion) {
        const heroHeight = heroMedia.parentElement ? heroMedia.parentElement.offsetHeight : 800;
        if (scrollY <= heroHeight) {
          const translateY = Math.round(scrollY * 0.18 * 10) / 10;
          heroMedia.style.transform = `translate3d(0, ${translateY}px, 0)`;
        }
      }

      // Determine active section based on scroll position
      const probeY = scrollY + (header ? header.offsetHeight : 76) + 120;
      let activeNav = 'home';

      for (const item of sectionTargets) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (probeY >= el.offsetTop) {
          activeNav = item.nav;
        }
      }

      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('data-nav') === activeNav);
      });

      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateOnScroll();
  }

  /* ------------------------------------------------------------------------
   * 3. Mobile Hamburger Menu Drawer
   * --------------------------------------------------------------------- */
  function initMobileDrawer() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggleBtn || !drawer) return;

    function setOpen(isOpen) {
      drawer.classList.toggle('is-open', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      drawer.setAttribute('aria-hidden', String(!isOpen));
    }

    toggleBtn.addEventListener('click', () => {
      const currentlyOpen = drawer.classList.contains('is-open');
      setOpen(!currentlyOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && drawer.classList.contains('is-open')) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 4. Accommodation Day / Night Toggle & Interactive Amenities
   * --------------------------------------------------------------------- */
  function initCabanaShowcase() {
    const stage = document.getElementById('cabana-stage');
    const dayImg = document.getElementById('cabana-day-img');
    const nightImg = document.getElementById('cabana-night-img');
    const badge = document.getElementById('cabana-stage-badge');
    const caption = document.getElementById('cabana-mode-caption');
    const toggleBtns = document.querySelectorAll('.day-night-toggle .toggle-btn');
    const thumbBtns = document.querySelectorAll('.preview-thumb[data-view-target]');

    const modeCopy = {
      day: {
        badge: 'Daylight Exterior',
        text: 'By day, shaded arches and traditional woven coconut thatch naturally cool your private veranda along the sandy walkway.',
      },
      night: {
        badge: 'Twilight Illuminated',
        text: 'After sunset, warm bollard lights and hanging porch lanterns illuminate the sandy cabana path beneath starlit coastal trees.',
      },
    };

    function setCabanaMode(mode) {
      if (!stage || !dayImg || !nightImg) return;
      const isNight = mode === 'night';

      stage.setAttribute('data-mode', mode);
      dayImg.classList.toggle('is-visible', !isNight);
      nightImg.classList.toggle('is-visible', isNight);

      if (badge) badge.textContent = modeCopy[mode].badge;
      if (caption) caption.textContent = modeCopy[mode].text;

      toggleBtns.forEach((btn) => {
        const active = btn.getAttribute('data-view') === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      thumbBtns.forEach((thumb) => {
        const active = thumb.getAttribute('data-view-target') === mode;
        thumb.classList.toggle('is-active', active);
      });
    }

    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-view') || 'day';
        setCabanaMode(mode);
      });
    });

    thumbBtns.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const mode = thumb.getAttribute('data-view-target') || 'day';
        setCabanaMode(mode);
      });
    });

    // Interactive Amenities Caption
    const amenityItems = document.querySelectorAll('.amenity-item[data-amenity-note]');
    const amenityCaption = document.getElementById('amenity-detail-caption');

    function activateAmenity(item) {
      amenityItems.forEach((el) => el.classList.remove('is-highlighted'));
      item.classList.add('is-highlighted');
      const note = item.getAttribute('data-amenity-note');
      if (amenityCaption && note) {
        amenityCaption.textContent = note;
      }
    }

    amenityItems.forEach((item) => {
      item.addEventListener('click', () => activateAmenity(item));
      item.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activateAmenity(item);
        }
      });
    });

    // Reserve Your Cabana smooth focus helper
    const reserveBtn = document.getElementById('reserve-cabana-btn');
    const roomSelect = document.getElementById('room-preference');
    const checkinInput = document.getElementById('checkin-date');
    if (reserveBtn && checkinInput) {
      reserveBtn.addEventListener('click', () => {
        if (roomSelect) {
          roomSelect.value = 'Thatched Cabana (King Bed)';
        }
        window.setTimeout(() => checkinInput.focus({ preventScroll: true }), 450);
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 5. Beach Bar & Seafood Tabbed Menu
   * --------------------------------------------------------------------- */
  function initMenuTabs() {
    const tabs = Array.from(document.querySelectorAll('.menu-tab[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('.menu-panel[role="tabpanel"]'));
    if (!tabs.length || !panels.length) return;

    function selectTab(tab) {
      const targetKey = tab.getAttribute('data-tab');

      tabs.forEach((t) => {
        const isSelected = t === tab;
        t.classList.toggle('is-active', isSelected);
        t.setAttribute('aria-selected', String(isSelected));
      });

      panels.forEach((panel) => {
        const matches = panel.id === `panel-${targetKey}`;
        panel.hidden = !matches;
        panel.classList.toggle('is-active', matches);
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (nextIndex !== null) {
          event.preventDefault();
          tabs[nextIndex].focus();
          selectTab(tabs[nextIndex]);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 6. Gallery Lightbox Modal
   * --------------------------------------------------------------------- */
  function initGalleryLightbox() {
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const triggers = document.querySelectorAll('[data-lightbox-index]');

    if (!lightbox || !lightboxImg || !triggers.length) return;

    const galleryItems = [
      {
        src: 'assets/unnamed%20(6).webp',
        alt: 'Guests relaxing on blue beach sun loungers with tropical drinks on Arugam Bay sand',
        caption: 'Blue beach sun loungers & fresh tropical juices steps from the waves',
      },
      {
        src: 'assets/unnamed%20(7).webp',
        alt: 'Twilight beachfront bar with glowing thatched pavilion, red bean bags, and palm trees',
        caption: 'Twilight vibes at the Atteriya CHILL beachfront bar & bean bags',
      },
      {
        src: 'assets/unnamed%20(2).webp',
        alt: 'Warmly lit thatched cabanas along the sandy path at night',
        caption: 'Lantern-lit sandy pathway to our thatched cabanas after dusk',
      },
      {
        src: 'assets/unnamed%20(4).webp',
        alt: 'Candlelit mojitos and fresh lime cocktails right beside ocean waves at night',
        caption: 'Candlelit oceanfront cocktails by the breaking Indian Ocean surf',
      },
      {
        src: 'assets/unnamed%20(3).webp',
        alt: 'Fresh grilled Arugam Bay lobster platter with tropical pineapple and red cabbage slaw',
        caption: 'Fresh-caught grilled Sri Lankan lobster platter & tropical slaw',
      },
      {
        src: 'assets/unnamed%20(1).webp',
        alt: 'Minimalist white cabana bedroom interior with dark wood bed frame, crisp linens, and mini-fridge',
        caption: 'Air-conditioned whitewashed cabana suite with dark timber framing',
      },
    ];

    let currentIndex = 0;
    let lastFocusedTrigger = null;

    function renderSlide(index) {
      currentIndex = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[currentIndex];
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      if (lightboxCaption) lightboxCaption.textContent = item.caption;
      if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${galleryItems.length}`;
    }

    function openLightbox(index, triggerEl) {
      lastFocusedTrigger = triggerEl || document.activeElement;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      document.body.classList.add('lightbox-open');
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      document.body.classList.remove('lightbox-open');
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
    }

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number.parseInt(btn.getAttribute('data-lightbox-index') || '0', 10);
        openLightbox(Number.isNaN(idx) ? 0 : idx, btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    // Touch swipe navigation on mobile
    const figure = lightbox.querySelector('.lightbox-figure');
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDeltaX = 0;
    let isSwiping = false;

    lightbox.addEventListener(
      'touchstart',
      (event) => {
        if (lightbox.hidden || event.touches.length !== 1) return;
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchDeltaX = 0;
        isSwiping = true;
      },
      { passive: true }
    );

    lightbox.addEventListener(
      'touchmove',
      (event) => {
        if (!isSwiping || lightbox.hidden || event.touches.length !== 1) return;
        const dx = event.touches[0].clientX - touchStartX;
        const dy = event.touches[0].clientY - touchStartY;
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
          touchDeltaX = dx;
          if (figure && !prefersReducedMotion) {
            figure.style.transform = `translate3d(${Math.max(-60, Math.min(60, dx * 0.35))}px, 0, 0)`;
          }
        }
      },
      { passive: true }
    );

    lightbox.addEventListener(
      'touchend',
      () => {
        if (!isSwiping) return;
        isSwiping = false;
        if (figure) figure.style.transform = '';
        if (Math.abs(touchDeltaX) > 45) {
          renderSlide(touchDeltaX < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      },
      { passive: true }
    );

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') renderSlide(currentIndex - 1);
      if (event.key === 'ArrowRight') renderSlide(currentIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
   * 6b. Magnetic CTA Hover & Tactile Ripple Micro-Interactions
   * --------------------------------------------------------------------- */
  function initButtonInteractions() {
    if (prefersReducedMotion) return;

    const supportsFineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (supportsFineHover) {
      document.querySelectorAll('.btn-magnetic').forEach((btn) => {
        btn.addEventListener('mousemove', (event) => {
          const rect = btn.getBoundingClientRect();
          const relX = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
          const relY = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
          btn.style.transform = `translate3d(${relX.toFixed(1)}px, ${(relY - 2).toFixed(1)}px, 0)`;
        });

        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
        });
      });
    }

    document.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 0.6;
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        const clientX = event.clientX || rect.left + rect.width / 2;
        const clientY = event.clientY || rect.top + rect.height / 2;
        ripple.style.left = `${clientX - rect.left - size / 2}px`;
        ripple.style.top = `${clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 600);
      });
    });
  }

  /* ------------------------------------------------------------------------
   * 7. Direct Booking Inquiry Form & WhatsApp Message Generator
   * --------------------------------------------------------------------- */
  function toLocalISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function addDays(dateStr, days) {
    const parts = dateStr.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() + days);
    return toLocalISODate(d);
  }

  function calculateNights(checkinStr, checkoutStr) {
    const cIn = new Date(`${checkinStr}T00:00:00`);
    const cOut = new Date(`${checkoutStr}T00:00:00`);
    const diffMs = cOut - cIn;
    return Math.round(diffMs / (1000 * 60 * 60 * 24));
  }

  function initBookingForm() {
    const form = document.getElementById('booking-form');
    const confirmation = document.getElementById('booking-confirmation');
    const checkinInput = document.getElementById('checkin-date');
    const checkoutInput = document.getElementById('checkout-date');
    const guestsInput = document.getElementById('guest-count');
    const roomInput = document.getElementById('room-preference');
    const nameInput = document.getElementById('guest-name');
    const contactInput = document.getElementById('guest-contact');
    const notesInput = document.getElementById('guest-notes');

    const confirmNameEl = document.getElementById('confirm-guest-name');
    const previewTextEl = document.getElementById('whatsapp-preview-text');
    const whatsappLinkEl = document.getElementById('whatsapp-send-link');
    const editBtn = document.getElementById('edit-inquiry-btn');

    if (!form || !checkinInput || !checkoutInput) return;

    const todayStr = toLocalISODate(new Date());
    const tomorrowStr = addDays(todayStr, 1);
    const defaultCheckoutStr = addDays(todayStr, 3);

    checkinInput.min = todayStr;
    checkinInput.value = tomorrowStr;
    checkoutInput.min = addDays(tomorrowStr, 1);
    checkoutInput.value = defaultCheckoutStr;

    checkinInput.addEventListener('change', () => {
      if (!checkinInput.value) return;
      const nextDay = addDays(checkinInput.value, 1);
      checkoutInput.min = nextDay;
      if (!checkoutInput.value || checkoutInput.value <= checkinInput.value) {
        checkoutInput.value = nextDay;
      }
      clearFieldError(checkinInput, 'error-checkin');
      clearFieldError(checkoutInput, 'error-checkout');
    });

    function setFieldError(input, errorId, message) {
      const fieldWrap = input.closest('.form-field');
      const errorEl = document.getElementById(errorId);
      if (fieldWrap) fieldWrap.classList.add('has-error');
      if (errorEl) errorEl.textContent = message;
    }

    function clearFieldError(input, errorId) {
      const fieldWrap = input.closest('.form-field');
      const errorEl = document.getElementById(errorId);
      if (fieldWrap) fieldWrap.classList.remove('has-error');
      if (errorEl) errorEl.textContent = '';
    }

    [
      [checkinInput, 'error-checkin'],
      [checkoutInput, 'error-checkout'],
      [nameInput, 'error-name'],
      [contactInput, 'error-contact'],
    ].forEach(([el, errId]) => {
      if (!el) return;
      el.addEventListener('input', () => clearFieldError(el, errId));
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let isValid = true;
      let firstInvalid = null;

      const checkinVal = checkinInput.value.trim();
      const checkoutVal = checkoutInput.value.trim();
      const nameVal = nameInput.value.trim();
      const contactVal = contactInput.value.trim();

      if (!checkinVal) {
        setFieldError(checkinInput, 'error-checkin', 'Please select a check-in date.');
        isValid = false;
        firstInvalid = firstInvalid || checkinInput;
      } else {
        clearFieldError(checkinInput, 'error-checkin');
      }

      if (!checkoutVal) {
        setFieldError(checkoutInput, 'error-checkout', 'Please select a check-out date.');
        isValid = false;
        firstInvalid = firstInvalid || checkoutInput;
      } else if (checkinVal && checkoutVal <= checkinVal) {
        setFieldError(checkoutInput, 'error-checkout', 'Check-out must be after check-in.');
        isValid = false;
        firstInvalid = firstInvalid || checkoutInput;
      } else {
        clearFieldError(checkoutInput, 'error-checkout');
      }

      if (nameVal.length < 2) {
        setFieldError(nameInput, 'error-name', 'Please enter your full name.');
        isValid = false;
        firstInvalid = firstInvalid || nameInput;
      } else {
        clearFieldError(nameInput, 'error-name');
      }

      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
      const isPhone = /^[+\d][\d\s()-]{6,}$/.test(contactVal);
      if (!contactVal || (!isEmail && !isPhone)) {
        setFieldError(contactInput, 'error-contact', 'Enter a valid email address or WhatsApp number.');
        isValid = false;
        firstInvalid = firstInvalid || contactInput;
      } else {
        clearFieldError(contactInput, 'error-contact');
      }

      if (!isValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nights = calculateNights(checkinVal, checkoutVal);
      const guestsVal = guestsInput ? guestsInput.value : '2 Guests';
      const roomVal = roomInput ? roomInput.value : 'Beachfront Thatched Cabana';
      const notesVal = notesInput ? notesInput.value.trim() : '';

      const lines = [
        'Hello Atteriya CHILL Arugam Bay!',
        'I would like to request cabana availability:',
        '',
        `Name: ${nameVal}`,
        `Contact: ${contactVal}`,
        `Check-in: ${checkinVal}`,
        `Check-out: ${checkoutVal} (${nights} ${nights === 1 ? 'night' : 'nights'})`,
        `Guests: ${guestsVal}`,
        `Preference: ${roomVal}`,
      ];

      if (notesVal) {
        lines.push(`Special Requests: ${notesVal}`);
      }

      const messageText = lines.join('\n');
      const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText)}`;

      if (confirmNameEl) confirmNameEl.textContent = nameVal;
      if (previewTextEl) previewTextEl.textContent = messageText;
      if (whatsappLinkEl) whatsappLinkEl.href = whatsappHref;

      form.hidden = true;
      if (confirmation) {
        confirmation.hidden = false;
        confirmation.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    });

    if (editBtn && confirmation) {
      editBtn.addEventListener('click', () => {
        confirmation.hidden = true;
        form.hidden = false;
        nameInput.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
   * 8. Interactive Map Loader (Uses Coastal SVG Fallback When Offline)
   * --------------------------------------------------------------------- */
  function initLocationMap() {
    const wrap = document.getElementById('map-frame-wrap');
    const art = document.getElementById('coastal-map-art');
    const loadBtn = document.getElementById('load-live-map-btn');
    if (!wrap || !art) return;

    const embedSrc = wrap.getAttribute('data-embed-src');
    if (!embedSrc) return;

    function mountIframe() {
      if (wrap.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      iframe.title = 'Map of Atteriya CHILL in Arugam Bay, Sri Lanka';
      iframe.src = embedSrc;
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.allowFullscreen = true;
      art.hidden = true;
      wrap.prepend(iframe);
    }

    if (loadBtn) {
      loadBtn.addEventListener('click', mountIframe);
    }
  }

  /* ------------------------------------------------------------------------
   * 9. Dynamic Footer Year
   * --------------------------------------------------------------------- */
  function initFooterYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      const currentYear = new Date().getFullYear();
      yearEl.textContent = String(Math.max(2026, currentYear));
    }
  }

  /* ------------------------------------------------------------------------
   * Boot
   * --------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    initHeaderAndParallax();
    initMobileDrawer();
    initCabanaShowcase();
    initMenuTabs();
    initGalleryLightbox();
    initButtonInteractions();
    initBookingForm();
    initLocationMap();
    initFooterYear();
  });
})();
