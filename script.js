/**
 * Vajra Interiors — Interactive & Security-Hardened Scripts
 * Vanilla JS: Navbar scroll state, mobile menu, reveal animations,
 * project lightbox, and protected contact form submission.
 */

document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. STICKY NAVBAR SHADOW ON SCROLL
     ========================================================= */
  const navbar = document.getElementById('navbar');

  const handleNavbarScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 24) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  /* =========================================================
     2. MOBILE HAMBURGER MENU
     ========================================================= */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  const closeMenu = () => {
    if (!navToggle || !navMenu) return;
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation menu');
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation menu' : 'Open navigation menu'
      );
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  /* =========================================================
     3. SMOOTH FADE-UP ON SCROLL (IntersectionObserver)
     ========================================================= */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* =========================================================
     4. PROJECT LIGHTBOX MODAL
     ========================================================= */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const triggers = document.querySelectorAll('[data-lightbox-src]');
  let lastFocusedElement = null;

  const openLightbox = (trigger) => {
    if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxMeta) return;
    lastFocusedElement = trigger;

    lightboxImg.src = trigger.dataset.lightboxSrc || '';
    lightboxImg.alt = trigger.dataset.lightboxTitle || 'Project preview';
    lightboxTitle.textContent = trigger.dataset.lightboxTitle || '';
    lightboxMeta.textContent = trigger.dataset.lightboxMeta || '';

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeBtn = lightbox.querySelector('.lightbox__close');
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) lightboxImg.src = '';
    if (lastFocusedElement) {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  if (lightbox) {
    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !lightbox.hidden) {
        closeLightbox();
      }
    });
  }

  /* =========================================================
     5. PROTECTED CONTACT FORM (Validation, Honeypot, Cooldown)
     ========================================================= */
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const formErrorBanner = document.getElementById('form-error-banner');
  const submitBtn = document.getElementById('submit-btn');
  const COOLDOWN_MS = 30000;
  let lastSubmitTime = 0;

  const setFieldError = (field, errorId, message) => {
    const errorEl = document.getElementById(errorId);
    if (message) {
      field.classList.add('is-invalid');
      if (errorEl) errorEl.textContent = message;
    } else {
      field.classList.remove('is-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  };

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (formSuccess) formSuccess.hidden = true;
      if (formErrorBanner) formErrorBanner.hidden = true;

      // Honeypot check
      const honeypot = contactForm.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value.trim() !== '') {
        return;
      }

      // Cooldown check
      const now = Date.now();
      if (now - lastSubmitTime < COOLDOWN_MS) {
        if (formErrorBanner) {
          formErrorBanner.textContent = 'Please wait 30 seconds before sending another inquiry.';
          formErrorBanner.hidden = false;
        }
        return;
      }

      const nameField = document.getElementById('name');
      const phoneField = document.getElementById('phone');
      const emailField = document.getElementById('email');
      const projectTypeField = document.getElementById('project-type');
      const messageField = document.getElementById('message');

      let isValid = true;

      const nameVal = nameField.value.trim();
      if (!nameVal || nameVal.length > 80) {
        setFieldError(nameField, 'name-error', 'Please enter your name (max 80 characters).');
        isValid = false;
      } else {
        setFieldError(nameField, 'name-error', '');
      }

      const phoneDigits = phoneField.value.replace(/\D/g, '');
      if (phoneDigits.length < 10 || phoneField.value.length > 20) {
        setFieldError(phoneField, 'phone-error', 'Please enter a valid 10-digit phone number.');
        isValid = false;
      } else {
        setFieldError(phoneField, 'phone-error', '');
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const emailVal = emailField.value.trim();
      if (!emailPattern.test(emailVal) || emailVal.length > 120) {
        setFieldError(emailField, 'email-error', 'Please enter a valid email address.');
        isValid = false;
      } else {
        setFieldError(emailField, 'email-error', '');
      }

      if (!projectTypeField.value) {
        setFieldError(projectTypeField, 'project-type-error', 'Please select a project type.');
        isValid = false;
      } else {
        setFieldError(projectTypeField, 'project-type-error', '');
      }

      const messageVal = messageField.value.trim();
      if (messageVal.length < 10 || messageVal.length > 1000) {
        setFieldError(messageField, 'message-error', 'Please share a brief note (10–1000 characters).');
        isValid = false;
      } else {
        setFieldError(messageField, 'message-error', '');
      }

      if (!isValid) return;

      const actionUrl = contactForm.getAttribute('action') || '';
      const isGoogleScript = actionUrl.includes('script.google.com');

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        if (isGoogleScript) {
          const rawPhone = phoneField.value.trim();
          const safePhone = /^[+=@-]/.test(rawPhone) ? `'${rawPhone}` : rawPhone;
          const payload = new URLSearchParams({
            name: nameVal,
            phone: safePhone,
            email: emailVal,
            projectType: projectTypeField.value,
            message: messageVal,
          });

          await fetch(actionUrl, {
            method: 'POST',
            mode: 'no-cors',
            body: payload,
          });
        } else if (actionUrl && !actionUrl.includes('YOUR_FORMSPREE_ID')) {
          const response = await fetch(actionUrl, {
            method: 'POST',
            body: new FormData(contactForm),
            headers: { Accept: 'application/json' },
          });

          if (!response.ok) {
            throw new Error('Submission failed');
          }
        }

        lastSubmitTime = Date.now();
        contactForm.reset();
        if (formSuccess) {
          formSuccess.textContent = 'Thank you for reaching out. Your inquiry has been sent—refreshing page...';
          formSuccess.hidden = false;
        }
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch {
        if (formErrorBanner) {
          formErrorBanner.textContent = 'Unable to send your inquiry right now. Please try WhatsApp or call +91 98490 12345.';
          formErrorBanner.hidden = false;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Inquiry';
        }
      }
    });
  }
});
