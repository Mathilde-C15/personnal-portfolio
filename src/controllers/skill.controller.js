const Skill = require('../models/skill.model');

async function getAllSkills(req, res) {
    try {
        const skills = await skill.findAll();

        return res.status(200).json(skills);
    } catch (err) {
        console.error('Erreur lors de la récupération des skills :', err);

        return res.status(500).json({
            message: 'Récupération des skills impossible.'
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
            })
        }

        const project = await Skill.create({
            name: name.trim(),
        });

        return res.status(201).json(project);
    } catch (err) {
        console.error('Erreur lors de la creation de la compétence :', err);
        
        return res.status(500).json({
            message: 'Impossible de créer la compétence demandée.'
        });
    }
}

async function updateSkill(req, res) {

}

async function deleteSkill(req, res) {

}

module.exports = { 
    getAllSkills,
    getSkillById,
    createSkill,
    updateSkill,
    deleteSkill
}