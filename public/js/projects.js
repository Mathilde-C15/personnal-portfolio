const projectsList = document.querySelector('.projects-list');
const projectDots = document.querySelectorAll('.projects-controls button');
const imageDialog = document.getElementById('project-image');
const largeImage = imageDialog.querySelector('img');

for (const button of document.querySelectorAll('.project-zoom')) {
    button.addEventListener('click', () => {
        const image = button.querySelector('img');
        largeImage.src = image.src;
        largeImage.alt = image.alt;
        imageDialog.showModal();
    });
}

imageDialog.addEventListener('click', event => {
    if (event.target === imageDialog || event.target === largeImage) imageDialog.close();
});

projectsList.addEventListener('click', event => {
    const button = event.target.closest('.project-open');
    if (!button) return;
    const dialog = document.getElementById(button.getAttribute('aria-controls'));
    dialog.showModal();
    dialog.scrollTop = 0;
});

if (projectDots.length) {
    const mobile = window.matchMedia('(width < 768px)');
    const cards = [...projectsList.children];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = 0;
    let press;
    let wheelTimer;

    function showProject(index, direction = Math.sign(index - active)) {
        const previous = cards[active];
        active = (index + cards.length) % cards.length;
        cards.forEach((card, i) => {
            card.inert = mobile.matches && i !== active;
            if (i === active) projectDots[i].setAttribute('aria-current', 'true');
            else projectDots[i].removeAttribute('aria-current');
        });

        if (!mobile.matches || reducedMotion.matches || previous === cards[active]) return;
        for (const card of cards) {
            for (const animation of card.getAnimations()) animation.cancel();
        }
        const options = { duration: 230, easing: 'ease-out' };
        previous.animate([
            { transform: 'translateX(0)', visibility: 'visible' },
            { transform: 'translateX(' + (-direction * 105) + '%)', visibility: 'visible' }
        ], options);
        cards[active].animate([
            { transform: 'translateX(' + (direction * 105) + '%)' },
            { transform: 'translateX(0)' }
        ], options);
    }

    projectDots.forEach((dot, i) => dot.addEventListener('click', () => showProject(i)));

    projectsList.addEventListener('pointerdown', event => {
        if (!mobile.matches || !event.isPrimary || event.button !== 0) return;
        press = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });

    projectsList.addEventListener('pointermove', event => {
        if (press?.id !== event.pointerId) return;
        if (Math.abs(event.clientX - press.x) > 10) projectsList.setPointerCapture(event.pointerId);
    });

    projectsList.addEventListener('pointercancel', () => { press = null; });
    projectsList.addEventListener('pointerup', event => {
        if (press?.id !== event.pointerId) return;
        const dx = press.x - event.clientX;
        const dy = press.y - event.clientY;
        press = null;
        if (Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy)) {
            showProject(active + Math.sign(dx));
        }
    });

    projectsList.addEventListener('wheel', event => {
        if (!mobile.matches || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
        event.preventDefault();
        if (!wheelTimer) showProject(active + Math.sign(event.deltaX));
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => { wheelTimer = null; }, 100);
    }, { passive: false });

    mobile.addEventListener('change', () => showProject(active));
    showProject(active);
}
