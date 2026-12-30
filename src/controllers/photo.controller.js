const { imageExtension, saveImage, discardImage } = require('../utils/image');
const { Project } = require('../models/project.model');
const { ForeignKeyConstraintError } = require('sequelize');
const { Photo } = require('../models/photo.model');
const { User } = require('../models/user.model');
const { sequelize } = require('../config/sequelize');

async function getAllPhotos(req, res) {
    try {
        const photos = await Photo.findAll();

        return res.status(200).json(photos);
    } catch (err) {
        console.error('Erreur lors de la récupération des photos :', err);

        return res.status(500).json({
            message: 'Récupération des photos impossible.'
        });
    }
}

async function getPhotoById(req, res) {
    try {
        const photo = await Photo.findByPk(req.params.id);

        if (!photo) {
            return res.status(404).json({
                message: 'Photo introuvable.'
            });
        }

        return res.status(200).json(photo);
    } catch (err) {
        console.error('Erreur lors de la récupération de la photo :', err);

        return res.status(500).json({
            message: 'Impossible de récupérer les détails de la photo.'
        });
    }
}

async function createPhoto(req, res) {
    let imagePath;

    try {
        const { alt = '', id_project: projectId } = req.body || {};
        const id_project = projectId == null || projectId === '' ? null : Number(projectId);
        const extension = imageExtension(req.image);

        if (!extension) {
            return res.status(400).json({ message: 'Choisis une image JPEG, PNG ou WebP.' });
        }

        if (typeof alt !== 'string' || alt.trim().length > 100 ||
            (id_project !== null && (!Number.isInteger(id_project) || id_project <= 0 || id_project > 2147483647))) {
            return res.status(400).json({ message: 'Le texte alternatif ou le projet associé est invalide.' });
        }

        imagePath = await saveImage(req.image, extension);
        const photo = await Photo.create({ image_path: imagePath, alt: alt.trim(), id_project });
        return res.status(201).json(photo);
    } catch (err) {
        await discardImage(imagePath);
        if (err instanceof ForeignKeyConstraintError) {
            return res.status(400).json({ message: 'Projet associé introuvable.' });
        }

        console.error('Erreur lors de la création de la photo :', err);
        return res.status(500).json({ message: 'Impossible de créer la photo demandée.' });
    }
}

async function isLastProjectPhoto(photo, transaction) {
    if (!photo.id_project) return false;

    await Project.findByPk(photo.id_project, { transaction, lock: transaction.LOCK.UPDATE });
    return (await Photo.count({ where: { id_project: photo.id_project }, transaction })) <= 1;
}

async function updatePhoto(req, res) {
    try {
        const { image_path, alt, id_project: projectId } = req.body || {};
        const id_project = typeof projectId === 'string' && /^\d+$/.test(projectId) ? Number(projectId) : projectId;

        if (
            typeof image_path !== 'string' || !image_path.trim() || image_path.trim().length > 256 ||
            typeof alt !== 'string' || alt.trim().length > 100 ||
            (id_project != null && (!Number.isInteger(id_project) || id_project <= 0 || id_project > 2147483647))
        ) {
            return res.status(400).json({
                message: 'Le chemin de l’image, le texte alternatif et l’identifiant du projet doivent respecter le format attendu.'
            });
        }

        const photo = await sequelize.transaction(async (transaction) => {
            const currentPhoto = await Photo.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE });
            if (!currentPhoto) return null;

            const nextProject = id_project === undefined ? currentPhoto.id_project : id_project;
            if (nextProject !== currentPhoto.id_project && await isLastProjectPhoto(currentPhoto, transaction)) {
                return false;
            }

            return currentPhoto.update({
                image_path: image_path.trim(),
                alt: alt.trim(),
                id_project: nextProject
            }, { transaction });
        });

        if (photo === false) {
            return res.status(409).json({ message: 'Ajoute une autre photo au projet avant de retirer celle-ci.' });
        }

        if (!photo) {
            return res.status(404).json({ message: 'Photo introuvable.' });
        }

        return res.status(200).json(photo);
    } catch (err) {
        if (err instanceof ForeignKeyConstraintError) {
            return res.status(400).json({ message: 'Projet associé introuvable.' });
        }

        console.error('Erreur lors de la modification de la photo :', err);
        return res.status(500).json({ message: 'Impossible de modifier la photo demandée.' });
    }
}

async function deletePhoto(req, res) {
    try {
        const status = await sequelize.transaction(async (transaction) => {
            const photo = await Photo.findByPk(req.params.id, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!photo) {
                return 404;
            }

            if (await isLastProjectPhoto(photo, transaction)) return 422;

            const user = await User.findOne({
                attributes: ['id'],
                where: { id_picture: photo.id },
                transaction
            });

            if (user) {
                return 409;
            }

            await photo.destroy({ transaction });
            return 200;
        });

        if (status === 404) {
            return res.status(404).json({
                message: 'Photo introuvable.'
            });
        }

        if (status === 422) {
            return res.status(409).json({ message: 'Ajoute une autre photo au projet avant de retirer celle-ci.' });
        }

        if (status === 409) {
            return res.status(409).json({
                message: 'Retire d’abord la photo de profil dans Présentation et enregistre la modification.'
            });
        }

        return res.status(200).json({
            message: 'Photo supprimée.'
        });
    } catch (err) {
        console.error('Erreur lors de la suppression de la photo :', err);

        return res.status(500).json({
            message: 'Impossible de supprimer la photo demandée.'
        });
    }
}

module.exports = {
    getAllPhotos,
    getPhotoById,
    createPhoto,
    updatePhoto,
    deletePhoto
}
