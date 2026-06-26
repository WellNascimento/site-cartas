const smoke = document.querySelector('.smoke-layer');
const revealItems = document.querySelectorAll('.reveal');
const parallaxCard = document.querySelector('.parallax-card');
const heroSection = document.querySelector('.hero');
const tabButtons = document.querySelectorAll('.js-tab');
const panels = document.querySelectorAll('.panel');
const smokeButtons = document.querySelectorAll('.js-smoke');
const openPanelButtons = document.querySelectorAll('.js-open-panel');
const selectSectionButton = document.querySelector('.js-select-section');
const footer = document.querySelector('.footer');

function triggerSmoke() {
  if (!smoke) return;
  smoke.classList.remove('on');
  void smoke.offsetWidth;
  smoke.classList.add('on');
  setTimeout(() => smoke.classList.remove('on'), 900);
}

function setPanel(tabName) {
  if (!tabButtons.length || !panels.length) return;
  tabButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabName));
  panels.forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === tabName));
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.18, rootMargin: '0px 0px -10% 0px' });

revealItems.forEach((item, i) => {
  item.classList.add(`stagger-${(i % 3) + 1}`);
  observer.observe(item);
});

setPanel('amor');
panels.forEach((panel) => panel.classList.add('hidden-start'));

window.addEventListener('load', () => {
  setTimeout(() => {
    document.querySelectorAll('.hero-copy, .hero-card').forEach((el) => el.classList.add('visible'));
  }, 150);
});

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const vh = window.innerHeight || 1;
  const docH = document.documentElement.scrollHeight - vh;
  const progress = Math.min(1, Math.max(0, y / Math.max(docH, 1)));

  if (parallaxCard) {
    const heroMove = y * 0.05;
    parallaxCard.style.transform = `translate3d(0, ${Math.max(-120, Math.min(heroMove, 80))}px, 0) rotate(${Math.sin(y / 480) * 2.2}deg) scale(${1 + Math.min(progress * 0.03, 0.03)})`;
  }

  if (heroSection) {
    const shift = Math.min(y * 0.03, 120);
    heroSection.style.backgroundPosition = `center ${shift}px`;
  }

  document.querySelectorAll('.section').forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top < vh * 0.78 && rect.bottom > vh * 0.22) section.classList.add('section-active');
  });

  if (footer) {
    const footerTop = footer.getBoundingClientRect().top;
    if (footerTop < vh * 1.15) footer.classList.add('visible');
  }
}, { passive: true });

function smoothTo(selector) {
  const target = document.querySelector(selector);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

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
    if (href && href.startsWith('#')) {
      requestAnimationFrame(() => smoothTo(href));
    }
  });
});

if (selectSectionButton) {
  selectSectionButton.addEventListener('click', () => {
    triggerSmoke();
    smoothTo(`#${selectSectionButton.dataset.target}`);
  });
}

window.addEventListener('click', (e) => {
  const el = e.target.closest('a, button');
  if (el && el.classList.contains('js-smoke')) triggerSmoke();
});