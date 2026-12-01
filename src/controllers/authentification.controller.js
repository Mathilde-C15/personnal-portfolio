const { User } = require('../models/user.model');
const bcrypt = require('bcrypt');
const { ouvrirSession } = require('./session');

async function connexion(req, res) {
    const { email, password } = req.body ?? {};
    let identifiantsValides = false;

    if (typeof email === 'string' && email.trim() && email.trim().length <= 100
        && typeof password === 'string' && password && Buffer.byteLength(password) <= 72) {
        const user = await User.findOne({ where: { email: email.trim() } });
        const hash = user?.password || '$2b$12$4ErJmUt337kys1e2YUorqeFj6V7s.lL2I5YwRe/FU47IQxhKZ0TmS';
        const motDePasseValide = await bcrypt.compare(password, hash);
        const emailAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const compteAutorise = emailAdmin
            ? user?.email.toLowerCase() === emailAdmin
            : process.env.NODE_ENV !== 'production';
        identifiantsValides = user && motDePasseValide && compteAutorise;
    }

    if (!identifiantsValides) {
        return res.status(401).render('connexion', { erreur: 'Identifiants incorrects' });
    }

    ouvrirSession(req, res);
    return res.redirect(303, '/admin');
}

module.exports = { connexion };
