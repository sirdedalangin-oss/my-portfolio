
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

function setTheme(theme) {
  root.dataset.theme = theme;
  themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  themeToggle.querySelector('i').className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

try {
  setTheme(localStorage.getItem('theme') === 'light' ? 'light' : 'dark');
} catch {
  setTheme('dark');
}

themeToggle.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // The selected theme still applies when storage is unavailable.
  }
});

const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

function setMenu(open) {
  navLinks.classList.toggle('active', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.querySelector('i').className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
}

navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('active')));
navLinks.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

document.getElementById('navbar').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navLinks.classList.contains('active')) {
    setMenu(false);
    navToggle.focus();
  }
});

const backToTop = document.getElementById('backToTop');
function updateBackToTop() {
  backToTop.hidden = window.scrollY <= 500;
}
window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();
backToTop.addEventListener('click', () => {
  document.querySelector('.navbar .logo').focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
});

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');

document.querySelectorAll('.image-preview, [data-preview]').forEach((button) => {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    lightboxImg.src = image ? image.currentSrc || image.src : button.dataset.preview;
    lightboxImg.alt = image ? image.alt : button.dataset.caption;
    lightbox.showModal();
  });
});

document.getElementById('lightboxClose').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  const bounds = lightbox.getBoundingClientRect();
  if (event.target === lightbox && (
    event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom
  )) {
    lightbox.close();
  }
});

const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const submitButton = contactForm.querySelector('button[type="submit"]');

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const body = new FormData(contactForm);
  submitButton.disabled = true;
  formStatus.textContent = 'Sending…';

  try {
    const response = await fetch(contactForm.action, {
      method: 'POST',
      body,
      headers: { Accept: 'application/json' }
    });

    if (!response.ok) throw new Error('Contact submission failed');
    contactForm.reset();
    formStatus.textContent = 'Thanks! Your message has been sent.';
  } catch {
    formStatus.textContent = 'Your message could not be sent. Please try again or email me directly.';
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById('year').textContent = new Date().getFullYear();


const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)');
const precisePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const revealAnimations = new Set();
let revealObserver;

function playReveal(element, frames, duration, delay = 0) {
  const animation = element.animate(frames, {
    duration,
    delay,
    easing: 'cubic-bezier(.16, 1, .3, 1)',
    fill: 'backwards'
  });
  revealAnimations.add(animation);
  animation.onfinish = animation.oncancel = () => revealAnimations.delete(animation);
}

function revealOnScroll(entries, observer) {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;

    const element = entry.target;
    observer.unobserve(element);
    if (element.matches('.featured-projects .project-card')) {
      const image = element.querySelector('.project-img');
      const imageStart = precisePointer.matches ? 'inset(8% 35% 8% 0 round 10px)' : 'inset(12% round 10px)';
      playReveal(image, [{ clipPath: imageStart }, { clipPath: 'inset(0 round 10px)' }], 1050);
      playReveal(image.querySelector('img'), [{ transform: 'scale(1.19)' }, { transform: 'none' }], 1100);
      element.querySelectorAll('.project-info > *').forEach((part, index) => {
        playReveal(part, [
          { opacity: 0, transform: precisePointer.matches ? 'translateX(22px)' : 'translateY(14px)' },
          { opacity: 1, transform: 'none' }
        ], 700, 75 + index * 65);
      });
      continue;
    }

    if (element.matches('.section-title, .group-title')) {
      playReveal(element, [
        { clipPath: 'inset(0 0 100%)', transform: 'translateY(18px)' },
        { clipPath: 'inset(0)', transform: 'none' }
      ], 800);
      continue;
    }

    playReveal(element, [
      { opacity: 0, transform: 'translateY(18px)' },
      { opacity: 1, transform: 'none' }
    ], 690);
  }
}

function syncMotionPreference() {
  revealObserver?.disconnect();
  revealAnimations.forEach(animation => animation.cancel());
  if (!motionPreference.matches || !('IntersectionObserver' in window)) return;

  revealObserver = new IntersectionObserver(revealOnScroll, { rootMargin: '0px 0px -40px' });
  // Native scroll timelines handle repeatable fades. Keep the featured image reveal
  // and use the original entrances as a fallback for browsers without timelines.
  const selector = CSS.supports('animation-timeline: view()')
    ? '.featured-projects .project-card'
    : '.section-title, .group-title, .project-card, .timeline-item, .about-card, ' +
      '.skill-category, .cert-card, .gallery-item, .contact-grid';
  document.querySelectorAll(selector).forEach(element => {
    if (element.getBoundingClientRect().top > window.innerHeight) revealObserver.observe(element);
  });
}

motionPreference.addEventListener('change', syncMotionPreference);
syncMotionPreference();

const heroPortrait = document.querySelector('.hero-photo-wrap');
heroPortrait.addEventListener('pointermove', (event) => {
  if (!motionPreference.matches || !precisePointer.matches || event.pointerType !== 'mouse') return;
  const bounds = heroPortrait.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  heroPortrait.style.setProperty('--portrait-x', (-y * 5) + 'deg');
  heroPortrait.style.setProperty('--portrait-y', (x * 5) + 'deg');
});

heroPortrait.addEventListener('pointerleave', () => {
  heroPortrait.style.removeProperty('--portrait-x');
  heroPortrait.style.removeProperty('--portrait-y');
});
