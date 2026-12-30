const projectsList = document.querySelector('.projects-list');
const projectDots = document.querySelectorAll('.projects-controls button');
const imageDialog = document.getElementById('project-image');
const largeImage = imageDialog.querySelector('img');

for (const gallery of document.querySelectorAll('.project-gallery')) {
    const button = gallery.querySelector('.project-zoom');
    const images = button.querySelectorAll('img');
    const counter = gallery.querySelector('.gallery-controls span');
    let current = 0;

    function move(step) {
        images[current].hidden = true;
        current = (current + step + images.length) % images.length;
        images[current].hidden = false;
        counter.textContent = (current + 1) + ' / ' + images.length;
    }

    for (const arrow of gallery.querySelectorAll('[data-step]')) {
        arrow.addEventListener('click', () => move(Number(arrow.dataset.step)));
    }
    if (counter) {
        gallery.closest('dialog').addEventListener('keydown', event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? -1 : 1);
        });
    }
    button.addEventListener('click', () => {
        const image = images[current];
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
    const more = document.querySelector('.projects-more');
    const less = document.querySelector('.projects-less');
    const cards = [...projectsList.children].filter(card => !card.hidden);
    const initialCount = cards.length;
    less?.addEventListener('click', () => {
        showProject(0);
        for (const card of cards.splice(initialCount)) card.hidden = true;
        for (let i = initialCount; i < projectDots.length; i++) projectDots[i].hidden = true;
        less.hidden = true;
        more.hidden = false;
        cards[0].querySelector('.project-open').focus({ preventScroll: true });
        projectsList.scrollIntoView({ block: 'start' });
    });
    more?.addEventListener('click', () => {
        const first = cards.length;
        const end = Math.min(first + Number(more.dataset.batch), projectDots.length);
        for (let i = first; i < end; i++) {
            const card = projectsList.children[i];
            card.hidden = false;
            projectDots[i].hidden = false;
            cards.push(card);
        }
        showProject(first);
        more.hidden = end === projectDots.length;
        less.hidden = false;
        cards[first].querySelector('.project-open').focus({ preventScroll: true });
        cards[first].scrollIntoView({ block: 'nearest' });
    });
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = 0;
    let press;
    let wheelDistance = 0;
    let lastWheel = -Infinity;
    let wheelHandled = false;
    let lastStep = -Infinity;
    let peak = 0;
    let minimum = Infinity;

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
        const options = { duration: 150, easing: 'ease-out' };
        previous.animate([
            { transform: 'translateX(0)', visibility: 'visible' },
            { transform: 'translateX(' + (-direction * 105) + '%)', visibility: 'visible' }
        ], options);
        cards[active].animate([
            { transform: 'translateX(' + (direction * 105) + '%)' },
            { transform: 'translateX(0)' }
        ], options);
    }

    projectDots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            const distance = i - active;
            const direction = Math.abs(distance) > cards.length / 2 ? -1 : 1;
            showProject(i, Math.sign(distance) * direction);
        });
        dot.addEventListener('keydown', event => {
            if (!mobile.matches || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            showProject(active + (event.key === 'ArrowRight' ? 1 : -1));
            projectDots[active].focus();
        });
    });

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
        const now = event.timeStamp;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? projectsList.clientWidth : 1;
        const delta = event.deltaX * unit;
        const speed = Math.abs(delta);
        // A fresh push can start while the previous gesture is still slowing down.
        const reversed = wheelDistance * delta < 0 && speed >= 4;
        const renewed = minimum < peak * 0.5 && speed >= Math.max(6, minimum * 2);
        if (now - lastWheel > 75 || reversed || (now - lastStep >= 100 && renewed)) {
            wheelHandled = false;
            wheelDistance = 0;
            peak = 0;
            minimum = Infinity;
        }
        lastWheel = now;
        if (speed >= peak) {
            peak = speed;
            minimum = speed;
        } else {
            minimum = Math.min(minimum, speed);
        }
        if (wheelHandled) return;
        if (wheelDistance * delta < 0) wheelDistance = 0;
        wheelDistance += delta;
        if (Math.abs(wheelDistance) < 24) return;
        showProject(active + Math.sign(wheelDistance));
        lastStep = now;
        wheelHandled = true;
    }, { passive: false });

    mobile.addEventListener('change', () => showProject(active));
    showProject(active);
}
