/* =====================================================================
   Veltrix — Premium Landing Page
   script.js  (Vanilla JS ES6+, no dependencies)
   Modules:
   1.  Helpers / throttle
   2.  Navbar scroll state + active link spy
   3.  Mobile menu
   4.  Smooth scroll + close menu on click
   5.  Theme toggle (dark mode) with localStorage
   6.  Reveal on scroll (IntersectionObserver)
   7.  Animated counters
   8.  Product showcase tabs
   9.  Testimonials slider
   10. Pricing billing toggle
   11. FAQ accordion
   12. Contact form validation + simulated submit
   13. Newsletter form
   14. Scroll progress bar + back-to-top
   15. Custom cursor (desktop only)
   16. Hero particles + ripple buttons
   ===================================================================== */

(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* throttle — limit how often a function runs on scroll/resize */
  function throttle(fn, wait = 100) {
    let last = 0, timer = null;
    return function (...args) {
      const now = Date.now();
      const remaining = wait - (now - last);
      if (remaining <= 0) {
        clearTimeout(timer);
        timer = null;
        last = now;
        fn.apply(this, args);
      } else if (!timer) {
        timer = setTimeout(() => {
          last = Date.now();
          timer = null;
          fn.apply(this, args);
        }, remaining);
      }
    };
  }

  /* ============================ 2. NAVBAR SCROLL + ACTIVE LINK ============================ */
  const navbar = $('#navbar');
  const navLinks = $$('.nav__link');
  const sections = $$('main section[id], main section[id]');

  function onScroll() {
    const y = window.scrollY;
    navbar.classList.toggle('is-scrolled', y > 20);

    // Active link spy
    let current = '';
    for (const sec of sections) {
      if (y >= sec.offsetTop - 120) current = sec.id;
    }
    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === '#' + current;
      link.classList.toggle('is-active', match);
    });

    // Scroll progress bar
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (y / docH) * 100 : 0;
    scrollProgress.style.width = pct + '%';

    // Back to top
    backToTop.classList.toggle('is-visible', y > 500);
  }

  const scrollProgress = $('#scrollProgress');
  const backToTop = $('#backToTop');

  window.addEventListener('scroll', throttle(onScroll, 80), { passive: true });
  onScroll();

  /* ============================ 3. MOBILE MENU ============================ */
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  let menuOpen = false;

  // Create backdrop element dynamically
  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-menu__backdrop';
  document.body.appendChild(backdrop);

  function toggleMenu(force) {
    menuOpen = typeof force === 'boolean' ? force : !menuOpen;
    hamburger.classList.toggle('is-open', menuOpen);
    mobileMenu.classList.toggle('is-open', menuOpen);
    backdrop.classList.toggle('is-open', menuOpen);
    mobileMenu.setAttribute('aria-hidden', String(!menuOpen));
    hamburger.setAttribute('aria-expanded', String(menuOpen));
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => toggleMenu());
  backdrop.addEventListener('click', () => toggleMenu(false));

  /* ============================ 4. SMOOTH SCROLL + CLOSE MENU ============================ */
  // Native CSS smooth-scroll handles anchors; we just close the mobile menu on click.
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id && id.length > 1) {
        const target = $(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
          history.replaceState(null, '', id);
        }
      }
      if (menuOpen) toggleMenu(false);
    });
  });

  // Back-to-top click
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  /* ============================ 5. THEME TOGGLE ============================ */
  const themeToggle = $('#themeToggle');
  const root = document.documentElement;
  const THEME_KEY = 'veltrix-theme';

  function setTheme(theme) {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  }

  themeToggle.addEventListener('click', () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    setTheme(isDark ? 'light' : 'dark');
  });

  /* ============================ 6. REVEAL ON SCROLL ============================ */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ============================ 7. ANIMATED COUNTERS ============================ */
  function formatNumber(n) {
    return n.toLocaleString('en-US');
  }

  function animateCounter(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    const target = parseInt(el.dataset.target, 10) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutExpo for a snappy finish
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const value = Math.round(target * eased);
      el.setAttribute('data-value', formatNumber(value) + suffix);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // Initialize counter elements with placeholder data-value
  $$('.counter').forEach((el) => el.setAttribute('data-value', '0' + (el.dataset.suffix || '')));

  if ('IntersectionObserver' in window) {
    const counterIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    $$('.counter').forEach((el) => counterIO.observe(el));
  } else {
    $$('.counter').forEach(animateCounter);
  }

  /* ============================ 8. PRODUCT SHOWCASE TABS ============================ */
  const showcaseData = {
    performance: {
      heading: 'Sub-50ms response, everywhere',
      desc: 'Our global edge network caches intelligently and serves content from the closest region, so your users never wait. Backed by a 99.99% uptime SLA.',
      stats: [['50ms', 'Avg latency'], ['99.99%', 'Uptime SLA'], ['300+', 'Edge locations']],
      icon: 'fa-bolt',
      bars: [45, 70, 55, 88, 62, 78, 95],
    },
    analytics: {
      heading: 'Insights in real time',
      desc: 'Track every event the moment it happens. Build custom dashboards, set smart alerts, and turn raw data into decisions your whole team can act on.',
      stats: [['200+', 'Metrics'], ['1M/s', 'Events tracked'], ['<1s', 'Query speed']],
      icon: 'fa-chart-line',
      bars: [30, 50, 75, 60, 90, 70, 85],
    },
    automation: {
      heading: 'Automate the busywork',
      desc: 'Build no-code workflows with triggers, conditions, and AI actions. Let Veltrix handle repetitive tasks so your team can focus on what matters.',
      stats: [['10k+', 'Workflows'], ['85%', 'Time saved'], ['24/7', 'Always on']],
      icon: 'fa-robot',
      bars: [40, 60, 45, 80, 70, 95, 65],
    },
    security: {
      heading: 'Security by default',
      desc: 'SOC 2 Type II, GDPR, end-to-end encryption, SSO, and granular access controls. Enterprise-grade protection baked into every layer.',
      stats: [['SOC 2', 'Certified'], ['256-bit', 'Encryption'], ['99.9%', 'Threats blocked']],
      icon: 'fa-shield-halved',
      bars: [50, 65, 80, 70, 90, 60, 88],
    },
  };

  const tabs = $$('.showcase__tab');
  const showcaseVisual = $('.showcase__visual');
  const showcaseContent = $('.showcase__content');
  const barsContainer = $('.showcase__bars');
  const ringIcon = $('.showcase__ring i');
  const contentHeading = $('.showcase__heading');
  const contentDesc = $('.showcase__desc');
  const contentStats = $('.showcase__stats');

  function switchTab(tabKey) {
    const data = showcaseData[tabKey];
    if (!data) return;

    tabs.forEach((t) => {
      const active = t.dataset.tab === tabKey;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });

    // Trigger fade animation
    showcaseVisual.classList.remove('is-switching');
    showcaseContent.classList.remove('is-switching');
    void showcaseVisual.offsetWidth; // reflow to restart animation
    showcaseVisual.classList.add('is-switching');
    showcaseContent.classList.add('is-switching');

    // Update bars
    barsContainer.innerHTML = data.bars.map((h) => `<span style="height:${h}%"></span>`).join('');
    ringIcon.className = 'fa-solid ' + data.icon;

    // Update content
    contentHeading.textContent = data.heading;
    contentDesc.textContent = data.desc;
    contentStats.innerHTML = data.stats.map(([v, l]) => `<li><strong>${v}</strong><span>${l}</span></li>`).join('');
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  /* ============================ 9. TESTIMONIALS SLIDER ============================ */
  const testimonials = [
    {
      quote: "Veltrix completely transformed how our team ships. We cut our release cycle in half and finally have analytics we actually trust.",
      name: 'Sarah Chen', role: 'VP Engineering, Globex', initials: 'SC', rating: 5,
    },
    {
      quote: "The automation features alone saved us 20 hours a week. It feels like having an extra teammate that never sleeps.",
      name: 'Marcus Reid', role: 'Head of Growth, Stark', initials: 'MR', rating: 5,
    },
    {
      quote: "We evaluated five platforms and Veltrix was the clear winner. Clean UI, blazing performance, and support that actually responds.",
      name: 'Amara Okafor', role: 'CTO, Initech', initials: 'AO', rating: 5,
    },
    {
      quote: "From signup to our first automated workflow in under an hour. Veltrix just gets out of the way and lets us build.",
      name: 'David Kim', role: 'Product Lead, Hooli', initials: 'DK', rating: 4,
    },
    {
      quote: "Security was our top concern. Veltrix's SOC 2 compliance and SSO made it an easy sell to our security team.",
      name: 'Elena Rossi', role: 'Director of IT, Umbrella', initials: 'ER', rating: 5,
    },
  ];

  const track = $('#sliderTrack');
  const dotsContainer = $('#sliderDots');
  const prevBtn = $('#prevSlide');
  const nextBtn = $('#nextSlide');
  let currentSlide = 0;
  let autoTimer = null;
  const AUTO_INTERVAL = 5000;

  // Build slides
  track.innerHTML =
    '<div class="slider__slides" id="sliderSlides">' +
    testimonials
      .map((t) => {
        const stars = '★'.repeat(t.rating) + '☆'.repeat(5 - t.rating);
        return `<div class="slide" role="group" aria-roledescription="slide">
          <div class="slide__card">
            <p class="slide__quote">${t.quote}</p>
            <div class="slide__rating" aria-label="${t.rating} out of 5 stars">${stars}</div>
            <div class="slide__author">
              <div class="slide__avatar" aria-hidden="true">${t.initials}</div>
              <div class="slide__meta">
                <div class="slide__name">${t.name}</div>
                <div class="slide__role">${t.role}</div>
              </div>
            </div>
          </div>
        </div>`;
      })
      .join('') +
    '</div>';

  const slidesEl = $('#sliderSlides');

  // Build dots
  dotsContainer.innerHTML = testimonials
    .map((_, i) => `<button class="slider__dot${i === 0 ? ' is-active' : ''}" data-slide="${i}" role="tab" aria-label="Go to testimonial ${i + 1}"></button>`)
    .join('');
  const dots = $$('.slider__dot', dotsContainer);

  function goToSlide(index) {
    currentSlide = (index + testimonials.length) % testimonials.length;
    slidesEl.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === currentSlide));
  }

  function nextSlide() { goToSlide(currentSlide + 1); }
  function prevSlide() { goToSlide(currentSlide - 1); }

  function startAuto() {
    if (prefersReduced) return;
    stopAuto();
    autoTimer = setInterval(nextSlide, AUTO_INTERVAL);
  }
  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  nextBtn.addEventListener('click', () => { nextSlide(); startAuto(); });
  prevBtn.addEventListener('click', () => { prevSlide(); startAuto(); });
  dots.forEach((d) => d.addEventListener('click', () => { goToSlide(parseInt(d.dataset.slide, 10)); startAuto(); }));

  const slider = $('#testimonialSlider');
  slider.addEventListener('mouseenter', stopAuto);
  slider.addEventListener('mouseleave', startAuto);

  // Keyboard navigation for slider
  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { prevSlide(); startAuto(); }
    if (e.key === 'ArrowRight') { nextSlide(); startAuto(); }
  });

  startAuto();

  /* ============================ 10. PRICING BILLING TOGGLE ============================ */
  const billingToggle = $('#billingToggle');
  const monthlyLabel = $('#monthlyLabel');
  const yearlyLabel = $('#yearlyLabel');
  const billingTexts = $$('[data-billing]');
  let yearly = false;

  function updateBilling() {
    yearly = billingToggle.getAttribute('aria-pressed') === 'true';
    $$('.price-card__amount').forEach((el) => {
      const val = yearly ? el.dataset.yearly : el.dataset.monthly;
      el.style.opacity = '0';
      setTimeout(() => {
        el.textContent = val;
        el.style.opacity = '1';
      }, 150);
    });
    billingTexts.forEach((t) => {
      t.textContent = yearly ? 'Billed annually (save 20%)' : 'Billed monthly';
    });
    monthlyLabel.classList.toggle('is-active', !yearly);
    yearlyLabel.classList.toggle('is-active', yearly);
  }

  billingToggle.addEventListener('click', () => {
    const next = billingToggle.getAttribute('aria-pressed') === 'true' ? 'false' : 'true';
    billingToggle.setAttribute('aria-pressed', next);
    updateBilling();
  });

  /* ============================ 11. FAQ ACCORDION ============================ */
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    const btn = $('.faq-item__q', item);
    const answer = $('.faq-item__a', item);

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // Close all others (only one open at a time)
      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('is-open');
          $('.faq-item__q', other).setAttribute('aria-expanded', 'false');
          $('.faq-item__a', other).style.maxHeight = null;
        }
      });

      // Toggle current
      if (isOpen) {
        item.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        answer.style.maxHeight = null;
      } else {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ============================ 12. CONTACT FORM ============================ */
  const form = $('#contactForm');
  const submitBtn = $('#contactSubmit');
  const formSuccess = $('#formSuccess');

  const validators = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name (min 2 characters).'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
    phone: (v) => (v.trim() === '' || /^[+]?[\d\s()-]{7,}$/.test(v.trim()) ? '' : 'Please enter a valid phone number.'),
    subject: (v) => (v.trim().length >= 3 ? '' : 'Please enter a subject.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Message must be at least 10 characters.'),
  };

  function showError(name, msg) {
    const group = $(`#${name}`).closest('.form-group');
    const err = $(`[data-error-for="${name}"]`);
    group.classList.toggle('has-error', Boolean(msg));
    if (err) err.textContent = msg;
    return !msg;
  }

  // Validate on blur for each field
  Object.keys(validators).forEach((name) => {
    const field = $(`#${name}`);
    if (!field) return;
    field.addEventListener('blur', () => showError(name, validators[name](field.value)));
    field.addEventListener('input', () => {
      if (field.closest('.form-group').classList.contains('has-error')) {
        showError(name, validators[name](field.value));
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    Object.keys(validators).forEach((name) => {
      const field = $(`#${name}`);
      if (!showError(name, validators[name](field.value))) valid = false;
    });

    if (!valid) {
      // Focus first error
      const firstError = $('.form-group.has-error input, .form-group.has-error textarea');
      if (firstError) firstError.focus();
      return;
    }

    // Simulate submission
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;
    formSuccess.hidden = true;

    setTimeout(() => {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
      form.reset();
      // Clear any lingering error states
      $$('.form-group').forEach((g) => g.classList.remove('has-error'));
      $$('.form-error[data-error-for]').forEach((e2) => (e2.textContent = ''));
      formSuccess.hidden = false;
    }, 1400);
  });

  /* ============================ 13. NEWSLETTER FORM ============================ */
  const newsletterForm = $('#newsletterForm');
  const newsletterEmail = $('#newsletterEmail');
  const newsletterError = $('#newsletterError');

  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = newsletterEmail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      newsletterError.textContent = 'Please enter a valid email address.';
      return;
    }
    newsletterError.textContent = '';
    const btn = $('button[type="submit"]', newsletterForm);
    const original = btn.textContent;
    btn.textContent = 'Subscribed!';
    btn.disabled = true;
    newsletterEmail.value = '';
    setTimeout(() => {
      btn.textContent = original;
      btn.disabled = false;
    }, 2500);
  });

  /* ============================ 14. (progress + back-to-top handled in onScroll) ============================ */

  /* ============================ 15. CUSTOM CURSOR (desktop only) ============================ */
  const cursorDot = $('#cursorDot');
  const cursorRing = $('#cursorRing');
  const canCursor = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReduced;

  if (canCursor) {
    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.classList.add('is-on');
      cursorRing.classList.add('is-on');
      cursorDot.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`;
    });

    document.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('is-on');
      cursorRing.classList.remove('is-on');
    });

    // Smooth-follow ring
    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.transform = `translate(${ringX - 18}px, ${ringY - 18}px)`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // Grow ring on interactive elements
    const hoverables = 'a, button, input, textarea, .feature-card, .price-card, .service-card';
    $$(hoverables).forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hover'));
    });
  }

  /* ============================ 16. HERO PARTICLES + RIPPLE BUTTONS ============================ */
  // Generate floating particles
  const particlesContainer = $('#particles');
  if (particlesContainer && !prefersReduced) {
    const count = window.innerWidth < 768 ? 12 : 24;
    let html = '';
    for (let i = 0; i < count; i++) {
      const size = Math.random() * 4 + 2;
      const left = Math.random() * 100;
      const duration = Math.random() * 15 + 15;
      const delay = Math.random() * -30;
      html += `<span class="particle" style="left:${left}%;bottom:-10px;width:${size}px;height:${size}px;animation-duration:${duration}s;animation-delay:${delay}s"></span>`;
    }
    particlesContainer.innerHTML = html;
  }

  // Ripple effect on primary/light buttons
  $$('.btn--primary, .btn--light').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      if (prefersReduced) return;
      const circle = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      circle.style.width = circle.style.height = size + 'px';
      circle.style.left = e.clientX - rect.left - size / 2 + 'px';
      circle.style.top = e.clientY - rect.top - size / 2 + 'px';
      circle.className = 'ripple';
      this.appendChild(circle);
      setTimeout(() => circle.remove(), 600);
    });
  });

  /* ============================ MISC: FOOTER YEAR ============================ */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
