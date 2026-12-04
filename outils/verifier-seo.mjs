// Contrôle de référencement du site www.referee-tracker.fr, lancé à chaque PR (GitHub Actions) : node outils/verifier-seo.mjs
// Aucune dépendance. Échoue (code 1) si une page publique a :
//  - un titre absent ou de plus de 60 caractères, une description absente ou de plus de 155 caractères ;
//  - une adresse canonique absente ou différente de sa vraie adresse ;
//  - des liens de langue (hreflang) incomplets : sans elle-même, sans x-default, ou sans lien retour depuis l'autre langue ;
//  - zéro ou plusieurs titres principaux (h1) ;
//  - une absence du plan du site (ou un plan du site qui cite une page absente ou non publique) ;
//  - un lien interne cassé (fichier introuvable), une image de partage introuvable ;
//  - des données structurées (JSON-LD) illisibles.
// Page publique = page .html sans « noindex » (404.html exclue). Les règles sont dans regles() pour pouvoir les tester ailleurs.

export const SITE = "https://www.referee-tracker.fr";
const MAX_TITRE = 60, MAX_DESC = 155;
// Adresses servies par le Worker sans fichier (pages produits de la boutique, écrites à la volée).
const DYNAMIQUES = [/^\/boutique\/[a-z0-9-]+\/$/, /^\/en\/shop\/[a-z0-9-]+\/$/, /^\/boutique\/(produits|flux)[a-z0-9.-]*$/, /^\/en\/shop\/(produits|flux)[a-z0-9.-]*$/];

