// Boutique : reçoit le panier, recalcule le prix, garde la commande puis ouvre la page de paiement SumUp.
const { appel, codeMarchand, cle, MONTANT_TEST } = require("../lib/sumup");
const { ecrire, ouverte, enTest, chiffrer, IDF } = require("../lib/boutique");
const { emailOk } = require("../lib/mail");
const SITE = "https://miroiterie-winter.fr";
const rep = (statusCode, o) => ({ statusCode, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }, body: JSON.stringify(o) });
const txt = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
exports.handler = async (event) => {
  const test = enTest(event), ouvert = ouverte(event);
  if (event.httpMethod === "GET") return rep(200, { ouvert, test });
  if (event.httpMethod !== "POST") return rep(405, { erreur: "Méthode refusée." });
  let d; try { d = JSON.parse(event.body || ""); } catch (e) { return rep(400, { erreur: "Commande illisible." }); }
  const c = (d && d.client) || {};
  const client = { nom: txt(c.nom, 80), email: txt(c.email, 120), tel: txt(c.tel, 20), adresse: txt(c.adresse, 160), cp: txt(c.cp, 5), ville: txt(c.ville, 80), acces: txt(c.acces, 200) };
  if (!client.nom || !client.adresse || !client.ville || !emailOk(client.email) || client.tel.replace(/\D/g, "").length < 9) return rep(400, { erreur: "Vérifiez votre nom, e-mail, téléphone et adresse." });
  if (!IDF.test(client.cp)) return rep(400, { erreur: "Nous livrons en Île-de-France pour le moment." });
  if (d.mesures !== true || d.cgv !== true) return rep(400, { erreur: "Cochez les deux cases avant de commander." });
  const prix = chiffrer(d.lignes);
  if (!prix) return rep(400, { erreur: "Une pièce du panier n'a pas de prix en ligne. Retirez-la, ou appelez le 07 83 38 68 24." });
  if (Math.abs(prix.total - Number(d.vu)) > 0.01) return rep(409, { erreur: "Les prix ont changé. Rechargez la page et vérifiez votre panier." });
  const ref = "MDV" + Date.now().toString(36).toUpperCase() + require("crypto").randomBytes(3).toString("hex").toUpperCase();
  if (!ouvert && !test) return rep(200, { demo: true, ref, total: prix.total });
  if (!cle()) return rep(503, { erreur: "Le paiement ne répond pas. Appelez le 07 83 38 68 24." });
  const montant = test ? MONTANT_TEST : prix.total;
  try {
    const commande = { ref, date: new Date().toISOString(), client, ...prix, montant, test, paye: false, accord: { mesures: true, cgv: true } };
    await ecrire(event, commande);
    const p = await appel("/checkouts", { method: "POST", body: JSON.stringify({
      amount: montant, currency: "EUR", checkout_reference: ref, merchant_code: await codeMarchand(),
      description: (test ? "TEST 1 € · " : "") + "Le Monde du Verre, commande " + ref,
      return_url: SITE + "/.netlify/functions/boutique-webhook", redirect_url: SITE + "/boutique/merci/", hosted_checkout: { enabled: true } }) });
    if (!p || !p.hosted_checkout_url) throw new Error("pas de page de paiement");
    return rep(200, { url: p.hosted_checkout_url, ref });
  } catch (e) { console.log("Boutique, paiement impossible :", e.message); return rep(502, { erreur: "Le paiement ne répond pas. Réessayez, ou appelez le 07 83 38 68 24." }); }
};
