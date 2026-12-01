const passwordToggle = document.querySelector('.password-toggle');
const passwordInput = document.getElementById('password');

passwordToggle.addEventListener('click', () => {
    const showPassword = passwordInput.type === 'password';
    passwordInput.type = showPassword ? 'text' : 'password';
    passwordToggle.setAttribute('aria-label', showPassword
        ? 'Masquer le mot de passe'
        : 'Afficher le mot de passe');
});

passwordToggle.hidden = false;
