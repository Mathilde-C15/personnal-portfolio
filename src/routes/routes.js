const express = require('express');
const { connexion } = require('../controllers/authentification.controller');
const { sessionRequise, deconnexion, verifierOrigine, limiterTentatives } = require('../controllers/session');

const router = express.Router();

// Page d'accueil
router.get('/', (req, res) => {
    res.render('index');
});

// Page connexion
router.use(['/connexion', '/admin', '/deconnexion'], (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

router.get('/connexion', (req, res) => {
    res.render('connexion');
});

router.post('/connexion', verifierOrigine, limiterTentatives, connexion);
router.post('/deconnexion', verifierOrigine, deconnexion);

// Page admin
router.get('/admin', sessionRequise, (req, res) => {
    res.render('admin');
});


// 404
router.use((req, res) => {
    res.status(404).send('Page introuvable');
});

module.exports = router;
