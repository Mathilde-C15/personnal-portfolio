const { Resend } = require('resend');
const { createHash } = require('node:crypto');
const { isEmail, escape } = require('validator');

const recentMessages = new Map();
const duplicateWindow = 15 * 60 * 1000;

async function sendContact(req, res) {
    // Le formulaire envoie toujours ce champ invisible avec une valeur vide.
    if (req.body?.website !== '') {
        return res.status(400).json({ message: 'Formulaire invalide. Rechargez la page et réessayez.' });
    }

    const field = key => typeof req.body?.[key] === 'string' ? req.body[key].trim() : '';
    const firstName = field('firstName');
    const lastName = field('lastName');
    const email = field('email');
    const phone = field('phone');
    const message = field('message');

    if (![firstName, lastName].every(name => name && name.length <= 50 && !/[\r\n]/.test(name))
        || !isEmail(email) || !message || message.length > 5000) {
        return res.status(400).json({ message: 'Vérifiez votre nom, votre prénom, votre adresse e-mail et votre message.' });
    }

    if (phone && (phone.length > 30 || !/^\+?[\d ().-]+$/.test(phone) || !/\d/.test(phone))) {
        return res.status(400).json({ message: 'Vérifiez votre numéro de téléphone ou laissez ce champ vide.' });
    }

    const fingerprint = createHash('sha256')
        .update(JSON.stringify([email.toLowerCase(), firstName, lastName, phone, message.replace(/\s+/g, ' ')]))
        .digest('hex');
    if (recentMessages.has(fingerprint)) {
        return res.status(409).json({ message: 'Ce message est déjà en cours d’envoi ou a été envoyé récemment.' });
    }

    try {
        const to = process.env.RESEND_MAIL_ADRESS?.trim();
        if (!to || !isEmail(to) || !process.env.RESEND_API_KEY) {
            return res.status(503).json({ message: 'Le formulaire est indisponible. Vous pouvez me joindre par e-mail.' });
        }

        const resend = new Resend(process.env.RESEND_API_KEY);
        // Réserver avant l'appel réseau pour bloquer aussi les envois simultanés.
        const expiry = setTimeout(() => recentMessages.delete(fingerprint), duplicateWindow);
        recentMessages.set(fingerprint, expiry.unref());
        const phoneLine = phone ? `<br>Téléphone : ${escape(phone)}` : '';
        const { data, error } = await resend.emails.send({
            from: process.env.RESEND_FROM || 'onboarding@resend.dev',
            to,
            replyTo: email,
            subject: `Portfolio`,
            html: `<!doctype html>
                <html lang="fr" style="height:100%; background-color:#edf1ea;">
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                </head>
                <body bgcolor="#edf1ea" style="margin:0; padding:0; width:100%; height:100%; background-color:#edf1ea;">
                    <table role="presentation" width="100%" height="100%" bgcolor="#edf1ea" cellpadding="0" cellspacing="0" border="0" style="width:100%; height:100%; min-height:100vh; background-color:#edf1ea;">
                        <tr>
                            <td valign="top" bgcolor="#edf1ea" style="padding:0; font-family:Arial, sans-serif; color:#19251c; text-align:left;">
                                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%; border-spacing:0; table-layout:fixed;">
                                    <tr>
                                        <td style="background:#122619; padding:24px 16px;">
                                            <p style="margin:0 0 12px; color:#b5ed95; font-size:12px; font-weight:bold; letter-spacing:2px;">MATHILDE COTELLE &nbsp; / &nbsp; PORTFOLIO</p>
                                            <h1 style="margin:0; color:#ffffff; font-size:26px; line-height:1.25;">Nouveau message</h1>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="background:#ffffff; padding:28px 16px; overflow-wrap:anywhere; word-wrap:break-word;">
                                            <h2 style="margin:0 0 6px; font-size:21px;">${escape(firstName)} ${escape(lastName)}</h2>
                                            <p style="margin:0; font-size:15px; line-height:1.65; color:#405448;">
                                                <a href="mailto:${escape(email)}" style="color:#236938;">${escape(email)}</a>${phoneLine}
                                            </p>
                                            <div style="margin:22px 0 24px; padding:16px 10px; background:#f3f7f0; border-left:3px solid #78b657; font-size:16px; line-height:1.55;">
                                                ${escape(message).replace(/\r?\n/g, '<br>')}
                                            </div>
                                            <a href="mailto:${escape(email)}" style="display:inline-block; padding:13px 22px; background:#205f35; color:#ffffff; border-radius:24px; font-size:15px; font-weight:bold; text-decoration:none;">Répondre &nbsp; ↗</a>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>`
        });
        if (error || !data?.id) throw error || new Error('Missing email ID');
        return res.json({ message: 'Merci, votre message a été envoyé.' });
    } catch (error) {
        clearTimeout(recentMessages.get(fingerprint));
        recentMessages.delete(fingerprint);
        let reason = '';
        if (error.statusCode === 403) {
            if (/only send testing emails/i.test(error.message)) {
                reason = "Avec resend.dev, le destinataire doit être l’adresse du compte Resend. Pour une autre adresse, utilisez RESEND_FROM avec un domaine vérifié.";
            } else if (/domain.*not verified/i.test(error.message)) {
                reason = "Vérifiez le domaine de RESEND_FROM dans Resend.";
            } else if (error.name === 'restricted_api_key' || /api key/i.test(error.message)) {
                reason = "Vérifiez la clé Resend et ses droits d’envoi pour ce domaine.";
            } else {
                reason = "Consultez le détail du refus dans les logs Resend.";
            }
        }
        console.error('Échec du formulaire de contact', error.name, error.statusCode, reason);
        return res.status(502).json({ message: 'Envoi non confirmé. Réessayez plus tard ou contactez-moi par e-mail.' });
    }
}

module.exports = { sendContact };
