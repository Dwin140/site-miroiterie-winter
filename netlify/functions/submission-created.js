// E-mail récapitulatif envoyé AU CLIENT dès qu'une réservation en ligne arrive (choix de Dwinter du 03/12/2026).
// Netlify lance ce fichier tout seul à chaque formulaire reçu (événement « submission-created »).
// Envoi par Brevo (gratuit jusqu'à 300 e-mails/jour) : il faut dans Netlify la variable BREVO_API_KEY
// et l'adresse miroiterie.winter@gmail.com validée comme expéditeur dans Brevo.
// Le reçu de paiement, lui, est envoyé par SumUp (reçus automatiques activés dans SumUp).
const { lire, ecrire, URGENCE } = require("../lib/creneaux");
const EXPEDITEUR = { name: "Miroiterie Winter", email: "miroiterie.winter@gmail.com" };
const TEL = "07 83 38 68 24", TEL_LIEN = "tel:+33783386824";
const SUMUP = "https://pay.sumup.com/p/s/XDQAHTFFK4";
const ACOMPTE = 170;

const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

exports.handler = async (event) => {
  let p;
  try { p = JSON.parse(event.body).payload; } catch (e) { return { statusCode: 200, body: "ignoré" }; }
  if (!p || p.form_name !== "reservation-vitre") return { statusCode: 200, body: "autre formulaire" };
  const d = p.data || {};
  // Bloquer le créneau choisi (sauf urgence « Dès que possible ») : il disparaît de la liste pour les autres clients.
  try {
    if (d.jour && d.creneau && !URGENCE.test(d.creneau)) {
      const l = await lire(event);
      if (!l.some((r) => r.jour === d.jour && r.creneau === d.creneau)) {
        l.push({ id: String(Date.now()) + Math.random().toString(36).slice(2, 6), jour: d.jour, creneau: d.creneau, nom: d.nom, telephone: d.telephone,
          ville: d.ville || d.ville_intervention, prix: d.prix_estime || "sur devis", ajoute: Date.now() });
        await ecrire(event, l);
      }
    }
  } catch (e) { console.log("Créneau non enregistré :", e.message); }
  const to = (d.email || p.email || "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return { statusCode: 200, body: "pas d'e-mail client" };
  if (!process.env.BREVO_API_KEY) { console.log("BREVO_API_KEY manquante : e-mail client non envoyé"); return { statusCode: 200, body: "non configuré" }; }

  const prenom = (d.nom || "").trim().split(/\s+/)[0];
  const prix = parseInt(d.prix_estime, 10);
  const lignes = [
    ["Verre", d.type_verre],
    ["Emplacement", [d.emplacement, d.emplacement_detail].filter(Boolean).join(" · ")],
    ["Mesures", d.largeur_cm && d.hauteur_cm ? `${d.largeur_cm} × ${d.hauteur_cm} cm${d.nombre_verres > 1 ? `, ${d.nombre_verres} verres` : ""}` : ""],
    ["Adresse", [d.adresse, d.ville || d.ville_intervention].filter(Boolean).join(", ")],
    ["Créneau souhaité", [d.jour, d.creneau].filter(Boolean).join(", ")],
    ["Prix annoncé", prix ? `${prix} €, verre, pose et déplacement compris` : "sur devis : nous regardons vos photos et nous vous répondons avec un prix"],
  ].filter((l) => l[1]);
  const acompte = prix ? Math.min(prix, ACOMPTE) : 0;

  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d232c;max-width:560px">
<p style="color:#e8601c;font-weight:bold;text-transform:uppercase;font-size:12px;letter-spacing:.05em">Miroiterie Winter · Demande reçue</p>
<h2 style="color:#16325f;margin:6px 0 12px">Bonjour ${esc(prenom)}, votre demande est bien reçue.</h2>
<p>${prix ? "<b>Votre créneau est réservé dès le paiement de l'acompte</b> : sans acompte, il n'est pas réservé." : "Nous regardons vos photos et nous vous rappelons avec un prix."}</p>
<table style="border-collapse:collapse;width:100%;margin:12px 0">${lignes.map(([k, v]) => `<tr><td style="padding:6px 8px;border-bottom:1px solid #e3ded5;color:#5b6472;white-space:nowrap">${esc(k)}</td><td style="padding:6px 8px;border-bottom:1px solid #e3ded5"><b>${esc(v)}</b></td></tr>`).join("")}</table>
${acompte ? `<p><b>Pour réserver votre rendez-vous, réglez l'acompte de ${acompte} €</b>${prix > acompte ? ` (le reste, ${prix - acompte} €, se paie à la fin de l'intervention)` : ""} :</p>
<p><a href="${SUMUP}" style="display:inline-block;background:#e8601c;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">Payer l'acompte de ${acompte} €</a></p>
<p style="color:#5b6472;font-size:13px">Paiement sécurisé par carte avec SumUp. Vous recevez le reçu de paiement par e-mail.</p>` : ""}
<p style="color:#5b6472;font-size:13px">Si nous sommes encore sur une autre intervention à l'heure de votre créneau, nous vous appelons pour vous prévenir de notre heure d'arrivée.</p>
<p>Une question ? Appelez-nous au <a href="${TEL_LIEN}" style="color:#16325f;font-weight:bold">${TEL}</a> ou répondez à cet e-mail.</p>
<p style="color:#5b6472;font-size:13px">Miroiterie Winter · 141 rue du Général Leclerc, 93110 Rosny-sous-Bois · miroiterie-winter.fr</p></div>`;
  const texte = `Bonjour ${prenom}, votre demande est bien reçue.\n${prix ? "Votre créneau est réservé dès le paiement de l'acompte : sans acompte, il n'est pas réservé." : "Nous regardons vos photos et nous vous rappelons avec un prix."}\n\n${lignes.map(([k, v]) => `${k} : ${v}`).join("\n")}\n\n${acompte ? `Pour réserver votre rendez-vous, réglez l'acompte de ${acompte} € : ${SUMUP}\n\n` : ""}Une question ? ${TEL}\nMiroiterie Winter, 141 rue du Général Leclerc, 93110 Rosny-sous-Bois`;

  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: EXPEDITEUR, replyTo: EXPEDITEUR, to: [{ email: to, name: d.nom || to }],
      subject: prix ? "Dernière étape : réglez l'acompte pour réserver · Miroiterie Winter" : "Votre demande de devis · Miroiterie Winter", htmlContent: html, textContent: texte }),
  });
  if (!r.ok) console.log("Brevo a refusé l'envoi :", r.status, await r.text());
  return { statusCode: 200, body: "ok" };
};
