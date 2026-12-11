// Pages produits de la boutique Third Team, écrites par le worker du site (référencement, 03/12/2026).
//   /boutique/<id>/ et /en/shop/<id>/ : la page boutique, avec en tête le résumé du produit (titre, photo, prix, description),
//     ses balises (title, description, canonical, hreflang, Open Graph) et ses données structurées Product / ProductGroup.
//   /sitemap-boutique.xml : plan des pages produits (FR + EN, photos).
//   /boutique/flux-google.xml : flux produits pour Google Merchant Center (fiches gratuites), une ligne par coloris et taille.
// Le catalogue vient de la base (lecture publique rt_boutique_catalogue : fiches visibles, sans aucune donnée interne)
// et l'état de la vente de rt_boutique_public ; les deux sont gardés 5 minutes en cache chez Cloudflare.
// Aucune dépendance : fonctions pures (testables dans un navigateur), sauf lireBoutique qui interroge la base.

export const SITE = "https://www.referee-tracker.fr";
const SB = "https://jlstedchnmdteazuqbly.supabase.co";
const CLE = "sb_publishable_B1w244FrkzbIn-SZ-T_z8w_4HVg9stb";   // clé publique (publishable), la même que boutique.js : pas un secret
export const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Mêmes règles que le site et les CGV : livraison en France, fabriqué à la commande (expédié sous 21 jours), retour sous 14 jours à
// la charge du client. Grille de port lue dans rt_boutique_public.livraison ; à défaut, celle du 03/12.
const PORT_DEFAUT = { seuil: 5900, relais: [449, 0], domicile: [749, 399] };
const DELAI = { fabrique: [1, 21], stock: [1, 5], transport: [2, 5] };   // jours ouvrés : préparation min-max, acheminement min-max

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const xml = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
const T = (paire, en) => String((Array.isArray(paire) ? (en ? paire[1] || paire[0] : paire[0]) : paire) || "");
// Photos ajoutées dans l'admin (espace de stockage Supabase) : servies depuis le domaine du site (/boutique/photos/…), que Google
// et Merchant Center rattachent au site vérifié.
const STOCKAGE = SB + "/storage/v1/object/public/boutique-photos/";
const absolu = (src) => (src.startsWith(STOCKAGE) ? SITE + "/boutique/photos/" + src.slice(STOCKAGE.length) : /^https?:\/\//.test(src) ? src : SITE + src);
const prixTxt = (c, en) => { const e = Math.floor(c / 100), d = String(c % 100).padStart(2, "0"); return en ? "€" + e + "." + d : e + "," + d + " €"; };
const prixNum = (c) => (c / 100).toFixed(2);
const couper = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); if (s.length <= n) return s; const t = s.slice(0, n - 1); return t.slice(0, Math.max(t.lastIndexOf(" "), n - 20)) + "…"; };
export const urlProduit = (id, en) => SITE + (en ? "/en/shop/" : "/boutique/") + id + "/";

/** Catalogue public + état de la vente. null si la base ne répond pas ou si le catalogue est vide. */
export async function lireBoutique(fetchFn) {
  const opt = { headers: { apikey: CLE, Accept: "application/json" }, cf: { cacheTtl: 300, cacheEverything: true } };
  const [rc, rv] = await Promise.all([fetchFn(SB + "/rest/v1/rpc/rt_boutique_catalogue", opt), fetchFn(SB + "/rest/v1/rpc/rt_boutique_public", opt)]);
  if (!rc.ok) return null;
  const fiches = await rc.json().catch(() => null), vente = rv.ok ? await rv.json().catch(() => ({})) : {};
  return Array.isArray(fiches) && fiches.length ? { fiches: fiches.filter((f) => f && ID.test(String(f.id)) && f.visible !== false), vente: vente || {} } : null;
}

