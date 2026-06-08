/* ============================================================
   DB Giftings — Shared JavaScript
   Features:
     - Loading animation
     - Sticky navigation
     - Mobile hamburger menu
     - Smooth scrolling
     - Scroll-reveal animations (IntersectionObserver)
     - Contact form validation + mailto
     - Product category filter
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  /* ── Loading Overlay ── */
  const loader = document.querySelector('.loader-overlay');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 400);
    });
    // Fallback: hide loader after 3 seconds even if load event doesn't fire
    setTimeout(() => loader.classList.add('hidden'), 3000);
  }

  /* ── Sticky Header ── */
  const header = document.getElementById('header');
  if (header) {
    const handleScroll = () => {
      if (window.scrollY > 60) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Run on page load to catch refreshes mid-page
  }

  /* ── Hamburger Menu ── */
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  const navOverlay = document.getElementById('nav-overlay');

  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      nav.classList.toggle('open');
      if (navOverlay) navOverlay.classList.toggle('active');
      document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });

    // Close menu when clicking overlay
    if (navOverlay) {
      navOverlay.addEventListener('click', () => {
        hamburger.classList.remove('active');
        nav.classList.remove('open');
        navOverlay.classList.remove('active');
        document.body.style.overflow = '';
      });
    }

    // Close menu when clicking a nav link
    nav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        nav.classList.remove('open');
        if (navOverlay) navOverlay.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Smooth Scrolling for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerOffset = 90;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
      }
    });
  });

  /* ── Scroll-Reveal Animations ── */
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-stagger');
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  /* ── Contact Form Validation & Mailto ── */
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // Get form fields
      const nameField   = document.getElementById('contact-name');
      const emailField  = document.getElementById('contact-email');
      const phoneField  = document.getElementById('contact-phone');
      const msgField    = document.getElementById('contact-message');

      // Clear previous errors
      clearErrors();

      // Validate Name
      if (!nameField.value.trim()) {
        showError(nameField, 'Please enter your name.');
        isValid = false;
      }

      // Validate Email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailField.value.trim()) {
        showError(emailField, 'Please enter your email address.');
        isValid = false;
      } else if (!emailRegex.test(emailField.value.trim())) {
        showError(emailField, 'Please enter a valid email address.');
        isValid = false;
      }

      // Validate Phone (optional but if filled, check format)
      if (phoneField.value.trim() && !/^[\d\s\-\+\(\)]{7,15}$/.test(phoneField.value.trim())) {
        showError(phoneField, 'Please enter a valid phone number.');
        isValid = false;
      }

      // Validate Message
      if (!msgField.value.trim()) {
        showError(msgField, 'Please enter your message.');
        isValid = false;
      }

      if (isValid) {
        // Show success confirmation message (no redirect)
        showFormSuccess();
      }
    });
  }

  /**
   * Show validation error for a form field
   */
  function showError(field, message) {
    field.classList.add('error');
    const errorEl = field.parentElement.querySelector('.form-error-msg');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  /**
   * Clear all form errors
   */
  function clearErrors() {
    document.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.form-error-msg.visible').forEach(el => el.classList.remove('visible'));
  }

  /**
   * Show success message after form submission
   */
  function showFormSuccess() {
    const form = document.getElementById('contact-form');
    const successEl = document.getElementById('form-success');
    if (successEl) {
      form.style.display = 'none';
      successEl.style.display = 'block';
    }
  }

  /* ── "Enquire Now" Buttons (Product Page) → redirect to Contact page ── */
  document.querySelectorAll('.enquire-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'contact.html';
    });
  });

  /* ── Product Filter (Products Page) ── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  if (filterBtns.length > 0 && productCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active state
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.getAttribute('data-category');

        productCards.forEach(card => {
          if (category === 'all' || card.getAttribute('data-category') === category) {
            card.style.display = '';
            // Re-trigger entrance animation
            card.style.animation = 'none';
            card.offsetHeight; // Force reflow
            card.style.animation = 'fadeInUp 0.5s ease forwards';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ── Active Nav Link Highlight ── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
});

/* ── Fade-in-up keyframe for product filter ── */
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);
