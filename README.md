# Portfolio personnel de Mathilde

Mon portfolio rassemble mes projets, mes compétences et mon parcours. Depuis un espace d’administration, je peux publier un projet, mettre à jour mon CV ou ajouter une expérience sans modifier le code du site.

## Fonctionnalités

- **Projets** — galerie de réalisations avec photos et technologies utilisées.
- **Parcours** — formations et expériences classées de la plus récente à la plus ancienne.
- **Compétences** — carrousel interactif développé avec React et OGL.
- **Contact** — formulaire d’envoi de messages par e-mail avec limitation des requêtes.
- **Administration** — gestion du profil, du CV, des projets, des photos et des compétences après authentification.

## Architecture

[Express](src/app.js) sert les pages HTML générées avec [Pug](src/views). Les [modèles Sequelize](src/models) décrivent les données stockées dans MySQL. Deux [composants React](src/components) gèrent le carrousel et la page 404. esbuild compile leur JavaScript et leur CSS dans [public/react](public/react).

## Installation locale

Prévoir Git, Node.js 20 ou plus récent, npm et un serveur MySQL.

> [!IMPORTANT]
> Le dépôt ne contient ni export SQL ni script d’initialisation. Pour afficher le portfolio, il faut disposer d’une base MySQL compatible avec les modèles du projet. Le serveur vérifie la connexion au démarrage sans créer les tables.

### 1. Cloner le dépôt et installer les dépendances

```bash
git clone https://github.com/Mathilde-C15/personnal-portfolio.git
cd personnal-portfolio
npm ci
```

### 2. Préparer la base MySQL

Importer un schéma à jour et les données du portfolio. Vérifier en particulier les points suivants.

- La table `skill_category` existe et la colonne `skill.id_skill_category` référence son identifiant.
- Les tables de liaison `category_project` et `skill_project` sont présentes.
- Le profil à afficher existe dans la table `user` avec l’identifiant **7**. Pour afficher un autre profil, modifier `portfolioId` dans [src/routes/routes.js](src/routes/routes.js).

Si les données font référence à des fichiers téléversés, les restaurer dans `public/uploads/`. Ce dossier est exclu du dépôt.

### 3. Configurer l’environnement

Créer un fichier `.env` à la racine du projet et adapter les valeurs à la configuration locale.

```dotenv
NODE_ENV=development
PORT=3000
APP_ORIGIN=http://localhost:3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=portfolio
DB_USER=portfolio
DB_PASSWORD=mot_de_passe_mysql

ADMIN_USER_ID=7

# Envoi des messages du formulaire de contact
RESEND_API_KEY=
RESEND_MAIL_ADRESS=
RESEND_FROM=
```

`ADMIN_USER_ID` autorise un compte existant à accéder à l’administration. Pour utiliser son adresse e-mail, remplacer cette variable par `ADMIN_EMAIL`. En production, définir `APP_ORIGIN` avec une URL HTTPS et renseigner l’une des deux variables d’administration.

Pour activer l’envoi des messages, renseigner la clé API Resend et l’adresse de destination dans `RESEND_MAIL_ADRESS` (orthographe utilisée dans le code). `RESEND_FROM` permet de choisir l’expéditeur. Garder le fichier `.env` hors de Git.

### 4. Démarrer le serveur

Une fois MySQL en cours d’exécution, lancer la commande suivante à la racine du projet.

```bash
npm start
```

Ouvrir [le portfolio](http://localhost:3000/) ou [la page de connexion](http://localhost:3000/connexion) pour accéder à l’[administration](http://localhost:3000/admin).

## Développement

Les fichiers React compilés sont inclus dans le dépôt. Après une modification des composants ou de leurs styles, relancer la commande correspondante.

| Commande | Résultat |
| --- | --- |
| `npm run build:skills` | Recompile et minifie le carrousel de compétences. |
| `npm run build:404` | Recompile la page d’erreur 404. |

## Mise en ligne

1. Choisir un hébergement Node.js avec MySQL et un stockage persistant pour `public/uploads/`. Restaurer la base et les fichiers associés, dont le CV. Prévoir une sauvegarde des deux.
2. Configurer les variables d’environnement chez l’hébergeur. Définir `NODE_ENV=production`, `APP_ORIGIN=https://votre-domaine.fr` et `ADMIN_USER_ID` ou `ADMIN_EMAIL`. Remplacer le domaine d’exemple par l’adresse publique réelle. Le serveur refuse de démarrer en production si ces réglages manquent.
3. Exécuter `npm ci --omit=dev` puis `npm start` avec les fichiers React compilés du dépôt. Les sessions sont conservées en mémoire et expirent au redémarrage. Prévoir un stockage partagé avant de répartir le trafic sur plusieurs instances.
4. Vérifier la redirection vers HTTPS, la connexion à l’administration, le téléchargement du CV et la réception d’un message de test via Resend.
5. Vérifier que la balise canonique de l’accueil, `/robots.txt` et `/sitemap.xml` indiquent le bon domaine. Ajouter le site dans [Google Search Console](https://search.google.com/search-console), soumettre le sitemap et inspecter l’URL de l’accueil.
6. Mesurer les performances mobiles sur [PageSpeed Insights](https://pagespeed.web.dev/) avec l’URL publique. Vérifier en priorité le poids des captures de projets et la compression HTTP des ressources statiques.
