const contactForm = document.querySelector('#contact form');
contactForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = contactForm.querySelector('button[type="submit"]');
    const status = contactForm.querySelector('[role="status"]');
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = 'Envoi en cours…';
    const body = new URLSearchParams(new FormData(contactForm));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
        const response = await fetch(contactForm.action, { method: 'POST', body, signal: controller.signal });
        const result = await response.json();
        status.textContent = result.message;
        if (response.ok && body.toString() === new URLSearchParams(new FormData(contactForm)).toString()) {
            contactForm.reset();
        }
    } catch {
        status.textContent = 'Envoi non confirmé. Vérifiez votre connexion.';
    } finally {
        clearTimeout(timer);
        button.disabled = false;
    }
});
