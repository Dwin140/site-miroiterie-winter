// Liste publique des créneaux PAYÉS (donc pris) : seulement le jour et la plage horaire, aucune donnée client.
// Chantier long (marquise/verrière, 4 verres et plus) : le créneau suivant du même jour est pris aussi.
const { lire, bloques } = require("../lib/creneaux");
exports.handler = async (event) => {
  let l = [];
  try { l = await lire(event); } catch (e) { console.log("Lecture des créneaux impossible :", e.message); }
  return { statusCode: 200, headers: { "content-type": "application/json", "cache-control": "no-store" },
    body: JSON.stringify(l.filter((r) => r.paye).flatMap((r) => bloques(r).map((c) => [r.jour, c]))) };
};
