const { Categorie } = require('../models/categorie.model');

async function getAllCategories(req, res) {
    try {
        const categories = await Categorie.findAll();

        return res.status(200).json(categories);
    } catch (err) {
        console.error('Erreur lors de la récupération des catégories :', err);

        return res.status(500).json({
            message: 'Récupération des catégories impossible.'
        });
    }
}

async function getCategorieById(req, res) {
    try {
        const categorie = await Categorie.findByPk(req.params.id);

        if (!categorie) {
            return res.status(404).json({
                message: 'Catégorie introuvable.'
            });
        }

        return res.status(200).json(categorie);
    } catch (err) {
        console.error('Erreur lors de la récupération de la catégorie :', err);

        return res.status(500).json({
            message: 'Impossible de récupérer les détails de la catégorie.'
        });
    }
}

async function createCategorie(req, res) {
    try {
        const { name } = req.body || {};

        if (
            typeof name !== 'string' || !name.trim() || name.trim().length > 100
        ) {
            return res.status(400).json({
                message: 'Un nom de 100 caractères maximum est obligatoire.'
            });
        }

        const categorie = await Categorie.create({
            name: name.trim()
        });

        return res.status(201).json(categorie);
    } catch (err) {
        console.error('Erreur lors de la création de la catégorie :', err);

        return res.status(500).json({
            message: 'Impossible de créer la catégorie demandée.'
        });
    }
}

async function updateCategorie(req, res) {
    try {
        const categorie = await Categorie.findByPk(req.params.id);

        if (!categorie) {
            return res.status(404).json({
                message: 'Catégorie introuvable.'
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

        await categorie.update({
            name: name.trim()
        });

        return res.status(200).json(categorie);
    } catch (err) {
        console.error('Erreur lors de la modification de la catégorie :', err);

        return res.status(500).json({
            message: 'Impossible de modifier la catégorie demandée.'
        });
    }
}

async function deleteCategorie(req, res) {
    try {
        const categorie = await Categorie.findByPk(req.params.id);

        if (!categorie) {
            return res.status(404).json({
                message: 'Catégorie introuvable.'
            });
        }

        await categorie.destroy();

        return res.status(200).json({
            message: 'Catégorie supprimée.'
        });
    } catch (err) {
        console.error('Erreur lors de la suppression de la catégorie :', err);

        return res.status(500).json({
            message: 'Impossible de supprimer la catégorie demandée.'
        });
    }
}

module.exports = {
    getAllCategories,
    getCategorieById,
    createCategorie,
    updateCategorie,
    deleteCategorie
}
