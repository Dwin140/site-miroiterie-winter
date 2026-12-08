// Page privée de Dwinter : les demandes de réservation en ligne.
// « Payé » = l'acompte est reçu : le créneau disparaît pour les autres clients. « Libérer » = le créneau redevient libre.
// « Supprimer » = retirer une demande (client qui ne paie pas). Adresse : /.netlify/functions/admin-creneaux?cle=XXX
// (XXX = variable ADMIN_CLE dans Netlify).
const { lire, ecrire, URGENCE, bloques, nbJours } = require("../lib/creneaux");
const { jetonTest, modeTest, appel, codeMarchand, cle, nomCle, diagnostic } = require("../lib/sumup");
// Vérifie que la clé SumUp marche (sinon le client est envoyé vers l'ancien lien fixe à 170 € et le créneau ne se bloque pas tout seul).
async function etatSumup() {
  if (!cle()) { const d = diagnostic();
    return '<b class="err">clé SUMUP_API_KEY absente</b>' + (d.length ? ` · variables trouvées : ${d.map((v) => `« ${esc(v.nom)} » (${v.longueur} caractères)`).join(", ")}` : " · aucune variable « SumUp » n'arrive jusqu'au site (scope « Functions » non coché, ou pas de nouveau déploiement depuis l'ajout)"); }
  const faute = nomCle() !== "SUMUP_API_KEY" ? ` · nom de la variable : « ${esc(nomCle())} » (accepté, mais le bon nom est SUMUP_API_KEY)` : "";
  try { const c = await codeMarchand(); return c ? `<b class="paye">OK</b> (compte ${esc(c)})${faute}` : '<b class="err">code marchand introuvable</b>' + faute; }
  catch (e) { return `<b class="err">erreur</b> ${esc(e.message.slice(0, 160))}`; }
}
const { jeton } = require("../lib/agenda");
const page = (corps, code) => ({ statusCode: code || 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  body: `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Réservations en ligne</title>
<style>body{font-family:system-ui,sans-serif;margin:16px;color:#1d232c;background:#faf8f4}h1{color:#16325f;font-size:1.3rem}button{color:#fff;border:0;border-radius:8px;padding:12px;font-weight:bold;width:100%;font-size:16px}.err{color:#b3261e;font-weight:bold}</style></head><body><h1>Réservations en ligne</h1>${corps}</body></html>` });
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
exports.handler = async (event) => {
  const cle = ((event.queryStringParameters || {}).cle || "").trim();
  const attendu = (process.env.ADMIN_CLE || "").trim();
  if (!attendu) return page("<p>La variable ADMIN_CLE n'est pas encore active sur le site. Vérifiez qu'elle existe dans Netlify (portée « Functions »), puis relancez un déploiement.</p>", 403);
  if (cle !== attendu) return page(`${cle ? '<p class="err">Mot de passe incorrect. Attention aux majuscules.</p>' : ""}
<form method="get"><label>Mot de passe<br><input name="cle" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" style="font-size:18px;padding:10px;width:100%;box-sizing:border-box;margin:6px 0 12px"></label><button style="background:#e8601c">Entrer</button></form>`, cle ? 403 : 200);
  let l = await lire(event), msg = "", cookie = null, test = modeTest(event);
  if (event.httpMethod === "POST") {
    const q = new URLSearchParams(event.body || ""), id = q.get("id"), action = q.get("action");
    // Mode test à 1 € : un cookie secret sur CE téléphone seulement (24 h). Les clients paient la moitié du prix.
    if (action === "test-on") { cookie = [`mw_test=${jetonTest()}; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=Lax`, "mw_test_vue=1; Path=/; Max-Age=86400; Secure; SameSite=Lax"]; test = true; msg = "Mode test activé sur ce téléphone pour 24 h : l'acompte sera de 1 €."; }
    if (action === "test-off") { cookie = ["mw_test=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax", "mw_test_vue=; Path=/; Max-Age=0; Secure; SameSite=Lax"]; test = false; msg = "Mode test désactivé : l'acompte est de nouveau 170 €."; }
    const r = l.find((x) => x.id === id);
    if (r && action === "paye") { r.paye = true; msg = "C'est noté : ce créneau n'est plus proposé aux clients."; }
    if (r && action === "liberer") { r.paye = false; msg = "Créneau libéré : il est de nouveau proposé aux clients."; }
    if (r && action === "supprimer") { l = l.filter((x) => x.id !== id); msg = "Demande supprimée."; }
    if (r) await ecrire(event, l);
  }
  const bouton = (r, action, texte, couleur) => `<form method="post"><input type="hidden" name="id" value="${esc(r.id)}"><input type="hidden" name="action" value="${action}"><button style="background:${couleur}">${texte}</button></form>`;
  const lignes = l.slice().reverse().map((r) => `<tr><td><b>${esc(r.jour)}</b><br>${esc(r.creneau)}${nbJours(r) > 1 ? `<br><small>${nbJours(r)} jours bloqués</small>` : bloques(r).length > 2 ? "<br><small>Journée entière bloquée</small>" : bloques(r).length > 1 ? `<br><small>+ ${esc(bloques(r)[1])} bloqué (demi-journée)</small>` : ""}<br>${r.paye ? `<span class="paye">✓ Payé${r.payeAuto ? " en ligne" : ""}, créneau pris</span>` : URGENCE.test(r.creneau) ? '<span class="att">Urgence</span>' : '<span class="att">En attente de paiement</span>'}</td>
<td>${r.test ? '<span class="att">TEST 1 €</span><br>' : ""}${r.type === "volet" ? `<b>Volets roulants (${esc(r.volets)})</b><br>` : ""}${esc(r.nom)}<br><a href="tel:${esc(r.telephone)}">${esc(r.telephone)}</a><br>${esc(r.ville)} · ${esc(r.prix)}</td>
<td class="act">${r.paye ? bouton(r, "liberer", "Libérer", "#16325f") : bouton(r, "paye", "Payé ✓", "#1f8a4c")}${bouton(r, "supprimer", "Supprimer", "#9aa1ab")}</td></tr>`).join("");
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Réservations en ligne</title>
<style>body{font-family:system-ui,sans-serif;margin:16px;color:#1d232c;background:#faf8f4}h1{color:#16325f;font-size:1.3rem}table{width:100%;border-collapse:collapse;background:#fff}td{padding:10px 6px;border-bottom:1px solid #e3ded5;vertical-align:top;font-size:15px}.act form{margin:0 0 6px}button{color:#fff;border:0;border-radius:8px;padding:10px 12px;font-weight:bold;width:100%}.ok{background:#e6f4ea;padding:10px;border-radius:8px}.paye{color:#1f8a4c;font-weight:bold}.att{color:#e8601c;font-weight:bold}.err{color:#b3261e}.test{margin-top:28px;padding:14px;border:2px dashed #e8601c;border-radius:10px;background:#fff}.btn-agenda{display:block;text-align:center;background:#1f8a4c;color:#fff;border-radius:8px;padding:12px;font-weight:bold;text-decoration:none}.test h2{font-size:1.1rem;color:#16325f;margin:0 0 6px}</style></head>
<body><h1>Réservations en ligne</h1>${msg ? `<p class="ok">${msg}</p>` : ""}
<p>Quand un client paie l'acompte en ligne, son créneau est bloqué tout seul. « Payé ✓ » sert seulement s'il a payé autrement (espèces, virement, lien SumUp envoyé à la main).</p>
${l.length ? `<table>${lignes}</table>` : "<p>Aucune demande pour le moment.</p>"}
<div class="test"><h2>Paiement en ligne</h2><p>Connexion SumUp : ${await etatSumup()}</p><p>Si ce n'est pas « OK », les acomptes ne peuvent pas être payés en ligne (sauf ceux de 170 €, par l'ancien lien) : le client voit votre numéro pour vous appeler.</p></div>
<div class="test"><h2>Mon agenda iPhone</h2><p>Les rendez-vous payés arrivent tout seuls dans le Calendrier, avec un rappel la veille et 1 h avant. À faire une seule fois, sur l'iPhone :</p>
<a class="btn-agenda" href="webcal://${esc((event.headers && event.headers.host) || "miroiterie-winter.fr")}/.netlify/functions/agenda?jeton=${jeton()}">📅 Ajouter à mon agenda iPhone</a></div>
<div class="test"><h2>Mode test à 1 €</h2>${test
  ? `<p><b>Activé sur ce téléphone.</b> Vous paierez 1 € au lieu de l'acompte normal. Les clients, eux, paient l'acompte normal (la moitié du prix).</p>
<p><b>Important :</b> faites la réservation dans le même navigateur que cette page (ouvrez-la avec le bouton ci-dessous). Un bandeau « MODE TEST » doit apparaître en haut de la réservation.</p>
<p><a class="btn-agenda" style="background:#e8601c;margin-bottom:10px" href="/reservation-vitre/">Faire une réservation test</a></p>
<p>Connexion SumUp : ${await etatSumup()}</p><form method="post"><input type="hidden" name="action" value="test-off"><button style="background:#16325f">Désactiver le mode test</button></form>`
  : `<p>Pour essayer tout le parcours (paiement, e-mails, créneau bloqué) en payant seulement 1 €. Ne marche que sur ce téléphone, pendant 24 h.</p><form method="post"><input type="hidden" name="action" value="test-on"><button style="background:#e8601c">Activer le mode test à 1 €</button></form>`}</div></body></html>`;
  const headers = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" };
  return { statusCode: 200, headers, ...(cookie ? { multiValueHeaders: { "set-cookie": cookie } } : {}), body: html };
};
