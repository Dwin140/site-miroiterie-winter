// Envoi d'e-mails par Brevo (variable Netlify BREVO_API_KEY, expéditeur miroiterie.winter@gmail.com validé dans Brevo).
const EXPEDITEUR = { name: "Miroiterie Winter", email: "miroiterie.winter@gmail.com" };
const TEL = "07 83 38 68 24", TEL_LIEN = "tel:+33783386824";
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const emailOk = (x) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(x || "").trim());
const PIED = `<p>Une question ? Appelez-nous au <a href="${TEL_LIEN}" style="color:#16325f;font-weight:bold">${TEL}</a> ou répondez à cet e-mail.</p>
<p style="color:#5b6472;font-size:13px">Miroiterie Winter · 141 rue du Général Leclerc, 93110 Rosny-sous-Bois · miroiterie-winter.fr</p>`;
const tableau = (lignes) => `<table style="border-collapse:collapse;width:100%;margin:12px 0">${lignes.map(([k, v]) => `<tr><td style="padding:6px 8px;border-bottom:1px solid #e3ded5;color:#5b6472;white-space:nowrap">${esc(k)}</td><td style="padding:6px 8px;border-bottom:1px solid #e3ded5"><b>${esc(v)}</b></td></tr>`).join("")}</table>`;
const cadre = (etiquette, titre, corps) => `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d232c;max-width:560px">
<p style="color:#e8601c;font-weight:bold;text-transform:uppercase;font-size:12px;letter-spacing:.05em">Miroiterie Winter · ${etiquette}</p>
<h2 style="color:#16325f;margin:6px 0 12px">${titre}</h2>${corps}${PIED}</div>`;

async function brevo(to, nom, sujet, html, texte, pj) {
  if (!process.env.BREVO_API_KEY) { console.log("BREVO_API_KEY manquante : e-mail non envoyé"); return; }
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: EXPEDITEUR, replyTo: EXPEDITEUR, to: [{ email: to, name: nom || to }], subject: sujet, htmlContent: html, textContent: texte, ...(pj ? { attachment: pj } : {}) }),
  });
  if (!r.ok) console.log("Brevo a refusé l'envoi :", r.status, await r.text());
}

// Rendez-vous en pièce jointe .ics (appui → « Ajouter au calendrier » sur l'iPhone).
function agendaPj(r) {
  try { const ics = require("./agenda").calendrier([r], "PUBLISH"); return ics.includes("BEGIN:VEVENT") ? [{ name: "rendez-vous.ics", content: Buffer.from(ics).toString("base64") }] : undefined; }
  catch (e) { return undefined; }
}
// Après paiement de l'acompte : « rendez-vous confirmé » au client + « acompte reçu » à Dwinter.
async function confirmation(r) {
  if (!r || !r.jour) return; // la réservation n'est pas encore arrivée : submission-created enverra l'e-mail
  const prenom = (r.nom || "").trim().split(/\s+/)[0];
  const quand = [r.jour, r.creneau].filter(Boolean).join(", ");
  const m = Number(r.paiement && r.paiement.montant) || 170;
  const montant = (Number.isInteger(m) ? m : m.toFixed(2).replace(".", ",")) + " €";
  const test = r.test ? "[TEST] " : "";
  const lignes = [["Rendez-vous", quand], ["Adresse", r.adresse || r.ville], ["Prix annoncé", r.prix], ["Acompte payé", montant]].filter((l) => l[1]);
  if (emailOk(r.email)) await brevo(r.email.trim(), r.nom, test + "Rendez-vous confirmé · Miroiterie Winter",
    cadre("Rendez-vous confirmé", `Merci ${esc(prenom)}, votre rendez-vous est réservé.`,
      `<p>Nous avons bien reçu votre acompte de ${montant}. Votre créneau est réservé.</p>${tableau(lignes)}
<p>Le reste se paie à la fin de l'intervention. Vous recevez le reçu de paiement de SumUp dans un e-mail séparé.</p>
<p style="color:#5b6472;font-size:13px">Si nous sommes encore sur une autre intervention à l'heure de votre créneau, nous vous appelons pour vous prévenir de notre heure d'arrivée.</p>`),
    `Merci ${prenom}, votre rendez-vous est réservé.\nNous avons bien reçu votre acompte de ${montant}.\n\n${lignes.map(([k, v]) => `${k} : ${v}`).join("\n")}\n\nLe reste se paie à la fin de l'intervention.\n${TEL}`);
  await brevo(EXPEDITEUR.email, "Miroiterie Winter", `${test}Acompte reçu : ${r.nom || "client"}, ${quand}`,
    cadre("Acompte reçu", "Un client a payé l'acompte en ligne.", `${tableau([["Client", r.nom], ["Téléphone", r.telephone], ...lignes])}<p>Le créneau est bloqué automatiquement sur le site. Le rendez-vous arrive aussi dans votre agenda ; sinon, appuyez sur le fichier « rendez-vous.ics » joint.</p>`),
    `${test}Acompte reçu (${montant}) : ${r.nom}, ${r.telephone}, ${quand}, ${r.adresse || r.ville || ""}. Le créneau est bloqué automatiquement.`,
    agendaPj(r));
}
module.exports = { brevo, envoyer: { confirmation }, esc, emailOk, cadre, tableau, TEL };
