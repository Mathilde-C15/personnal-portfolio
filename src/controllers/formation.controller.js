const { isValidDate } = require('../utils/date');
const { Formation } = require('../models/formation.model');

async function getAllFormations(req, res) {
    try {
        const formations = await Formation.findAll();

        return res.status(200).json(formations);
    } catch (err) {
        console.error('Erreur lors de la récupération des formations :', err);

        return res.status(500).json({
            message: 'Récupération des formations impossible.'
        });
    }
}

async function getFormationById(req, res) {
    try {
        const formation = await Formation.findByPk(req.params.id);

        if (!formation) {
            return res.status(404).json({
                message: 'Formation introuvable.'
            });
        }

        return res.status(200).json(formation);
    } catch (err) {
        console.error('Erreur lors de la récupération de la formation :', err);

        return res.status(500).json({
            message: 'Impossible de récupérer les détails de la formation.'
        });
    }
}

async function createFormation(req, res) {
    try {
        const { name, place, description, beginningDate, endDate } = req.body || {};

        if (
            typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
            typeof place !== 'string' || !place.trim() || place.trim().length > 100 ||
            typeof description !== 'string' || !description.trim() ||
            !isValidDate(beginningDate) || !isValidDate(endDate) || endDate < beginningDate
        ) {
            return res.status(400).json({
                message: 'Indique un nom, un lieu, une description et des dates de début et de fin dans cet ordre.'
            });
        }

        const formation = await Formation.create({
            name: name.trim(),
            place: place.trim(),
            description: description.trim(),
            beginningDate,
            endDate
        });

        return res.status(201).json(formation);
    } catch (err) {
        console.error('Erreur lors de la création de la formation :', err);

        return res.status(500).json({
            message: 'Impossible de créer la formation demandée.'
        });
    }
}

async function updateFormation(req, res) {
    try {
        const formation = await Formation.findByPk(req.params.id);

        if (!formation) {
            return res.status(404).json({
                message: 'Formation introuvable.'
            });
        }

        const { name, place, description, beginningDate, endDate } = req.body || {};

        if (
            typeof name !== 'string' || !name.trim() || name.trim().length > 100 ||
            typeof place !== 'string' || !place.trim() || place.trim().length > 100 ||
            typeof description !== 'string' || !description.trim() ||
            !isValidDate(beginningDate) || !isValidDate(endDate) || endDate < beginningDate
        ) {
            return res.status(400).json({
                message: 'Indique un nom, un lieu, une description et des dates de début et de fin dans cet ordre.'
            });
        }

        await formation.update({
            name: name.trim(),
            place: place.trim(),
            description: description.trim(),
            beginningDate,
            endDate
        });

        return res.status(200).json(formation);
    } catch (err) {
        console.error('Erreur lors de la modification de la formation :', err);

        return res.status(500).json({
            message: 'Impossible de modifier la formation demandée.'
        });
    }
}

async function deleteFormation(req, res) {
    try {
        const formation = await Formation.findByPk(req.params.id);

        if (!formation) {
            return res.status(404).json({
                message: 'Formation introuvable.'
            });
        }

        await formation.destroy();

        return res.status(200).json({
            message: 'Formation supprimée.'
        });
    } catch (err) {
        console.error('Erreur lors de la suppression de la formation :', err);

        return res.status(500).json({
            message: 'Impossible de supprimer la formation demandée.'
        });
    }
}

module.exports = {
    getAllFormations,
    getFormationById,
    createFormation,
    updateFormation,
    deleteFormation
}
