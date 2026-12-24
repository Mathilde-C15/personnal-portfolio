const { User } = require('../models/user.model');
const { Photo } = require('../models/photo.model');
const { imageExtension, saveImage, discardImage } = require('../utils/image');
const { saveCv, discardCv } = require('../utils/cv');
const { revoquerSessions } = require('../middlewares/authentification.middleware');
const { compteAutorise } = require('../config/security');

const bcrypt = require('bcrypt');
const { UniqueConstraintError } = require('sequelize');

const profileFields = [
    'id', 'email', 'phone', 'name', 'familyName', 'description',
    'birthdate', 'github', 'linkedin', 'cv', 'id_picture'
];

async function getUserById(req, res) {
    try {
        const user = await User.findByPk(req.params.id, { attributes: profileFields });

        if (!user) {
            return res.status(404).json({
                message: 'Utilisateur introuvable.'
            });
        }

        return res.status(200).json(user);
    } catch (err) {
        console.error('Erreur lors de la récupération de l’utilisateur :', err);

        return res.status(500).json({
            message: 'Impossible de récupérer le profil.'
        });
    }
}

async function updateUser(req, res) {
    let uploadedCv;
    let uploadedImage;

    try {
        const user = await User.findByPk(req.params.id, { attributes: profileFields });

        if (!user) {
            return res.status(404).json({
                message: 'Utilisateur introuvable.'
            });
        }

        const body = req.body || {};
        const changes = {};
        const textFields = {
            email: 100,
            phone: 20,
            name: 50,
            familyName: 50,
            description: Infinity,
            birthdate: 20,
            github: 256,
            linkedin: 256,
            cv: 256
        };

        for (const [field, maxLength] of Object.entries(textFields)) {
            if (!Object.hasOwn(body, field)) continue;

            const value = body[field];
            const optional = ['github', 'linkedin', 'cv'].includes(field);

            if (optional && (value === null || (typeof value === 'string' && !value.trim()))) {
                changes[field] = null;
                continue;
            }

            if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
                return res.status(400).json({
                    message: `Le champ ${field} est invalide.`
                });
            }

            changes[field] = value.trim();
        }

        if (changes.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(changes.email)) {
            return res.status(400).json({ message: 'Adresse e-mail invalide.' });
        }

        if (changes.email && !compteAutorise({ id: user.id, email: changes.email })) {
            return res.status(400).json({ message: 'Cette adresse est liée à la configuration administrateur.' });
        }

        const extension = imageExtension(req.profileImage);
        if (req.profileImage && !extension) {
            return res.status(400).json({ message: 'Choisis une photo JPEG, PNG ou WebP.' });
        }

        if (!req.profileImage && Object.hasOwn(body, 'id_picture')) {
            const id = body.id_picture;
            const pictureId = id === '' ? null : typeof id === 'string' && /^\d+$/.test(id) ? Number(id) : id;

            if (pictureId !== null && (!Number.isInteger(pictureId) || pictureId <= 0 || pictureId > 2147483647)) {
                return res.status(400).json({ message: 'Identifiant de photo invalide.' });
            }

            if (pictureId && !await Photo.findByPk(pictureId, { attributes: ['id'] })) {
                return res.status(400).json({ message: 'Cette photo est introuvable.' });
            }
            changes.id_picture = pictureId;
        }

        if (Object.hasOwn(body, 'password') && body.password !== '') {
            const { password } = body;

            if (typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) {
                return res.status(400).json({ message: 'Mot de passe invalide (72 octets maximum).' });
            }

            changes.password = await bcrypt.hash(password, 12);
        }

        if (req.cvFile) {
            if (req.cvFile.toString('ascii', 0, 5) !== '%PDF-') {
                return res.status(400).json({ message: 'Choisis un CV au format PDF.' });
            }

            uploadedCv = await saveCv(req.cvFile);
            changes.cv = uploadedCv;
        }

        if (!req.profileImage && Object.keys(changes).length === 0) {
            return res.status(400).json({ message: 'Aucun champ à modifier.' });
        }

        if (req.profileImage) {
            uploadedImage = await saveImage(req.profileImage, extension);
            await User.sequelize.transaction(async transaction => {
                const photo = await Photo.create({
                    image_path: uploadedImage,
                    alt: 'Photo de profil',
                    id_project: null
                }, { transaction });
                await user.update({ ...changes, id_picture: photo.id }, { transaction });
            });
            uploadedImage = undefined;
        } else {
            await user.update(changes);
        }
        uploadedCv = undefined;

        if (changes.password) {
            revoquerSessions(user.id, res);
            return res.redirect(303, '/connexion');
        }

        const profile = Object.fromEntries(profileFields.map((field) => [field, user.get(field)]));
        return res.status(200).json(profile);
    } catch (err) {
        await discardCv(uploadedCv);
        await discardImage(uploadedImage);
        if (err instanceof UniqueConstraintError) {
            return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée.' });
        }

        console.error('Erreur lors de la modification de l’utilisateur :', err);

        return res.status(500).json({
            message: 'Impossible de modifier le profil.'
        });
    }
}

async function getDescription(req, res) {
    try {
        const user = await User.findByPk(req.params.id, { attributes: ['description'] });

        if (!user) {
            return res.status(404).json({
                message: 'Utilisateur introuvable.'
            });
        }

        return res.status(200).json({ description: user.description });
    } catch (err) {
        console.error('Erreur lors de la récupération de la description :', err);

        return res.status(500).json({
            message: 'Impossible de récupérer la description.'
        });
    }
}

async function updateDescription(req, res) {
    try {
        const user = await User.findByPk(req.params.id, { attributes: ['id', 'description'] });

        if (!user) {
            return res.status(404).json({
                message: 'Utilisateur introuvable.'
            });
        }

        const { description } = req.body || {};

        if (typeof description !== 'string' || !description.trim()) {
            return res.status(400).json({
                message: 'Une description est obligatoire.'
            });
        }

        await user.update({ description: description.trim() });

        return res.status(200).json({ description: user.description });
    } catch (err) {
        console.error('Erreur lors de la modification de la description :', err);

        return res.status(500).json({
            message: 'Impossible de modifier la description.'
        });
    }
}

module.exports = {
    getUserById,
    updateUser,
    getDescription,
    updateDescription
}
