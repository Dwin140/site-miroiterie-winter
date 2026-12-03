// Créneaux déjà réservés (réservation en ligne), gardés dans Netlify Blobs (stockage privé du site).
// Règle de Dwinter (03/12/2026) : un créneau disparaît de la liste quand Dwinter a validé le paiement de l'acompte
// (bouton « Payé » sur sa page privée). « Dès que possible (urgence) » n'est jamais bloqué.
const { getStore, connectLambda } = require("@netlify/blobs");
const URGENCE = /^Dès que possible/;
const store = (event) => { if (event && event.blobs) connectLambda(event); return getStore("reservations"); };
async function lire(event) {
  const l = (await store(event).get("creneaux", { type: "json" })) || [];
  const limite = Date.now() - 16 * 864e5; // on oublie les réservations de plus de 16 jours (le calendrier montre 14 jours)
  return l.filter((r) => r.ajoute > limite);
}
async function ecrire(event, l) { await store(event).setJSON("creneaux", l); }
module.exports = { lire, ecrire, URGENCE };
