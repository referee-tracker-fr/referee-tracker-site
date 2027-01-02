// Sert les fichiers du site et ajoute les en-têtes de sécurité (impossibles sur GitHub Pages).
// 03/12/2026 : pages produits de la boutique (/boutique/<id>/, /en/shop/<id>/), plan des produits et flux Google (boutique-pages.js).
import { routeBoutique, lireBoutique } from "./boutique-pages.js";
import { blocEquipe } from "./equipe.js";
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
// - les pages en préparation (pub.site.preparation, réglées dans l'admin) : floutées, avec une carte « en préparation » par-dessus.
// Relus au plus toutes les 60 s ; si la base ne répond pas en 1,5 s, on garde le dernier état connu (jamais de page ralentie ou cassée).
const SB = "https://jlstedchnmdteazuqbly.supabase.co", CLE_PUB = "sb_publishable_B1w244FrkzbIn-SZ-T_z8w_4HVg9stb";
const LIEN_SITE = /^(\/(?![\/\\])|https:\/\/(www\.)?referee-tracker\.fr\/)/;   // même règle que le serveur de l'admin
const SITE = "https://www.referee-tracker.fr";
// Floutées si la base n'a jamais répondu depuis le démarrage, ou si la clé « preparation » est absente : par sécurité, Tarifs et Boutique FR/EN.
export const FLOU_SECOURS = ["/tarifs.html", "/en/pricing.html", "/boutique/", "/en/shop/"];
// Jamais floutées, même avec « * » : pages que la loi ou les comptes existants exigent lisibles, et l'inscription (bouton de la carte).
export const JAMAIS_FLOU = ["/mon-compte.html", "/en/my-account.html", "/supprimer-mon-compte.html", "/en/delete-account.html", "/aide.html", "/en/help.html",
  "/etat.html", "/en/status.html", "/mentions-legales.html", "/confidentialite.html", "/cgu.html", "/cgv.html", "/en/terms-of-sale.html",
  "/resiliation.html", "/en/cancel-subscription.html", "/inscription.html", "/signup.html", "/404.html"];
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
// Rubrique d'une page (FR ou EN) : sert au choix des pages du bandeau, réglé dans l'admin.
export function rubriqueDe(c) {
  c = String(c || "/").replace(/^\/en(?=\/)/, "");
  if (c === "/" || c === "/index.html") return "accueil";
  if (/^\/(application|app)\//.test(c)) return "application";
  if (c.startsWith("/otm/")) return "otm";
  if (c.startsWith("/clips/")) return "clips";
  if (/^\/(tarifs|pricing|panier|cart)\.html$/.test(c)) return "tarifs";
  if (/^\/(boutique|shop)\//.test(c)) return "boutique";
  if (c.startsWith("/guides/")) return "guides";
  return "autres";
}
// Fréquentation (02/01/2027) : « +1 » par page vue, compté ici, côté serveur. Rien n'est lu ni écrit dans le navigateur ; ni adresse IP
// ni identifiant ne partent vers la base : seulement la page (sans ses paramètres), le site d'où vient la visite, le type d'appareil et
// la langue. Les robots qui se déclarent et les préchargements ne sont pas comptés.
const ROBOT = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|curl|wget|python|http-client|facebookexternalhit|whatsapp|telegram|discord/i;
export function vue(req, u) {
  const ua = req.headers.get("User-Agent") || "";
  if (req.method !== "GET" || !ua || ROBOT.test(ua) || req.headers.get("Sec-Purpose") || req.headers.get("Purpose") === "prefetch") return null;
  let source = "direct";
  try { const r = new URL(req.headers.get("Referer") || ""); source = r.hostname === u.hostname ? "interne" : r.hostname.replace(/^www\./, "").slice(0, 60) || "direct"; } catch (e) { /* pas de provenance */ }
  const appareil = /iPad|Tablet/i.test(ua) ? "tablette" : /Mobi|Android|iPhone/i.test(ua) ? "telephone" : "ordinateur";
  return { p_chemin: u.pathname.slice(0, 120), p_source: source, p_appareil: appareil, p_langue: u.pathname.startsWith("/en/") ? "en" : "fr" };
}
function compter(req, u) {
  const v = vue(req, u); if (!v) return null;
  return fetch(SB + "/rest/v1/rpc/rt_site_vue", { method: "POST", headers: { apikey: CLE_PUB, "Content-Type": "application/json" }, body: JSON.stringify(v), signal: AbortSignal.timeout(2000) }).catch(() => {});
}
// Réglage : { actif, texte, texte_en?, lien?, ton (info | alerte | promo), debut?, fin?, pages? }. debut et fin : jours « AAAA-MM-JJ », heure de Paris, compris.
// pages : rubriques où le bandeau s'affiche (accueil, application, otm, clips, tarifs, boutique, guides, autres) ; vide ou absent = tout le site.
// Passé le dernier jour, le bandeau disparaît seul. Date illisible : rien n'est affiché (une promotion finie ne doit jamais rester).
const JOUR = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export function bandeauHtml(v, en, maintenant = new Date(), chemin = "") {
  const texte = v && v.actif === true ? (en && court(v.texte_en, 160)) || court(v.texte, 160) : "";
  if (texte && chemin && Array.isArray(v.pages) && v.pages.length && !v.pages.includes(rubriqueDe(chemin))) return "";
  if (!texte || [v.debut, v.fin].some((d) => d && !JOUR.test(d))) return "";
  const jour = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(maintenant);
  if ((v.debut && jour < v.debut) || (v.fin && jour > v.fin)) return "";
  const url = lien(v.lien), promo = v.ton === "promo", fond = promo ? "#F5B400" : v.ton === "alerte" ? "#B45309" : "#0B1F3B", encre = promo ? "#060D1F" : "#fff";
  const date = v.fin ? new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(v.fin)).replace(/^1 (?=\D)/, en ? "1 " : "1er ") : "";
  const fin = date ? ' <span>· ' + (en ? "until " : "jusqu'au ") + date + "</span>" : "";
  return "<style>body{padding-bottom:48px}@media (max-width:600px){body{padding-bottom:104px}}.rt-bandeau{position:fixed;left:0;right:0;bottom:0;z-index:60;background:" + fond + ";color:" + encre + ";font:600 14px/1.4 system-ui,sans-serif;text-align:center;padding:10px 16px calc(10px + env(safe-area-inset-bottom));box-shadow:0 -4px 16px rgba(0,0,0,.25)}.rt-bandeau span{white-space:nowrap}.rt-bandeau a{color:inherit;text-decoration:underline;margin-left:8px;white-space:nowrap}</style>" +
    '<div class="rt-bandeau" role="region" aria-label="' + (en ? "Announcement" : "Annonce") + '">' + echap(texte) + fin + (url ? '<a href="' + echap(url) + '">' + (en ? "Learn more" : "En savoir plus") + "</a>" : "") + "</div>";
}

/* ---------- Pages en préparation, floutées (pub.site.preparation, contrat de l'admin #95) ---------- */
const liste = (x) => (Array.isArray(x) ? x : []).filter((c) => typeof c === "string" && (c === "*" || c.startsWith("/"))).slice(0, 200);
const court = (x, n) => (typeof x === "string" ? x.trim().slice(0, n) : "");
const lien = (x) => (typeof x === "string" && LIEN_SITE.test(x) ? x : "");
// Réglage : { pages (préfixes ou ["*"]), exclues, titre, message, bouton_texte, bouton_lien, titre_en?, message_en?, bouton_texte_en? }.
// Absent (base jamais jointe, ou clé « preparation » manquante) : FLOU_SECOURS. « pages » vide = rien de flouté. Textes EN : repli sur le FR.
export function flou(v) {
  const f = v && typeof v === "object" && v.preparation && typeof v.preparation === "object" ? v.preparation : null, g = f || {};
  const fr = { titre: court(g.titre, 80), message: court(g.message, 300), bouton: { texte: court(g.bouton_texte, 40), lien: lien(g.bouton_lien) } };
  const en = { titre: court(g.titre_en, 80) || fr.titre, message: court(g.message_en, 300) || fr.message, bouton: { texte: court(g.bouton_texte_en, 40) || fr.bouton.texte, lien: fr.bouton.lien } };
  return { pages: f ? liste(f.pages) : FLOU_SECOURS, exclues: liste(f && f.exclues).filter((c) => c !== "*"), fr, en };
}
// Préfixes de chemin : « /boutique/ » vise tout le dossier, « /tarifs » vise /tarifs.html ; « * » vise tout le site.
// Une page et ses équivalents dans l'autre langue (liens hreflang) sont floutés ensemble ; aucune page de JAMAIS_FLOU ne l'est.
export function estFloue(F, chemins) {
  if (!F.pages.length || chemins.some((c) => JAMAIS_FLOU.includes(c) || (F.exclues || []).some((m) => c.startsWith(m)))) return false;
  return chemins.some((c) => F.pages.some((m) => m === "*" || c.startsWith(m)));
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
// Page floutée : le vrai contenu reste dessous, flouté et inerte ; la carte (même style que l'ancienne page Tarifs en préparation) est par-dessus.
// Appareil lent (classe « leger » posée par site.js) : contenu presque effacé au lieu du flou, qui coûte cher.
export function carteFlou(F, c) {
  const en = c.startsWith("/en/"), t = en ? F.en : F.fr, b = t.bouton.texte ? t.bouton : F.fr.bouton;
  const badge = t.badge || (en ? "Coming soon" : "En préparation");
  const titre = t.titre || (en ? "This page is coming soon" : "Cette page arrive bientôt");
  const message = t.message || (en ? "We are finishing this part of the site. In the meantime, you can sign up to the app." : "Nous finalisons cette partie du site. En attendant, tu peux t'inscrire à l'application.");
  const texte = b.texte || (en ? "Sign up" : "M'inscrire"), lien = b.lien || (en ? "/signup.html" : "/inscription.html");
  return "<style>main.rt-flou{filter:blur(12px);pointer-events:none;user-select:none}.leger main.rt-flou{filter:none;opacity:.08}" +
    ".prep{position:fixed;inset:72px 0 0;z-index:55;display:grid;place-items:center;padding:24px 20px;pointer-events:none}" +
    ".prep-c{pointer-events:auto;width:100%;max-width:480px;text-align:center;padding:34px 28px 30px;border-radius:24px;background:rgba(10,31,68,.92);border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 80px rgba(2,6,18,.55),inset 0 1px 0 rgba(255,255,255,.16)}" +
    ".prep-b{display:inline-flex;align-items:center;gap:8px;margin:0 0 16px;padding:6px 13px;border-radius:999px;background:rgba(245,180,0,.14);border:1px solid rgba(245,180,0,.4);color:var(--gold2);font-size:.86rem;font-weight:700}" +
    ".prep-b::before{content:\"\";width:7px;height:7px;border-radius:50%;background:var(--gold)}" +
    ".prep-c h2{margin:0 0 10px;font-size:clamp(1.6rem,4.5vw,2.1rem);line-height:1.15;letter-spacing:-.01em;color:#fff}" +
    ".prep-c p{margin:0 auto 24px;max-width:380px;color:#D5DDEC;line-height:1.6}@media (max-width:480px){.prep-c .btn{width:100%;justify-content:center}}</style>" +
    '<div class="prep" role="region" aria-labelledby="prep-h"><div class="prep-c"><span class="prep-b">' + echap(badge) + "</span>" +
    '<h2 id="prep-h">' + echap(titre) + "</h2><p>" + echap(message) + '</p><a class="btn btn-gold" href="' + echap(lien) + '">' + echap(texte) + "</a></div></div>";
}
// Plan du site : les pages floutées (et leur équivalent dans l'autre langue) en sont retirées.
export function planFiltre(xml, F) {
  return xml.replace(/\s*<url>[\s\S]*?<\/url>/g, (bloc) => {
    const cs = [...bloc.matchAll(/(?:<loc>|href=")(https:\/\/www\.referee-tracker\.fr[^<"]*)/g)].map((m) => chemin(m[1])).filter(Boolean);
    return estFloue(F, cs) ? "" : bloc;
  });
}
// Aperçu pour Clément : /une-page?apercu=<clé> pose un cookie (empreinte de la clé, jamais la clé) qui retire le flou.
// La clé est le secret Cloudflare APERCU_CLE ; sans ce secret, l'aperçu est refusé. ?apercu=fin l'arrête.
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
  async fetch(req, env, ctx) {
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
    const type = h.get("Content-Type") || "", v = await reglages(), F = flou(v);
    if (statut === 200 && /xml/.test(type) && F.pages.length) {
      if (u.pathname === "/boutique/flux-google.xml" && estFloue(F, ["/boutique/", "/en/shop/"])) return new Response("", { status: 404, headers: { "Cache-Control": "no-store" } });
      if (/^\/sitemap[\w-]*\.xml$/.test(u.pathname)) { h.set("Cache-Control", "no-cache"); h.delete("Content-Length"); return new Response(planFiltre(await r.text(), F), { status: 200, headers: h }); }
    }
    if (statut !== 200 || !/^text\/html/.test(type)) return new Response(r.body, { status: statut, headers: h });
    let html = null, floue = false;
    if (F.pages.length) { html = await r.text(); floue = estFloue(F, [u.pathname].concat(equivalents(html))) && !(await apercuOk(req, env)); }
    if (floue) { h.set("Cache-Control", "no-store"); h.set("X-Robots-Tag", "noindex"); h.delete("ETag"); h.delete("Last-Modified"); }
    h.delete("Content-Length");
    const en = u.pathname.startsWith("/en/"), b = bandeauHtml(v, en, undefined, u.pathname);
    const c = compter(req, u); if (c && ctx && ctx.waitUntil) ctx.waitUntil(c);
    let w = new HTMLRewriter(), equipe = null;
    if (floue) w = w.on('meta[name="robots"]', { element: (e) => e.remove() })
      .on("head", { element: (e) => e.append('<meta name="robots" content="noindex">', { html: true }) })
      .on("main", { element: (e) => { e.setAttribute("class", ((e.getAttribute("class") || "") + " rt-flou").trim()); e.setAttribute("inert", ""); e.setAttribute("aria-hidden", "true"); } });
    // Bloc boutique « Équipe-toi » (equipe.js) : écrit seulement là où la page le demande.
    w = w.on("[data-equipe]", { element: async (e) => {
      if (equipe === null) { let B = null; try { B = await lireBoutique(fetch); } catch (x) { B = null; } equipe = blocEquipe(B, en); }
      e.setInnerContent(equipe, { html: true });
    } });
    const avant = (b || "") + (floue ? carteFlou(F, u.pathname) : "");
    if (avant) w = w.on("body", { element: (e) => { e.prepend(avant, { html: true }); } });
    return w.transform(new Response(html === null ? r.body : html, { status: 200, headers: h }));
  },
};
