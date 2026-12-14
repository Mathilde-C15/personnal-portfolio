const activeSection = document.getElementById(window.location.hash.slice(1));
if (activeSection?.matches('details.admin-section')) activeSection.open = true;

for (const form of document.querySelectorAll('.admin-form')) {
    const status = form.querySelector('[role="status"]');
    const button = form.querySelector('button[type="submit"]');
    let initialValues = new FormData(form);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (form.dataset.delete && !window.confirm('Supprimer cet élément ?')) return;

        const formData = new FormData(form);
        const values = Object.fromEntries(formData);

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

            if (form.dataset.create || form.dataset.delete || values.image?.size) {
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
