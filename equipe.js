// Bloc « Équipe-toi » (boutique Third Team mise en avant) : accueil, page Application, Mon compte après un paiement.
// Écrit par worker.js à la place de <div data-equipe></div>, d'après le catalogue public (lireBoutique, gardé 5 min en cache).
// Les articles : les plus rentables de l'étude ETUDES-2026-12-04/cadeau-fondateur.md (marge Hoodie Arch 7,66 €, Polo Arrival 7,07 €,
// Tee Everyday 5,53 €). C'EST ICI qu'on change la liste (identifiants du catalogue, dans l'ordre d'affichage).
export const EQUIPE = ["hoodie-arch", "polo-arrival", "tee-everyday"];

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const T = (p, en) => String((Array.isArray(p) ? (en ? p[1] || p[0] : p[0]) : p) || "");
const prix = (c, en) => { const e = Math.floor(c / 100), d = String(c % 100).padStart(2, "0"); return en ? "€" + e + "." + d : e + "," + d + " €"; };
// Première photo de face de la première couleur qui en a une.
function photo(f) {
  const I = f.images || {}, k = (f.couleurs || []).map((x) => x.k).find((x) => I[x]) || Object.keys(I)[0];
  const vues = k && I[k] ? I[k].A || Object.values(I[k])[0] : null;
  return Array.isArray(vues) && Array.isArray(vues[0]) && typeof vues[0][0] === "string" && vues[0][0].startsWith("/") ? vues[0][0] : "";
}
const STYLE = "<style>.equipe{margin:0 auto;max-width:920px;padding:56px 20px}.equipe-t{display:flex;align-items:end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:22px}" +
  ".equipe h2{margin:0;font:800 clamp(1.6rem,3.4vw,2.2rem)/1.15 var(--font,Montserrat,sans-serif);color:#fff}.equipe-t p{margin:6px 0 0;color:var(--muted,#A3B0CB)}" +
  ".equipe-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.equipe-a{display:block;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,.09);background:#0B1630;text-decoration:none;color:#fff;transition:transform .3s,border-color .2s}" +
  ".equipe .equipe-g a.equipe-a{color:#fff}.equipe-a:hover{transform:translateY(-4px);border-color:rgba(245,180,0,.5)}.equipe-a img{display:block;width:100%;height:260px;max-height:none;object-fit:contain;padding:14px;box-sizing:border-box;background:#fff}" +
  ".equipe-a span{display:flex;justify-content:space-between;gap:10px;padding:14px 16px;font-weight:700}.equipe-a b{color:var(--gold2,#FFD45C)}.equipe-bas{margin-top:18px;text-align:center}" +
  ".equipe-tag{display:inline-block;margin-left:8px;padding:4px 9px;border-radius:999px;background:rgba(245,180,0,.14);color:var(--gold2,#FFD45C);font-size:12px;font-weight:700;letter-spacing:0;line-height:1.3;vertical-align:middle}" +
  "@media (max-width:760px){.equipe{padding:40px 16px}.equipe-g{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 16px;scrollbar-width:none;margin:0 -16px;padding:0 16px 4px}.equipe-a{flex:0 0 62%;scroll-snap-align:start}.equipe-a img{height:200px}.equipe-a span{flex-direction:column;gap:2px}}</style>";

/** HTML du bloc. B = lireBoutique() ou null ; ouverte = la vente est ouverte. Sans catalogue : un lien simple vers la collection. */
export function blocEquipe(B, en) {
  const ouverte = !!(B && B.vente && B.vente.actif === true), dossier = en ? "/en/shop/" : "/boutique/";
  const fiches = B ? EQUIPE.map((id) => B.fiches.find((f) => f.id === id)).filter((f) => f && photo(f)) : [];
  const tag = ouverte ? "" : '<span class="equipe-tag">' + (en ? "Opening soon" : "Ouvre bientôt") + "</span>";
  const cartes = fiches.map((f) => '<a class="equipe-a" href="' + (ouverte ? dossier + f.id + "/" : dossier) + '"><img src="' + esc(photo(f)) + '" alt="' + esc(T(f.nom, en)) + '" width="600" height="600" loading="lazy">' +
    "<span>" + esc(T(f.nom, en)) + "<b>" + prix(f.prix, en) + "</b></span></a>").join("");
  return STYLE + '<section class="equipe" aria-labelledby="equipe-h"><div class="equipe-t"><div><h2 id="equipe-h">' + (en ? "Gear up" : "Équipe-toi") + tag + "</h2>" +
    "<p>" + (en ? "Third Team, the clothing line for referees and table officials." : "Third Team, la ligne de vêtements des arbitres et des officiels de table.") + "</p></div></div>" +
    (cartes ? '<div class="equipe-g">' + cartes + "</div>" : "") +
    '<p class="equipe-bas"><a class="btn btn-ghost" href="' + dossier + '">' + (en ? "See the collection" : "Voir la collection") + "</a></p></section>";
}
