const { Skill } = require('../models/skill.model');
const { UniqueConstraintError } = require('sequelize');

async function getAllSkills(req, res) {
    try {
        const skills = await Skill.findAll();

        return res.status(200).json(skills);
    } catch (err) {
        console.error('Erreur lors de la récupération des compétences :', err);

        return res.status(500).json({
            message: 'Récupération des compétences impossible.'
        });
    }
}

async function getSkillById(req, res) {
    try {
        const skill = await Skill.findByPk(req.params.id);

        if (!skill) {
            return res.status(404).json({
                message: 'Compétence introuvable.'
            });
        }

        return res.status(200).json(skill);
    } catch (err) {
        console.error('Erreur lors de la récupération de la compétence :', err);

        return res.status(500).json({
            message: 'Impossible de récupérer les détails de la compétence.'
        });
    }
}

async function createSkill(req, res) {
    try {
        const { name } = req.body || {};

        if (
            typeof name !== 'string' || !name.trim() || name.trim().length > 100
        ) {
            return res.status(400).json({
                message: 'Un nom de 100 caractères maximum.'
            });
        }

        // La colonne skill.id ne possède pas d’auto-incrément dans le schéma MySQL.
        for (let attempt = 0; attempt < 5; attempt += 1) {
            const lastId = await Skill.max('id');

            try {
                const skill = await Skill.create({ id: (lastId ?? 0) + 1, name: name.trim() });
                return res.status(201).json(skill);
            } catch (err) {
                if (!(err instanceof UniqueConstraintError)) throw err;
            }
        }

        return res.status(503).json({
            message: 'Plusieurs compétences sont en cours de création. Réessaie dans quelques instants.'
        });
    } catch (err) {
        console.error('Erreur lors de la création de la compétence :', err);

        return res.status(500).json({
            message: 'Impossible de créer la compétence demandée.'
        });
    }
}

async function updateSkill(req, res) {
    try {
        const skill = await Skill.findByPk(req.params.id);

        if (!skill) {
            return res.status(404).json({
                message: 'Compétence introuvable.'
            });
        }

        const { name } = req.body || {};

        if (
            typeof name !== 'string' || !name.trim() || name.trim().length > 100
        ) {
            return res.status(400).json({
                message: 'Un nom de 100 caractères maximum est obligatoire.'
            });
        }

        await skill.update({
            name: name.trim()
        });

        return res.status(200).json(skill);
    } catch (err) {
        console.error('Erreur lors de la modification de la compétence :', err);

        return res.status(500).json({
            message: 'Impossible de modifier la compétence demandée.'
        });
    }
}

async function deleteSkill(req, res) {
    try {
        const skill = await Skill.findByPk(req.params.id);

        if (!skill) {
            return res.status(404).json({
                message: 'Compétence introuvable.'
            });
        }

        await skill.destroy();

        return res.status(200).json({
            message: 'Compétence supprimée.'
        });
    } catch (err) {
        console.error('Erreur lors de la suppression de la compétence :', err);

        return res.status(500).json({
            message: 'Impossible de supprimer la compétence demandée.'
        });
    }
}

module.exports = {
    getAllSkills,
    getSkillById,
    createSkill,
    updateSkill,
    deleteSkill
}