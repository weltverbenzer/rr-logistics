/* ==========================================================================
   RR Logistics – main.js
   ========================================================================== */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Scroll Progress --- */
  const progressBar = document.querySelector('.scroll-progress');
  function updateProgress() {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }

  /* --- Nav state --- */
  const nav = document.querySelector('.nav');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = document.querySelectorAll('section[id]');

  function updateNav() {
    if (!nav) return;
    nav.classList.toggle('nav--scrolled', window.scrollY > 80);
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    navLinks.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + current));
  }

  /* --- Hamburger --- */
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileMenu = document.querySelector('.nav__mobile');

  function closeMenu() {
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    document.body.style.overflow = '';
  }
  function toggleMenu() {
    const opening = !mobileMenu.classList.contains('is-open');
    hamburger.classList.toggle('is-open', opening);
    hamburger.setAttribute('aria-expanded', String(opening));
    mobileMenu.classList.toggle('is-open', opening);
    document.body.style.overflow = opening ? 'hidden' : '';
  }

  if (hamburger) hamburger.addEventListener('click', toggleMenu);
  document.querySelectorAll('.nav__mobile-link, .nav__mobile-cta').forEach(l => l.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* --- Smooth scroll --- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - (nav ? nav.offsetHeight + 8 : 76);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* --- Scroll animations (IntersectionObserver) --- */
  const revealEls = document.querySelectorAll('.animate-reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });
    revealEls.forEach(el => obs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* --- Counter animation --- */
  function easeOut(t) { return 1 - Math.pow(1 - t, 4); }

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const dur = target > 999 ? 1800 : 1200;
    const start = performance.now();
    const run = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(easeOut(p) * target).toLocaleString('de-DE');
      if (p < 1) requestAnimationFrame(run);
      else el.textContent = target.toLocaleString('de-DE');
    };
    requestAnimationFrame(run);
  }

  const counterEls = document.querySelectorAll('[data-target]');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const cObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { animateCounter(e.target); cObs.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counterEls.forEach(el => cObs.observe(el));
  } else {
    counterEls.forEach(el => { el.textContent = parseInt(el.dataset.target, 10).toLocaleString('de-DE'); });
  }

  /* --- Länder stagger --- */
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const laenderGrid = document.querySelector('.laender-grid');
    if (laenderGrid) {
      const lObs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          document.querySelectorAll('.land-kachel').forEach((k, i) => {
            setTimeout(() => k.classList.add('animate-reveal', 'is-visible'), i * 35);
          });
          lObs.disconnect();
        }
      }, { threshold: 0.1 });
      lObs.observe(laenderGrid);
    }
  }

  /* --- Form --- */
  const form = document.getElementById('kontakt-form');
  if (form) {
    const errEl = document.getElementById('form-error');
    const succEl = document.getElementById('form-success');

    form.querySelectorAll('input[required], textarea[required]').forEach(f => {
      f.addEventListener('blur', () => { if (!f.value.trim()) f.classList.add('error'); });
      f.addEventListener('input', () => { if (f.value.trim()) f.classList.remove('error'); });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (errEl) errEl.textContent = '';
      const name = form.querySelector('#f-name');
      const email = form.querySelector('#f-email');
      const dsgvo = form.querySelector('#f-dsgvo');
      const btn = form.querySelector('[type=submit]');

      let err = '';
      if (!name.value.trim()) { name.classList.add('error'); err = 'Bitte geben Sie Ihren Namen ein.'; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { email.classList.add('error'); err = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.'; }
      else if (!dsgvo.checked) { err = 'Bitte stimmen Sie der Datenschutzerklärung zu.'; }

      if (err) { if (errEl) errEl.textContent = err; return; }

      btn.classList.add('btn--loading');
      btn.disabled = true;
      setTimeout(() => {
        btn.classList.remove('btn--loading');
        btn.disabled = false;
        form.reset();
        if (succEl) { succEl.classList.add('show'); setTimeout(() => succEl.classList.remove('show'), 6000); }
      }, 1400);
    });
  }

  /* --- Throttled scroll handler --- */
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { updateProgress(); updateNav(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });

  updateProgress();
  updateNav();

})();
