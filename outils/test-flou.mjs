// Vérifie les règles des pages en préparation floutées (worker.js, pub.site.preparation) et le bloc boutique. Lancé par le contrôle : node outils/test-flou.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bandeauHtml, flou, estFloue, equivalents, planFiltre, reglages, carteFlou, JAMAIS_FLOU, rubriqueDe, vue } from "../worker.js";
import { blocEquipe, EQUIPE } from "../equipe.js";

// Clé « preparation » absente (base jamais jointe ou pas encore à jour) : Tarifs et Boutique, FR et EN.
const S = flou(null);
for (const c of ["/tarifs.html", "/en/pricing.html", "/boutique/hoodie-arch/", "/en/shop/"]) assert.ok(estFloue(S, [c]), c);
assert.ok(!estFloue(S, ["/"]) && !estFloue(S, ["/panier.html"]) && estFloue(flou({ actif: false }), ["/tarifs.html"]));
// La carte s'écrit aussi sur le repli (textes par défaut, FR et EN).
assert.ok(carteFlou(S, "/tarifs.html").includes("En préparation") && carteFlou(S, "/en/pricing.html").includes('href="/signup.html"'));
// Liste vide : rien de flouté.
assert.ok(!estFloue(flou({ preparation: { pages: [] } }), ["/tarifs.html"]));
// « * » : tout, sauf les pages exigées lisibles.
const T = flou({ preparation: { pages: ["*"], exclues: ["/guides/"] } });
for (const c of ["/", "/application/", "/en/pricing.html"]) assert.ok(estFloue(T, [c]), c);
for (const c of JAMAIS_FLOU.concat(["/guides/arbitre.html"])) assert.ok(!estFloue(T, [c]), c);
// Jamais floutées même si listées.
assert.ok(!estFloue(flou({ preparation: { pages: ["/cgv.html", "/mon-compte.html"] } }), ["/cgv.html"]));
// Préfixes de chemin, et une page suit son équivalent dans l'autre langue (hreflang).
const P = flou({ preparation: { pages: ["/tarifs"] } });
assert.ok(estFloue(P, ["/tarifs.html"]));
const eq = equivalents('<link rel="alternate" hreflang="fr" href="https://www.referee-tracker.fr/tarifs.html"><link rel="alternate" hreflang="x-default" href="https://www.referee-tracker.fr/">');
assert.deepEqual(eq, ["/tarifs.html"]);
assert.ok(estFloue(P, ["/en/pricing.html"].concat(eq)));
// Textes : lien de bouton hors du site refusé, versions EN gardées, repli EN sur le FR.
const L = flou({ preparation: { pages: [], titre: "FR", titre_en: "EN", message: "Msg", bouton_texte: "Go", bouton_lien: "https://ailleurs.example/" } });
assert.equal(L.fr.bouton.lien, ""); assert.equal(L.en.titre, "EN"); assert.equal(L.en.message, "Msg"); assert.equal(L.en.bouton.texte, "Go");
// Plan du site : le bloc d'une page floutée disparaît.
const xml = '<urlset><url><loc>https://www.referee-tracker.fr/tarifs.html</loc></url><url><loc>https://www.referee-tracker.fr/en/pricing.html</loc><xhtml:link hreflang="fr" href="https://www.referee-tracker.fr/tarifs.html"/></url><url><loc>https://www.referee-tracker.fr/</loc></url></urlset>';
assert.equal((planFiltre(xml, P).match(/<url>/g) || []).length, 1);
// Base en panne après une première réponse : on garde le dernier état connu.
const vraiNow = Date.now; let t = 1e12; Date.now = () => t;
globalThis.fetch = async () => new Response(JSON.stringify({ preparation: { pages: ["/guides/"] } }));
assert.deepEqual((await reglages()).preparation.pages, ["/guides/"]);
t += 61000; globalThis.fetch = async () => { throw new Error("panne"); };
assert.deepEqual((await reglages()).preparation.pages, ["/guides/"]);
Date.now = vraiNow;
// Bandeau du site : dates comprises, heure de Paris ; disparaît seul après le dernier jour ; date illisible = rien.
const promo = { actif: true, texte: "Black Friday : <b>-20 %</b>", texte_en: "Black Friday: 20% off", lien: "/boutique/", ton: "promo", debut: "2027-11-26", fin: "2027-11-30" };
const le = (iso, en = false, x = {}) => bandeauHtml({ ...promo, ...x }, en, new Date(iso));
assert.equal(le("2027-11-25T22:59:00Z"), ""); assert.ok(le("2027-11-25T23:01:00Z"));
assert.ok(le("2027-11-30T22:59:00Z").includes("jusqu'au 30 novembre")); assert.equal(le("2027-11-30T23:01:00Z"), "");
assert.ok(le("2027-11-27T12:00:00Z").includes("&lt;b&gt;") && le("2027-11-27T12:00:00Z", true).includes("20% off") && le("2027-11-27T12:00:00Z", true).includes("until 30 November"));
assert.ok(le("2027-11-27T12:00:00Z", false, { fin: "2027-12-01" }).includes("1er décembre"));
assert.equal(le("2027-11-27T12:00:00Z", false, { fin: "30/11/2027" }), ""); assert.equal(le("2027-11-27T12:00:00Z", false, { actif: false }), "");
assert.ok(!le("2027-11-27T12:00:00Z", false, { lien: "https://ailleurs.example/" }).includes("ailleurs"));
assert.ok(bandeauHtml({ actif: true, texte: "Sans date", ton: "info" }).includes("Sans date"));   // réglage actuel de l'admin : inchangé
// Bloc boutique : boutique fermée = liens vers la collection et « Ouvre bientôt » ; ouverte = pages produits ; sans catalogue = lien seul.
const fiche = (id) => ({ id, nom: [id, id], prix: 2500, couleurs: [{ k: "navy" }], images: { navy: { A: [["/img/boutique/v/" + id + ".jpg", "Face", "Front"]] } } });
const B = { fiches: EQUIPE.map(fiche), vente: { actif: false } };
const ferme = blocEquipe(B, false);
assert.ok(ferme.includes("Ouvre bientôt") && !ferme.includes('href="/boutique/hoodie-arch/"') && (ferme.match(/equipe-a"/g) || []).length === 3);
assert.ok(blocEquipe({ ...B, vente: { actif: true } }, true).includes('href="/en/shop/polo-arrival/"'));
assert.ok(!blocEquipe(null, false).includes("equipe-a\"") && blocEquipe(null, false).includes('href="/boutique/"'));
// Mon compte (compte-espace.js) lit les droits du serveur tels quels : « REF CLIPS seul » payé = REF CLIPS inclus (audit, trou 4).
const src = readFileSync(new URL("../compte-espace.js", import.meta.url), "utf8");
const droitsDe = new Function(/function droitsDe\(A\) \{[\s\S]*?\n  \}/.exec(src)[0] + "; return droitsDe;")();
assert.deepEqual(droitsDe({ pack: "lecture_seule", clips: true, formule: "clips" }), { arbitre: 2, otm: 2, clips: 1 });
assert.deepEqual(droitsDe({ pack: "pro", clips: false }), { arbitre: 1, otm: 1, clips: 0 });
assert.deepEqual(droitsDe({ pack: "essentiel", clips: true, option_clips: true }), { arbitre: 1, otm: 1, clips: 1 });
assert.deepEqual(droitsDe({ pack: "decouverte", clips: false }), { arbitre: 3, otm: 3, clips: 0 });
// Changer de formule (compte.js, effet) : mêmes règles que l'action « changer » de la fonction paiement.
const cpt = readFileSync(new URL("../compte.js", import.meta.url), "utf8"), prend = (re) => re.exec(cpt)[0];
const effet = new Function(prend(/var PRIX = .*/) + prend(/function avecOption.*/) + "\n" + prend(/function prixDe.*/) + "\n" + prend(/function effet\([\s\S]*?\n  \}/) + "; return effet;")();
const c = (f, clips = false, sout = 0) => ({ f, clips, sout });
assert.ok(effet(c("pro"), c("elite"), false).montee && effet(c("pro"), c("elite"), false).prix === 6.99);
assert.equal(effet(c("pro"), c("elite"), true).hausse, 16);
assert.ok(effet(c("elite"), c("pro"), false).plusTard && effet(c("elite"), c("pro"), false).hausse === 0);
assert.ok(effet(c("clips"), c("pro"), false).plusTard, "REF CLIPS déjà payé n'est pas retiré en cours de saison");
for (const saison of [false, true]) {
  const d = effet(c("clips"), c("pro"), saison);
  assert.ok(d.perdClips && !d.montee && d.hausse === 0, "différé, rien à payer");
  assert.ok(effet(c("clips"), c("pro", true), saison).montee && effet(c("essentiel", true), c("elite"), saison).montee);
}
assert.ok(!effet(c("elite"), c("essentiel"), false).perdClips);   // garder l'option n'y changerait rien : message général
assert.equal(effet(c("pro", false, 3), c("pro"), false).prix, 4.99);   // Soutien baissé au mois : tout de suite
assert.ok(effet(c("pro", false, 3), c("pro"), true).deja);             // à la saison : déjà payé
// Boutique fermée : seul un compte que le serveur dit testeur voit l'achat ; dans tous les autres cas, la réponse publique est gardée.
{
  const f = /function ouverturePour\([\s\S]*?\n  \}/.exec(readFileSync(new URL("../boutique.js", import.meta.url), "utf8"))[0];
  const ferme = { actif: false }, ok = { access_token: "a.b.c", expires_at: Date.now() / 1000 + 3600 };
  const essai = async (d, session, rep) => { let n = 0; const r = await new Function("sessionLue", "appel", f + "; return ouverturePour;")(() => session, async (c, jt, deja) => { n++; assert.ok(c.action === "ouverture" && jt === "a.b.c" && deja === true); return rep; })(d); return [r, n]; };
  assert.deepEqual(await essai(ferme, ok, { ok: true, vente: { actif: true, livraison: 1 } }), [{ actif: true, livraison: 1, testeur: true }, 1]);
  for (const rep of [{ ok: true, vente: ferme }, { ok: false, error: "ACTION" }, { ok: false, error: "MFA_REQUIRED" }, { ok: false, error: "RESEAU" }, { statusHttp: 500 }]) assert.deepEqual(await essai(ferme, ok, rep), [ferme, 1]);
  assert.deepEqual(await essai(ferme, null, null), [ferme, 0]);
  assert.deepEqual(await essai(ferme, { ...ok, expires_at: 1 }, null), [ferme, 0]);
  assert.deepEqual(await essai({ actif: true }, ok, null), [{ actif: true }, 0]);   // boutique ouverte : appel inutile
}
// Rétractation : une hausse annulée ne doit jamais annoncer la fin de l'accès ; formule d'avant inconnue = rien inventé.
for (const i of [0, 1]) {
  const T = Object.fromEntries([...cpt.matchAll(/\b(retr[A-Z]\w*): "((?:[^"\\]|\\.)*)"/g)].filter((_, n, l) => i ? n >= l.length / 2 : n < l.length / 2).map((m) => [m[1], m[2]]));
  T.rSoutien = i ? "Soutien" : "Support";
  const bilan = new Function("T", "eur", prend(/function bilanRetr\([\s\S]*?\n  \}/) + "; return bilanRetr;")(T, (x) => x + "€");
  assert.equal(bilan({ rembourse: 39.43 }), T.retrFait + " " + T.retrRendu.replace("{p}", "39.43€"));
  const tout = bilan({ rembourse: 39.43, a_la_main: 39.43 }), partie = bilan({ effet: "hausse_annulee", formule: "Pro", rembourse: 3.24, a_la_main: 2.24 });
  assert.ok(/39\.43€/.test(tout) && /14/.test(tout) && !/5 (à|to) 10/.test(tout), "tout à la main : jamais « 5 à 10 jours »");
  assert.ok(partie.includes("3.24€") && partie.includes("2.24€") && /14/.test(partie) && /5 (à|to) 10/.test(partie) && !/[{}]/.test(tout + partie), partie);
  const h = { effet: "hausse_annulee", formule: "Pro", complement: true };
  assert.ok(bilan({ ...h, rembourse: 1 }).endsWith(T.retrRendu.replace("{p}", "1€") + " " + T.retrCompl));
  assert.ok(bilan({ ...h, rembourse: 0 }).endsWith(T.retrCalcul), "complément à calculer : jamais « rien à rembourser »");
  assert.equal(bilan({ rembourse: 0 }), T.retrRien);
  assert.equal(bilan({ effet: "hausse_annulee", formule: "Pro + Soutien", rembourse: 19.69 }), [T.retrHausse, T.retrAvant.replace("{f}", "Pro + " + T.rSoutien), T.retrRendu.replace("{p}", "19.69€")].join(" "));
  assert.equal(bilan({ effet: "hausse_annulee", formule: null, rembourse: 0 }), [T.retrHausse, T.retrMain, T.retrZero].join(" "));
}
console.log("Bandeau du site, pages en préparation, bloc boutique et droits de Mon compte : OK");

// 02/01/2027 — bandeau par rubrique et fréquentation.
assert.equal(rubriqueDe("/"), "accueil"); assert.equal(rubriqueDe("/en/"), "accueil"); assert.equal(rubriqueDe("/en/shop/hoodie-arch/"), "boutique");
assert.equal(rubriqueDe("/tarifs.html"), "tarifs"); assert.equal(rubriqueDe("/en/cart.html"), "tarifs"); assert.equal(rubriqueDe("/guides/x.html"), "guides"); assert.equal(rubriqueDe("/cgv.html"), "autres");
const bP = { actif: true, texte: "Black Friday", ton: "promo", pages: ["boutique", "tarifs"] };
assert.ok(bandeauHtml(bP, false, new Date(), "/boutique/").includes("Black Friday"));
assert.equal(bandeauHtml(bP, false, new Date(), "/guides/"), "");
assert.ok(bandeauHtml({ ...bP, pages: [] }, false, new Date(), "/guides/").includes("Black Friday"));   // aucune rubrique cochée : tout le site
const rq = (url, h, m = "GET") => ({ method: m, headers: new Headers(h) });
const uV = new URL("https://www.referee-tracker.fr/en/shop/?code=SECRET");
assert.deepEqual(vue(rq(uV, { "User-Agent": "Mozilla/5.0 (iPhone) Mobile", Referer: "https://www.google.com/search?q=x" }), uV), { p_chemin: "/en/shop/", p_source: "google.com", p_appareil: "telephone", p_langue: "en" });
assert.equal(vue(rq(uV, { "User-Agent": "Mozilla/5.0 (Macintosh)", Referer: "https://www.referee-tracker.fr/" }), uV).p_source, "interne");
assert.equal(vue(rq(uV, { "User-Agent": "Mozilla/5.0 (Macintosh)" }), uV).p_source, "direct");
assert.equal(vue(rq(uV, { "User-Agent": "Googlebot/2.1" }), uV), null);   // robots non comptés
assert.equal(vue(rq(uV, { "User-Agent": "Mozilla/5.0" }, "POST"), uV), null);
