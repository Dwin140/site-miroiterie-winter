// Page privée de Dwinter : voir les créneaux réservés et libérer ceux qui ne sont pas payés.
// Adresse : /.netlify/functions/admin-creneaux?cle=XXX (XXX = variable ADMIN_CLE dans Netlify).
const { lire, ecrire } = require("../lib/creneaux");
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
exports.handler = async (event) => {
  const cle = (event.queryStringParameters || {}).cle || "";
  if (!process.env.ADMIN_CLE || cle !== process.env.ADMIN_CLE) return { statusCode: 403, body: "Accès refusé." };
  let l = await lire(event);
  let msg = "";
  if (event.httpMethod === "POST") {
    const id = new URLSearchParams(event.body || "").get("liberer");
    const avant = l.length; l = l.filter((r) => r.id !== id);
    if (l.length < avant) { await ecrire(event, l); msg = "Créneau libéré : il est de nouveau proposé aux clients."; }
  }
  const lignes = l.map((r) => `<tr><td><b>${esc(r.jour)}</b><br>${esc(r.creneau)}</td><td>${esc(r.nom)}<br><a href="tel:${esc(r.telephone)}">${esc(r.telephone)}</a><br>${esc(r.ville)} · ${esc(r.prix)}</td>
<td><form method="post"><input type="hidden" name="liberer" value="${esc(r.id)}"><button>Libérer</button></form></td></tr>`).join("");
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Créneaux réservés</title>
<style>body{font-family:system-ui,sans-serif;margin:16px;color:#1d232c;background:#faf8f4}h1{color:#16325f;font-size:1.3rem}table{width:100%;border-collapse:collapse;background:#fff}td{padding:10px;border-bottom:1px solid #e3ded5;vertical-align:top;font-size:15px}button{background:#e8601c;color:#fff;border:0;border-radius:8px;padding:10px 12px;font-weight:bold}.ok{background:#e6f4ea;padding:10px;border-radius:8px}</style></head>
<body><h1>Créneaux réservés en ligne</h1>${msg ? `<p class="ok">${msg}</p>` : ""}
<p>Ces créneaux ne sont plus proposés aux clients. Si un client n'a pas payé l'acompte, appuyez sur « Libérer ».</p>
${l.length ? `<table>${lignes}</table>` : "<p>Aucun créneau réservé pour le moment.</p>"}</body></html>`;
  return { statusCode: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }, body: html };
};
