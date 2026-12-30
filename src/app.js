const express = require('express');
const { securiserReponse } = require('./config/security');
const path = require('path');
const routes = require('./routes/routes');
const { sequelize } = require('./config/sequelize');

const PORT = process.env.PORT || 3000;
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
    } catch (error) {
        console.error('Connexion MySQL impossible :', error.original?.code || error.name);
        process.exitCode = 1;
        return;
    }
    console.log('Connexion MySQL réussie');

    app.listen(PORT, () => {
        console.log(`Serveur démarré sur http://localhost:${PORT}`);
    }).on('error', error => {
        console.error(`Démarrage HTTP impossible sur le port ${PORT} :`, error.code);
        process.exitCode = 1;
        sequelize.close();
    });
}

if (require.main === module) start();
module.exports = app;
