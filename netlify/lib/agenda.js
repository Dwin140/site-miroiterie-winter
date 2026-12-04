// Agenda de Dwinter (demande du 03/12/2026) : chaque rendez-vous payé arrive dans le Calendrier de son iPhone, avec rappels.
// 1) Calendrier « abonné » : lien webcal secret (jeton tiré de ADMIN_CLE), affiché sur la page privée, mis à jour tout seul.
// 2) Fichier .ics joint à l'e-mail « Acompte reçu » : un appui → « Ajouter au calendrier » tout de suite.
const crypto = require("crypto");
const { URGENCE, bloques, nbJours, decaler } = require("./creneaux");
const MOIS = ["janv", "févr", "mars", "avr", "mai", "juin", "juil", "août", "sept", "oct", "nov", "déc"];
const jeton = () => crypto.createHash("sha256").update("agenda|" + (process.env.ADMIN_CLE || "").trim()).digest("hex").slice(0, 32);
const p2 = (n) => String(n).padStart(2, "0");
// Heure de Paris (le Calendrier de l'iPhone affiche l'heure telle quelle).
const paris = (ms) => { const f = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms));
  const g = (t) => +f.find((x) => x.type === t).value; return [g("year"), g("month"), g("day"), g("hour"), g("minute")]; };
const fmt = ([a, m, j, h, mi]) => `${a}${p2(m)}${p2(j)}T${p2(h)}${p2(mi)}00`;
// « jeu. 3 déc. 2026 » + « 8h – 10h » → début et fin. Urgence : à partir de l'heure du paiement, pendant 2 h.
function horaires(r) {
  if (URGENCE.test(r.creneau || "")) {
    const t = Date.parse((r.paiement && r.paiement.date) || "") || r.ajoute || Date.now();
    const d = paris(t), f = paris(t + 2 * 36e5); return [fmt(d), fmt(f)];
  }
  const m = String(r.jour || "").match(/(\d{1,2})\s+([a-zéû]+)\.?\s+(\d{4})/i), h = String(r.creneau || "").match(/(\d{1,2})h\D+(\d{1,2})h/);
  const b = bloques(r), f = b.length > 1 && String(b[b.length - 1]).match(/(\d{1,2})h\D+(\d{1,2})h/);
  if (!m || !h) return null;
  const mois = MOIS.findIndex((x) => m[2].toLowerCase().startsWith(x.slice(0, 3))) + 1;
  if (!mois) return null;
  const nj = nbJours(r), fin = nj > 1 && String(decaler(r.jour, nj - 1) || "").match(/(\d{1,2})\s+([a-zéû]+)\.?\s+(\d{4})/i);
  if (fin) { const mf = MOIS.findIndex((x) => fin[2].toLowerCase().startsWith(x.slice(0, 3))) + 1; return [fmt([+m[3], mois, +m[1], +h[1], 0]), fmt([+fin[3], mf, +fin[1], 20, 0])]; } // volets sur plusieurs jours
  return [fmt([+m[3], mois, +m[1], +h[1], 0]), fmt([+m[3], mois, +m[1], +(f || h)[2], 0])]; // chantier long : jusqu'à la fin du dernier créneau bloqué
}
const txt = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const plier = (l) => { const o = []; while (Buffer.byteLength(l) > 74) { let n = 74; while (Buffer.byteLength(l.slice(0, n)) > 74) n--; o.push(l.slice(0, n)); l = " " + l.slice(n); } o.push(l); return o.join("\r\n"); };
function evenement(r) {
  const h = horaires(r); if (!h) return "";
  const m = Number(r.paiement && r.paiement.montant);
  const desc = [`Client : ${r.nom || ""}`, `Téléphone : ${r.telephone || ""}`, `Adresse : ${r.adresse || r.ville || ""}`, `Prix annoncé : ${r.prix || ""}`,
    `Acompte : ${m ? m + " € payé en ligne" : "payé"}`, `Référence : ${r.ref || r.id}`].join("\n");
  return ["BEGIN:VEVENT", `UID:${r.id}@miroiterie-winter.fr`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART:${h[0]}`, `DTEND:${h[1]}`, `SUMMARY:${txt((r.test ? "[TEST] " : "") + (r.type === "volet" ? "Volets · " : "Vitre · ") + (r.nom || "client") + (r.ville ? " · " + r.ville : ""))}`,
    `LOCATION:${txt(r.adresse || r.ville)}`, `DESCRIPTION:${txt(desc)}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Rendez-vous demain", "TRIGGER:-P1D", "END:VALARM",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Rendez-vous dans 1 heure", "TRIGGER:-PT1H", "END:VALARM", "END:VEVENT"].map(plier).join("\r\n");
}
function calendrier(liste, methode) {
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Miroiterie Winter//Reservations//FR", "CALSCALE:GREGORIAN", ...(methode ? ["METHOD:" + methode] : []),
    "X-WR-CALNAME:Réservations Miroiterie Winter", "X-WR-TIMEZONE:Europe/Paris", "REFRESH-INTERVAL;VALUE=DURATION:PT15M", "X-PUBLISHED-TTL:PT15M",
    ...liste.map(evenement).filter(Boolean), "END:VCALENDAR"].join("\r\n") + "\r\n";
}
module.exports = { jeton, calendrier, horaires };
