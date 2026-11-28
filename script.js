/* ============================================================
   ALEJANDRO BRAVO PORTFOLIO — JavaScript
   - Pixel cursor follower
   - Starfield canvas background
   - Navigation toggle & scroll spy
   - Scroll reveal (IntersectionObserver)
   - Skill bar animation
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ---- Respect reduced motion ----
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const isReducedMotion = () => prefersReducedMotion.matches;

  // ---- PIXEL CURSOR ----
  const cursor = document.getElementById('pixel-cursor');
  if (cursor && window.matchMedia('(hover: hover)').matches) {
    let cursorX = 0, cursorY = 0;
    let currentX = 0, currentY = 0;

    document.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
    });

    document.addEventListener('mousedown', () => cursor.classList.add('clicking'));
    document.addEventListener('mouseup', () => cursor.classList.remove('clicking'));

    function animateCursor() {
      if (!isReducedMotion()) {
        currentX += (cursorX - currentX) * 0.15;
        currentY += (cursorY - currentY) * 0.15;
      } else {
        currentX = cursorX;
        currentY = cursorY;
      }
      cursor.style.left = currentX - 10 + 'px';
      cursor.style.top = currentY - 10 + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();
  }

  // ---- STARFIELD CANVAS ----
  const canvas = document.getElementById('stars-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let stars = [];
    const STAR_COUNT = 200;
    const COLORS = ['#00e5ff', '#ff6090', '#76ff03', '#ffd740', '#ffffff', '#b0b0b0'];

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function createStars() {
      stars = [];
      for (let i = 0; i < STAR_COUNT; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() < 0.8 ? 2 : (Math.random() < 0.9 ? 3 : 4),
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          twinkleSpeed: 0.5 + Math.random() * 2,
          twinkleOffset: Math.random() * Math.PI * 2,
          speed: 0.02 + Math.random() * 0.08
        });
      }
    }

    let time = 0;
    function drawStars() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 0.016;

      for (const star of stars) {
        let alpha;
        if (isReducedMotion()) {
          alpha = 0.6;
        } else {
          alpha = 0.3 + 0.5 * Math.abs(Math.sin(time * star.twinkleSpeed + star.twinkleOffset));
          star.y += star.speed;
          if (star.y > canvas.height + star.size) {
            star.y = -star.size;
            star.x = Math.random() * canvas.width;
          }
        }

        ctx.fillStyle = star.color;
        ctx.globalAlpha = alpha;

        // Draw pixelated star (square)
        const s = star.size;
        ctx.fillRect(Math.round(star.x), Math.round(star.y), s, s);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(drawStars);
    }

    resizeCanvas();
    createStars();
    drawStars();

    window.addEventListener('resize', () => {
      resizeCanvas();
      createStars();
    });
  }

  // ---- NAVIGATION ----
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close nav on link click (mobile)
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---- SCROLL SPY ----
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a');

  function updateActiveNav() {
    const scrollY = window.scrollY + 100;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navItems.forEach(item => {
          item.classList.remove('active');
          if (item.getAttribute('href') === '#' + sectionId) {
            item.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // ---- SCROLL REVEAL (IntersectionObserver) ----
  const revealElements = document.querySelectorAll(
    '.pixel-card, .section-title, .hero-pixel-avatar, .hero-text, .hero-terminal, .timeline-item'
  );

  revealElements.forEach(el => {
    if (!isReducedMotion()) {
      el.classList.add('reveal');
    }
  });

  if (!isReducedMotion()) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  }

  // ---- SKILL BAR ANIMATION ----
  const skillBars = document.querySelectorAll('.pixel-bar-fill');

  if (!isReducedMotion()) {
    // Start bars at 0 width, animate on scroll into view
    skillBars.forEach(bar => {
      const fill = bar.style.getPropertyValue('--fill');
      bar.style.inlineSize = '0%';
      bar.dataset.targetFill = fill;
    });

    const barObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          setTimeout(() => {
            bar.style.inlineSize = bar.dataset.targetFill;
          }, 200);
          barObserver.unobserve(bar);
        }
      });
    }, { threshold: 0.5 });

    skillBars.forEach(bar => barObserver.observe(bar));
  }

  // ---- LANGUAGE SWITCHER / I18N ----
  const langSwitch = document.querySelector('.lang-switch');
  const langToggle = document.querySelector('.lang-toggle');
  const langMenu = document.querySelector('.lang-menu');
  const langCode = document.querySelector('.lang-code');
  const greetingText = document.querySelector('.greeting-text');
  let typeTimer;

  function runTypewriter() {
    if (!greetingText) return;
    const text = greetingText.textContent;
    clearTimeout(typeTimer);
    if (isReducedMotion()) {
      greetingText.textContent = text;
      return;
    }
    greetingText.textContent = '';
    let i = 0;
    (function type() {
      if (i < text.length) {
        greetingText.textContent += text.charAt(i);
        i++;
        typeTimer = setTimeout(type, 80);
      }
    })();
  }

  function applyLanguage(lang) {
    if (!window.I18N) return;
    const dict = window.I18N[lang] || window.I18N.en;
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const value = dict[el.getAttribute('data-i18n')];
      if (value != null) el.innerHTML = value;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const value = dict[el.getAttribute('data-i18n-placeholder')];
      if (value != null) el.setAttribute('placeholder', value);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const value = dict[el.getAttribute('data-i18n-aria')];
      if (value != null) el.setAttribute('aria-label', value);
    });

    document.title = dict['meta.title'];
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', dict['meta.description']);

    if (langCode) langCode.textContent = lang.toUpperCase();
    if (langMenu) {
      langMenu.querySelectorAll('[data-lang]').forEach(btn => {
        btn.setAttribute('aria-selected', String(btn.getAttribute('data-lang') === lang));
      });
    }

    try { localStorage.setItem('portfolio-lang', lang); } catch (e) { /* storage blocked */ }
    runTypewriter();
  }

  function closeLangMenu() {
    if (!langMenu || !langToggle) return;
    langMenu.classList.remove('open');
    langToggle.setAttribute('aria-expanded', 'false');
  }

  if (langSwitch && langToggle && langMenu) {
    langToggle.addEventListener('click', () => {
      const isOpen = langMenu.classList.toggle('open');
      langToggle.setAttribute('aria-expanded', String(isOpen));
    });

    langMenu.addEventListener('click', (e) => {
      const option = e.target.closest('[data-lang]');
      if (!option) return;
      applyLanguage(option.getAttribute('data-lang'));
      closeLangMenu();
      langToggle.focus();
    });

    document.addEventListener('click', (e) => {
      if (!langSwitch.contains(e.target)) closeLangMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLangMenu();
    });
  }

  let savedLang = 'en';
  try { savedLang = localStorage.getItem('portfolio-lang') || 'en'; } catch (e) { /* storage blocked */ }
  if (!window.I18N || !window.I18N[savedLang]) savedLang = 'en';
  applyLanguage(savedLang);

  // ---- CONTACT FORM (Formspree, no page reload) ----
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitBtn.querySelector('[data-i18n="form.submit"]');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const toastBox = document.getElementById('toast-container');

    const t = key => {
      const dict = (window.I18N && window.I18N[document.documentElement.lang]) || (window.I18N && window.I18N.en) || {};
      return dict[key] || key;
    };

    const isValid = () => {
      const name = contactForm.elements.name.value.trim();
      const email = contactForm.elements.email.value.trim();
      const message = contactForm.elements.message.value.trim();
      return name !== '' && message !== '' && emailPattern.test(email);
    };

    const syncSubmit = () => { submitBtn.disabled = !isValid(); };
    contactForm.querySelectorAll('input, textarea').forEach(f => f.addEventListener('input', syncSubmit));
    syncSubmit();

    function showToast(message, type) {
      const toast = document.createElement('div');
      toast.className = `pixel-toast ${type}`;
      toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
      toast.textContent = message;
      toastBox.appendChild(toast);
      setTimeout(() => toast.remove(), 4000);
    }

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!isValid()) return;

      submitBtn.disabled = true;
      submitLabel.textContent = t('form.sending');
      try {
        const res = await fetch(contactForm.action, {
          method: 'POST',
          body: new FormData(contactForm),
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        contactForm.reset();
        showToast(t('form.success'), 'success');
      } catch (err) {
        showToast(t('form.error'), 'error');
      } finally {
        submitLabel.textContent = t('form.submit');
        syncSubmit();
      }
    });
  }

  // ---- PARALLAX TILT ON CARDS (subtle, mouse-based) ----
  if (!isReducedMotion() && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / centerY * -3;
        const rotateY = (x - centerX) / centerX * 3;

        card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate(-2px, -2px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ---- CONSOLE EASTER EGG ----
  console.log(
    '%c[AB] %cAlejandro Bravo %c— Full-Stack Developer\n' +
    '%cThanks for exploring my portfolio! 🚀\n' +
    'If you like the pixel art style, let\'s talk!',
    'color: #00e5ff; font-size: 20px; font-weight: bold;',
    'color: #76ff03; font-size: 20px;',
    'color: #ff6090; font-size: 14px;',
    'color: #ffd740; font-size: 12px;'
  );
});
