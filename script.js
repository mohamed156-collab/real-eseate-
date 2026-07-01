/* ============================================================
   AURÉLIA — Interactions (vanilla JS, no frameworks)
   ============================================================ */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav: shrink on scroll + hero theme ---------- */
  const nav = document.getElementById('nav');
  const hero = document.getElementById('hero');

  function updateNavTheme() {
    if (!nav) return;
    const overHero = hero && hero.getBoundingClientRect().bottom > 72;
    if (window.scrollY > 30) {
      nav.classList.add('scrolled');
      nav.classList.remove('nav--hero');
    } else {
      nav.classList.remove('scrolled');
      if (overHero) nav.classList.add('nav--hero');
      else nav.classList.remove('nav--hero');
    }
  }

  const onScroll = () => {
    updateNavTheme();
    updateProgress();
  };

  /* ---------- Scroll progress bar ---------- */
  const progressBar = document.getElementById('scrollProgressBar');
  function updateProgress() {
    const h = document.documentElement;
    const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
    if (progressBar) progressBar.style.width = (scrolled * 100).toFixed(2) + '%';
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateNavTheme, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  let backdrop = null;

  function openMenu() {
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'menu-backdrop';
      backdrop.addEventListener('click', closeMenu);
      document.body.appendChild(backdrop);
    }
    requestAnimationFrame(() => backdrop.classList.add('show'));
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    if (backdrop) backdrop.classList.remove('show');
    document.body.style.overflow = '';
  }
  if (toggle) {
    toggle.addEventListener('click', () => {
      toggle.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu();
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('in'));
  } else {
    // Assign stagger delays to grouped items
    const groups = ['.properties__grid', '.why__grid', '.services__grid', '.testi__grid', '.invest__stats'];
    groups.forEach((sel) => {
      document.querySelectorAll(sel).forEach((grid) => {
        Array.from(grid.children).forEach((child, i) => {
          child.style.setProperty('--d', (i % 6) * 0.08 + 's');
        });
      });
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('.counter');
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const decimals = (String(target).split('.')[1] || '').length;
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = val.toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      counters.forEach((el) => {
        el.textContent = parseFloat(el.dataset.target).toString() + (el.dataset.suffix || '');
      });
    } else {
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { animateCounter(entry.target); cio.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach((el) => cio.observe(el));
    }
  }

  /* ---------- Active nav link on scroll (scrollspy) ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav__links a');
  const linkMap = {};
  navLinks.forEach((a) => { linkMap[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = linkMap[entry.target.id];
        if (link && entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }, { threshold: 0.5, rootMargin: '-20% 0px -40% 0px' });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Save (heart) micro-interaction ---------- */
  document.querySelectorAll('.prop-card__save').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      btn.classList.toggle('saved');
      const saved = btn.classList.contains('saved');
      btn.setAttribute('aria-label', saved ? 'Remove from saved' : 'Save property');
    });
  });

  /* ---------- FAQ: single-open accordion ---------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach((other) => { if (other !== item) other.open = false; });
      }
    });
  });

  /* ---------- Contact form validation ---------- */
  const form = document.getElementById('contactForm');
  if (form) {
    const showError = (id, msg) => {
      const input = document.getElementById(id);
      const err = form.querySelector(`.field__error[data-for="${id}"]`);
      if (input) input.classList.add('invalid');
      if (err) err.textContent = msg;
    };
    const clearError = (id) => {
      const input = document.getElementById(id);
      const err = form.querySelector(`.field__error[data-for="${id}"]`);
      if (input) input.classList.remove('invalid');
      if (err) err.textContent = '';
    };

    ['name', 'email'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => clearError(id));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      const name = document.getElementById('name');
      const email = document.getElementById('email');
      const success = document.getElementById('formSuccess');

      if (!name.value.trim()) { showError('name', 'Please enter your name.'); ok = false; }
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(email.value.trim())) { showError('email', 'Please enter a valid email address.'); ok = false; }

      if (!ok) {
        const firstInvalid = form.querySelector('.invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Sending…';

      // Simulate async submission
      setTimeout(() => {
        form.reset();
        btn.disabled = false;
        btn.textContent = original;
        if (success) {
          success.hidden = false;
          success.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });
        }
      }, 900);
    });
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Subtle hero parallax (on wrapper, so it won't clash with img zoom) ---------- */
  const heroMedia = document.querySelector('.hero__media');
  if (heroMedia && !prefersReduced) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y < window.innerHeight) heroMedia.style.transform = `translateY(${y * 0.15}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }
})();
