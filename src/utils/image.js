const { randomUUID } = require('node:crypto');
const { mkdir, unlink, writeFile } = require('node:fs/promises');
const path = require('node:path');

const uploadDirectory = path.resolve(__dirname, '../../public/uploads');

function imageExtension(buffer) {
    if (buffer?.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
    if (buffer?.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg';
    if (buffer?.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
    return null;
}

async function saveImage(buffer, extension) {
    const name = randomUUID() + '.' + extension;
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, name), buffer, { flag: 'wx' });
    return '/uploads/' + name;
}

async function discardImage(imagePath) {
    if (!imagePath) return;
    try {
        await unlink(path.join(uploadDirectory, path.basename(imagePath)));
    } catch (error) {
        if (error.code !== 'ENOENT') console.error('Erreur lors du nettoyage de l’image :', error);
    }
}

module.exports = { imageExtension, saveImage, discardImage };
