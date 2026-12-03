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
// Durée bloquée selon le chantier (demandes de Dwinter, 03/12/2026), invisible pour le client :
// - 10 verres et plus → la JOURNÉE entière (aucun autre rendez-vous ce jour-là) ;
// - marquise/verrière, ou 4 verres et plus → une demi-journée : le créneau choisi + le suivant du même jour ;
// - sinon le créneau de 2 h choisi.
const PLAGES = ["8h – 10h", "10h – 12h", "14h – 16h", "16h – 18h", "18h – 20h"];
const nb = (r) => parseInt(r.verres, 10) || 1;
const journee = (r) => nb(r) >= 10;
const long = (r) => journee(r) || /marquise|verri[eè]re/i.test(r.emplacement || "") || nb(r) >= 4;
function bloques(r) {
  if (!r.creneau || URGENCE.test(r.creneau)) return [];
  if (journee(r)) return PLAGES.slice();
  const i = PLAGES.indexOf(r.creneau), suivant = long(r) && i >= 0 ? PLAGES[i + 1] : null;
  return suivant ? [r.creneau, suivant] : [r.creneau];
}
module.exports = { PLAGES, long, journee, bloques, lire, ecrire, URGENCE, lireIncompletes, ecrireIncompletes, lireRelances, ecrireRelances };
