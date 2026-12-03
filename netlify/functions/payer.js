// Bouton « Payer l'acompte » : crée un paiement SumUp lié à la réservation (référence), puis envoie le client sur la page SumUp.
// Quand le client a payé, SumUp prévient la fonction sumup-webhook, qui bloque le créneau tout seul.
// Sans clé SumUp (ou si SumUp ne répond pas), on garde l'ancien lien de paiement fixe.
const { appel, codeMarchand, ACOMPTE, LIEN_SECOURS, MONTANT_TEST, modeTest } = require("../lib/sumup");
const SITE = "https://miroiterie-winter.fr";
exports.handler = async (event) => {
  const ref = ((event.queryStringParameters || {}).ref || "").replace(/[^A-Z0-9]/gi, "").slice(0, 40);
  const vers = (url) => ({ statusCode: 302, headers: { location: url, "cache-control": "no-store" }, body: "" });
  if (!ref || !process.env.SUMUP_API_KEY) return vers(LIEN_SECOURS);
  const test = modeTest(event); // téléphone de Dwinter en mode test : 1 € au lieu de 170 €
  try {
    const c = await appel("/checkouts", { method: "POST", body: JSON.stringify({
      amount: test ? MONTANT_TEST : ACOMPTE, currency: "EUR", checkout_reference: ref + "-" + Date.now().toString(36), merchant_code: await codeMarchand(),
      description: (test ? "TEST 1 € · " : "") + "Acompte réservation vitre " + ref,
      return_url: SITE + "/.netlify/functions/sumup-webhook",
      redirect_url: SITE + "/reservation-vitre/paye/",
      hosted_checkout: { enabled: true } }) });
    if (c && c.hosted_checkout_url) return vers(c.hosted_checkout_url);
    console.log("SumUp : pas de hosted_checkout_url", JSON.stringify(c).slice(0, 300));
  } catch (e) { console.log("Paiement SumUp impossible :", e.message); }
  return vers(LIEN_SECOURS);
};