export const enVente = (f, v) => v?.actif === true && f.visible !== false && Number(f.drop) > 0 && Number.isInteger(f.prix) && f.prix > 0;   // 05/12 : plus de vagues (drops)
// 05/12 : « pas en vente » (drop 0) = masqué, comme sur la boutique : ni page produit, ni plan du site.
const proposee = (f) => Number(f.drop) > 0;
const commandables = (f) => (f.couleurs || []).filter((c) => !(f.surDemande || []).includes(c.k));
// 06/12 : deux collections de vêtements. « tc » = Table Crew (officiels de table de marque, page /boutique/table-crew/) ; sinon Third Team.
const tc = (f) => f.collection === "tc" && f.cat !== "equip";
const marque = (f) => (f.cat === "equip" ? (f.equip?.marques || [])[0] || "Referee Tracker" : tc(f) ? "Table Crew" : "Third Team");
const propre = (f) => f.cat !== "equip";   // marque propre (Third Team, Table Crew) : référence maison (mpn), pas de code-barres
// Catégorie de la classification Google, d'après la désignation (numéros vérifiés le 03/12/2026 dans taxonomy-with-ids).
const CATEGORIES = [[/sifflet|whistle|pack/i, "6730"], [/gourde|bidon|bottle/i, "3809"], [/sac à dos|backpack/i, "100"], [/sac|bag/i, "103"], [/chaussette|sock/i, "209"],
  [/\bcasquette\b|\bcap\b|\btrucker\b/i, "173"], [/short/i, "207"], [/veste|jacket|coupe-vent/i, "5598"], [/t-shirt|tee|polo|débardeur|sweat|hoodie|zip|haut/i, "212"]];
// La désignation d'abord (« T-shirt oversize »), le nom ensuite (« Tee Whistle » n'est pas un sifflet).
const categorie = (f) => { for (const t of [T(f.type, false), T(f.nom, false)]) { const c = CATEGORIES.find(([r]) => r.test(t)); if (c) return c[1]; } return ""; };
const HABILLEMENT = ["212", "207", "5598", "209", "173"];   // Google exige alors genre, âge, coloris et taille
const sku = (f, c, t) => [f.id, c, t].filter(Boolean).join("-").replace(/[^A-Za-z0-9-]/g, "-").replace(/-+/g, "-");
const urlVariante = (f, en, c, t) => urlProduit(f.id, en) + (c || t ? "?" + [c ? "color=" + encodeURIComponent(c) : "", t ? "size=" + encodeURIComponent(t) : ""].filter(Boolean).join("&") : "");
/** Photos d'un coloris (premier design), sinon du premier coloris qui en a : adresses absolues. */
function photos(f, c) {
  const I = f.images || {}, k = I[c] ? c : (f.couleurs || []).map((x) => x.k).find((x) => I[x]);
  if (!k) return [];
  const g = I[k], d = g._ ? "_" : Object.keys(g)[0];
  return (g[d] || []).map((v) => absolu(String(v[0] || ""))).filter(Boolean);
}
const tailles = (f) => { const t = [...(f.tailles || [])]; (f.femme?.tailles || []).forEach((x) => { if (!t.includes(x)) t.push(x); }); return t; };
function description(f, en) {
  const pts = ((f.points || [])[en ? 1 : 0] || (f.points || [])[0] || []).join(". ");
  return [T(f.accroche, en), pts ? pts + "." : "", f.compo && T(f.compo, en) ? (en ? "Composition: " : "Composition : ") + T(f.compo, en) : ""].filter(Boolean).join(" ").replace(/\.\./g, ".");
}
// Google coupe les titres vers 60 signes : la première forme assez courte gagne (la désignation saute en premier, jamais le public visé).
function titre(f, en) {
  const nom = T(f.nom, en), type = T(f.type, en), m = " | " + (tc(f) ? "Table Crew" : "Third Team");
  const pour = en ? (tc(f) ? " for table officials" : " for basketball referees") : f.cat === "equip" ? " d'arbitre" : tc(f) ? " OTM basket" : " arbitre de basket";
  const long = type.toLowerCase() === nom.toLowerCase() ? nom : nom + " – " + type;
  return [long + pour + m, long + pour, nom + pour + m].find((t) => t.length <= 60) || nom + m;
}

