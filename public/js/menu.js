const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#header-menu');
const overlay = document.querySelector('.menu-overlay');
const togglePosition = document.createComment('Position du bouton de menu');
toggle.before(togglePosition);

function setOpen(open, restoreFocus = false) {
    const wasFocused = document.activeElement === toggle;
    if (open) {
        menu.style.setProperty('--menu-toggle-top', `${toggle.getBoundingClientRect().top}px`);
    }
    if (open) menu.prepend(toggle);
    else togglePosition.after(toggle);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    toggle.firstElementChild.textContent = open ? '×' : '•••';
    overlay.hidden = !open;
    if (restoreFocus || wasFocused) toggle.focus();
}

toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
overlay.addEventListener('click', () => setOpen(false, true));
menu.addEventListener('click', (event) => {
    if (!overlay.hidden && event.target.closest('a')) setOpen(false, true);
});
window.matchMedia('(width >= 768px)').addEventListener('change', event => {
    if (event.matches && !overlay.hidden) setOpen(false);
});
document.addEventListener('keydown', (event) => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') setOpen(false, true);
    if (event.key === 'Tab') {
        const last = [...menu.querySelectorAll('a[href]')].pop();
        if (event.shiftKey && document.activeElement === toggle) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            toggle.focus();
        }
    }
});
