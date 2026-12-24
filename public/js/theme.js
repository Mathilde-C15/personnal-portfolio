const fontStyles = document.getElementById('portfolio-font');
if (fontStyles) fontStyles.media = 'all';

const themeToggle = document.querySelector('.theme-toggle');
const themePreferenceKey = 'portfolio-theme';

function applyTheme(light) {
    document.documentElement.classList.toggle('theme-light', light);
    themeToggle.setAttribute('aria-label', light ? 'Passer au mode sombre' : 'Passer au mode clair');
}

if (themeToggle) {
    try {
        applyTheme(localStorage.getItem(themePreferenceKey) === 'light');
    } catch {
        applyTheme(false);
    }

    themeToggle.addEventListener('click', () => {
        const light = !document.documentElement.classList.contains('theme-light');
        applyTheme(light);
        try {
            localStorage.setItem(themePreferenceKey, light ? 'light' : 'dark');
        } catch {
            // Le thème reste actif sur la page si le stockage est indisponible.
        }
    });
}