function decoder(s) {
  return String(s).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
const longueur = (s) => [...decoder(s).trim()].length;
function attr(balise, nom) { const m = new RegExp(`\\s${nom}\\s*=\\s*"([^"]*)"`, "i").exec(balise) || new RegExp(`\\s${nom}\\s*=\\s*'([^']*)'`, "i").exec(balise); return m ? m[1] : null; }
function balises(html, nom) { return html.match(new RegExp(`<${nom}\\b[^>]*>`, "gi")) || []; }
function sansCommentaires(html) { return html.replace(/<!--[\s\S]*?-->/g, ""); }
// Adresse publique d'un fichier : /guides/index.html -> /guides/ ; /tarifs.html -> /tarifs.html
export function adresse(chemin) { const p = "/" + chemin.replace(/^\/+/, ""); return p.endsWith("/index.html") ? p.slice(0, -"index.html".length) : p; }

/**
 * fichiers : Map chemin relatif (ex. "guides/index.html") -> contenu texte, pour les .html et sitemap.xml.
 * existants : Set de tous les chemins relatifs du dépôt (images, css, js compris).
 * Renvoie la liste des erreurs [{ page, message }].
 */
export function regles(fichiers, existants) {
  const erreurs = [], err = (page, message) => erreurs.push({ page, message });
  const pages = new Map();   // adresse -> { chemin, html, publique, hreflang }
  for (const [chemin, contenu] of fichiers) {
    if (!chemin.endsWith(".html")) continue;
    const html = sansCommentaires(contenu);
    const robots = balises(html, "meta").find((b) => (attr(b, "name") || "").toLowerCase() === "robots");
    const publique = !/noindex/i.test(robots ? attr(robots, "content") || "" : "") && !/(^|\/)404\.html$/.test(chemin);
    pages.set(adresse(chemin), { chemin, html, publique, hreflang: {} });
  }
  const existe = (p) => existants.has(p.replace(/^\/+/, ""));
  function cible(chemin, url) {   // lien -> chemin sur le site, ou null si externe / non vérifiable
    if (!url || /^(mailto:|tel:|data:|javascript:|#)/i.test(url)) return null;
    let u; try { u = new URL(url, SITE + adresse(chemin)); } catch { return "!" + url; }
    if (u.origin !== SITE) return null;
    return decodeURIComponent(u.pathname);
  }
  function lienValide(p) {
    if (DYNAMIQUES.some((r) => r.test(p))) return true;
    if (p.endsWith("/")) return existe(p + "index.html");
    return existe(p);
  }

  // Plan du site
  const plan = fichiers.get("sitemap.xml") || "";
  const locs = new Set([...plan.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]));
  if (!plan) err("sitemap.xml", "plan du site introuvable");
  for (const loc of locs) {
    if (!loc.startsWith(SITE + "/")) { err("sitemap.xml", `adresse hors du site : ${loc}`); continue; }
    const pg = pages.get(loc.slice(SITE.length));
    if (!pg) err("sitemap.xml", `page introuvable : ${loc}`);
    else if (!pg.publique) err("sitemap.xml", `page non publique (noindex) : ${loc}`);
  }

  for (const [adr, pg] of pages) {
    const { chemin, html, publique } = pg, url = SITE + adr;
    // Liens internes (toutes les pages, publiques ou non)
    for (const b of html.match(/<(a|link|img|script|source|iframe)\b[^>]*>/gi) || []) {
      for (const nom of ["href", "src"]) {
        const v = attr(b, nom); if (v == null) continue;
        if (nom === "src" && /^<(a|link)\b/i.test(b)) continue;
        const p = cible(chemin, v.trim());
        if (p == null) continue;
        if (p.startsWith("!")) err(chemin, `lien illisible : ${v}`);
        else if (!lienValide(p)) err(chemin, `lien interne cassé : ${v}`);
      }
    }
    // Données structurées lisibles
    for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      try { JSON.parse(m[1]); } catch (e) { err(chemin, `données structurées illisibles : ${e.message}`); }
    }
    if (!publique) continue;
    // Titre et description
    const t = /<title>([\s\S]*?)<\/title>/i.exec(html);
    if (!t || !decoder(t[1]).trim()) err(chemin, "titre absent");
    else if (longueur(t[1]) > MAX_TITRE) err(chemin, `titre trop long (${longueur(t[1])} > ${MAX_TITRE}) : ${decoder(t[1]).trim()}`);
    const metas = balises(html, "meta");
    const d = metas.find((b) => (attr(b, "name") || "").toLowerCase() === "description");
    const dc = d ? attr(d, "content") : null;
    if (!dc || !dc.trim()) err(chemin, "description absente");
    else if (longueur(dc) > MAX_DESC) err(chemin, `description trop longue (${longueur(dc)} > ${MAX_DESC})`);
    // Adresse canonique
    const liens = balises(html, "link");
    const can = liens.filter((b) => (attr(b, "rel") || "").toLowerCase() === "canonical").map((b) => attr(b, "href"));
    if (can.length !== 1) err(chemin, can.length ? "plusieurs adresses canoniques" : "adresse canonique absente");
    else if (can[0] !== url) err(chemin, `adresse canonique fausse : ${can[0]} (attendu ${url})`);
    // Liens de langue
    for (const b of liens) if ((attr(b, "rel") || "").toLowerCase() === "alternate" && attr(b, "hreflang")) pg.hreflang[attr(b, "hreflang").toLowerCase()] = attr(b, "href");
    const hl = pg.hreflang;
    if (!Object.keys(hl).length) err(chemin, "liens de langue (hreflang) absents");
    else {
      if (!Object.entries(hl).some(([k, v]) => k !== "x-default" && v === url)) err(chemin, "hreflang : la page ne se cite pas elle-même");
      if (!hl["x-default"]) err(chemin, "hreflang : x-default absent");
      for (const [k, v] of Object.entries(hl)) if (!v || !v.startsWith(SITE + "/") || !pages.has(v.slice(SITE.length))) err(chemin, `hreflang ${k} : page introuvable (${v})`);
    }
    // Un seul titre principal
    const h1 = (html.match(/<h1[\s>]/gi) || []).length;
    if (h1 !== 1) err(chemin, `${h1} titres principaux (h1) au lieu d'un seul`);
    // Plan du site
    if (!locs.has(url)) err(chemin, `absente du plan du site (${url})`);
    // Image de partage
    const og = metas.find((b) => attr(b, "property") === "og:image");
    if (og) { const p = cible(chemin, attr(og, "content")); if (p && !p.startsWith("!") && !lienValide(p)) err(chemin, `image de partage introuvable : ${attr(og, "content")}`); }
  }
  // Retour des liens de langue : si A cite B dans une langue, B doit citer A.
  for (const [adr, pg] of pages) {
    if (!pg.publique) continue;
    for (const [k, v] of Object.entries(pg.hreflang)) {
      if (k === "x-default" || !v || !v.startsWith(SITE)) continue;
      const autre = pages.get(v.slice(SITE.length));
      if (autre && autre.publique && autre !== pg && !Object.values(autre.hreflang).includes(SITE + adr)) err(pg.chemin, `hreflang ${k} : ${v} ne renvoie pas vers cette page`);
    }
  }
  return erreurs;
}

// ---------- Lancement en ligne de commande (Node) ----------
if (typeof process !== "undefined" && /verifier-seo\.mjs$/.test((process.argv && process.argv[1]) || "")) {
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join, relative, sep } = await import("node:path");
  const racine = process.argv[2] || process.cwd();
  const ignorer = new Set([".git", ".github", ".claude", "node_modules", "graphify-out", "outils"]);
  const existants = new Set(), fichiers = new Map();
  (function parcourir(d) {
    for (const n of readdirSync(d)) {
      if (ignorer.has(n)) continue;
      const p = join(d, n), r = relative(racine, p).split(sep).join("/");
      if (statSync(p).isDirectory()) parcourir(p);
      else { existants.add(r); if (r.endsWith(".html") || r === "sitemap.xml") fichiers.set(r, readFileSync(p, "utf8")); }
    }
  })(racine);
  const erreurs = regles(fichiers, existants);
  const publiques = [...fichiers.keys()].filter((k) => k.endsWith(".html")).length;
  if (!erreurs.length) { console.log(`Référencement : OK (${publiques} pages HTML vérifiées).`); process.exit(0); }
  const parPage = new Map(); for (const e of erreurs) { if (!parPage.has(e.page)) parPage.set(e.page, []); parPage.get(e.page).push(e.message); }
  for (const [p, l] of parPage) { console.log(`\n${p}`); for (const m of l) console.log(`  - ${m}`); }
  console.log(`\n${erreurs.length} problème(s) de référencement sur ${parPage.size} fichier(s).`);
  process.exit(1);
}
