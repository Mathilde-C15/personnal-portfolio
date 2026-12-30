const activeSection = document.getElementById(window.location.hash.slice(1));
if (activeSection?.matches('details.admin-section')) activeSection.open = true;

for (const form of document.querySelectorAll('.admin-form')) {
    const status = form.querySelector('[role="status"]');
    const button = form.querySelector('button[type="submit"]');
    let initialValues = new FormData(form);

    if (form.dataset.profile) {
        const galleryChoice = form.elements.namedItem('id_picture');
        const upload = form.elements.namedItem('profileImage');
        const preview = form.querySelector('.admin-profile-preview');
        const removePicture = form.querySelector('.admin-remove-picture');
        let previewUrl;
        function showPreview() {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            const file = upload.files[0];
            previewUrl = file ? URL.createObjectURL(file) : null;
            const src = previewUrl || galleryChoice.selectedOptions[0]?.dataset.src;
            preview.hidden = !src;
            removePicture.hidden = !src;
            status.textContent = '';
            if (src) preview.src = src;
            else preview.removeAttribute('src');
        }
        galleryChoice.addEventListener('change', () => {
            upload.value = '';
            showPreview();
        });
        upload.addEventListener('change', showPreview);
        removePicture.addEventListener('click', () => {
            galleryChoice.value = '';
            upload.value = '';
            showPreview();
            status.textContent = initialValues.get('id_picture')
                ? 'Enregistre la présentation pour retirer la photo du profil. Elle restera dans la galerie.'
                : 'Sélection annulée.';
            button.focus();
        });
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (form.dataset.delete && !window.confirm('Supprimer cet élément ?')) return;

        const formData = new FormData(form);
        const values = Object.fromEntries(formData);
        if (formData.has('images')) {
            values.images = formData.getAll('images').filter(file => file.size);
        }

        if (form.dataset.profile) {
            for (const [name, value] of formData) {
                if (value === initialValues.get(name) || (value instanceof File && value.size === 0 && !value.name)) delete values[name];
            }
        }

        if (form.elements.namedItem('categories')) {
            values.categoryIds = formData.getAll('categories').filter(Boolean);
            values.skillIds = formData.getAll('skills').filter(Boolean);
            delete values.categories;
            delete values.skills;
        }

        if (Object.hasOwn(values, 'id_project')) {
            values.id_project = values.id_project === '' ? null : Number(values.id_project);
        }

        if (!form.dataset.delete && Object.keys(values).length === 0) {
            status.textContent = 'Aucune modification à enregistrer.';
            return;
        }

        button.disabled = true;
        status.textContent = form.dataset.delete ? 'Suppression en cours…' : 'Enregistrement en cours…';

        try {
            const multipart = form.enctype === 'multipart/form-data';
            const payload = new FormData();
            if (multipart) {
                for (const [name, value] of Object.entries(values)) {
                    if (Array.isArray(value)) {
                        for (const item of value.length ? value : ['']) payload.append(name, item);
                    } else if (value !== null) {
                        payload.append(name, value);
                    }
                }
            }

            const response = await fetch(form.action, {
                method: 'POST',
                headers: multipart ? {} : { 'Content-Type': 'application/json' },
                body: multipart ? payload : JSON.stringify(values)
            });

            if (response.redirected) {
                window.location.assign(response.url);
                return;
            }

            const result = await response.json().catch(() => null);
            if (!response.ok) {
                status.textContent = result?.message || 'Impossible d’enregistrer les modifications.';
                return;
            }

            const photoChanged = form.dataset.profile && (values.profileImage?.size || Object.hasOwn(values, 'id_picture'));
            if (photoChanged || form.dataset.create || form.dataset.delete || values.images?.length || values.image?.size || form.closest('.photo-gallery')) {
                const section = form.closest('.admin-section');
                window.history.replaceState(null, '', '#' + section.id);
                window.location.reload();
                return;
            }

            const password = form.elements.namedItem('password');
            if (password) password.value = '';
            const cvFile = form.elements.namedItem('cvFile');
            if (cvFile && values.cvFile && result?.cv) {
                cvFile.value = '';
                const link = form.parentElement.querySelector('.admin-current-cv');
                link.href = result.cv;
                link.hidden = false;
            }
            initialValues = new FormData(form);

            const entryTitle = form.closest('.admin-entry')?.querySelector('summary');
            if (entryTitle && result) {
                entryTitle.textContent = result.name || result.companyName || result.alt || result.image_path || entryTitle.textContent;
            }
            status.textContent = 'Modifications enregistrées.';
        } catch {
            status.textContent = 'Impossible de joindre le serveur.';
        } finally {
            button.disabled = false;
        }
    });
}

const gallery = document.querySelector('.photo-gallery');
for (const button of gallery.querySelectorAll('button[aria-controls]')) {
    button.addEventListener('click', () => document.getElementById(button.getAttribute('aria-controls')).showModal());
}

const deletePhotos = gallery.querySelector('.photo-delete');
if (deletePhotos) {
    const status = gallery.querySelector('[role="status"]');
    const selected = () => [...gallery.querySelectorAll('input[type="checkbox"]:checked:not([data-protection])')];
    const selectionInfo = () => {
        const protectedCount = gallery.querySelectorAll('input[data-protection]:checked').length;
        const count = selected().length + protectedCount;
        status.textContent = count ? 'Sélection : ' + count : '';
        if (protectedCount) {
            status.textContent += ' · ' + protectedCount + ' protégée(s) exclue(s) de la suppression (profil ou unique photo du projet).';
        }
    };
    const refreshSelection = () => {
        const count = selected().length;
        deletePhotos.disabled = !count;
        deletePhotos.textContent = count ? 'Supprimer (' + count + ')' : 'Supprimer la sélection';
    };

    gallery.addEventListener('change', () => {
        refreshSelection();
        selectionInfo();
    });
    refreshSelection();

    deletePhotos.addEventListener('click', async () => {
        const selection = selected();
        if (!selection.length || !window.confirm('Supprimer les photos sélectionnées non protégées (' + selection.length + ') ?')) return;

        gallery.inert = true;
        status.textContent = 'Suppression en cours…';
        let removed = 0;
        try {
            for (const input of selection) {
                const response = await fetch('/admin/photos/' + input.value + '/supprimer', { method: 'POST' });
                if (response.redirected) {
                    window.location.assign(response.url);
                    return;
                }
                const result = await response.json();
                if (!response.ok) throw new Error(result.message || 'Suppression impossible.');
                input.closest('.photo-item').remove();
                document.querySelector('select[name="id_picture"] option[value="' + input.value + '"]')?.remove();
                removed++;
            }
            window.history.replaceState(null, '', '#rubrique-photos');
            window.location.reload();
        } catch (error) {
            status.textContent = removed + ' / ' + selection.length + ' supprimée(s). ' + error.message;
            const counter = gallery.closest('.admin-section').querySelector('.admin-count');
            counter.textContent = gallery.querySelectorAll('.photo-item').length;
            counter.setAttribute('aria-label', counter.textContent + ' photos');
        } finally {
            gallery.inert = false;
            refreshSelection();
        }
    });
}
