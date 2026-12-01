const { randomBytes } = require('node:crypto');

const dureeSession = 30 * 60 * 1000;
const dureeTentatives = 15 * 60 * 1000;
const sessions = new Map();
const tentatives = new Map();
const nomCookie = 'portfolio_session';
const optionsCookie = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/'
};

function jetonSession(req) {
    return /(?:^|;\s*)portfolio_session=([a-f0-9]{64})(?=;|$)/.exec(req.get('cookie') || '')?.[1];
}

function ouvrirSession(req, res) {
    sessions.delete(jetonSession(req));
    const jeton = randomBytes(32).toString('hex');
    sessions.set(jeton, Date.now() + dureeSession);
    res.cookie(nomCookie, jeton, { ...optionsCookie, maxAge: dureeSession });
}

function sessionRequise(req, res, next) {
    if ((sessions.get(jetonSession(req)) || 0) <= Date.now()) {
        return res.redirect(303, '/connexion');
    }

    next();
}

function deconnexion(req, res) {
    sessions.delete(jetonSession(req));
    res.clearCookie(nomCookie, optionsCookie);
    return res.redirect(303, '/connexion');
}

function verifierOrigine(req, res, next) {
    const origine = req.get('origin');
    const origineAttendue = process.env.APP_ORIGIN || `${req.protocol}://${req.get('host')}`;

    if ((origine && origine !== origineAttendue) || req.get('sec-fetch-site') === 'cross-site') {
        return res.sendStatus(403);
    }

    next();
}

function limiterTentatives(req, res, next) {
    const maintenant = Date.now();
    let entree = tentatives.get(req.ip);
    if (!entree || entree.expiration <= maintenant) {
        entree = { nombre: 0, expiration: maintenant + dureeTentatives };
        tentatives.set(req.ip, entree);
    }

    if (entree.nombre >= 10) {
        res.set('Retry-After', String(Math.ceil((entree.expiration - maintenant) / 1000)));
        return res.status(429).render('connexion', { erreur: 'Trop de tentatives. Réessaie dans quelques minutes.' });
    }

    entree.nombre += 1;
    next();
}

setInterval(() => {
    const maintenant = Date.now();
    for (const [jeton, expiration] of sessions) {
        if (expiration <= maintenant) sessions.delete(jeton);
    }
    for (const [ip, entree] of tentatives) {
        if (entree.expiration <= maintenant) tentatives.delete(ip);
    }
}, 60_000).unref();

module.exports = { ouvrirSession, sessionRequise, deconnexion, verifierOrigine, limiterTentatives };
