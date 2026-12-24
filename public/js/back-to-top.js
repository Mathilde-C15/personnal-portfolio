const backToTop = document.querySelector('.back-to-top');

function updateBackToTop() {
    backToTop.hidden = window.scrollY < 300;
}

window.addEventListener('scroll', updateBackToTop, { passive: true });
window.addEventListener('pageshow', updateBackToTop);
updateBackToTop();
