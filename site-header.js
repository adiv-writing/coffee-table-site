const menuButton = document.querySelector('.mobile-menu-toggle');
const mobileNavigation = document.querySelector('#site-nav');
const menuHeader = menuButton.closest('.site-header');
const compactHeader = matchMedia('(max-width: 750px)');

function updateHeaderHeight() {
  document.documentElement.style.setProperty('--site-header-height', `${menuHeader.getBoundingClientRect().height}px`);
}
updateHeaderHeight();
new ResizeObserver(updateHeaderHeight).observe(menuHeader);

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
}

menuButton.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
});
mobileNavigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('click', event => {
  if (!menuHeader.contains(event.target)) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
  setMenuOpen(false);
  menuButton.focus();
});
compactHeader.addEventListener('change', () => setMenuOpen(false));
