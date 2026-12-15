require('dotenv').config();

const production = process.env.NODE_ENV === 'production';
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminId = process.env.ADMIN_USER_ID?.trim();
const origin = process.env.APP_ORIGIN?.trim();
const appOrigin = origin ? new URL(origin).origin : null;

if (production && (!appOrigin?.startsWith('https://') || (!adminId && !adminEmail))) {
    throw new Error('Production : définir APP_ORIGIN en HTTPS et ADMIN_USER_ID ou ADMIN_EMAIL.');
}

function compteAutorise(user) {
    if (!user) return false;
    if (adminId) return String(user.id) === adminId;
    if (adminEmail) return user.email.toLowerCase() === adminEmail;
    // Profil du portfolio local, également utilisé par la page d’accueil.
    return !production && user.id === 7;
}

function securiserReponse(req, res, next) {
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': [
            "default-src 'self'",
            "base-uri 'none'",
            "object-src 'none'",
            "frame-ancestors 'none'",
            "form-action 'self'",
            "script-src 'self'",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com",
            "font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com",
            "img-src 'self' data: blob:"
        ].join('; ')
    });
    if (production) res.set('Strict-Transport-Security', 'max-age=31536000');
    next();
}

module.exports = { production, appOrigin, compteAutorise, securiserReponse };
