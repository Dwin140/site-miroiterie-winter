// Relance par e-mail 20 minutes après (demande de Dwinter, 03/12/2026) :
// 1) demande envoyée avec un prix mais acompte pas payé → « votre créneau n'est pas encore réservé » + bouton payer ;
// 2) formulaire commencé mais pas envoyé (avec e-mail) → « votre demande n'est pas terminée » + lien pour reprendre.
// Une seule relance par client. Lancée toutes les 5 minutes par netlify/functions/relances.mjs.
const { lire, lireIncompletes, ecrireIncompletes, lireRelances, ecrireRelances } = require("./creneaux");
const { brevo, emailOk, esc, cadre } = require("./mail");
const SITE = "https://miroiterie-winter.fr";
const DELAI = 20 * 60e3, TROP_VIEUX = 6 * 36e5;
const bouton = (href, texte) => `<p><a href="${href}" style="display:inline-block;background:#e8601c;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">${texte}</a></p>`;
const prenomDe = (nom) => (nom || "").trim().split(/\s+/)[0];

async function relancer(event, maintenant = Date.now()) {
  const [resas, incompletes, faites] = await Promise.all([lire(event), lireIncompletes(event), lireRelances(event)]);
  const age = (r) => maintenant - (r.ajoute || 0);
  const aRelancer = (r) => !faites[r.id] && age(r) >= DELAI && age(r) < TROP_VIEUX && emailOk(r.email);
  let n = 0;
  for (const r of resas) {
    if (r.paye || !parseInt(r.prix, 10) || !aRelancer(r)) continue;
    faites[r.id] = maintenant;
    const p = prenomDe(r.nom), quand = [r.jour, r.creneau].filter(Boolean).join(", ");
    const lien = `${SITE}/.netlify/functions/payer?ref=${encodeURIComponent(r.ref || r.id)}`;
    await brevo(r.email.trim(), r.nom, "Votre créneau n'est pas encore réservé · Miroiterie Winter",
      cadre("Rappel", `Bonjour ${esc(p)}, il reste une étape.`,
        `<p>Vous avez demandé ${r.type === "volet" ? "la pose de vos volets roulants" : "le remplacement de votre vitre"}${quand ? ` pour le <b>${esc(quand)}</b>` : ""}. Votre créneau n'est pas encore réservé : il le sera dès le paiement de l'acompte.</p>${bouton(lien, "Payer l'acompte et réserver")}
<p style="color:#5b6472;font-size:13px">Paiement sécurisé par carte avec SumUp. Si vous avez déjà payé, ne tenez pas compte de cet e-mail.</p>`),
      `Bonjour ${p}, votre créneau${quand ? ` (${quand})` : ""} n'est pas encore réservé : il le sera dès le paiement de l'acompte.\n${lien}\nSi vous avez déjà payé, ne tenez pas compte de cet e-mail.`).catch((e) => console.log("Relance non envoyée :", e.message));
    n++;
  }
  for (const r of incompletes) {
    if (!aRelancer(r)) continue;
    const memeClient = (x) => (x.email || "").trim().toLowerCase() === r.email.toLowerCase() || (r.tel && String(x.telephone || "").replace(/\D/g, "") === r.tel);
    if (resas.some((x) => memeClient(x) && (x.ajoute || 0) >= r.ajoute - 36e5)) { faites[r.id] = maintenant; continue; } // il a fini entre-temps
    faites[r.id] = maintenant;
    const vol = r.page === "volet", p = prenomDe(r.nom), lien = `${SITE}${vol ? "/devis-volet-roulant/" : "/reservation-vitre/"}`;
    await brevo(r.email, r.nom, "Votre demande n'est pas terminée · Miroiterie Winter",
      cadre("Rappel", `Bonjour ${esc(p)}, votre demande n'est pas terminée.`,
        `<p>Vous avez commencé une demande ${vol ? "de devis pour des volets roulants" : "de remplacement de vitre"} sur notre site, mais elle n'a pas été envoyée.</p>
<p>Vos réponses sont gardées sur votre téléphone : il suffit de rouvrir la page, d'ajouter les photos et d'envoyer.</p>${bouton(lien, "Terminer ma demande")}
<p>Vous préférez nous parler ? Appelez-nous, ou envoyez une photo ${vol ? "de la fenêtre" : "de la vitre"} par SMS au même numéro.</p>`),
      `Bonjour ${p}, votre demande ${vol ? "de volets roulants" : "de remplacement de vitre"} n'a pas été envoyée. Vos réponses sont gardées sur votre téléphone : ${lien}`).catch((e) => console.log("Relance non envoyée :", e.message));
    n++;
  }
  // on oublie les relances de plus de 3 jours
  for (const k of Object.keys(faites)) if (maintenant - faites[k] > 3 * 864e5) delete faites[k];
  await ecrireRelances(event, faites);
  return n;
}
module.exports = { relancer, DELAI };
