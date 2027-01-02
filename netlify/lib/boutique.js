// Commandes de la boutique « Le Monde du Verre » (/boutique/), gardées dans Netlify Blobs, à part des réservations.
const { getStore, connectLambda } = require("@netlify/blobs");
const { modeTest } = require("./sumup");
const M = require("../../boutique/tarif.js");
const store = (event) => { if (event && event.blobs) connectLambda(event); return getStore("boutique"); };
const lire = (event, ref) => store(event).get(ref, { type: "json" });
const ecrire = (event, c) => store(event).setJSON(c.ref, c);
const hote = (event) => String((event.headers && (event.headers.host || event.headers.Host)) || "").toLowerCase();
// La boutique n'encaisse QUE sur le vrai site, et seulement si la variable Netlify BOUTIQUE_OUVERTE vaut 1.
// Partout ailleurs (aperçus, avant l'ouverture) : démonstration, aucun paiement, aucun e-mail, rien d'enregistré.
const surLeVraiSite = (event) => /^(www\.)?miroiterie-winter\.fr$/.test(hote(event));
const ouverte = (event) => surLeVraiSite(event) && String(process.env.BOUTIQUE_OUVERTE || "").trim() === "1";
const enTest = (event) => surLeVraiSite(event) && modeTest(event); // téléphone de Dwinter : 1 €
const arrondi = (n) => Math.round((n + 1e-9) * 100) / 100;
// Recalcule tout côté serveur : le prix envoyé par le navigateur n'est jamais utilisé pour faire payer.
function chiffrer(lignes) {
  if (!Array.isArray(lignes) || !lignes.length || lignes.length > 30) return null;
  const l = []; let total = M.LIV, kg = 0;
  for (const x of lignes) {
    const s = M.propre(x && x.s), q = Number(x && x.q);
    if (!s || !Number.isInteger(q) || q < 1 || q > 20) return null;
    const r = M.calc(s); if (r.sd) return null;
    const prix = arrondi(r.ttc * q); total += prix; kg += r.kg * q;
    l.push({ nom: M.nom(s), taille: M.taille(s), detail: M.det(s), q, prix, s });
  }
  return { lignes: l, livraison: M.LIV, total: arrondi(total), kg: Math.round(kg * 10) / 10 };
}
module.exports = { lire, ecrire, ouverte, enTest, chiffrer, IDF: M.IDF, eur: M.eur };
