// Liste publique des créneaux PAYÉS (donc pris) : seulement le jour et la plage horaire, aucune donnée client.
// Chantier long (marquise/verrière, 4 verres et plus, 2 volets) : le créneau suivant du même jour est pris aussi ; 6 volets et plus : plusieurs jours.
const { lire, occupations } = require("../lib/creneaux");
exports.handler = async (event) => {
  let l = [];
  try { l = await lire(event); } catch (e) { console.log("Lecture des créneaux impossible :", e.message); }
  return { statusCode: 200, headers: { "content-type": "application/json", "cache-control": "no-store" },
    body: JSON.stringify(l.filter((r) => r.paye).flatMap(occupations)) };
};
