const express = require('express');

const maxFileSize = 5 * 1024 * 1024;
function uploadForm(fileFields, sizeMessage, maxPerField = 1) {
    const parseMultipart = express.raw({ type: 'multipart/form-data', limit: maxFileSize * fileFields.length * maxPerField + 64 * 1024 });
    return (req, res, next) => {
        if (!req.is('multipart/form-data')) return next();

        parseMultipart(req, res, async (error) => {
            if (error) {
                return res.status(error.status === 413 ? 413 : 400).json({
                    message: error.status === 413 ? sizeMessage : 'Formulaire illisible.'
                });
            }

            try {
                const response = new Response(req.body, { headers: { 'Content-Type': req.get('content-type') } });
                const fields = await response.formData();
                req.body = Object.fromEntries([...fields].filter(([, value]) => typeof value === 'string'));

                for (const name of ['categoryIds', 'skillIds']) {
                    if (fields.has(name)) req.body[name] = fields.getAll(name).filter(Boolean);
                }

                for (const fileField of fileFields) {
                    const files = fields.getAll(fileField).filter(file => file instanceof File && file.size);
                    if (files.length > maxPerField || files.some(file => file.size > maxFileSize)) {
                        return res.status(413).json({ message: sizeMessage });
                    }
                    const buffers = await Promise.all(files.map(async file => Buffer.from(await file.arrayBuffer())));
                    req[fileField] = maxPerField === 1 ? buffers[0] : buffers;
                }
            } catch {
                return res.status(400).json({ message: 'Formulaire illisible.' });
            }

            next();
        });
    };
}

const imageForm = uploadForm(['image'], 'L’image dépasse la limite de 5 Mo.');
const cvForm = uploadForm(['cvFile', 'profileImage'], 'Chaque fichier est limité à 5 Mo.');

const projectForm = uploadForm(['images'], 'Sélectionne 5 images maximum par envoi, de 5 Mo chacune au plus.', 5);

module.exports = { imageForm, projectForm, cvForm };