// ---------- données structurées (Google : « fiches marchand » et « extraits de produit ») ----------
function livraisonLD(f, v) {
  const g = v?.livraison && typeof v.livraison === "object" ? v.livraison : PORT_DEFAUT, d = f.fabrique === false ? DELAI.stock : DELAI.fabrique;
  const delai = { "@type": "ShippingDeliveryTime", handlingTime: { "@type": "QuantitativeValue", minValue: d[0], maxValue: d[1], unitCode: "DAY" },
    transitTime: { "@type": "QuantitativeValue", minValue: DELAI.transport[0], maxValue: DELAI.transport[1], unitCode: "DAY" } };
  const sous = f.prix >= (Number(g.seuil) || PORT_DEFAUT.seuil) ? 1 : 0;   // un seul article : au-dessus du seuil, le tarif réduit s'applique
  return ["relais", "domicile"].filter((m) => Array.isArray(g[m])).map((m) => ({ "@type": "OfferShippingDetails",
    shippingLabel: m === "relais" ? "Point relais Mondial Relay" : "Domicile",
    shippingRate: { "@type": "MonetaryAmount", value: prixNum(Number(g[m][sous]) || 0), currency: "EUR" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "FR" }, deliveryTime: delai }));
}
const RETOUR_LD = { "@type": "MerchantReturnPolicy", applicableCountry: "FR", returnPolicyCountry: "FR", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 14, returnMethod: "https://schema.org/ReturnByMail", returnFees: "https://schema.org/ReturnFeesCustomerResponsibility" };
export function donneesProduit(f, v, en) {
  const url = urlProduit(f.id, en), nom = T(f.nom, en), vend = enVente(f, v), cols = commandables(f), tl = tailles(f);
  // Disponibilité : Google n'accepte pas « MadeToOrder » ; l'article est commandable, le délai de préparation (21 jours au plus) est
  // donné par shippingDetails.handlingTime.
  const offre = (c, t) => ({ "@type": "Offer", url: urlVariante(f, en, c, t), price: prixNum(f.prix), priceCurrency: "EUR",
    availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition",
    shippingDetails: livraisonLD(f, v), hasMerchantReturnPolicy: RETOUR_LD });
  const base = { name: nom, description: couper(description(f, en), 4900), brand: { "@type": "Brand", name: marque(f) }, category: T(f.type, en),
    ...(HABILLEMENT.includes(categorie(f)) ? { audience: { "@type": "PeopleAudience", suggestedGender: "Unisex", suggestedMinAge: 13 } } : {}) };
  // Variantes : une par coloris commandable × taille (ProductGroup), sinon un seul produit.
  if (vend && (cols.length > 1 || tl.length > 1)) {
    return { "@context": "https://schema.org", "@type": "ProductGroup", "@id": url + "#produit", productGroupID: f.id, url, ...base, image: photos(f, cols[0]?.k).slice(0, 6),
      variesBy: [cols.length > 1 ? "https://schema.org/color" : null, tl.length > 1 ? "https://schema.org/size" : null].filter(Boolean),
      hasVariant: cols.flatMap((c) => (tl.length ? tl : [""]).map((t) => { const s = sku(f, c.k, t);
        return { "@type": "Product", sku: s, ...(propre(f) ? { mpn: s } : {}), name: [nom, T([c.fr, c.en], en), t].filter(Boolean).join(" – "), color: T([c.fr, c.en], en),
          ...(t ? { size: t } : {}), image: photos(f, c.k).slice(0, 3), offers: offre(c.k, t) }; })) };
  }
  const p = { "@context": "https://schema.org", "@type": "Product", "@id": url + "#produit", sku: f.id, ...(propre(f) ? { mpn: f.id } : {}), url, ...base, image: photos(f, cols[0]?.k).slice(0, 6) };
  if (cols.length === 1) p.color = T([cols[0].fr, cols[0].en], en);
  if (vend) p.offers = offre(cols.length === 1 ? cols[0].k : "", "");
  return p;
}
function filAriane(f, en) {
  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: en ? "Home" : "Accueil", item: SITE + (en ? "/en/" : "/") },
    { "@type": "ListItem", position: 2, name: en ? "Shop" : "Boutique", item: SITE + (en ? "/en/shop/" : "/boutique/") },
    ...(tc(f) ? [{ "@type": "ListItem", position: 3, name: "Table Crew", item: SITE + (en ? "/en/shop/table-crew/" : "/boutique/table-crew/") }] : []),
    { "@type": "ListItem", position: tc(f) ? 4 : 3, name: T(f.nom, en), item: urlProduit(f.id, en) }] };
}
const ld = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>";

