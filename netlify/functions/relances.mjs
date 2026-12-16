// Toutes les 5 minutes : relance par e-mail les clients qui n'ont pas fini (20 minutes après). Voir netlify/lib/relances.js.
import lib from "../lib/relances.js";
export default async () => {
  const n = await lib.relancer();
  console.log("Relances envoyées :", n);
  return new Response("ok");
};
export const config = { schedule: "*/5 * * * *" };
