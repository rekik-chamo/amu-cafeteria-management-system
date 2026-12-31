const menuToggle = document.getElementById('menu-toggle');
const sidebar = document.getElementById('site-sidebar');
const backdrop = document.getElementById('sidebar-backdrop');
const mobileLayout = window.matchMedia('(max-width: 899.98px)');

function setMenuOpen(isOpen) {
  if (mobileLayout.matches) {
    document.body.classList.toggle('mobile-menu-open', isOpen);
    document.body.classList.remove('sidebar-collapsed');
  } else {
    document.body.classList.remove('mobile-menu-open');
    document.body.classList.toggle('sidebar-collapsed', !isOpen);
  }

  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Hide navigation menu' : 'Show navigation menu');
  backdrop.setAttribute('aria-hidden', String(!mobileLayout.matches || !isOpen));
}

function syncMenuForViewport() {
  setMenuOpen(!mobileLayout.matches);
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  setMenuOpen(!isOpen);
});

backdrop.addEventListener('click', () => setMenuOpen(false));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileLayout.matches && document.body.classList.contains('mobile-menu-open')) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

if (typeof mobileLayout.addEventListener === 'function') {
  mobileLayout.addEventListener('change', syncMenuForViewport);
} else {
  mobileLayout.addListener(syncMenuForViewport);
}

syncMenuForViewport();

document.getElementById('registration-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const choice = new FormData(event.currentTarget).get('type');
  document.getElementById('message').textContent = `Your ${choice} registration choice has been saved.`;
});
