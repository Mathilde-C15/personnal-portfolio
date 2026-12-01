const express = require('express');
const path = require('path');
const routes = require('./routes/routes');
const { sequelize } = require('./config/sequelize');

const app = express();

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Rend les fichiers CSS, JavaScript et images accessibles
app.use(express.static(path.join(__dirname, '../public'), { index: false }));

app.use(express.urlencoded({ extended: false }));
app.use('/', routes);

async function start() {
    try {
        await sequelize.authenticate();
        console.log('Connexion PostgreSQL réussie');

        app.listen(3000, () => {
            console.log('Serveur démarré sur http://localhost:3000');
        });
    } catch (error) {
        console.error('Connexion PostgreSQL impossible :', error);
    }
}

start();
