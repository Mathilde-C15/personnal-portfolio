const { Photo } = require('../models/photo.model');
const { imageExtension, saveImage, discardImage } = require('../utils/image');
const { Project } = require('../models/project.model');
const { sequelize } = require('../config/sequelize');
const { ForeignKeyConstraintError } = require('sequelize');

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

function readProject(body = {}) {
    const { name, description, id_skill, id_categorie } = body;
    const skillIds = body.skillIds ?? (id_skill == null ? [] : [id_skill]);
    const categoryIds = body.categoryIds ?? (id_categorie == null ? [] : [id_categorie]);

    if (
        typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
        typeof description !== 'string' || !description.trim() ||
        !Array.isArray(skillIds) || !Array.isArray(categoryIds)
    ) {
        return null;
    }

    const validId = (id) => (typeof id === 'number' || (typeof id === 'string' && /^\d+$/.test(id)))
        && Number.isInteger(Number(id)) && Number(id) > 0 && Number(id) <= 2147483647;
    if (![...skillIds, ...categoryIds].every(validId)) {
        return null;
    }

    return {
        fields: { name: name.trim(), description: description.trim() },
        skills: [...new Set(skillIds.map(Number))],
        categories: [...new Set(categoryIds.map(Number))]
    };
}

async function createProject(req, res) {
    let imagePath;

    try {
        const data = readProject(req.body || {});
        const extension = imageExtension(req.image);
        if (!extension) {
            return res.status(400).json({ message: 'Ajoute une photo JPEG, PNG ou WebP au projet.' });
        }
        if (!data) {
            return res.status(400).json({ message: 'Les données du projet sont invalides.' });
        }

        imagePath = await saveImage(req.image, extension);
        const project = await sequelize.transaction(async (transaction) => {
            const createdProject = await Project.create(data.fields, { transaction });
            await createdProject.setSkills(data.skills, { transaction });
            await createdProject.setCategories(data.categories, { transaction });
            await Photo.create({ image_path: imagePath, alt: '', id_project: createdProject.id }, { transaction });
            return createdProject;
        });

        return res.status(201).json(project);
    } catch (err) {
        await discardImage(imagePath);
        if (err instanceof ForeignKeyConstraintError) {
            return res.status(400).json({ message: 'Catégorie ou compétence introuvable.' });
        }

        console.error('Erreur lors de la création du projet :', err);
        return res.status(500).json({ message: 'Impossible de créer le projet demandé.' });
    }
}

async function updateProject(req, res) {
    let imagePath;

    try {
        const body = req.body || {};
        const data = readProject(body);
        const extension = imageExtension(req.image);
        if (req.image && !extension) {
            return res.status(400).json({ message: 'Choisis une image JPEG, PNG ou WebP.' });
        }
        if (!data) {
            return res.status(400).json({ message: 'Les données du projet sont invalides.' });
        }

        const project = await sequelize.transaction(async (transaction) => {
            const currentProject = await Project.findByPk(req.params.id, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!currentProject) return null;

            if (!extension && !(await Photo.count({ where: { id_project: currentProject.id }, transaction }))) {
                return false;
            }

            if (extension) {
                imagePath = await saveImage(req.image, extension);
                await Photo.create({ image_path: imagePath, alt: '', id_project: currentProject.id }, { transaction });
            }

            await currentProject.update(data.fields, { transaction });
            if (Object.hasOwn(body, 'skillIds') || Object.hasOwn(body, 'id_skill')) {
                await currentProject.setSkills(data.skills, { transaction });
            }
            if (Object.hasOwn(body, 'categoryIds') || Object.hasOwn(body, 'id_categorie')) {
                await currentProject.setCategories(data.categories, { transaction });
            }
            return currentProject;
        });

        if (project === false) {
            return res.status(400).json({ message: 'Ajoute une photo à ce projet.' });
        }

        if (!project) {
            return res.status(404).json({ message: 'Projet introuvable.' });
        }

        return res.status(200).json(project);
    } catch (err) {
        await discardImage(imagePath);
        if (err instanceof ForeignKeyConstraintError) {
            return res.status(400).json({ message: 'Catégorie ou compétence introuvable.' });
        }

        console.error('Erreur lors de la modification du projet :', err);
        return res.status(500).json({ message: 'Impossible de modifier le projet demandé.' });
    }
}

async function deleteProject(req, res) {
    try {
        const deleted = await sequelize.transaction(async (transaction) => {
            const project = await Project.findByPk(req.params.id, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!project) return false;

            await Photo.update({ id_project: null }, { where: { id_project: project.id }, transaction });
            await project.destroy({ transaction });
            return true;
        });

        if (!deleted) {
            return res.status(404).json({
                message: 'Projet introuvable.'
            });
        }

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
