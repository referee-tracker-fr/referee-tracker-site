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

// Bandeau d'annonce réglé dans l'admin (fixé en bas de l'écran : l'en-tête du site est fixé en haut) (Paramètres > « Bandeau du site », clé pub.site), lu par la fonction publique rt_site_public.
// Relu au plus toutes les 60 s ; si la base ne répond pas en 1,5 s, la page part sans bandeau (jamais de page ralentie ou cassée).
const SB = "https://jlstedchnmdteazuqbly.supabase.co", CLE_PUB = "sb_publishable_B1w244FrkzbIn-SZ-T_z8w_4HVg9stb";
const LIEN_SITE = /^(\/(?![\/\\])|https:\/\/(www\.)?referee-tracker\.fr\/)/;   // même règle que le serveur de l'admin
let memoBandeau = { t: 0, html: "" };
const echap = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function bandeauHtml(v) {
  const texte = v && v.actif === true && typeof v.texte === "string" ? v.texte.trim().slice(0, 160) : "";
  if (!texte) return "";
  const lien = typeof v.lien === "string" && LIEN_SITE.test(v.lien) ? v.lien : "", fond = v.ton === "alerte" ? "#B45309" : "#0B1F3B";
  return '<style>body{padding-bottom:48px}.rt-bandeau{position:fixed;left:0;right:0;bottom:0;z-index:60;background:' + fond + ';color:#fff;font:600 14px/1.4 system-ui,sans-serif;text-align:center;padding:10px 16px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -4px 16px rgba(0,0,0,.25)}.rt-bandeau a{color:#fff;text-decoration:underline;margin-left:8px;white-space:nowrap}</style>' +
    '<div class="rt-bandeau" role="region" aria-label="Annonce">' + echap(texte) + (lien ? '<a href="' + echap(lien) + '">En savoir plus</a>' : "") + "</div>";
}
async function bandeau() {
  if (Date.now() - memoBandeau.t < 60000) return memoBandeau.html;
  let html = memoBandeau.html;
  try {
    const r = await fetch(SB + "/rest/v1/rpc/rt_site_public", { headers: { apikey: CLE_PUB }, signal: AbortSignal.timeout(1500), cf: { cacheTtl: 60, cacheEverything: true } });
    if (r.ok) html = bandeauHtml(await r.json());
  } catch (e) { /* base injoignable : on garde le dernier bandeau connu */ }
  memoBandeau = { t: Date.now(), html };
  return html;
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === "referee-tracker.fr") {
      u.protocol = "https:";
      u.hostname = "www.referee-tracker.fr";
      return Response.redirect(u.toString(), 301);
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
    const rep = new Response(r.body, { status: statut, headers: h });
    if (statut !== 200 || !/^text\/html/.test(h.get("Content-Type") || "")) return rep;
    const b = await bandeau();
    return b ? new HTMLRewriter().on("body", { element: (e) => { e.prepend(b, { html: true }); } }).transform(rep) : rep;
  },
};
