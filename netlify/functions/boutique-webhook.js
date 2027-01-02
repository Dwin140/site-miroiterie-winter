// SumUp prévient ici quand une commande de la boutique change d'état. On revérifie auprès de SumUp qu'elle est bien PAYÉE,
// puis e-mail de confirmation au client et commande complète à Dwinter.
const { appel, cle } = require("../lib/sumup");
const { lire, ecrire, eur } = require("../lib/boutique");
const { brevo, esc, cadre, tableau } = require("../lib/mail");
const ok = { statusCode: 200, body: "" };
exports.handler = async (event) => {
  let id = null; try { id = JSON.parse(event.body || "{}").id; } catch (e) {}
  if (!id || !cle()) return ok;
  try {
    const p = await appel("/checkouts/" + encodeURIComponent(id));
    if (!p || p.status !== "PAID") return ok;
    const c = await lire(event, String(p.checkout_reference || ""));
    if (!c || c.paye) return ok; // inconnue ou déjà traitée
    if (Number(p.amount) + 0.001 < c.montant || p.currency !== "EUR") { console.log("Boutique : montant inattendu", c.ref, p.amount); return ok; }
    c.paye = true; c.paiement = { id: p.id, montant: p.amount, date: new Date().toISOString() };
    await ecrire(event, c);
    const t = c.test ? "[TEST] " : "", k = c.client, prenom = k.nom.split(/\s+/)[0];
    const pieces = c.lignes.map((l) => [`${l.q} × ${l.nom}`, `${l.taille}, ${l.detail} : ${eur(l.prix)}`]);
    const sommes = [["Livraison", eur(c.livraison)], ["Total", eur(c.total) + " (TVA non applicable, art. 293 B du CGI)"]];
    const adresse = [["Adresse", `${k.adresse}, ${k.cp} ${k.ville}`], ["Accès", k.acces]].filter((l) => l[1]);
    const clair = (l) => l.map(([a, b]) => `${a} : ${b}`).join("\n");
    await brevo(k.email, k.nom, `${t}Commande ${c.ref} confirmée · Le Monde du Verre`,
      cadre("Le Monde du Verre", `Merci ${esc(prenom)}, votre commande est payée.`, `<p>Commande <b>${c.ref}</b>. Nous vous appelons pour fixer le jour de livraison.</p>${tableau([...pieces, ...sommes, ...adresse])}<p><a href="https://miroiterie-winter.fr/boutique/cgv/">Conditions de vente</a>. Une mesure à corriger ? Appelez-nous tout de suite, avant la découpe.</p>`),
      `Merci ${prenom}, votre commande ${c.ref} est payée.\n\n${clair([...pieces, ...sommes, ...adresse])}\n\nConditions de vente : https://miroiterie-winter.fr/boutique/cgv/`);
    await brevo("miroiterie.winter@gmail.com", "Miroiterie Winter", `${t}Boutique : commande payée, ${k.nom}, ${eur(c.total)}`,
      cadre("Boutique", "Une commande vient d'être payée en ligne.", `${tableau([["Référence", c.ref], ["Client", k.nom], ["Téléphone", k.tel], ["E-mail", k.email], ...adresse, ...sommes, ["Poids", c.kg + " kg"]])}<p><b>Pièces à commander</b></p>${tableau(pieces)}`),
      `Commande ${c.ref}\n${k.nom}, ${k.tel}\n${clair([...adresse, ...sommes])}\n\nPièces à commander :\n${clair(pieces)}`);
  } catch (e) { console.log("Boutique, webhook :", e.message); return { statusCode: 500, body: "" }; }
  return ok;
};
