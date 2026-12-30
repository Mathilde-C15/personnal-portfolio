const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { sendContact } = require('../controllers/contact.controller');
const { imageForm, projectForm, cvForm } = require('../middlewares/upload.middleware');
const { User } = require('../models/user.model');
const { Categorie } = require('../models/categorie.model');
const { Formation } = require('../models/formation.model');
const { Experience } = require('../models/experience.model');
const { Photo } = require('../models/photo.model');
const { Project } = require('../models/project.model');
const { Skill } = require('../models/skill.model');
const { connexion } = require('../controllers/authentification.controller');
const { updateUser, updateDescription } = require('../controllers/user.controller');
const { createCategorie, updateCategorie, deleteCategorie } = require('../controllers/categorie.controller');
const { createFormation, updateFormation, deleteFormation } = require('../controllers/formation.controller');
const { createExperience, updateExperience, deleteExperience } = require('../controllers/experiences.controller');
const { createPhoto, updatePhoto, deletePhoto } = require('../controllers/photo.controller');
const { createProject, updateProject, deleteProject } = require('../controllers/project.controller');
const { createSkill, updateSkill, deleteSkill } = require('../controllers/skill.controller');
const { sessionRequise, deconnexion, verifierOrigine, limiterTentatives } = require('../middlewares/authentification.middleware');
const { SkillCategory } = require('../models/skillCategory.model');

const router = express.Router();
const portfolioId = 7;
const { appOrigin, production } = require('../config/security');
const publicUrl = production ? appOrigin + '/' : null;

router.get('/robots.txt', (req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\n' +
        (publicUrl ? 'Sitemap: ' + publicUrl + 'sitemap.xml\n' : ''));
});

router.get('/sitemap.xml', (req, res, next) => {
    if (!publicUrl) return next();
    res.type('application/xml').send(
        '<?xml version="1.0" encoding="UTF-8"?>' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        '<url><loc>' + publicUrl + '</loc></url></urlset>'
    );
});

async function loadIdentity(req, res, next) {
    res.locals.identity = await User.findByPk(portfolioId, {
        attributes: ['name', 'familyName']
    });
    next();
}

// Page d'accueil
router.get('/', async (req, res) => {

    const profil = await User.findByPk(portfolioId, {
        attributes: ['name', 'familyName', 'description', 'email', 'phone', 'cv', 'id_picture']
    });

    const competences = await Skill.findAll({
        include: SkillCategory,
        order: [['name', 'ASC']]
    })

    const formations = await Formation.findAll({
        order: [['beginningDate', 'DESC']]
    });

    const projects = await Project.findAll({
        include: [
            { association: 'photos', attributes: ['id', 'image_path', 'alt'], separate: true, order: [['id', 'ASC']] },
            { association: 'skills', attributes: ['name'], through: { attributes: [] } }
        ],
        order: [['id', 'DESC'], ['skills', 'name', 'ASC']]
    });

    if (req.query.demo === 'projets' && !production && req.app.get('env') === 'development') {
        const photos = projects.flatMap(project => project.photos);
        const examples = [
            ['Atlas', 'Planification de voyages', 'React,Leaflet'],
            ['Tempo', 'Agenda partagé', 'Vue.js,Node.js'],
            ['Canopée', 'Suivi des plantes', 'JavaScript,Sass'],
            ['Studio Nord', 'Portfolio de photographie', 'Pug,Express'],
            ['Panier local', 'Marché de producteurs', 'PHP,MySQL'],
            ['Pixel', 'Éditeur de pixel art', 'Canvas,JavaScript'],
            ['Horizon', 'Prévisions météo', 'React,API REST'],
            ['En cuisine', 'Carnet de recettes', 'Node.js,MySQL'],
            ['Sprint', 'Gestion de tâches en équipe', 'TypeScript,React'],
            ['Boussole', 'Recherche de randonnées', 'Vue.js,Leaflet'],
            ['Chapitre', 'Bibliothèque personnelle', 'Express,Sequelize'],
            ['Chrono', 'Suivi du temps de travail', 'HTML,CSS,JavaScript']
        ];
        examples.forEach(([name, description, stack], index) => {
            projects.push({
                id: 'demo-' + index,
                name: name + ' (démo)',
                description,
                skills: stack.split(',').map(name => ({ name })),
                photos: photos.length ? [photos[index % photos.length]] : []
            });
        });
    }

    const experiences = await Experience.findAll({
        order: [['beginningDate', 'Desc']]
    })
    const profilePhoto = profil?.id_picture
        ? await Photo.findByPk(profil.id_picture, { attributes: ['image_path', 'alt'] })
        : null;

    res.render('index', { 
        identity: profil,
        profilePhoto,
        description: profil?.description,
        cv: profil?.cv,
        publicUrl,
        contactEmail: profil?.email?.trim(),
        contactPhone: profil?.phone?.trim(),
        competences,
        projects,
        experiences,
        formations
    });
});

