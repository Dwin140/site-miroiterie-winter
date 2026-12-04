// Netlify lance ce fichier tout seul à chaque formulaire reçu (événement « submission-created »).
// 1) La réservation est notée (Netlify Blobs) avec sa référence : elle apparaît sur la page privée de Dwinter.
// 2) Le client reçoit un e-mail récapitulatif avec le bouton pour payer l'acompte (Brevo, choix de Dwinter du 03/12/2026).
// Quand le client paie en ligne, sumup-webhook marque la réservation « payée » et bloque le créneau tout seul.
const { lire, ecrire, lireIncompletes, ecrireIncompletes } = require("../lib/creneaux");
const { brevo, envoyer, esc, emailOk, cadre, tableau } = require("../lib/mail");
const SITE = "https://miroiterie-winter.fr";
const { acompteDe } = require("../lib/sumup");

// Client parti sans finir : on garde son e-mail ; la fonction « relances » lui écrit 20 minutes après (demande de Dwinter, 03/12/2026).
async function incomplete(event, d) {
  const email = String(d.email || "").trim(), tel = String(d.telephone || "").replace(/\D/g, "");
  if (!emailOk(email)) return { statusCode: 200, body: "incomplète sans e-mail" };
  try {
    const l = await lireIncompletes(event);
    const deja = l.find((x) => x.email.toLowerCase() === email.toLowerCase() || (tel && x.tel === tel));
    const page = d.page === "volet" ? "volet" : "vitre";
    if (deja) Object.assign(deja, { email, tel, nom: d.nom || deja.nom, page, ajoute: Date.now() });
    else l.push({ id: "I" + Date.now().toString(36), email, tel, nom: d.nom || "", page, ajoute: Date.now() });
    await ecrireIncompletes(event, l);
  } catch (e) { console.log("Demande incomplète non gardée :", e.message); }
  return { statusCode: 200, body: "incomplète gardée" };
}

