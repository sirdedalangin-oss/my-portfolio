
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
