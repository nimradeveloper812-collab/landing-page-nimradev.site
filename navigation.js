const menu = document.querySelector('.menu');
const links = document.querySelector('#links');
menu.hidden = false;

function setOpen(open) {
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setOpen(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!links.contains(event.target) && event.target !== menu) setOpen(false);
});
