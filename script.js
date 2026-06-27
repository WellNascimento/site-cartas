(() => {
  const qs = (s, root = document) => root.querySelector(s);
  const qsa = (s, root = document) => Array.from(root.querySelectorAll(s));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const smoke = qs('.smoke-layer');
  const heroSection = qs('.hero');
  const parallaxCard = qs('.parallax-card');
  const footer = qs('.footer');
  const tabButtons = qsa('.js-tab');
  const panels = qsa('.panel');
  const revealItems = qsa('.reveal');
  const smokeButtons = qsa('.js-smoke');
  const openPanelButtons = qsa('.js-open-panel');
  const selectSectionButton = qs('.js-select-section');
  const sections = qsa('.section');
  const heroVisibleItems = qsa('.hero-copy, .hero-card');

  let smokeTimer = null;
  let ticking = false;

  const triggerSmoke = () => {
    if (!smoke) return;
    smoke.classList.remove('on');
    void smoke.offsetWidth;
    smoke.classList.add('on');
    window.clearTimeout(smokeTimer);
    smokeTimer = window.setTimeout(() => smoke.classList.remove('on'), 900);
  };

  const setPanel = (tabName = 'amor') => {
    tabButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabName));
    panels.forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === tabName));
  };

  const smoothTo = (selector) => {
    const target = qs(selector);
    if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.18, rootMargin: '0px 0px -10% 0px' })
    : null;

  revealItems.forEach((item, i) => {
    item.classList.add(`stagger-${(i % 3) + 1}`);
    if (revealObserver) revealObserver.observe(item);
    else item.classList.add('visible');
  });

  panels.forEach((panel) => panel.classList.add('hidden-start'));
  setPanel('amor');

  window.addEventListener('load', () => {
    if (prefersReducedMotion) {
      heroVisibleItems.forEach((el) => el.classList.add('visible'));
      return;
    }
    window.setTimeout(() => heroVisibleItems.forEach((el) => el.classList.add('visible')), 150);
  });

  const updateScrollEffects = () => {
    const y = window.scrollY;
    const vh = window.innerHeight || 1;
    const docH = Math.max(document.documentElement.scrollHeight - vh, 1);
    const progress = clamp(y / docH, 0, 1);

    if (parallaxCard && !prefersReducedMotion) {
      const move = clamp(y * 0.05, -120, 80);
      const rotate = Math.sin(y / 480) * 2.2;
      const scale = 1 + Math.min(progress * 0.03, 0.03);
      parallaxCard.style.transform = `translate3d(0, ${move}px, 0) rotate(${rotate}deg) scale(${scale})`;
    }

    if (heroSection && !prefersReducedMotion) {
      heroSection.style.backgroundPosition = `center ${Math.min(y * 0.03, 120)}px`;
    }

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < vh * 0.78 && rect.bottom > vh * 0.22) section.classList.add('section-active');
    });

    if (footer) {
      const footerTop = footer.getBoundingClientRect().top;
      if (footerTop < vh * 1.15) footer.classList.add('visible');
    }
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateScrollEffects();
      ticking = false;
    });
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPanel(btn.dataset.tab);
      triggerSmoke();
    });
  });

  openPanelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      smoothTo(`#${btn.dataset.panel}`);
      triggerSmoke();
    });
  });

  smokeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerSmoke();
      const href = btn.getAttribute('href');
      if (href && href.startsWith('#')) requestAnimationFrame(() => smoothTo(href));
    });
  });

  if (selectSectionButton) {
    selectSectionButton.addEventListener('click', () => {
      triggerSmoke();
      smoothTo(`#${selectSectionButton.dataset.target}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('click', (e) => {
    const el = e.target.closest('a, button');
    if (el?.classList.contains('js-smoke')) triggerSmoke();
  });

  updateScrollEffects();
})();