// ---------- page produit : la page boutique réécrite ----------
/** html : /boutique/index.html (ou /en/shop/index.html) ; f : la fiche ; v : état de la vente. */
export function pageProduit(html, f, v, en) {
  const nom = T(f.nom, en), type = T(f.type, en), url = urlProduit(f.id, en), vend = enVente(f, v), cols = commandables(f), tl = tailles(f);
  const img = photos(f, cols[0]?.k)[0] || SITE + "/img/boutique/couverture.jpg";
  const desc = couper(T(f.accroche, en) || description(f, en), 155);
  const pts = (f.points || [])[en ? 1 : 0] || [];
  const coloris = cols.map((c) => T([c.fr, c.en], en)).join(", ");
  const tailleTxt = tl.length ? (tl.length > 2 ? tl[0] + (en ? " to " : " à ") + tl[tl.length - 1] : tl.join(", ")) : "";
  const L = en ? { fil: "Shop", couleurs: "Colours", tailles: "Sizes", femme: "Men's and women's fit", compo: "Composition", choisir: "Choose my size and order", voir: "See the product",
      bientot: "Coming soon", livr: "Made to order, shipped within 3 weeks · Relay point delivery in France · 14-day returns" }
    : { fil: "Boutique", couleurs: "Coloris", tailles: "Tailles", femme: "Modèle homme et femme", compo: "Composition", choisir: "Choisir ma taille et commander", voir: "Voir le produit",
      bientot: "Bientôt disponible", livr: "Fabriqué à la commande, expédié sous 3 semaines · Livraison en point relais partout en France · Retour sous 14 jours" };
  const racine = (en ? "/en/shop/" : "/boutique/") + (tc(f) ? "table-crew/" : "");   // le fil d'Ariane ramène à la collection de la pièce
  const bloc = '<section class="bq-ssr" aria-labelledby="bq-ssr-t"><div class="wrap bq-ssr-g">' +
    '<div class="bq-ssr-i"><img src="' + esc(img.startsWith(SITE + "/") ? img.slice(SITE.length) : img) + '" alt="' + esc(nom + ", " + type + (cols[0] ? " " + T([cols[0].fr, cols[0].en], en).toLowerCase() : "")) + '" width="600" height="600" fetchpriority="high"></div>' +
    '<div class="bq-ssr-t"><nav class="bq-ssr-fil" aria-label="' + (en ? "Breadcrumb" : "Fil d'Ariane") + '"><a href="' + racine + '">' + (tc(f) ? "Table Crew" : L.fil) + "</a> › <span>" + esc(nom) + "</span></nav>" +
    '<h1 id="bq-ssr-t">' + esc(nom) + '</h1><p class="bq-ssr-type">' + esc(type) + "</p>" +
    '<p class="bq-ssr-prix">' + esc(prixTxt(f.prix, en)) + (vend ? "" : ' <span class="bq-ssr-bientot">' + L.bientot + "</span>") + "</p>" +
    (T(f.accroche, en) ? "<p>" + esc(T(f.accroche, en)) + "</p>" : "") + (pts.length ? "<ul>" + pts.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "") +
    '<p class="bq-ssr-m">' + [coloris ? L.couleurs + (en ? ": " : " : ") + esc(coloris) : "", tailleTxt ? L.tailles + (en ? ": " : " : ") + esc(tailleTxt) : "", f.femme ? L.femme : ""].filter(Boolean).join(" · ") + "</p>" +
    (f.compo && T(f.compo, en) ? '<p class="bq-ssr-m">' + L.compo + (en ? ": " : " : ") + esc(T(f.compo, en)) + "</p>" : "") +
    '<p class="bq-ssr-m">' + (f.cat === "equip" ? esc(T(f.equip?.delai, en)) : L.livr) + "</p>" +
    '<a class="btn btn-gold bq-ssr-choisir" data-id="' + esc(f.id) + '" href="' + esc(url) + '">' + (vend ? L.choisir : L.voir) + "</a></div></div></section>";
  const urlFr = urlProduit(f.id, false), urlEn = urlProduit(f.id, true);
  const r = (motif, val) => { html = html.replace(motif, val); };
  r(/<title>[\s\S]*?<\/title>/, "<title>" + esc(titre(f, en)) + "</title>");
  r(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(desc) + '">');
  r(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + url + '">');
  r(/<link rel="alternate" hreflang="fr" href="[^"]*">/, '<link rel="alternate" hreflang="fr" href="' + urlFr + '">');
  r(/<link rel="alternate" hreflang="en" href="[^"]*">/, '<link rel="alternate" hreflang="en" href="' + urlEn + '">');
  r(/<link rel="alternate" hreflang="x-default" href="[^"]*">/, '<link rel="alternate" hreflang="x-default" href="' + urlFr + '">');
  r(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + esc(nom + " | " + (tc(f) ? "Table Crew" : "Third Team")) + '">');
  r(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + esc(desc) + '">');
  r(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + url + '">');
  r(/<meta property="og:image" content="[^"]*">/, '<meta property="og:image" content="' + esc(img) + '">');
  r(/<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="product">');
  r(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"OnlineStore"[\s\S]*?<\/script>\s*/, "");   // livraison et retours : sur /boutique/ seulement
  r(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ld(filAriane(f, en)));
  r(/<meta property="og:image" content="[^"]*">/, (m) => m + '<meta property="og:image:alt" content="' + esc(nom + ", " + type) + '">');
  // Données Product seulement quand l'article est en vente (Google exige une offre ; boutique fermée = simple page de présentation).
  r("</head>", (vend ? ld(donneesProduit(f, v, en)) + '<meta property="product:price:amount" content="' + prixNum(f.prix) + '"><meta property="product:price:currency" content="EUR">' : "") + "</head>");
  r(/<section class="bq-hero">[\s\S]*?<\/section>/, bloc);
  return html;
}

// ---------- plan du site des produits ----------
export function planProduits(fiches) {
  const u = (f, en) => { const im = photos(f, commandables(f)[0]?.k)[0];
    return "<url><loc>" + xml(urlProduit(f.id, en)) + "</loc>" +
      '<xhtml:link rel="alternate" hreflang="fr" href="' + xml(urlProduit(f.id, false)) + '"/><xhtml:link rel="alternate" hreflang="en" href="' + xml(urlProduit(f.id, true)) + '"/>' +
      '<xhtml:link rel="alternate" hreflang="x-default" href="' + xml(urlProduit(f.id, false)) + '"/>' + (im ? "<image:image><image:loc>" + xml(im) + "</image:loc></image:image>" : "") + "</url>"; };
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    fiches.filter(proposee).map((f) => u(f, false) + "\n" + u(f, true)).join("\n") + "\n</urlset>\n";
}

// ---------- flux Google Merchant Center (fiches gratuites) ----------
// Une ligne par coloris commandable × taille, regroupées par item_group_id. Seulement les articles en vente.
// Délai de préparation en jours ouvrés : fabriqué à la commande ≈ 15 jours ouvrés au plus (21 jours calendaires), stock 1 à 3.
export function fluxGoogle(fiches, v) {
  const g = v?.livraison && typeof v.livraison === "object" ? v.livraison : PORT_DEFAUT;
  const items = [];
  fiches.filter((f) => enVente(f, v)).forEach((f) => {
    // Habillement (genre, âge, taille exigés) : catégorie connue, ou textile de la marque sans catégorie (jogger…), hors serviette.
    const cols = commandables(f), tl = tailles(f), desc = couper(description(f, false), 4900), cat = categorie(f),
      hab = HABILLEMENT.includes(cat) || (!cat && ["ext", "sport"].includes(f.cat) && tl.length > 0 && !/serviette|towel/i.test(T(f.type, false)));
    cols.forEach((c) => (tl.length ? tl : [""]).forEach((t) => {
      const ims = photos(f, c.k), sous = f.prix >= (Number(g.seuil) || PORT_DEFAUT.seuil) ? 1 : 0, id = sku(f, c.k, t);
      items.push("<item>" +
        "<g:id>" + xml(id.slice(0, 50)) + "</g:id>" +
        "<g:item_group_id>" + xml(f.id) + "</g:item_group_id>" +
        "<g:title>" + xml(couper([T(f.nom, false), propre(f) ? T(f.type, false) + " arbitre basket" : T(f.type, false), c.fr, t ? "taille " + t : ""].filter(Boolean).join(" – "), 150)) + "</g:title>" +
        "<g:description>" + xml(desc) + "</g:description>" +
        "<g:link>" + xml(urlVariante(f, false, c.k, t)) + "</g:link>" +
        (ims[0] ? "<g:image_link>" + xml(ims[0]) + "</g:image_link>" : "") + ims.slice(1, 6).map((i) => "<g:additional_image_link>" + xml(i) + "</g:additional_image_link>").join("") +
        "<g:availability>in_stock</g:availability>" +
        "<g:price>" + prixNum(f.prix) + " EUR</g:price>" +
        "<g:brand>" + xml(marque(f)) + "</g:brand>" +
        "<g:condition>new</g:condition>" +
        (propre(f) ? "<g:mpn>" + xml(id.slice(0, 70)) + "</g:mpn>" : "<g:identifier_exists>no</g:identifier_exists>") +
        (cat ? "<g:google_product_category>" + cat + "</g:google_product_category>" : "") +
        "<g:product_type>" + xml("Boutique > " + T(f.type, false)) + "</g:product_type>" +
        (/^pack-/.test(f.id) ? "<g:is_bundle>yes</g:is_bundle>" : "") +
        (hab ? "<g:age_group>adult</g:age_group><g:gender>unisex</g:gender>" : "") +
        "<g:color>" + xml(c.fr) + "</g:color>" + (t ? "<g:size>" + xml(t) + "</g:size>" : "") +
        "<g:min_handling_time>1</g:min_handling_time><g:max_handling_time>" + (f.fabrique === false ? 3 : 15) + "</g:max_handling_time>" +
        "<g:shipping><g:country>FR</g:country><g:service>Point relais</g:service><g:price>" + prixNum(Number((g.relais || [])[sous]) || 0) + " EUR</g:price></g:shipping>" +
        "<g:shipping><g:country>FR</g:country><g:service>Domicile</g:service><g:price>" + prixNum(Number((g.domicile || [])[sous]) || 0) + " EUR</g:price></g:shipping>" +
        "</item>");
    }));
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>\n<title>Third Team – Referee Tracker</title><link>' + SITE + "/boutique/</link>" +
    "<description>Vêtements et équipement pour arbitres de basket</description>\n" + items.join("\n") + "\n</channel></rss>\n";
}

// ---------- aiguillage (appelé par worker.js avant les fichiers du site) ----------
/** Réponse pour les adresses de la boutique, ou null (le worker sert alors le fichier demandé, comme avant). */
export async function routeBoutique(u, env, fetchFn) {
  // Photos ajoutées dans l'admin : relues dans l'espace de stockage public et servies sous le domaine du site (cache 1 jour).
  if (u.pathname.startsWith("/boutique/photos/")) {
    const chemin = u.pathname.slice("/boutique/photos/".length);
    if (!/^[a-z0-9-]{2,40}\/[A-Za-z0-9._-]{1,120}\.(jpe?g|png|webp)$/.test(chemin)) return null;
    const r = await fetchFn(STOCKAGE + chemin, { cf: { cacheTtl: 86400, cacheEverything: true } });
    if (!r.ok) return null;
    return new Response(r.body, { headers: { "Content-Type": r.headers.get("Content-Type") || "image/jpeg", "Cache-Control": "public, max-age=86400" } });
  }
  // Anciennes adresses de fiche (?article=…&color=…) : redirigées vers la page du produit (une seule adresse par produit pour Google).
  const ancien = /^\/(boutique|en\/shop)\/$/.exec(u.pathname), art = u.searchParams.get("article");
  if (ancien && art && ID.test(art) && !u.searchParams.has("commande") && !u.searchParams.has("suivi")) {
    const q = new URLSearchParams(); ["color", "size"].forEach((k) => { if (u.searchParams.get(k)) q.set(k, u.searchParams.get(k)); });
    return Response.redirect(SITE + "/" + ancien[1] + "/" + art + "/" + (q.toString() ? "?" + q : ""), 301);
  }
  const m = /^\/(boutique|en\/shop)\/([a-z0-9]+(?:-[a-z0-9]+)*)(\/?)$/.exec(u.pathname);
  const plan = u.pathname === "/sitemap-boutique.xml", flux = u.pathname === "/boutique/flux-google.xml";
  if (!m && !plan && !flux) return null;
  if (m && m[2] === "photos") return null;
  const B = await lireBoutique(fetchFn).catch(() => null);
  if (plan || flux) {
    if (!B) return new Response("Catalogue indisponible", { status: 503, headers: { "Retry-After": "600", "Content-Type": "text/plain; charset=utf-8" } });
    return new Response(plan ? planProduits(B.fiches) : fluxGoogle(B.fiches, B.vente), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=900" } });
  }
  const en = m[1] === "en/shop", id = m[2];
  if (!m[3]) return Response.redirect(SITE + "/" + m[1] + "/" + id + "/" + u.search, 301);
  const f = B ? B.fiches.find((x) => x.id === id) : null;
  if (B && (!f || !proposee(f))) return null;   // produit inconnu, masqué ou pas en vente : page 404 habituelle
  // Une pièce Table Crew s'affiche dans la page Table Crew (son catalogue, sa couleur), les autres dans la page Third Team.
  const page = await env.ASSETS.fetch(new URL((en ? "/en/shop/" : "/boutique/") + (f && tc(f) ? "table-crew/" : "") + "index.html", u));
  if (!page.ok) return null;
  let html = await page.text();
  // Base injoignable : la page boutique ouvre la fiche toute seule (catalogue de secours), mais n'est pas indexée sous cette adresse.
  html = f ? pageProduit(html, f, B.vente, en) : html.replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex, follow">');
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
