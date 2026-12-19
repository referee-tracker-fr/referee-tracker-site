// Vérifie les règles des pages « en préparation » de worker.js (D30). Lancé par le contrôle automatique : node outils/test-preparation.mjs
import assert from "node:assert/strict";
import { preparation, enPreparation, equivalents, planFiltre, reglages } from "../worker.js";

// Réglage absent (base pas encore à jour, ou jamais jointe) : liste de secours, tarifs et boutique.
const S = preparation(null);
assert.ok(enPreparation(S, ["/tarifs.html"]) && enPreparation(S, ["/boutique/sweat/"]) && !enPreparation(S, ["/"]));
assert.ok(enPreparation(preparation({ actif: false }), ["/tarifs.html"]));
// Liste vide : rien de flouté.
assert.ok(!enPreparation(preparation({ preparation: { pages: [] } }), ["/tarifs.html"]));
// « * » : tout sauf les exclusions par défaut et celles de l'admin.
const T = preparation({ preparation: { pages: ["*"], exclues: ["/guides/"] } });
for (const c of ["/", "/cgv.html", "/en/pricing.html"]) assert.ok(enPreparation(T, [c]), c);
for (const c of ["/mon-compte.html", "/en/my-account.html", "/aide.html", "/inscription.html", "/guides/arbitre.html"]) assert.ok(!enPreparation(T, [c]), c);
// Une page et son équivalent anglais vont ensemble (liens hreflang de la page).
const P = preparation({ preparation: { pages: ["/tarifs.html"] } });
const eq = equivalents('<link rel="alternate" hreflang="fr" href="https://www.referee-tracker.fr/tarifs.html"><link rel="alternate" hreflang="x-default" href="https://www.referee-tracker.fr/">');
assert.deepEqual(eq, ["/tarifs.html"]);
assert.ok(enPreparation(P, ["/en/pricing.html"].concat(eq)));
// Lien de bouton hors du site refusé.
assert.equal(preparation({ preparation: { pages: [], bouton_lien: "https://ailleurs.example/" } }).bouton_lien, "");
// Plan du site : le bloc de la page en préparation disparaît, les autres restent.
const xml = '<urlset><url><loc>https://www.referee-tracker.fr/tarifs.html</loc></url><url><loc>https://www.referee-tracker.fr/en/pricing.html</loc><xhtml:link hreflang="fr" href="https://www.referee-tracker.fr/tarifs.html"/></url><url><loc>https://www.referee-tracker.fr/</loc></url></urlset>';
assert.equal((planFiltre(xml, P).match(/<url>/g) || []).length, 1);
// Base en panne après une première réponse : on garde le dernier état connu.
const vraiNow = Date.now; let t = 1e12; Date.now = () => t;
globalThis.fetch = async () => new Response(JSON.stringify({ preparation: { pages: ["/cgv.html"] } }));
assert.deepEqual((await reglages()).preparation.pages, ["/cgv.html"]);
t += 61000; globalThis.fetch = async () => { throw new Error("panne"); };
assert.deepEqual((await reglages()).preparation.pages, ["/cgv.html"]);
Date.now = vraiNow;
console.log("Pages en préparation : OK");
