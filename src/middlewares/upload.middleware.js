const express = require('express');

const maxFileSize = 5 * 1024 * 1024;
const parseMultipart = express.raw({ type: 'multipart/form-data', limit: maxFileSize + 64 * 1024 });

function uploadForm(fileField, sizeMessage) {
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

                const file = fields.get(fileField);
                if (file instanceof File && file.size > 0) {
                    if (file.size > maxFileSize) {
                        return res.status(413).json({ message: sizeMessage });
                    }
                    req[fileField] = Buffer.from(await file.arrayBuffer());
                }
            } catch {
                return res.status(400).json({ message: 'Formulaire illisible.' });
            }

            next();
        });
    };
}

const imageForm = uploadForm('image', 'L’image dépasse la limite de 5 Mo.');
const cvForm = uploadForm('cvFile', 'Le CV dépasse la limite de 5 Mo.');

module.exports = { imageForm, cvForm };
