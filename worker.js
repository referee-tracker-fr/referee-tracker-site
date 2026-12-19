// Sert les fichiers du site et ajoute les en-têtes de sécurité (impossibles sur GitHub Pages).
// 03/12/2026 : pages produits de la boutique (/boutique/<id>/, /en/shop/<id>/), plan des produits et flux Google (boutique-pages.js).
import { routeBoutique } from "./boutique-pages.js";
const ENTETES = {
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000",
};

// Durée de garde par le navigateur. Les pages elles-mêmes sont revérifiées à chaque visite : une mise en ligne se voit tout de suite.
// Polices : un an (une police modifiée change de nom de fichier). Styles et scripts : une heure, et tout de suite quand le ?v= change.
// Images : un jour. Au-delà, le navigateur affiche sa copie et la rafraîchit en arrière-plan.
function dureeCache(chemin) {
  if (/\.woff2$/.test(chemin)) return "public, max-age=31536000, immutable";
  if (/\.(css|js)$/.test(chemin)) return "public, max-age=3600, stale-while-revalidate=86400";
  if (/\.(webp|png|jpe?g|svg|gif|ico)$/.test(chemin)) return "public, max-age=86400, stale-while-revalidate=604800";
  return "";
}

// Réglages du site faits dans l'admin (clé pub.site de config_globale), lus par la fonction publique rt_site_public :
// - le bandeau d'annonce (fixé en bas de l'écran), Paramètres > « Bandeau du site » ;
// - les pages « en préparation » (D30) : leur contenu n'est jamais envoyé, la carte « en préparation » le remplace.
// Relus au plus toutes les 60 s ; si la base ne répond pas en 1,5 s, on garde le dernier état connu (jamais de page ralentie ou cassée).
const SB = "https://jlstedchnmdteazuqbly.supabase.co", CLE_PUB = "sb_publishable_B1w244FrkzbIn-SZ-T_z8w_4HVg9stb";
const LIEN_SITE = /^(\/(?![\/\\])|https:\/\/(www\.)?referee-tracker\.fr\/)/;   // même règle que le serveur de l'admin
const SITE = "https://www.referee-tracker.fr";
// Pages floutées si la base n'a jamais répondu depuis le démarrage, ou si elle ne connaît pas encore le réglage « preparation ».
const PREP_SECOURS = ["/tarifs.html", "/boutique/"];
// Jamais floutées, même avec « * » : compte, suppression, aide, état du service, inscription (cible du bouton de la carte), page 404.
const PREP_EXCLUES = ["/mon-compte.html", "/en/my-account.html", "/supprimer-mon-compte.html", "/en/delete-account.html", "/aide.html", "/en/help.html",
  "/etat.html", "/en/status.html", "/mentions-legales.html", "/cgu.html", "/confidentialite.html", "/inscription.html", "/signup.html", "/404.html"];
let memo = { t: 0, v: null };
const echap = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export async function reglages() {
  if (Date.now() - memo.t < 60000) return memo.v;
  let v = memo.v;
  try {
    const r = await fetch(SB + "/rest/v1/rpc/rt_site_public", { headers: { apikey: CLE_PUB }, signal: AbortSignal.timeout(1500), cf: { cacheTtl: 60, cacheEverything: true } });
    if (r.ok) v = await r.json();
  } catch (e) { /* base injoignable : on garde le dernier état connu */ }
  memo = { t: Date.now(), v };
  return v;
}
function bandeauHtml(v) {
  const texte = v && v.actif === true && typeof v.texte === "string" ? v.texte.trim().slice(0, 160) : "";
  if (!texte) return "";
  const lien = typeof v.lien === "string" && LIEN_SITE.test(v.lien) ? v.lien : "", fond = v.ton === "alerte" ? "#B45309" : "#0B1F3B";
  return '<style>body{padding-bottom:48px}.rt-bandeau{position:fixed;left:0;right:0;bottom:0;z-index:60;background:' + fond + ';color:#fff;font:600 14px/1.4 system-ui,sans-serif;text-align:center;padding:10px 16px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -4px 16px rgba(0,0,0,.25)}.rt-bandeau a{color:#fff;text-decoration:underline;margin-left:8px;white-space:nowrap}</style>' +
    '<div class="rt-bandeau" role="region" aria-label="Annonce">' + echap(texte) + (lien ? '<a href="' + echap(lien) + '">En savoir plus</a>' : "") + "</div>";
}

