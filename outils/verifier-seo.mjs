// Contrôle de référencement du site www.referee-tracker.fr, lancé à chaque PR (GitHub Actions) : node outils/verifier-seo.mjs
// Aucune dépendance. Échoue (code 1) si une page publique a :
//  - un titre absent ou de plus de 60 caractères, une description absente ou de plus de 155 caractères ;
//  - une adresse canonique absente ou différente de sa vraie adresse ;
//  - des liens de langue (hreflang) incomplets : sans elle-même, sans x-default, ou sans lien retour depuis l'autre langue ;
//  - zéro ou plusieurs titres principaux (h1) ;
//  - une absence du plan du site (ou un plan du site qui cite une page absente ou non publique) ;
//  - un lien interne cassé (fichier introuvable), une image de partage introuvable ;
//  - des données structurées (JSON-LD) illisibles ;
//  - un menu du haut différent du menu commun (charte, voir CHARTE.md et menu() ci-dessous) ;
//  - une feuille de style de rubrique (clips.css, boutique.css…) qui modifie le menu du haut ou met un titre en italique.
// Page publique = page .html sans « noindex » (404.html exclue). Les règles sont dans regles() pour pouvoir les tester ailleurs.

export const SITE = "https://www.referee-tracker.fr";

// ---------- Menu commun (charte) : seule source du menu du haut de toutes les pages ----------
// Pour changer le menu : modifier ici, puis réécrire les pages (voir CHARTE.md). OTM Tracker : page /otm/ ouverte (branche otm-page, à publier quand l'app gère les officiels de table).
const TEXTES = {
  fr: { aria: "Navigation principale", outils: "Outils", nosOutils: "Nos outils", bientot: "Bientôt", guides: ["/guides/", "Guides"], tarifs: ["/tarifs.html", "Tarifs"], boutique: ["/boutique/", "Boutique"], app: "Ouvrir l'app", inscrire: ["/inscription.html", "M'inscrire"], connexion: "Me connecter", appSous: "Tes matchs et tes paiements", compteSous: "Abonnement, factures, commandes", compte: ["/mon-compte.html", "Mon compte"],
    produits: [
      { cle: "rt", href: "/application/", nom: "Referee Tracker", sous: "Matchs, kilomètres et indemnités des arbitres", ico: "/img/logo-icon-sm.webp", l: 38, h: 35 },
      { cle: "clips", href: "/clips/", nom: "REF CLIPS", sous: "L'analyse vidéo de tes matchs, sur Mac et Linux", ico: "/img/refclips/logo.svg", l: 34, h: 34 },
      { cle: "otm", href: "/otm/", nom: "OTM Tracker", sous: "Pour les officiels de table de marque", ico: "/img/otm/logo-icon-sm.webp", l: 38, h: 35 }] },
  en: { aria: "Main navigation", outils: "Tools", nosOutils: "Our tools", bientot: "Soon", guides: ["/en/guides/", "Guides"], tarifs: ["/en/pricing.html", "Pricing"], boutique: ["/en/shop/", "Shop"], app: "Open the app", inscrire: ["/signup.html", "Sign up"], connexion: "Log in", appSous: "Your games and payments", compteSous: "Plan, invoices, orders", compte: ["/en/my-account.html", "My account"],
    produits: [
      { cle: "rt", href: "/en/app/", nom: "Referee Tracker", sous: "Games, mileage and fees for referees", ico: "/img/logo-icon-sm.webp", l: 38, h: 35 },
      { cle: "clips", href: "/en/clips/", nom: "REF CLIPS", sous: "Video analysis of your games, on Mac and Linux", ico: "/img/refclips/logo.svg", l: 34, h: 34 },
      { cle: "otm", href: "/en/otm/", nom: "OTM Tracker", sous: "For scorer's table officials", ico: "/img/otm/logo-icon-sm.webp", l: 38, h: 35 }] },
};
// Rubrique d'une page : rt (page de l'app : /application/, /en/app/ ; l'accueil / est un carrefour sans rubrique), clips, otm, guides, tarifs, boutique, ou "" (compte, pages légales…)
export function rubrique(chemin) {
  const c = chemin.replace(/^\/+/, "").replace(/^en\//, "");
  if (c === "application/index.html" || c === "app/index.html") return "rt";
  if (c.startsWith("clips/")) return "clips";
  if (c.startsWith("otm/")) return "otm";
  if (c.startsWith("guides/")) return "guides";
  if (/^(tarifs|pricing|panier|cart)\.html$/.test(c)) return "tarifs";
  if (c.startsWith("boutique/") || c.startsWith("shop/")) return "boutique";
  return "";
}
// Menu du haut d'une page. lienLangue = le lien <a class="menu-lang" …>…</a> propre à la page (vers sa version dans l'autre langue).
export function menu(chemin, lienLangue = "") {
  const T = /^\/*en\//.test(chemin) ? TEXTES.en : TEXTES.fr, r = rubrique(chemin), ici = adresse(chemin);
  const cur = (href) => (href === ici ? ' aria-current="page"' : "");
  const on = (cle, autres = "") => { const c = [autres, r === cle ? "on" : ""].filter(Boolean).join(" "); return c ? ` class="${c}"` : ""; };
  const outilsOn = T.produits.some((p) => p.cle === r);
  // Un outil = son logo, son nom, une ligne qui dit à quoi il sert ; la couleur du produit apparaît au survol (charte § 3).
  const produit = (p) => `<a${on(p.cle, "p p-" + p.cle)} href="${p.href}"${cur(p.href)}><img src="${p.ico}" alt="" width="${p.l}" height="${p.h}"><span><b>${p.nom}${p.bientot ? ` <em class="bientot">${T.bientot}</em>` : ""}</b><small>${p.sous}</small></span></a>`;
  const produits = T.produits.map(produit).join("");
  // Téléphone : d'abord les outils (avec leur logo), puis les pages, puis « Mon compte » en bouton, puis la langue.
  const mob = T.produits.map(produit).join("") + `<span class="menu-sep" aria-hidden="true"></span>`
    + `<a${on("guides")} href="${T.guides[0]}">${T.guides[1]}</a><a${on("tarifs")} href="${T.tarifs[0]}">${T.tarifs[1]}</a><a${on("boutique")} href="${T.boutique[0]}">${T.boutique[1]}</a><a class="menu-cx" href="${T.compte[0]}"${cur(T.compte[0])}>${T.compte[1]}</a><a class="menu-cx" href="https://app.referee-tracker.fr">${T.app}</a>${lienLangue}`;
  return [
    `<nav class="nav" aria-label="${T.aria}">`,
    `      <details class="nav-outils"><summary class="l${outilsOn ? " on" : ""}">${T.outils}</summary><div class="nav-outils-p">${produits}</div></details>`,
    `      <a${on("guides", "l")} href="${T.guides[0]}"${cur(T.guides[0])}>${T.guides[1]}</a>`,
    `      <a${on("tarifs", "l")} href="${T.tarifs[0]}"${cur(T.tarifs[0])}>${T.tarifs[1]}</a>`,
    `      <a${on("boutique", "l")} href="${T.boutique[0]}"${cur(T.boutique[0])}>${T.boutique[1]}</a>`,
    `      <details class="menu-mob"><summary aria-label="Menu"><span></span><span></span><span></span></summary><div class="menu-mob-p"><span class="menu-titre">${T.nosOutils}</span>${mob}</div></details>`,
    `      <details class="nav-outils nav-cx"><summary class="btn btn-ghost btn-sm${r === "compte" ? " on" : ""}">${T.connexion}</summary><div class="nav-outils-p"><a href="https://app.referee-tracker.fr"><span><b>${T.app}</b><small>${T.appSous}</small></span></a><a href="${T.compte[0]}"${cur(T.compte[0])}><span><b>${T.compte[1]}</b><small>${T.compteSous}</small></span></a></div></details>`,
    `      <a class="btn btn-gold btn-sm" href="${T.inscrire[0]}"${cur(T.inscrire[0])}>${T.inscrire[1]}</a>`,
    `    </nav>`].join("\n");
}
// ---------- Pied de page commun (charte) : seule source du pied de page de toutes les pages ----------
// Court (décision de Clément du 05/12 : « trop long, trop de texte ») : logo + boutons, 3 colonnes, liens légaux sur une ligne.
// Sous la boutique (boutique/, en/shop/), les colonnes parlent de la boutique, mais seulement une fois la boutique ouverte.
// Boutique en préparation (décision de Clément du 09/12) : « Boutique » est dans le menu, la page affiche « La boutique arrive bientôt ».
// Tant que BOUTIQUE_OUVERTE est faux, ses pages gardent le pied de page commun (les liens du pied boutique mènent à des pages pas encore en ligne).
export const BOUTIQUE_OUVERTE = false;
const PIED = {
  fr: { aria: "Liens du site", accueil: ["/", "Referee Tracker, accueil"],
    cta: [["/inscription.html", "M'inscrire"], ["https://app.referee-tracker.fr", "Ouvrir l'app"]],
    colonnes: [
      ["Outils", [["/application/", "Referee Tracker"], ["/clips/", "REF CLIPS"], ["/otm/", "OTM Tracker"], ["/tarifs.html", "Tarifs"], ["/mon-compte.html", "Mon compte"]]],
      ["REF CLIPS", [["/clips/fonctionnalites.html", "Fonctionnalités"], ["/clips/telecharger.html", "Télécharger"], ["/clips/guides/analyser-son-match-video.html", "Analyser son match en vidéo"]]],
      ["Guides", [["/guides/devenir-arbitre-basket.html", "Devenir arbitre"], ["/guides/indemnites-arbitre-basket.html", "Calcul des indemnités"], ["/guides/preparer-match-arbitre-basket.html", "Checklist avant un match"], ["/guides/", "Tous les guides"]]]],
    boutique: [
      ["Third Team", [["/boutique/#collection", "La collection"], ["/boutique/#equipement", "Sifflets"], ["/boutique/?service-client&motif=groupe", "Commande de groupe"], ["/mon-compte.html", "Mon compte"]]],
      ["Aide", [["/cgv.html#boutique", "Livraison et retours"], ["/boutique/?retractation", "Me rétracter"], ["/boutique/?service-client", "Service client"]]],
      ["Outils", [["/application/", "Referee Tracker"], ["/clips/", "REF CLIPS"]]]],
    legaux: [["/mentions-legales.html", "Mentions légales"], ["https://app.referee-tracker.fr/confidentialite.html", "Confidentialité"], ["/supprimer-mon-compte.html", "Supprimer mon compte"], ["/cgu.html", "CGU"], ["/cgv.html", "CGV"], ["/mon-compte.html#resilier", "Résilier votre contrat"], ["/aide.html", "Aide et contact"], ["/etat.html", "État du service"]],
    legal: "Projet indépendant, sans lien avec les instances du basket. Noms cités : propriété de leurs titulaires. Captures : données fictives." },
  en: { aria: "Site links", accueil: ["/en/", "Referee Tracker, home"],
    cta: [["/signup.html", "Sign up"], ["https://app.referee-tracker.fr", "Open the app"]],
    colonnes: [
      ["Tools", [["/en/app/", "Referee Tracker"], ["/en/clips/", "REF CLIPS"], ["/en/otm/", "OTM Tracker"], ["/en/pricing.html", "Pricing"], ["/en/my-account.html", "My account"]]],
      ["REF CLIPS", [["/en/clips/features.html", "Features"], ["/en/clips/download.html", "Download"], ["/en/clips/guides/analyze-your-game-video.html", "Analyze your game on video"]]],
      ["Guides", [["/en/guides/how-to-become-basketball-referee.html", "Becoming a referee"], ["/en/guides/basketball-referee-fees.html", "How fees are calculated"], ["/en/guides/basketball-referee-game-checklist.html", "Pre-game checklist"], ["/en/guides/", "All guides"]]]],
    boutique: [
      ["Third Team", [["/en/shop/#collection", "The collection"], ["/en/shop/#equipement", "Whistles"], ["/en/shop/?support&motif=groupe", "Group order"], ["/en/my-account.html", "My account"]]],
      ["Help", [["/en/terms-of-sale.html#shop", "Delivery and returns"], ["/en/shop/?retractation", "Withdraw from a purchase"], ["/en/shop/?support", "Customer service"]]],
      ["Tools", [["/en/app/", "Referee Tracker"], ["/en/clips/", "REF CLIPS"]]]],
    legaux: [["/mentions-legales.html", "Legal notice (FR)"], ["https://app.referee-tracker.fr/confidentialite.html", "Privacy (FR)"], ["/en/delete-account.html", "Delete my account"], ["/cgu.html", "Terms (FR)"], ["/en/terms-of-sale.html", "Terms of sale"], ["/en/my-account.html#resilier", "Cancel your contract"], ["/en/help.html", "Help and contact"], ["/en/status.html", "Service status"]],
    legal: "Independent project, not affiliated with any basketball body. Names cited belong to their owners. Screenshots: made-up data." },
};
// Pied de page d'une page. lienLangue = le lien <a class="pied-lang" …>…</a> propre à la page.
// Colonnes en <details open> : tout est dans la page (Google lit et suit tous les liens) ; sur téléphone, site.js les replie.
export function pied(chemin, lienLangue = "") {
  const P = /^\/*en\//.test(chemin) ? PIED.en : PIED.fr;
  // 02/01/2027 : les liens d'aide et les liens légaux sont deux colonnes de plus, au lieu d'une rangée de pastilles sous le pied de page.
  const AIDE = /aide|help|etat|status|supprimer|delete|resilier/, EN_PIED = P === PIED.en;
  const ORDRE_AIDE = (h) => [/aide|help/, /etat|status/, /resilier/, /supprimer|delete/].findIndex((r) => r.test(h));
  const colonnes = [...(BOUTIQUE_OUVERTE && rubrique(chemin) === "boutique" ? P.boutique : P.colonnes),
    [EN_PIED ? "Help and account" : "Aide et compte", P.legaux.filter(([h]) => AIDE.test(h)).sort((x, y) => ORDRE_AIDE(x[0]) - ORDRE_AIDE(y[0]))], [EN_PIED ? "Legal" : "Légal", P.legaux.filter(([h]) => !AIDE.test(h))]];
  const cols = colonnes.map(([titre, liens]) => `    <details class="pied-col" open><summary><h3>${titre}</h3></summary><ul>${liens.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></details>`).join("\n");
  return [
    `<footer>`,
    `  <div class="wrap">`,
    `   <nav class="pied" aria-label="${P.aria}">`,
    `    <div class="pied-marque"><a class="brand" href="${P.accueil[0]}" aria-label="${P.accueil[1]}"><img src="/img/logo-icon-sm.webp" alt="" width="38" height="35" loading="lazy"><img class="wm" src="/img/logo-wordmark-sm.webp" alt="Referee Tracker" width="90" height="34" loading="lazy"></a><div class="pied-cta"><a class="btn btn-gold btn-sm" href="${P.cta[0][0]}">${P.cta[0][1]}</a><a class="btn btn-ghost btn-sm" href="${P.cta[1][0]}">${P.cta[1][1]}</a></div><ul class="pied-reseaux"><li><a href="https://www.instagram.com/referee.tracker" rel="me noopener" target="_blank" aria-label="Referee Tracker sur Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.200"/><circle cx="17.300" cy="6.700" r="1" fill="currentColor" stroke="none"/></svg></a></li><li><a href="https://www.tiktok.com/@referee.tracker" rel="me noopener" target="_blank" aria-label="Referee Tracker sur TikTok"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.300 2.500c.4 2.300 1.800 3.900 4.200 4.200v3.200c-1.500 0-2.900-.4-4.100-1.200v6.500a6.200 6.200 0 1 1-6.200-6.200c.3 0 .7 0 1 .1v3.300a3 3 0 1 0 2 2.800V2.500z"/></svg></a></li><li><a href="https://www.linkedin.com/company/refereetracker" rel="me noopener" target="_blank" aria-label="Referee Tracker sur LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.300 8.800h3.300V20H4.300zM6 3.500a1.900 1.900 0 1 1 0 3.800 1.900 1.900 0 0 1 0-3.800zM9.800 8.800H13v1.500c.5-.9 1.700-1.800 3.400-1.800 3.200 0 3.800 2.100 3.800 4.900V20h-3.300v-5.900c0-1.400 0-2.800-1.600-2.800s-2.100 1.200-2.100 2.700v6H9.800z"/></svg></a></li><li><a href="https://www.facebook.com/profile.php?id=61598020797943" rel="me noopener" target="_blank" aria-label="Referee Tracker sur Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.600 21v-7.700h2.600l.4-3.200h-3V8.200c0-.9.3-1.500 1.600-1.500h1.500V3.800c-.3 0-1.300-.1-2.400-.1-2.400 0-4 1.500-4 4.100v2.300H7.700v3.200h2.600V21z"/></svg></a></li></ul></div>`,
    cols,
    `   </nav>`,
    `   <div class="pied-bas"><span>© <span id="annee">2026</span> Referee Tracker</span><span class="legal">${P.legal}</span>${lienLangue}</div>`,
    `  </div>`,
    `</footer>`].join("\n");
}
const LIEN_LANGUE = /<a class="menu-lang"[^>]*>[^<]*<\/a>/;
const LIEN_PIED = /<a class="pied-lang"[^>]*>[^<]*<\/a>/;
const BLOC_MENU = /<nav class="nav"[\s\S]*?<\/nav>/;
const BLOC_PIED = /<footer>[\s\S]*?<\/footer>/;
// Remet le menu et le pied de page communs dans une page (outil de réécriture) ; ne touche pas une page sans la barre du haut standard.
export function poserMenu(chemin, html) {
  if (!/<header class="top[\s"]/.test(html)) return html;
  const nav = BLOC_MENU.exec(html); if (!nav) return html;
  const lang = (LIEN_LANGUE.exec(nav[0]) || [""])[0];
  let out = html.replace(BLOC_MENU, () => menu(chemin, lang));
  const f = BLOC_PIED.exec(out);
  if (f) out = out.replace(BLOC_PIED, () => pied(chemin, (LIEN_PIED.exec(f[0]) || [""])[0]));
  return out;
}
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
    if (/^(<{7}|>{7}) /m.test(contenu)) err(chemin, "marque de conflit de fusion oubliée");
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
      // data-src : images chargées plus tard par un script (onglets, carrousels) : un chemin faux ne se voit qu'au clic
      for (const nom of ["href", "src", "data-src", "poster"]) {
        const v = attr(b, nom); if (v == null) continue;
        if (nom !== "href" && /^<(a|link)\b/i.test(b)) continue;
        const p = cible(chemin, v.trim());
        if (p == null) continue;
        if (p.startsWith("!")) err(chemin, `lien illisible : ${v}`);
        else if (!lienValide(p)) err(chemin, `lien interne cassé : ${v}`);
      }
    }
    // Menu du haut identique au menu commun (pages avec la barre du haut standard)
    if (/<header class="top[\s"]/.test(html)) {
      const nav = BLOC_MENU.exec(html);
      if (!nav) err(chemin, "menu du haut absent");
      else if (nav[0].replace(/\s+/g, " ") !== menu(chemin, (LIEN_LANGUE.exec(nav[0]) || [""])[0]).replace(/\s+/g, " ")) err(chemin, "menu du haut différent du menu commun (charte : menu() dans outils/verifier-seo.mjs)");
      const f = BLOC_PIED.exec(html);
      if (!f) err(chemin, "pied de page absent");
      else if (f[0].replace(/\s+/g, " ") !== pied(chemin, (LIEN_PIED.exec(f[0]) || [""])[0]).replace(/\s+/g, " ")) err(chemin, "pied de page différent du pied commun (charte : pied() dans outils/verifier-seo.mjs)");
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
  // Vitesse (charte, § 8) : pas d'effet de flou dans les feuilles de style, il fige les ordinateurs modestes.
  for (const [chemin, contenu] of fichiers) {
    if (!chemin.endsWith(".css")) continue;
    const css = contenu.replace(/\/\*[\s\S]*?\*\//g, "");
    if (/backdrop-filter\s*:/i.test(css)) err(chemin, "fond dépoli (backdrop-filter) interdit : il ralentit les ordinateurs modestes");
    if (/filter\s*:[^;}]*blur\(/i.test(css)) err(chemin, "flou (filter: blur) interdit : il ralentit les ordinateurs modestes");
  }
  // Feuilles de style de rubrique (clips.css, boutique.css…) : le menu du haut et la forme des titres sont communs (charte)
  for (const [chemin, contenu] of fichiers) {
    if (!chemin.endsWith(".css") || /^(site|style)\.css$/.test(chemin) || chemin.startsWith("fonts/")) continue;
    for (const m of contenu.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sel = m[1].trim();
      if (/(^|[\s,>+~])\.(top|nav|menu-mob|nav-outils)\b/.test(sel)) err(chemin, `le menu du haut ne se règle que dans site.css : ${sel}`);
      if (/(^|[\s,>+~])h[1-3]\b/.test(sel) && /italic/i.test(m[2])) err(chemin, `titre en italique, contraire à la charte : ${sel}`);
    }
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

// ---------- Fiche de référencement publiée sur le site (/seo-etat.json), lue par l'admin ----------
// Une ligne par page HTML : adresse, langue, titre, description, canonique, présence au plan du site, indexable, problèmes.
export function etat(fichiers, existants, quand = new Date().toISOString().replace(/\.\d+Z$/, "Z")) {
  const erreurs = regles(fichiers, existants);
  const plan = fichiers.get("sitemap.xml") || "";
  const locs = new Set([...plan.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]));
  const pages = [];
  for (const chemin of [...fichiers.keys()].filter((c) => c.endsWith(".html")).sort((a, b) => (adresse(a) < adresse(b) ? -1 : adresse(a) > adresse(b) ? 1 : 0))) {
    const html = sansCommentaires(fichiers.get(chemin)), metas = balises(html, "meta"), liens = balises(html, "link");
    const robots = metas.find((b) => (attr(b, "name") || "").toLowerCase() === "robots");
    const indexable = !/noindex/i.test(robots ? attr(robots, "content") || "" : "") && !/(^|\/)404\.html$/.test(chemin);
    const t = /<title>([\s\S]*?)<\/title>/i.exec(html), d = metas.find((b) => (attr(b, "name") || "").toLowerCase() === "description");
    const can = liens.find((b) => (attr(b, "rel") || "").toLowerCase() === "canonical"), lang = /<html\b[^>]*\slang="([^"]+)"/i.exec(html);
    const url = adresse(chemin);
    pages.push({ url, langue: lang ? lang[1] : "", titre: t ? decoder(t[1]).trim() : "", description: d ? decoder(attr(d, "content") || "").trim() : "",
      canonique: can ? attr(can, "href") || "" : "", dans_plan: locs.has(SITE + url), indexable, problemes: erreurs.filter((e) => e.page === chemin).map((e) => e.message) });
  }
  return { format: 1, controle: quand, site: SITE, resume: { pages: pages.filter((p) => p.indexable).length, problemes: erreurs.length }, pages,
    problemes_site: erreurs.filter((e) => !e.page.endsWith(".html")).map((e) => `${e.page} : ${e.message}`) };
}
// Texte du fichier (même mise en forme partout, pour que le contrôle de fraîcheur compare à l'identique)
export const texteEtat = (e) => JSON.stringify(e, null, 1) + "\n";

// ---------- Lancement en ligne de commande (Node) ----------
//   node outils/verifier-seo.mjs                          contrôle (échoue s'il y a un problème)
//   node outils/verifier-seo.mjs --etat seo-etat.json     écrit la fiche de référencement
//   node outils/verifier-seo.mjs --verifier-etat seo-etat.json   échoue si la fiche n'est plus à jour (la date du contrôle n'est pas comparée)
if (typeof process !== "undefined" && /verifier-seo\.mjs$/.test((process.argv && process.argv[1]) || "")) {
  const { readdirSync, readFileSync, statSync, writeFileSync, existsSync } = await import("node:fs");
  const { join, relative, sep } = await import("node:path");
  const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const racine = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--"))) || process.cwd();
  const ignorer = new Set([".git", ".github", ".claude", "node_modules", "graphify-out", "outils"]);
  const existants = new Set(), fichiers = new Map();
  (function parcourir(d) {
    for (const n of readdirSync(d)) {
      if (ignorer.has(n)) continue;
      const p = join(d, n), r = relative(racine, p).split(sep).join("/");
      if (statSync(p).isDirectory()) parcourir(p);
      else { existants.add(r); if (r.endsWith(".html") || r.endsWith(".css") || r === "sitemap.xml") fichiers.set(r, readFileSync(p, "utf8")); }
    }
  })(racine);
  if (opt("--etat")) { const e = etat(fichiers, existants); writeFileSync(join(racine, opt("--etat")), texteEtat(e)); console.log(`Fiche de référencement écrite : ${e.resume.pages} pages, ${e.resume.problemes} problème(s).`); process.exit(0); }
  if (opt("--verifier-etat")) {
    const f = join(racine, opt("--verifier-etat"));
    if (!existsSync(f)) { console.log(`Fiche de référencement absente : ${opt("--verifier-etat")}`); process.exit(1); }
    const publie = JSON.parse(readFileSync(f, "utf8")), attendu = etat(fichiers, existants, publie.controle);
    if (texteEtat(publie) !== texteEtat(attendu)) { console.log(`Fiche de référencement plus à jour : la refaire (node outils/verifier-seo.mjs --etat ${opt("--verifier-etat")}).`); process.exit(1); }
    console.log("Fiche de référencement à jour."); process.exit(0);
  }
  const erreurs = regles(fichiers, existants);
  const publiques = [...fichiers.keys()].filter((k) => k.endsWith(".html")).length;
  if (!erreurs.length) { console.log(`Référencement : OK (${publiques} pages HTML vérifiées).`); process.exit(0); }
  const parPage = new Map(); for (const e of erreurs) { if (!parPage.has(e.page)) parPage.set(e.page, []); parPage.get(e.page).push(e.message); }
  for (const [p, l] of parPage) { console.log(`\n${p}`); for (const m of l) console.log(`  - ${m}`); }
  console.log(`\n${erreurs.length} problème(s) de référencement sur ${parPage.size} fichier(s).`);
  process.exit(1);
}
