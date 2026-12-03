// Page privée de Dwinter : les demandes de réservation en ligne.
// « Payé » = l'acompte est reçu : le créneau disparaît pour les autres clients. « Libérer » = le créneau redevient libre.
// « Supprimer » = retirer une demande (client qui ne paie pas). Adresse : /.netlify/functions/admin-creneaux?cle=XXX
// (XXX = variable ADMIN_CLE dans Netlify).
const { lire, ecrire, URGENCE } = require("../lib/creneaux");
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
exports.handler = async (event) => {
  const cle = (event.queryStringParameters || {}).cle || "";
  if (!process.env.ADMIN_CLE || cle !== process.env.ADMIN_CLE) return { statusCode: 403, body: "Accès refusé." };
  let l = await lire(event), msg = "";
  if (event.httpMethod === "POST") {
    const q = new URLSearchParams(event.body || ""), id = q.get("id"), action = q.get("action");
    const r = l.find((x) => x.id === id);
    if (r && action === "paye") { r.paye = true; msg = "C'est noté : ce créneau n'est plus proposé aux clients."; }
    if (r && action === "liberer") { r.paye = false; msg = "Créneau libéré : il est de nouveau proposé aux clients."; }
    if (r && action === "supprimer") { l = l.filter((x) => x.id !== id); msg = "Demande supprimée."; }
    if (r) await ecrire(event, l);
  }
  const bouton = (r, action, texte, couleur) => `<form method="post"><input type="hidden" name="id" value="${esc(r.id)}"><input type="hidden" name="action" value="${action}"><button style="background:${couleur}">${texte}</button></form>`;
  const lignes = l.slice().reverse().map((r) => `<tr><td><b>${esc(r.jour)}</b><br>${esc(r.creneau)}<br>${r.paye ? '<span class="paye">✓ Payé, créneau pris</span>' : URGENCE.test(r.creneau) ? '<span class="att">Urgence</span>' : '<span class="att">En attente de paiement</span>'}</td>
<td>${esc(r.nom)}<br><a href="tel:${esc(r.telephone)}">${esc(r.telephone)}</a><br>${esc(r.ville)} · ${esc(r.prix)}</td>
<td class="act">${r.paye ? bouton(r, "liberer", "Libérer", "#16325f") : bouton(r, "paye", "Payé ✓", "#1f8a4c")}${bouton(r, "supprimer", "Supprimer", "#9aa1ab")}</td></tr>`).join("");
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Réservations en ligne</title>
<style>body{font-family:system-ui,sans-serif;margin:16px;color:#1d232c;background:#faf8f4}h1{color:#16325f;font-size:1.3rem}table{width:100%;border-collapse:collapse;background:#fff}td{padding:10px 6px;border-bottom:1px solid #e3ded5;vertical-align:top;font-size:15px}.act form{margin:0 0 6px}button{color:#fff;border:0;border-radius:8px;padding:10px 12px;font-weight:bold;width:100%}.ok{background:#e6f4ea;padding:10px;border-radius:8px}.paye{color:#1f8a4c;font-weight:bold}.att{color:#e8601c;font-weight:bold}</style></head>
<body><h1>Réservations en ligne</h1>${msg ? `<p class="ok">${msg}</p>` : ""}
<p>Quand un client a payé l'acompte, appuyez sur « Payé ✓ » : son créneau n'est plus proposé aux autres clients.</p>
${l.length ? `<table>${lignes}</table>` : "<p>Aucune demande pour le moment.</p>"}</body></html>`;
  return { statusCode: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }, body: html };
};