/* ---------- Pages en préparation (D30) ---------- */
const liste = (x) => (Array.isArray(x) ? x : []).filter((c) => typeof c === "string" && (c === "*" || c.startsWith("/"))).slice(0, 200);
const court = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "");
// Réglage lu : null quand la base ne l'a jamais donné (repli sur PREP_SECOURS). « pages » vide = rien de flouté.
export function preparation(v) {
  const p = v && typeof v === "object" && v.preparation && typeof v.preparation === "object" ? v.preparation : null;
  if (!p) return { pages: PREP_SECOURS, exclues: PREP_EXCLUES };
  return { pages: liste(p.pages), exclues: PREP_EXCLUES.concat(liste(p.exclues)), titre: court(p.titre, 80), message: court(p.message, 300),
    bouton_texte: court(p.bouton_texte, 40), bouton_lien: typeof p.bouton_lien === "string" && LIEN_SITE.test(p.bouton_lien) ? p.bouton_lien : "",
    titre_en: court(p.titre_en, 80), message_en: court(p.message_en, 300), bouton_texte_en: court(p.bouton_texte_en, 40) };
}
// « /boutique/ » vise tout le dossier ; « /tarifs.html » cette page seule ; « * » tout le site.
const vise = (motifs, c) => motifs.some((m) => m === "*" || (m.endsWith("/") ? c.startsWith(m) : c === m || c === m + "/"));
// Une page et ses équivalents dans l'autre langue (liens hreflang) sont floutés ensemble.
export function enPreparation(P, chemins) {
  if (!P.pages.length) return false;
  if (chemins.some((c) => P.exclues.some((m) => m !== "*" && (m.endsWith("/") ? c.startsWith(m) : c === m)))) return false;
  return chemins.some((c) => vise(P.pages, c));
}
const chemin = (href) => (href && href.startsWith(SITE) ? new URL(href).pathname : null);
export function equivalents(html) {
  const out = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    if (!/hreflang=/i.test(m[0]) || /hreflang=["']?x-default/i.test(m[0])) continue;
    const h = /href=["']([^"']+)/i.exec(m[0]);
    const c = h && chemin(h[1]); if (c) out.push(c);
  }
  return out;
}
function fondPrep(c) {
  const n = /^\/(en\/)?(boutique|shop)\//.test(c) ? "boutique" : /^\/(en\/)?otm\//.test(c) ? "otm" : "tarifs";
  return ["/img/" + n + "-apercu.webp", "/img/" + n + "-apercu-v.webp"];
}
// Même rendu que l'ancienne page Tarifs en préparation (main, 09/12) : fond déjà flouté (image), carte au centre.
function cartePrep(P, c) {
  const en = c.startsWith("/en/");
  const titre = (en ? P.titre_en : P.titre) || (en ? "This page is coming soon" : "Cette page arrive bientôt");
  const message = (en ? P.message_en : P.message) || (en ? "We are finishing this part of the site. In the meantime, you can sign up to the app." : "Nous finalisons cette partie du site. En attendant, tu peux t'inscrire à l'application.");
  const texte = (en ? P.bouton_texte_en : P.bouton_texte) || (en ? "Sign up" : "M'inscrire");
  const lien = P.bouton_lien || (en ? "/signup.html" : "/inscription.html");
  const [img, imgV] = fondPrep(c);
  const style = "<style>.en-prep{position:relative;height:100vh;height:100svh;min-height:620px;overflow:hidden;background:#060D1F url(\"" + img + "\") center/cover no-repeat}" +
    "@media (orientation:portrait){.en-prep{background-image:url(\"" + imgV + "\")}}" +
    ".prep{position:absolute;inset:72px 0 0;z-index:5;display:grid;place-items:center;padding:24px 20px}" +
    ".prep-c{width:100%;max-width:480px;text-align:center;padding:34px 28px 30px;border-radius:24px;background:rgba(10,31,68,.88);border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 80px rgba(2,6,18,.55),inset 0 1px 0 rgba(255,255,255,.16)}" +
    ".prep-b{display:inline-flex;align-items:center;gap:8px;margin:0 0 16px;padding:6px 13px;border-radius:999px;background:rgba(245,180,0,.14);border:1px solid rgba(245,180,0,.4);color:var(--gold2);font-size:.86rem;font-weight:700}" +
    ".prep-b::before{content:\"\";width:7px;height:7px;border-radius:50%;background:var(--gold)}" +
    ".prep-c h1{margin:0 0 10px;font-size:clamp(1.6rem,4.5vw,2.1rem);line-height:1.15;letter-spacing:-.01em;color:#fff}" +
    ".prep-c p{margin:0 auto 24px;max-width:380px;color:#D5DDEC;line-height:1.6}" +
    ".prep-cta{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}@media (max-width:480px){.prep-cta .btn{flex:1 1 100%;justify-content:center}}</style>";
  const carte = '<div class="prep" role="region" aria-labelledby="prep-h"><div class="prep-c"><span class="prep-b">' + (en ? "Coming soon" : "En préparation") + "</span>" +
    '<h1 id="prep-h">' + echap(titre) + "</h1><p>" + echap(message) + '</p><div class="prep-cta"><a class="btn btn-gold" href="' + echap(lien) + '">' + echap(texte) + "</a>" +
    '<a class="btn btn-ghost" href="' + (en ? "/en/app/" : "/application/") + '">' + (en ? "Discover the app" : "Découvrir l'app") + "</a></div></div></div>";
  return { style, carte };
}
// Page en préparation : la carte remplace <main>, la description et les données structurées partent, plus aucun script de page.
function pagePrep(html, P, c, h) {
  const { style, carte } = cartePrep(P, c), en = c.startsWith("/en/");
  const desc = en ? "This page of Referee Tracker is coming soon." : "Cette page de Referee Tracker arrive bientôt.";
  let titreVu = false;
  return new HTMLRewriter()
    .on('meta[name="robots"]', { element: (e) => e.remove() })
    .on('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]', { element: (e) => e.setAttribute("content", desc) })
    .on('script[type="application/ld+json"]', { element: (e) => e.remove() })
    .on("script[src]", { element: (e) => { if (!/^\/?(garde|site)\.js/.test(e.getAttribute("src") || "")) e.remove(); } })
    .on("head", { element: (e) => e.append('<meta name="robots" content="noindex">' + style, { html: true }) })
    .on("main", { element: (e) => { if (titreVu) { e.remove(); return; } titreVu = true; e.setAttribute("class", "en-prep"); e.setInnerContent(carte, { html: true }); } })
    .transform(new Response(html, { status: 200, headers: h }));
}
// Plan du site : les pages en préparation (et leur équivalent dans l'autre langue) en sont retirées.
export function planFiltre(xml, P) {
  return xml.replace(/\s*<url>[\s\S]*?<\/url>/g, (bloc) => {
    const cs = [...bloc.matchAll(/(?:<loc>|href=")(https:\/\/www\.referee-tracker\.fr[^<"]*)/g)].map((m) => chemin(m[1])).filter(Boolean);
    return enPreparation(P, cs) ? "" : bloc;
  });
}
// Aperçu pour Clément : /une-page?apercu=<clé> pose un cookie (empreinte de la clé, jamais la clé) qui montre la vraie page.
// La clé est le secret Cloudflare APERCU_CLE ; sans ce secret, l'aperçu est refusé.
async function empreinte(x) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rt-apercu:" + x));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function apercuOk(req, env) {
  if (!env.APERCU_CLE) return false;
  const m = /(?:^|;\s*)rt_apercu=([0-9a-f]{64})/.exec(req.headers.get("Cookie") || "");
  return !!m && m[1] === await empreinte(env.APERCU_CLE);
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === "referee-tracker.fr") {
      u.protocol = "https:";
      u.hostname = "www.referee-tracker.fr";
      return Response.redirect(u.toString(), 301);
    }
    if (u.searchParams.has("apercu")) {
      const cle = u.searchParams.get("apercu"); u.searchParams.delete("apercu");
      const h = new Headers({ Location: u.toString(), "Cache-Control": "no-store" });
      if (env.APERCU_CLE && cle === env.APERCU_CLE) h.append("Set-Cookie", "rt_apercu=" + await empreinte(cle) + "; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax");
      else if (cle === "fin") h.append("Set-Cookie", "rt_apercu=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax");
      return new Response(null, { status: 302, headers: h });
    }
    // Fiche de référencement lue par l'admin (app.referee-tracker.fr) : jamais indexée, jamais gardée en cache.
    if (u.pathname === "/seo-etat.json") {
      const f = await env.ASSETS.fetch(new URL("/seo-etat.json", u));
      const h = new Headers(ENTETES);
      h.set("Content-Type", "application/json; charset=utf-8"); h.set("Access-Control-Allow-Origin", "https://app.referee-tracker.fr");
      h.set("Vary", "Origin"); h.set("Cache-Control", "no-cache"); h.set("X-Robots-Tag", "noindex");
      return new Response(f.ok ? f.body : JSON.stringify({ erreur: "absente" }), { status: f.ok ? 200 : 404, headers: h });
    }
    // /index.html, /en/index.html… : une seule adresse par page pour Google, celle du dossier (paramètres gardés).
    if (u.pathname.endsWith("/index.html")) {
      u.pathname = u.pathname.slice(0, -"index.html".length);
      return Response.redirect(u.toString(), 301);
    }
    // Boutique : pages produits écrites à la volée d'après le catalogue. En cas de souci, on retombe sur le site normal.
    let r = null;
    try { r = await routeBoutique(u, env, fetch); } catch (e) { r = null; }
    if (r && r.status >= 300 && r.status < 400) return r;
    // Dossier (/, /en/, /guides/…) : on sert son index.html, sans changer l'adresse.
    const chemin = u.pathname.endsWith("/") ? u.pathname + "index.html" : u.pathname;
    if (!r) r = await env.ASSETS.fetch(new URL(chemin, u), req);
    let statut = r.status;
    if (statut === 404 && !u.pathname.endsWith("/") && !u.pathname.split("/").pop().includes(".")) {
      // Adresse sans « .html » : /guides/agenda-arbitre-basket -> /guides/agenda-arbitre-basket.html
      const page = await env.ASSETS.fetch(new URL(u.pathname + ".html", u));
      if (page.ok) { u.pathname += ".html"; return Response.redirect(u.toString(), 301); }
      // /guides -> /guides/ (comme GitHub Pages)
      const dossier = await env.ASSETS.fetch(new URL(u.pathname + "/index.html", u));
      if (dossier.ok) { u.pathname += "/"; return Response.redirect(u.toString(), 301); }
    }
    if (statut === 404) {
      r = await env.ASSETS.fetch(new URL("/404.html", u));
      statut = 404;
    }
    const h = new Headers(r.headers);
    for (const [k, v] of Object.entries(ENTETES)) h.set(k, v);
    const cache = statut === 404 ? "" : dureeCache(u.pathname);
    if (cache) h.set("Cache-Control", cache);
    const type = h.get("Content-Type") || "", v = await reglages(), P = preparation(v);
    if (statut === 200 && /xml/.test(type) && P.pages.length) {
      if (u.pathname === "/boutique/flux-google.xml" && enPreparation(P, ["/boutique/", "/en/shop/"])) return new Response("", { status: 404, headers: { "Cache-Control": "no-store" } });
      if (/^\/sitemap[\w-]*\.xml$/.test(u.pathname)) { h.set("Cache-Control", "no-cache"); return new Response(planFiltre(await r.text(), P), { status: 200, headers: h }); }
    }
    if (statut !== 200 || !/^text\/html/.test(type)) return new Response(r.body, { status: statut, headers: h });
    let html = null, prep = false;
    if (P.pages.length) { html = await r.text(); prep = enPreparation(P, [u.pathname].concat(equivalents(html))); }
    if (prep) { h.set("Cache-Control", "no-store"); h.set("X-Robots-Tag", "noindex"); h.delete("ETag"); h.delete("Last-Modified"); }
    h.delete("Content-Length");
    const voir = prep && await apercuOk(req, env);
    let rep = prep && !voir ? pagePrep(html, P, u.pathname, h) : new Response(html === null ? r.body : html, { status: 200, headers: h });
    const b = bandeauHtml(v), etiquette = voir ? '<div style="position:fixed;top:80px;right:12px;z-index:70;background:#F5B400;color:#111;font:700 12px/1 system-ui,sans-serif;padding:8px 12px;border-radius:999px">Aperçu : page en préparation</div>' : "";
    if (voir) rep = new HTMLRewriter().on("head", { element: (e) => e.append('<meta name="robots" content="noindex">', { html: true }) }).transform(rep);
    return b || etiquette ? new HTMLRewriter().on("body", { element: (e) => { e.prepend(b + etiquette, { html: true }); } }).transform(rep) : rep;
  },
};
