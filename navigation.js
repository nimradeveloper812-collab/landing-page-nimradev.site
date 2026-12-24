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

const index = document.querySelector('.work-index');
if (index) {
  const filters = [...index.querySelectorAll('a')];
  const sections = [...document.querySelectorAll('.collection')];
  const status = document.querySelector('#filter-status');

  function showProjects(hash) {
    const selected = filters.find(link => link.hash === hash) || filters[0];
    for (const link of filters) {
      if (link === selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const section of sections) {
      section.hidden = selected !== filters[0] && selected.hash !== '#' + section.id;
    }
    const count = document.querySelectorAll('.collection:not([hidden]) :is(.card,.voice,.capstone)').length;
    status.textContent = count + (count === 1 ? ' project shown' : ' projects shown');
  }

  index.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // Keep the row of filters in place while switching categories.
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    showProjects(link.hash);
  });
  addEventListener('hashchange', () => showProjects(location.hash));
  showProjects(location.hash);
}