// Page connexion
router.use(['/connexion', '/admin', '/deconnexion'], (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Robots-Tag', 'noindex');
    next();
});

router.get('/connexion', loadIdentity, (req, res) => {
    res.render('connexion');
});

router.post('/connexion', verifierOrigine, limiterTentatives, loadIdentity, connexion);
router.post('/deconnexion', verifierOrigine, deconnexion);

// Page admin
router.get('/admin', sessionRequise, async (req, res) => {
    const [profil, categories, formations, experiences, photos, projets, competences, skillCategories] = await Promise.all([
        User.findByPk(res.locals.userId, { attributes: { exclude: ['password'] } }),
        Categorie.findAll({ order: [['name', 'ASC']] }),
        Formation.findAll({ order: [['beginningDate', 'DESC']] }),
        Experience.findAll({ order: [['beginningDate', 'DESC']] }),
        Photo.findAll({ order: [['id', 'ASC']] }),
        Project.findAll({
            include: [
                { association: 'categories', attributes: ['id'], through: { attributes: [] } },
                { association: 'skills', attributes: ['id'], through: { attributes: [] } }
            ],
            order: [['name', 'ASC']]
        }),
        Skill.findAll({ order: [['name', 'ASC']] }),
        SkillCategory.findAll({ order: [['name', 'ASC']] })
    ]);

    return res.render('admin', { identity: profil, profil, categories, formations, experiences, photos, projets, competences, skillCategories });
});

const modificationAdmin = [verifierOrigine, sessionRequise, express.json()];
function profilPersonnel(req, res, next) {
    if (req.params.id !== String(res.locals.userId)) {
        return res.sendStatus(403);
    }
    next();
}

// route de la page admin pour les envoies de modifications de données
router.post('/admin/utilisateurs/:id', modificationAdmin, profilPersonnel, cvForm, updateUser);
router.post('/admin/utilisateurs/:id/description', modificationAdmin, profilPersonnel, updateDescription);
router.post('/admin/categories', modificationAdmin, createCategorie);
router.post('/admin/categories/:id', modificationAdmin, updateCategorie);
router.post('/admin/categories/:id/supprimer', modificationAdmin, deleteCategorie);
router.post('/admin/formations', modificationAdmin, createFormation);
router.post('/admin/formations/:id', modificationAdmin, updateFormation);
router.post('/admin/formations/:id/supprimer', modificationAdmin, deleteFormation);
router.post('/admin/experiences', modificationAdmin, createExperience);
router.post('/admin/experiences/:id', modificationAdmin, updateExperience);
router.post('/admin/experiences/:id/supprimer', modificationAdmin, deleteExperience);
router.post('/admin/photos', modificationAdmin, imageForm, createPhoto);
router.post('/admin/photos/:id', modificationAdmin, updatePhoto);
router.post('/admin/photos/:id/supprimer', modificationAdmin, deletePhoto);
router.post('/admin/projets', modificationAdmin, projectForm, createProject);
router.post('/admin/projets/:id', modificationAdmin, projectForm, updateProject);
router.post('/admin/projets/:id/supprimer', modificationAdmin, deleteProject);
router.post('/admin/competences', modificationAdmin, createSkill);
router.post('/admin/competences/:id', modificationAdmin, updateSkill);
router.post('/admin/competences/:id/supprimer', modificationAdmin, deleteSkill);
router.post('/contact', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: { message: 'Trop de tentatives. Réessayez dans 15 minutes.' }
}), sendContact);

// 404
router.use((req, res) => {
    res.set('X-Robots-Tag', 'noindex').status(404).render('error/404');
});

module.exports = router;
