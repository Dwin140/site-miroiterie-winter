// Bouton « Payer l'acompte » : crée un paiement SumUp lié à la réservation (référence), puis envoie le client sur la page SumUp.
// Quand le client a payé, SumUp prévient la fonction sumup-webhook, qui bloque le créneau tout seul.
// Sans clé SumUp (ou si SumUp ne répond pas), on garde l'ancien lien de paiement fixe.
const { appel, codeMarchand, ACOMPTE, acompteDe, LIEN_SECOURS, MONTANT_TEST, modeTest } = require("../lib/sumup");
const { lire } = require("../lib/creneaux");
// Prix de la réservation (gardé par submission-created) : on attend quelques secondes s'il n'est pas encore arrivé.
async function prixDe(event, ref) {
  for (let i = 0; i < 4; i++) {
    try { const r = (await lire(event)).find((x) => x.ref === ref); if (r) return parseInt(r.prix, 10) || 0; } catch (e) { console.log("Lecture réservation :", e.message); }
    await new Promise((ok) => setTimeout(ok, 1500));
  }
  return 0;
}
const SITE = "https://miroiterie-winter.fr";
exports.handler = async (event) => {
  const ref = ((event.queryStringParameters || {}).ref || "").replace(/[^A-Z0-9]/gi, "").slice(0, 40);
  const vers = (url) => ({ statusCode: 302, headers: { location: url, "cache-control": "no-store" }, body: "" });
  const test = modeTest(event); // téléphone de Dwinter en mode test : 1 € au lieu de 170 €
  // En mode test, on affiche la panne au lieu d'envoyer vers le lien fixe à 170 € (pour comprendre ce qui ne va pas).
  const panne = (raison) => test ? { statusCode: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    body: `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;margin:16px"><h1 style="color:#b3261e;font-size:1.2rem">Mode test : SumUp n'a pas créé le paiement à 1 €</h1><p>${String(raison).replace(/[<>&]/g, "")}</p><p>Un client serait envoyé vers l'ancien lien fixe à 170 € (le créneau ne se bloquerait pas tout seul). Envoyez une capture de cet écran.</p></body>` } : vers(LIEN_SECOURS);
  if (!ref) return panne("Référence de réservation manquante.");
  // Prix enregistré côté site (le client ne peut pas le changer) ; à défaut, celui de l'écran (jamais moins de 85 €, la moitié du prix minimum).
  const prixSite = await prixDe(event, ref), prixEcran = parseInt((event.queryStringParameters || {}).p, 10) || 0;
  const montant = test ? MONTANT_TEST : prixSite ? acompteDe(prixSite) : Math.max(85, acompteDe(prixEcran));
  // Le lien fixe de secours est à 170 € : pour un autre acompte (moitié du prix), on ne l'utilise JAMAIS
  // (bug vu par Dwinter le 04/12/2026 : acompte 1 500 € affiché, 170 € demandé sur SumUp). On explique au client d'appeler.
  const echec = (raison) => test || montant === ACOMPTE ? panne(raison) : { statusCode: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    body: `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Paiement de l'acompte</title><body style="font-family:system-ui,sans-serif;margin:16px;color:#1d232c;background:#faf8f4"><h1 style="color:#16325f;font-size:1.3rem">Votre demande est bien reçue</h1><p>Le paiement en ligne de l'acompte de <b>${montant} €</b> ne fonctionne pas pour le moment.</p><p>Appelez-nous pour régler l'acompte et réserver votre créneau :</p><p><a href="tel:+33783386824" style="display:block;text-align:center;background:#e8601c;color:#fff;border-radius:10px;padding:14px;font-weight:bold;text-decoration:none;font-size:18px">📞 07 83 38 68 24</a></p><p>Référence : ${ref}</p></body></html>` };
  if (!process.env.SUMUP_API_KEY) { console.log("Paiement : clé SUMUP_API_KEY absente"); return echec("La clé SUMUP_API_KEY n'est pas lue par le site."); }
  try {
    const c = await appel("/checkouts", { method: "POST", body: JSON.stringify({
      amount: montant, currency: "EUR", checkout_reference: ref + "-" + Date.now().toString(36), merchant_code: await codeMarchand(),
      description: (test ? "TEST 1 € · " : "") + "Acompte réservation vitre " + ref,
      return_url: SITE + "/.netlify/functions/sumup-webhook",
      redirect_url: SITE + "/reservation-vitre/paye/",
      hosted_checkout: { enabled: true } }) });
    if (c && c.hosted_checkout_url) return vers(c.hosted_checkout_url);
    console.log("SumUp : pas de hosted_checkout_url", JSON.stringify(c).slice(0, 300));
    return echec("SumUp n'a pas renvoyé de page de paiement : " + JSON.stringify(c).slice(0, 300));
  } catch (e) { console.log("Paiement SumUp impossible :", e.message); return echec(e.message); }
};
