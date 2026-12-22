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

const sections = [...document.querySelectorAll('.collection')];
if (sections.length) {
  const anchors = document.querySelectorAll('.work-index a');
  let current;
  function updateProjectIndex() {
    const marker = window.innerHeight * 0.32;
    const section = sections.filter(item => item.getBoundingClientRect().top <= marker).pop() || sections[0];
    if (current === section) return;
    current = section;
    for (const anchor of anchors) {
      if (anchor.hash === '#' + current.id) anchor.setAttribute('aria-current', 'location');
      else anchor.removeAttribute('aria-current');
    }
  }
  updateProjectIndex();
  window.addEventListener('scroll', updateProjectIndex, {passive:true});
  window.addEventListener('resize', updateProjectIndex);
}
