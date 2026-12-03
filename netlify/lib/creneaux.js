// Réservations en ligne, gardées dans Netlify Blobs (stockage privé du site).
// Règle de Dwinter (03/12/2026) : un créneau disparaît de la liste quand l'acompte est payé.
// Paiement SumUp en ligne → marqué « payé » AUTOMATIQUEMENT (fonction sumup-webhook) ; bouton « Payé ✓ » de la page privée en secours.
// « Dès que possible (urgence) » n'est jamais bloqué.
const { getStore, connectLambda } = require("@netlify/blobs");
const URGENCE = /^Dès que possible/;
const store = (event) => { if (event && event.blobs) connectLambda(event); return getStore("reservations"); };
async function lire(event) {
  const l = (await store(event).get("creneaux", { type: "json" })) || [];
  const limite = Date.now() - 90 * 864e5; // on garde 90 jours (le calendrier du site montre 14 jours ; l'agenda de Dwinter garde l'historique)
  return l.filter((r) => r.ajoute > limite);
}
async function ecrire(event, l) { await store(event).setJSON("creneaux", l); }
// Clients partis sans finir le formulaire (pour la relance par e-mail 20 min après). Gardés 2 jours.
async function lireIncompletes(event) {
  const l = (await store(event).get("incompletes", { type: "json" })) || [];
  return l.filter((r) => r.ajoute > Date.now() - 2 * 864e5);
}
async function ecrireIncompletes(event, l) { await store(event).setJSON("incompletes", l); }
// Relances déjà envoyées (id → date), à part pour ne jamais écraser une réservation payée en même temps.
async function lireRelances(event) { return (await store(event).get("relances", { type: "json" })) || {}; }
async function ecrireRelances(event, o) { await store(event).setJSON("relances", o); }
// Chantier long (demande de Dwinter, 03/12/2026) : marquise/verrière, ou 4 verres et plus → on bloque aussi le créneau SUIVANT
// du même jour (ex. 8h – 10h pris → toute la matinée). Le client ne le voit pas : les créneaux apparaissent juste « déjà réservés ».
const PLAGES = ["8h – 10h", "10h – 12h", "14h – 16h", "16h – 18h", "18h – 20h"];
const long = (r) => /marquise|verri[eè]re/i.test(r.emplacement || "") || (parseInt(r.verres, 10) || 1) >= 4;
function bloques(r) {
  if (!r.creneau || URGENCE.test(r.creneau)) return [];
  const i = PLAGES.indexOf(r.creneau), suivant = long(r) && i >= 0 ? PLAGES[i + 1] : null;
  return suivant ? [r.creneau, suivant] : [r.creneau];
}
module.exports = { PLAGES, long, bloques, lire, ecrire, URGENCE, lireIncompletes, ecrireIncompletes, lireRelances, ecrireRelances };
