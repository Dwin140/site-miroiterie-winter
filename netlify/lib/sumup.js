// Petit client de l'API SumUp (paiement en ligne de l'acompte). Clé secrète dans la variable Netlify SUMUP_API_KEY.
const API = "https://api.sumup.com/v0.1";
const ACOMPTE = 170;
// Acompte selon le prix (demande de Dwinter du 03/12/2026, pour ne pas avancer l'argent des verres sur les gros chantiers) :
// jusqu'à 500 € → 170 € (ou le prix s'il est plus bas) ; au-dessus → la moitié du prix, arrondie aux 5 € supérieurs.
const SEUIL_MOITIE = 500;
const acompteDe = (prix) => { prix = Number(prix) || 0; if (!prix) return ACOMPTE; return prix <= SEUIL_MOITIE ? Math.min(prix, ACOMPTE) : Math.ceil(prix / 2 / 5) * 5; };
const LIEN_SECOURS = "https://pay.sumup.com/p/s/XDQAHTFFK4"; // lien fixe, utilisé si l'API ne répond pas
async function appel(chemin, options = {}) {
  const r = await fetch(API + chemin, { ...options, headers: { authorization: "Bearer " + process.env.SUMUP_API_KEY, "content-type": "application/json", ...(options.headers || {}) } });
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
module.exports = { appel, codeMarchand, ACOMPTE, acompteDe, LIEN_SECOURS, MONTANT_TEST, jetonTest, modeTest };
