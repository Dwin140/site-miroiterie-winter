// Liste publique des créneaux déjà pris : seulement le jour et la plage horaire, aucune donnée client.
const { lire } = require("../lib/creneaux");
exports.handler = async (event) => {
  let l = [];
  try { l = await lire(event); } catch (e) { console.log("Lecture des créneaux impossible :", e.message); }
  return { statusCode: 200, headers: { "content-type": "application/json", "cache-control": "no-store" },
    body: JSON.stringify(l.map((r) => [r.jour, r.creneau])) };
};
