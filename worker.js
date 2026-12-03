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

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === "referee-tracker.fr") {
      u.protocol = "https:";
      u.hostname = "www.referee-tracker.fr";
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
    return new Response(r.body, { status: statut, headers: h });
  },
};
