const { Project } = require('../models/project.model');

async function getAllProjects(req, res) {
    try {
        const projects = await Project.findAll();

        return res.status(200).json(projects);
    } catch (err) {
        console.error('Erreur lors de la récupération des projets :', err);

        return res.status(500).json({
            message: 'Récupération des projets impossible.'
        });
    }
}

async function getProjectById(req, res) {
    try {
        const project = await Project.findByPk(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: 'Projet introuvable.'
            });
        }

        return res.status(200).json(project);
    } catch (err) {
        console.error('Erreur lors de la récupération du projet :', err);

        return res.status(500).json({
            message: 'Impossible de récupérer les détails du projet.'
        });
    }
}

async function createProject(req, res) {
    try {
        const { name, description, id_skill, id_categorie } = req.body || {};
        
        if (
            typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
            typeof description !== 'string' || !description.trim() ||
            !Number.isInteger(id_skill) || id_skill <= 0 ||
            !Number.isInteger(id_categorie) || id_categorie <= 0
        ) {
            return res.status(400).json({
                message: 'Un nom de 100 caractères maximum, une description et des identifiants de compétence et de catégorie entiers positifs sont obligatoires.'
            });
        }

        const project = await Project.create({
            name: name.trim(),
            description: description.trim(),
            id_skill,
            id_categorie
        });

        return res.status(201).json(project);
    } catch (err) {
        console.error('Erreur lors de la création du projet :', err);

        return res.status(500).json({
            message: 'Impossible de créer le projet demandé.'
        });
    }
}

async function updateProject(req, res) {
    try {
        const project = await Project.findByPk(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: 'Projet introuvable.'
            });
        }

        const { name, description, id_skill, id_categorie } = req.body || {};

        if (
            typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
            typeof description !== 'string' || !description.trim() ||
            !Number.isInteger(id_skill) || id_skill <= 0 ||
            !Number.isInteger(id_categorie) || id_categorie <= 0
        ) {
            return res.status(400).json({
                message: 'Un nom de 100 caractères maximum, une description et des identifiants de compétence et de catégorie entiers positifs sont obligatoires.'
            });
        }

        await project.update({
            name: name.trim(),
            description: description.trim(),
            id_skill,
            id_categorie
        });

        return res.status(200).json(project);
    } catch (err) {
        console.error('Erreur lors de la modification du projet :', err);

        return res.status(500).json({
            message: 'Impossible de modifier le projet demandé.'
        });
    }
}

async function deleteProject(req, res) {
    try {
        const project = await Project.findByPk(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: 'Projet introuvable.'
            });
        }

        await project.destroy();

        return res.status(200).json({
            message: 'Projet supprimé.'
        });
    } catch (err) {
        console.error('Erreur lors de la suppression du projet :', err);

        return res.status(500).json({
            message: 'Impossible de supprimer le projet demandé.'
        });
    }
}

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject
}
