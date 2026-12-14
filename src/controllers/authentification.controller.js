const { User } = require('../models/user.model');
const bcrypt = require('bcrypt');
const { ouvrirSession } = require('../middlewares/authentification.middleware');

async function connexion(req, res) {
    const { email, password } = req.body ?? {};

    if (typeof email === 'string' && email.trim() && email.trim().length <= 100
        && typeof password === 'string' && password && Buffer.byteLength(password) <= 72) {
        const user = await User.findOne({ where: { email: email.trim() } });
        const motDePasseValide = user && await bcrypt.compare(password, user.password);
        const emailAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const compteAutorise = emailAdmin
            ? user?.email.toLowerCase() === emailAdmin
            : process.env.NODE_ENV !== 'production';
        if (user && motDePasseValide && compteAutorise) {
            ouvrirSession(req, res, user.id);
            return res.redirect(303, '/admin');
        }
    }

    return res.status(401).render('connexion', { erreur: 'Identifiants incorrects' });
}

module.exports = { connexion };
