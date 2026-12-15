const { randomBytes } = require('node:crypto');
const { production, appOrigin } = require('../config/security');

const dureeSession = 30 * 60 * 1000;
const dureeTentatives = 15 * 60 * 1000;
const sessions = new Map();
const tentatives = new Map();
const secure = production || Boolean(appOrigin?.startsWith('https://'));
const nomCookie = secure ? '__Host-portfolio_session' : 'portfolio_session';
const optionsCookie = {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    path: '/'
};

const cookieSession = new RegExp('(?:^|;\\s*)' + nomCookie + '=([a-f0-9]{64})(?=;|$)');

function jetonSession(req) {
    return cookieSession.exec(req.get('cookie') || '')?.[1];
}

function revoquerSessions(userId, res) {
    for (const [jeton, session] of sessions) {
        if (session.userId === userId) sessions.delete(jeton);
    }
    res.clearCookie(nomCookie, optionsCookie);
}

function ouvrirSession(req, res, userId) {
    sessions.delete(jetonSession(req));
    const jeton = randomBytes(32).toString('hex');
    sessions.set(jeton, { userId, expiration: Date.now() + dureeSession });
    res.cookie(nomCookie, jeton, { ...optionsCookie, maxAge: dureeSession });
}

function sessionRequise(req, res, next) {
    const session = sessions.get(jetonSession(req));

    if (!session || session.expiration <= Date.now()) {
        return res.redirect(303, '/connexion');
    }

    res.locals.userId = session.userId;
    next();
}

function deconnexion(req, res) {
    sessions.delete(jetonSession(req));
    res.clearCookie(nomCookie, optionsCookie);
    return res.redirect(303, '/connexion');
}

function verifierOrigine(req, res, next) {
    const origine = req.get('origin');
    const origineAttendue = appOrigin || `${req.protocol}://${req.get('host')}`;

    if (origine !== origineAttendue || req.get('sec-fetch-site') === 'cross-site') {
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
    for (const [jeton, session] of sessions) {
        if (session.expiration <= maintenant) sessions.delete(jeton);
    }
    for (const [ip, entree] of tentatives) {
        if (entree.expiration <= maintenant) tentatives.delete(ip);
    }
}, 60_000).unref();

module.exports = { ouvrirSession, sessionRequise, deconnexion, verifierOrigine, limiterTentatives, revoquerSessions };
