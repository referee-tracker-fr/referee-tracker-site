// Sert les fichiers du site et ajoute les en-têtes de sécurité (impossibles sur GitHub Pages).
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
    // Dossier (/, /en/, /guides/…) : on sert son index.html, sans changer l'adresse.
    const chemin = u.pathname.endsWith("/") ? u.pathname + "index.html" : u.pathname;
    let r = await env.ASSETS.fetch(new URL(chemin, u), req);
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
    return new Response(r.body, { status: statut, headers: h });
  },
};
