const { randomUUID } = require('node:crypto');
const { mkdir, unlink, writeFile } = require('node:fs/promises');
const path = require('node:path');

const directory = path.resolve(__dirname, '../../public/uploads/cv');

async function saveCv(buffer) {
    const name = randomUUID() + '.pdf';
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, name), buffer, { flag: 'wx' });
    return '/uploads/cv/' + name;
}

async function discardCv(cvPath) {
    if (!cvPath) return;

    try {
        await unlink(path.join(directory, path.basename(cvPath)));
    } catch (error) {
        if (error.code !== 'ENOENT') console.error('Erreur lors du nettoyage du CV :', error);
    }
}

module.exports = { saveCv, discardCv };