exports.handler = async (event) => {
  let p;
  try { p = JSON.parse(event.body).payload; } catch (e) { return { statusCode: 200, body: "ignoré" }; }
  if (p && p.form_name === "demande-incomplete") return incomplete(event, p.data || {});
  // Deux formulaires de réservation : verre simple (reservation-vitre) et volets roulants (reservation-volet, demande du 04/12/2026)
  if (!p || (p.form_name !== "reservation-vitre" && p.form_name !== "reservation-volet")) return { statusCode: 200, body: "autre formulaire" };
  const vol = p.form_name === "reservation-volet";
  const d = p.data || {};
  const ref = String(d.reference || "").replace(/[^A-Z0-9]/gi, "") || "R" + Date.now().toString(36).toUpperCase();
  const email = (d.email || p.email || "").trim();
  const fiche = { ref, jour: d.jour, creneau: d.creneau, nom: d.nom, telephone: d.telephone, email,
    adresse: [d.adresse, d.ville || d.ville_intervention].filter(Boolean).join(", "), ville: d.ville || d.ville_intervention,
    prix: d.prix_estime || "sur devis", emplacement: d.emplacement || "", verres: parseInt(d.nombre_verres, 10) || 1,
    ...(vol ? { type: "volet", volets: parseInt(d.nombre_volets, 10) || 1 } : {}) };
  let dejaPaye = false;
  try {
    if (d.jour && d.creneau) {
      const l = await lire(event);
      const deja = l.find((x) => x.ref === ref); // le paiement est parfois arrivé avant (même référence)
      if (deja) { Object.assign(deja, fiche); dejaPaye = !!deja.paye; if (deja.paye) await envoyer.confirmation(deja).catch(() => {}); }
      else l.push({ id: ref, ...fiche, paye: false, ajoute: Date.now() });
      await ecrire(event, l);
    }
  } catch (e) { console.log("Réservation non enregistrée :", e.message); }

  if (dejaPaye) return { statusCode: 200, body: "déjà payé : confirmation envoyée" };
  if (!emailOk(email)) return { statusCode: 200, body: "pas d'e-mail client" };
  const prenom = (d.nom || "").trim().split(/\s+/)[0];
  const prix = parseInt(d.prix_estime, 10);
  const lien = `${SITE}/.netlify/functions/payer?ref=${encodeURIComponent(ref)}`;
  const nv = parseInt(d.nombre_volets, 10) || 1;
  const lignes = vol ? [
    ["Travaux", d.travaux],
    ["Volets", `${nv} volet${nv > 1 ? "s" : ""} : ${d.mesures_volets || ""}`],
    ["Manœuvre", /tablier/i.test(d.travaux || "") ? "" : /motoriser/i.test(d.travaux || "") ? `moteur ${d.moteur || ""}` : ({ electrique: "Électrique", solaire: "Solaire", manuel: "Manuel" }[d.manoeuvre] || d.manoeuvre)],
    ["Couleur", d.couleur],
    ["Adresse", fiche.adresse],
    ["Date de pose souhaitée", [d.jour, d.creneau].filter(Boolean).join(", ")],
    ["Prix annoncé", prix ? `${prix} €, fourniture, pose et déplacement compris` : "sur devis : nous regardons vos photos et nous vous répondons avec un prix"],
  ].filter((l) => l[1]) : [
    ["Verre", d.type_verre],
    ["Emplacement", [d.emplacement, d.emplacement_detail].filter(Boolean).join(" · ")],
    ["Mesures", d.largeur_cm && d.hauteur_cm ? `${d.largeur_cm} × ${d.hauteur_cm} cm${d.nombre_verres > 1 ? `, ${d.nombre_verres} verres` : ""}` : ""],
    ["Adresse", fiche.adresse],
    ["Créneau souhaité", [d.jour, d.creneau].filter(Boolean).join(", ")],
    ["Prix annoncé", prix ? `${prix} €, verre, pose et déplacement compris` : "sur devis : nous regardons vos photos et nous vous répondons avec un prix"],
  ].filter((l) => l[1]);
  const acompte = prix ? acompteDe(prix) : 0;
  const html = cadre("Demande reçue", `Bonjour ${esc(prenom)}, votre demande est bien reçue.`,
    `<p>${prix ? "<b>Votre créneau est réservé dès le paiement de l'acompte</b> : sans acompte, il n'est pas réservé." : "Nous regardons vos photos et nous vous rappelons avec un prix."}</p>${tableau(lignes)}
${vol ? "<p>Après l'acompte, nous vous envoyons le devis écrit. Si les photos ou les mesures montrent autre chose, nous vous appelons avant de lancer la fabrication.</p>" : ""}
${acompte ? `<p><b>Pour réserver votre rendez-vous, réglez l'acompte de ${acompte} €</b>${prix > acompte ? ` (le reste, ${prix - acompte} €, se paie à la fin de l'intervention)` : ""} :</p>
<p><a href="${lien}" style="display:inline-block;background:#e8601c;color:#fff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:8px">Payer l'acompte de ${acompte} €</a></p>
<p style="color:#5b6472;font-size:13px">Paiement sécurisé par carte avec SumUp. Dès le paiement, vous recevez la confirmation du rendez-vous et le reçu.</p>` : ""}
<p style="color:#5b6472;font-size:13px">Si nous sommes encore sur une autre intervention à l'heure de votre créneau, nous vous appelons pour vous prévenir de notre heure d'arrivée.</p>`);
  const texte = `Bonjour ${prenom}, votre demande est bien reçue.\n${prix ? "Votre créneau est réservé dès le paiement de l'acompte : sans acompte, il n'est pas réservé." : "Nous regardons vos photos et nous vous rappelons avec un prix."}\n\n${lignes.map(([k, v]) => `${k} : ${v}`).join("\n")}\n\n${acompte ? `Pour réserver votre rendez-vous, réglez l'acompte de ${acompte} € : ${lien}\n\n` : ""}Miroiterie Winter, 07 83 38 68 24`;
  await brevo(email, d.nom, prix ? "Dernière étape : réglez l'acompte pour réserver · Miroiterie Winter" : "Votre demande de devis · Miroiterie Winter", html, texte);
  return { statusCode: 200, body: "ok" };
};
