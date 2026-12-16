// Calendrier abonné de Dwinter : les rendez-vous PAYÉS (acompte reçu), avec rappels la veille et 1 h avant.
// Adresse secrète affichée sur la page privée (admin-creneaux) : webcal://miroiterie-winter.fr/.netlify/functions/agenda?jeton=…
const { lire } = require("../lib/creneaux");
const { jeton, calendrier } = require("../lib/agenda");
exports.handler = async (event) => {
  const j = ((event.queryStringParameters || {}).jeton || "").trim();
  if (!(process.env.ADMIN_CLE || "").trim() || j !== jeton()) return { statusCode: 403, body: "Accès refusé" };
  const l = (await lire(event)).filter((r) => r.paye);
  return { statusCode: 200, headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "no-store" }, body: calendrier(l) };
};
