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

    const root = document.documentElement;
    themeToggle.addEventListener('click', async () => {
        if (root.classList.contains('theme-changing')) return;
        const light = !root.classList.contains('theme-light');
        const update = () => {
            applyTheme(light);
            try {
                localStorage.setItem(themePreferenceKey, light ? 'light' : 'dark');
            } catch {
                // Le thème reste actif sans stockage.
            }
        };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            update();
            return;
        }

        root.classList.add('theme-changing');
        try {
            if (!document.startViewTransition) {
                root.classList.add('theme-fade');
                update();
                await new Promise(resolve => setTimeout(resolve, 650));
                return;
            }

            const rect = themeToggle.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            root.style.setProperty('--theme-origin', `${x}px ${y}px`);
            root.style.setProperty('--theme-radius', `${radius}px`);
            await document.startViewTransition(update).finished;
        } finally {
            root.classList.remove('theme-changing', 'theme-fade');
            root.style.removeProperty('--theme-origin');
            root.style.removeProperty('--theme-radius');
        }
    });
}
