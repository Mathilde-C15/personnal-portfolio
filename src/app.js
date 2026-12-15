const express = require('express');
const { securiserReponse } = require('./config/security');
const path = require('path');
const routes = require('./routes/routes');
const { sequelize } = require('./config/sequelize');

const app = express();
app.disable('x-powered-by');
app.use(securiserReponse);

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Rend les fichiers CSS, JavaScript et images accessibles
app.use(express.static(path.join(__dirname, '../public'), { index: false }));

app.use(express.urlencoded({ extended: false }));
app.use('/', routes);
app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    console.error('Erreur HTTP', status, err.name);
    res.status(status).json({ message: status === 500 ? 'Erreur interne.' : 'Requête invalide.' });
});

async function start() {
    try {
        await sequelize.authenticate();
        console.log('Connexion MySQL réussie');

        app.listen(3000, () => {
            console.log('Serveur démarré sur http://localhost:3000');
        });
    } catch (error) {
        console.error('Connexion MySQL impossible :', error.name);
    }
}

start();
