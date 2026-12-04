// Petit client de l'API SumUp (paiement en ligne de l'acompte). Clé secrète dans la variable Netlify SUMUP_API_KEY.
const API = "https://api.sumup.com/v0.1";
// Clé SumUp : SUMUP_API_KEY, ou une variable au nom presque pareil (espace, minuscules, tiret…) pour ne pas bloquer sur une faute de frappe.
const nomCle = () => process.env.SUMUP_API_KEY ? "SUMUP_API_KEY" : Object.keys(process.env).find((k) => /^SUMUPAPI(KEY|CLE|CLEF)$/.test(k.replace(/[^a-z]/gi, "").toUpperCase()));
const cle = () => { const n = nomCle(); return n ? String(process.env[n] || "").trim().replace(/^Bearer\s+/i, "") : ""; };
// Diagnostic pour la page privée (jamais la valeur de la clé) : variables dont le nom contient « sumup ».
const diagnostic = () => Object.keys(process.env).filter((k) => /sum\s*up/i.test(k)).map((k) => ({ nom: k, longueur: String(process.env[k] || "").trim().length }));
const ACOMPTE = 170;
// Acompte selon le prix (demande de Dwinter du 03/12/2026, pour ne pas avancer l'argent des verres sur les gros chantiers) :
// Depuis le 04/12/2026 (demande de Dwinter) : TOUJOURS la moitié du prix, arrondie aux 5 € supérieurs. Prix inconnu → 170 €.
const acompteDe = (prix) => { prix = Number(prix) || 0; if (!prix) return ACOMPTE; return Math.ceil(prix / 2 / 5) * 5; };
const LIEN_SECOURS = "https://pay.sumup.com/p/s/XDQAHTFFK4"; // lien fixe, utilisé si l'API ne répond pas
async function appel(chemin, options = {}) {
  const r = await fetch(API + chemin, { ...options, headers: { authorization: "Bearer " + cle(), "content-type": "application/json", ...(options.headers || {}) } });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
  if (!r.ok) throw new Error("SumUp " + r.status + " " + t.slice(0, 300));
  return j;
}
async function codeMarchand() {
  if (process.env.SUMUP_MERCHANT_CODE) return process.env.SUMUP_MERCHANT_CODE.trim();
  const moi = await appel("/me");
  return (moi && (moi.merchant_profile && moi.merchant_profile.merchant_code)) || (moi && moi.merchant_code);
}
// Mode test à 1 € : seulement sur le téléphone de Dwinter, activé depuis sa page privée (cookie secret, 24 h).
const MONTANT_TEST = 1;
const jetonTest = () => require("crypto").createHash("sha256").update("test-1-euro|" + (process.env.ADMIN_CLE || "").trim()).digest("hex");
function modeTest(event) {
  if (!(process.env.ADMIN_CLE || "").trim()) return false;
  const c = (event.headers && (event.headers.cookie || event.headers.Cookie)) || "";
  return c.split(/;\s*/).some((x) => x === "mw_test=" + jetonTest());
}
module.exports = { cle, nomCle, diagnostic, appel, codeMarchand, ACOMPTE, acompteDe, LIEN_SECOURS, MONTANT_TEST, jetonTest, modeTest };
