// SumUp appelle cette adresse quand un paiement change d'état. On vérifie auprès de SumUp que c'est bien PAYÉ,
// puis on marque la réservation « payée » : le créneau disparaît pour les autres clients, sans action de Dwinter.
// Le client reçoit un e-mail « rendez-vous confirmé » et Dwinter un e-mail « acompte reçu » (Brevo).
const { appel, MONTANT_TEST } = require("../lib/sumup");
const { lire, ecrire } = require("../lib/creneaux");
const { envoyer } = require("../lib/mail");
exports.handler = async (event) => {
  let id = null;
  try { id = JSON.parse(event.body || "{}").id; } catch (e) {}
  if (!id || !process.env.SUMUP_API_KEY) return { statusCode: 200, body: "" };
  try {
    const c = await appel("/checkouts/" + encodeURIComponent(id));
    if (!c || c.status !== "PAID") return { statusCode: 200, body: "" };
    const ref = String(c.checkout_reference || "").split("-")[0];
    const l = await lire(event);
    let r = l.find((x) => x.ref === ref);
    if (!r) { r = { id: ref, ref, jour: "", creneau: "", ajoute: Date.now() }; l.push(r); } // la réservation arrive juste après
    if (r.paye && r.payeAuto) return { statusCode: 200, body: "" }; // déjà traité
    r.paye = true; r.payeAuto = true; r.paiement = { id: c.id, montant: c.amount, date: new Date().toISOString() };
    if (Number(c.amount) <= MONTANT_TEST) r.test = true; // paiement du mode test à 1 € (les vrais acomptes = moitié du prix, parfois moins de 170 €)
    await ecrire(event, l);
    await envoyer.confirmation(r).catch((e) => console.log("E-mail de confirmation non envoyé :", e.message));
  } catch (e) { console.log("Webhook SumUp :", e.message); return { statusCode: 500, body: "" }; }
  return { statusCode: 200, body: "" };
};
