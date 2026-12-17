const express = require('express');
const { imageForm, cvForm } = require('../middlewares/upload.middleware');
const { User } = require('../models/user.model');
const { Categorie } = require('../models/categorie.model');
const { Formation } = require('../models/formation.model');
const { Experience } = require('../models/experience.model');
const { Photo } = require('../models/photo.model');
const { Project } = require('../models/project.model');
const { Skill } = require('../models/skill.model');
const { connexion } = require('../controllers/authentification.controller');
const { updateUser, updateDescription, getDescription } = require('../controllers/user.controller');
const { createCategorie, updateCategorie, deleteCategorie } = require('../controllers/categorie.controller');
const { createFormation, updateFormation, deleteFormation, getAllFormations } = require('../controllers/formation.controller');
const { createExperience, updateExperience, deleteExperience } = require('../controllers/experiences.controller');
const { createPhoto, updatePhoto, deletePhoto } = require('../controllers/photo.controller');
const { createProject, updateProject, deleteProject } = require('../controllers/project.controller');
const { createSkill, updateSkill, deleteSkill } = require('../controllers/skill.controller');
const { sessionRequise, deconnexion, verifierOrigine, limiterTentatives } = require('../middlewares/authentification.middleware');
const { SkillCategory } = require('../models/skillCategory.model');

const router = express.Router();

// Page d'accueil
router.get('/', async (req, res) => {

    const profil = await User.findByPk(7, {
        attributes: ['description', 'email', 'phone']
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
            { association: 'photo', attributes: ['image_path', 'alt'] },
            { association: 'skills', attributes: ['name'], through: { attributes: [] } }
        ],
        order: [['id', 'DESC'], ['skills', 'name', 'ASC']]
    });

    const experiences = await Experience.findAll({
        order: [['beginningDate', 'Desc']]
    })
    // photo

    // const projet = await Project.findPy

    res.render('index', { 
        description: profil?.description,
        contactEmail: profil?.email.trim(),
        contactPhone: profil?.phone.trim(),
        competences,
        projects,
        experiences,
        formations
    });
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

    return res.render('admin', { profil, categories, formations, experiences, photos, projets, competences, skillCategories });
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
router.post('/admin/projets', modificationAdmin, imageForm, createProject);
router.post('/admin/projets/:id', modificationAdmin, imageForm, updateProject);
router.post('/admin/projets/:id/supprimer', modificationAdmin, deleteProject);
router.post('/admin/competences', modificationAdmin, createSkill);
router.post('/admin/competences/:id', modificationAdmin, updateSkill);
router.post('/admin/competences/:id/supprimer', modificationAdmin, deleteSkill);

// 404
router.use((req, res) => {
    res.status(404).render('error/404');
});

module.exports = router;
