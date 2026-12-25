/*
 * Le gabarit commun des e-mails de notification, aux couleurs de Wenzee : le même que les e-mails
 * de Supabase (supabase/templates/confirmation.html). Tableaux et styles en ligne : c'est ce que
 * lisent tous les clients mail (Gmail, Outlook…).
 *
 * On passe ici du texte BRUT (prénom, nom du prestataire, ville…) : le gabarit l'échappe lui-même
 * (escapeHtml), personne ne peut donc glisser du HTML dans un e-mail. La version texte (renderText)
 * part du même contenu.
 */

import { escapeHtml as e } from './format.ts';

const FONT = "'Nunito', 'Segoe UI', Arial, sans-serif";
const LOGO_URL =
  'https://raw.githubusercontent.com/MoussSagna/afro-marketplace/dev/supabase/templates/images/wenzee-logo.png';

export type EmailLayout = {
  /** Texte d'aperçu, affiché par la boîte mail à côté de l'objet. */
  preheader: string;
  title: string;
  /** Paragraphe d'introduction. */
  intro: string;
  /** Le récapitulatif, ligne par ligne : [« Date », « samedi 12 juin 2027 »]. */
  details: Array<[label: string, value: string]>;
  /** Des tâches à faire (l'e-mail du lundi), à la place du récapitulatif. */
  taskLists?: Array<{
    title?: string;
    tasks: Array<{ label: string; status: string; late: boolean }>;
    /** « Et 3 autres dans ta checklist. » */
    more?: string;
  }>;
  /** Une phrase sous le récapitulatif (facultative). */
  note?: string;
  cta: { label: string; url: string };
  /** Pourquoi la personne reçoit cet e-mail, et où le couper. */
  footer: { recipientEmail: string; manageUrl: string };
};

function detailRows(details: EmailLayout['details']): string {
  return details
    .map(
      ([label, value]) => `
                    <tr>
                      <td style="padding: 6px 0; font-size: 14px; line-height: 20px; color: #6b4a36; width: 40%; vertical-align: top">${e(label)}</td>
                      <td style="padding: 6px 0; font-size: 15px; line-height: 20px; font-weight: 700; color: #2b1a12; vertical-align: top">${e(value)}</td>
                    </tr>`,
    )
    .join('');
}

/** Le bloc beige du récapitulatif ; rien s'il est vide. */
function detailsBlock(details: EmailLayout['details']): string {
  if (details.length === 0) return '';
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="background-color: #f6ece1; border-radius: 12px; border-bottom: 3px solid #d9822b; padding: 14px 18px; font-family: ${FONT}">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${detailRows(details)}
                      </table>
                    </td>
                  </tr>
                </table>`;
}

function taskListsBlock(taskLists: EmailLayout['taskLists'] = []): string {
  return taskLists
    .map(({ title, tasks, more }) => {
      const heading = title
        ? `<h2 style="margin: 24px 0 4px; font-size: 17px; line-height: 24px; font-weight: 900; color: #2b1a12">${e(title)}</h2>`
        : '';
      const rows = tasks
        .map(
          ({ label, status, late }) => `
                  <tr>
                    <td style="padding: 12px 0; border-top: 1px solid #ead9c7; font-family: ${FONT}; font-size: 16px; line-height: 22px; color: #2b1a12">
                      <strong>${e(label)}</strong><br />
                      <span style="font-size: 14px; line-height: 20px; color: ${late ? '#8c5a10; font-weight: 700' : '#6b4a36'}">${e(status)}</span>
                    </td>
                  </tr>`,
        )
        .join('');
      const rest = more
        ? `<p style="margin: 4px 0 0; font-size: 14px; line-height: 20px; color: #6b4a36">${e(more)}</p>`
        : '';
      return `${heading}
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}
                </table>${rest}`;
    })
    .join('');
}

export function renderLayout(email: EmailLayout): string {
  const note = email.note
    ? `<p style="margin: 20px 0 0; font-size: 14px; line-height: 22px; color: #6b4a36">${e(email.note)}</p>`
    : '';
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${e(email.title)}</title>
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;900&display=swap" rel="stylesheet" />
  </head>
  <body style="margin: 0; padding: 0; background-color: #fdf7f0">
    <div style="display: none; max-height: 0; overflow: hidden">${e(email.preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #fdf7f0">
      <tr>
        <td align="center" style="padding: 32px 16px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 520px">
            <tr>
              <td align="center" style="padding: 0 0 24px">
                <img src="${LOGO_URL}" width="168" height="45" alt="Wenzee" style="display: block; border: 0; width: 168px; height: auto; font-family: ${FONT}; font-size: 28px; font-weight: 900; color: #7a1f0e" />
              </td>
            </tr>
            <tr>
              <td style="background-color: #ffffff; border: 1px solid #ead9c7; border-radius: 16px; padding: 36px 32px; font-family: ${FONT}; color: #2b1a12">
                <h1 style="margin: 0 0 12px; font-size: 24px; line-height: 32px; font-weight: 900; color: #7a1f0e">${e(email.title)}</h1>
                <p style="margin: 0 0 24px; font-size: 16px; line-height: 24px">${e(email.intro)}</p>
                ${detailsBlock(email.details)}${taskListsBlock(email.taskLists)}
                ${note}
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0 0">
                  <tr>
                    <td style="background-color: #7a1f0e; border-radius: 999px">
                      <a href="${e(email.cta.url)}" style="display: inline-block; padding: 14px 28px; font-family: ${FONT}; font-size: 16px; font-weight: 700; color: #ffffff; text-decoration: none">${e(email.cta.label)}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 24px 16px 0; font-family: ${FONT}; font-size: 13px; line-height: 20px; color: #6b4a36">
                Wenzee, les prestataires afro près de chez toi.<br />
                Cet e-mail a été envoyé à ${e(email.footer.recipientEmail)}.
                <a href="${e(email.footer.manageUrl)}" style="color: #6b4a36">Gérer mes e-mails</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;
}

/** La version texte du même e-mail (lue par les boîtes qui n'affichent pas le HTML, et par les filtres anti-spam). */
export function renderText(email: EmailLayout): string {
  return [
    email.title,
    '',
    email.intro,
    '',
    ...email.details.map(([label, value]) => `${label} : ${value}`),
    ...(email.taskLists ?? []).flatMap(({ title, tasks, more }, index) => [
      ...(index > 0 ? [''] : []),
      ...(title ? [title] : []),
      ...tasks.map(({ label, status }) => `- ${label} (${status})`),
      ...(more ? [more] : []),
    ]),
    ...(email.note ? ['', email.note] : []),
    '',
    `${email.cta.label} : ${email.cta.url}`,
    '',
    '--',
    'Wenzee, les prestataires afro près de chez toi.',
    `Cet e-mail a été envoyé à ${email.footer.recipientEmail}.`,
    `Gérer mes e-mails : ${email.footer.manageUrl}`,
    '',
  ].join('\n');
}
