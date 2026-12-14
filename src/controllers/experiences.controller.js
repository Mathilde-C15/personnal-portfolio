const { isValidDate } = require('../utils/date');
const { Experience } = require('../models/experience.model');

async function getAllExperiences(req, res) {
    try {
        const experiences = await Experience.findAll();

        return res.status(200).json(experiences);
    } catch (err) {
        console.error('Erreur lors de la récupération des expériences :', err);

        return res.status(500).json({
            message: 'Récupération des expériences impossible.'
        });
    }
}

async function getExperienceById(req, res) {
    try {
        const experience = await Experience.findByPk(req.params.id);

        if (!experience) {
            return res.status(404).json({
                message: 'Expérience introuvable.'
            });
        }

        return res.status(200).json(experience);
    } catch (err) {
        console.error('Erreur lors de la récupération de l’expérience :', err);

        return res.status(500).json({
            message: 'Impossible de récupérer les détails de l’expérience.'
        });
    }
}

async function createExperience(req, res) {
    try {
        const { domain, companyName, description, beginningDate, endDate } = req.body || {};

        if (
            typeof domain !== 'string' || !domain.trim() || domain.trim().length > 100 ||
            typeof companyName !== 'string' || !companyName.trim() || companyName.trim().length > 100 ||
            typeof description !== 'string' || !description.trim() ||
            !isValidDate(beginningDate) || !isValidDate(endDate) || endDate < beginningDate
        ) {
            return res.status(400).json({
                message: 'Indique un domaine, une entreprise, une description et des dates de début et de fin dans cet ordre.'
            });
        }

        const experience = await Experience.create({
            domain: domain.trim(),
            companyName: companyName.trim(),
            description: description.trim(),
            beginningDate,
            endDate
        });

        return res.status(201).json(experience);
    } catch (err) {
        console.error('Erreur lors de la création de l’expérience :', err);

        return res.status(500).json({
            message: 'Impossible de créer l’expérience demandée.'
        });
    }
}

async function updateExperience(req, res) {
    try {
        const experience = await Experience.findByPk(req.params.id);

        if (!experience) {
            return res.status(404).json({
                message: 'Expérience introuvable.'
            });
        }

        const { domain, companyName, description, beginningDate, endDate } = req.body || {};

        if (
            typeof domain !== 'string' || !domain.trim() || domain.trim().length > 100 ||
            typeof companyName !== 'string' || !companyName.trim() || companyName.trim().length > 100 ||
            typeof description !== 'string' || !description.trim() ||
            !isValidDate(beginningDate) || !isValidDate(endDate) || endDate < beginningDate
        ) {
            return res.status(400).json({
                message: 'Indique un domaine, une entreprise, une description et des dates de début et de fin dans cet ordre.'
            });
        }

        await experience.update({
            domain: domain.trim(),
            companyName: companyName.trim(),
            description: description.trim(),
            beginningDate,
            endDate
        });

        return res.status(200).json(experience);
    } catch (err) {
        console.error('Erreur lors de la modification de l’expérience :', err);

        return res.status(500).json({
            message: 'Impossible de modifier l’expérience demandée.'
        });
    }
}

async function deleteExperience(req, res) {
    try {
        const experience = await Experience.findByPk(req.params.id);

        if (!experience) {
            return res.status(404).json({
                message: 'Expérience introuvable.'
            });
        }

        await experience.destroy();

        return res.status(200).json({
            message: 'Expérience supprimée.'
        });
    } catch (err) {
        console.error('Erreur lors de la suppression de l’expérience :', err);

        return res.status(500).json({
            message: 'Impossible de supprimer l’expérience demandée.'
        });
    }
}

module.exports = {
    getAllExperiences,
    getExperienceById,
    createExperience,
    updateExperience,
    deleteExperience
}
