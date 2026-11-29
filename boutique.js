// Boutique Third Team : catalogue, fiche article, panier (dans ce navigateur) et précommande.
// Les prix affichés ici servent à l'affichage : le serveur recalcule tout avant le paiement Stripe.
// La vente est fermée tant que la base ne l'ouvre pas (rt_boutique_public.actif).
(function () {
  "use strict";
  var page = document.querySelector(".bq");
  if (!page) return;
  var EN = page.dataset.lang === "en";
  var SB = "https://jlstedchnmdteazuqbly.supabase.co";
  var CLE = "sb_publishable_B1w244FrkzbIn-SZ-T_z8w_4HVg9stb"; // clé publique (publishable) : pas un secret
  var IMG = "/img/boutique/";
  var STOCK = "rt_boutique_panier";
  var TEXTILE = ["XS", "S", "M", "L", "XL", "XXL"];

  // cat : ext = Extérieur, sport = Sport, acc = Sacs & accessoires. drop : 1 = janvier 2027, 2 = drops suivants, 0 = sur devis (pas encore en vente).
  // couleurs : coloris en vente, le premier est celui par défaut. photos : coloris qui ont déjà leur jeu d'images
  // (fichiers img/boutique/{article}_{coloris}_{face|dos|trois-quarts|porte}.jpg) ; ajouter le coloris ici quand ses images arrivent.
  var A = [
    { id: "hoodie-arch", cat: "ext", prix: 4500, drop: 1, tailles: TEXTILE, couleurs: ["navy", "noir", "gris"], photos: ["navy", "noir", "gris"], fr: ["Hoodie Arch", "« Third Team » en relief au dos, RT sur le cœur. Molleton 280 g/m²."], en: ["Hoodie Arch", "\"Third Team\" print on the back, RT on the chest. 280 g/m² fleece."] },
    { id: "crewneck-varsity", cat: "ext", prix: 3500, drop: 2, tailles: TEXTILE, couleurs: ["navy", "noir", "gris"], photos: ["navy", "noir", "gris"], fr: ["Crewneck Varsity", "Insigne « 3 » sur le cœur. Molleton coton bio 280 g/m²."], en: ["Crewneck Varsity", "\"3\" badge on the chest. 280 g/m² organic cotton fleece."] },
    { id: "tee-whistle", cat: "ext", prix: 3200, drop: 1, tailles: TEXTILE, couleurs: ["noir", "ivoire"], photos: ["noir", "ivoire"], fr: ["Tee Whistle oversize", "« Third Team » et sifflet au dos, RT devant. Coton bio 220 g/m², coupe oversize."], en: ["Tee Whistle oversize", "\"Third Team\" and whistle on the back, RT on the front. 220 g/m² organic cotton, oversize fit."] },
    { id: "jogger-travel", cat: "ext", prix: 3900, drop: 2, tailles: TEXTILE, couleurs: ["navy", "noir", "gris"], photos: ["navy", "noir", "gris"], fr: ["Jogger Travel", "RT discret sur la cuisse. Molleton 280 g/m², assorti au hoodie et au crewneck."], en: ["Jogger Travel", "Small RT on the thigh. 280 g/m² fleece, matches the hoodie and crewneck."] },
    { id: "tee-everyday", cat: "ext", prix: 2500, drop: 2, tailles: TEXTILE, couleurs: ["navy", "noir", "blanc"], photos: ["navy", "noir", "blanc"], fr: ["Tee Everyday", "RT sur le cœur. Coton bio 190 g/m², coupe classique."], en: ["Tee Everyday", "RT on the chest. 190 g/m² organic cotton, classic fit."] },
    { id: "tee-long-sleeve", cat: "ext", prix: 2800, drop: 2, tailles: TEXTILE, couleurs: ["navy", "blanc"], photos: ["navy", "blanc"], fr: ["Tee Long Sleeve", "RT sur le cœur. Coton bio, manches longues."], en: ["Tee Long Sleeve", "RT on the chest. Organic cotton, long sleeves."] },
    { id: "polo-arrival", cat: "ext", prix: 3200, drop: 2, tailles: TEXTILE, couleurs: ["navy", "blanc"], photos: ["navy", "blanc"], fr: ["Polo Arrival", "Logo Referee Tracker sur le cœur. Pour arriver à la salle."], en: ["Polo Arrival", "Referee Tracker logo on the chest. For arriving at the venue."] },
    { id: "tee-session", cat: "sport", prix: 2200, drop: 1, tailles: TEXTILE, couleurs: ["navy", "blanc"], photos: ["navy", "blanc"], fr: ["Tee Session", "Logo Referee Tracker devant, « Third Team » au dos. Polyester respirant."], en: ["Tee Session", "Referee Tracker logo on the front, \"Third Team\" on the back. Breathable polyester."] },
    { id: "debardeur-session", cat: "sport", prix: 1800, drop: 2, tailles: TEXTILE, couleurs: ["navy", "noir"], photos: ["navy", "noir"], fr: ["Débardeur Session", "Logo Referee Tracker Third Team. Maillot de basket en polyester."], en: ["Session Tank", "Referee Tracker Third Team logo. Polyester basketball jersey."] },
    { id: "short-session", cat: "sport", prix: 2000, drop: 2, tailles: TEXTILE, couleurs: ["navy", "noir"], photos: ["navy", "noir"], fr: ["Short Session", "Logo Referee Tracker sur la jambe. Short de basket."], en: ["Session Shorts", "Referee Tracker logo on the leg. Basketball shorts."] },
    { id: "haut-warmup", cat: "sport", prix: 3900, drop: 2, tailles: TEXTILE, couleurs: ["noir"], photos: ["noir"], fr: ["Haut Warm-up ¼ zip", "RT et bandes aux couleurs de la marque. Polaire Polartherm."], en: ["Warm-up ¼ zip top", "RT and brand-colour stripes. Polartherm fleece."] },
    { id: "pantalon-warmup", cat: "sport", prix: 4900, drop: 2, tailles: TEXTILE, couleurs: ["noir"], photos: ["noir"], fr: ["Pantalon Warm-up", "RT sur la cuisse. Pantalon de survêtement."], en: ["Warm-up pants", "RT on the thigh. Track pants."] },
    { id: "veste-run-shell", cat: "sport", prix: 3500, drop: 2, tailles: TEXTILE, couleurs: ["noir"], photos: ["noir"], fr: ["Veste Run Shell", "RT sur le cœur. Coupe-vent à capuche."], en: ["Run Shell jacket", "RT on the chest. Hooded windbreaker."] },
    { id: "sac-matchday", cat: "acc", prix: 3200, drop: 2, tailles: null, couleurs: ["noir"], photos: ["noir"], fr: ["Sac Matchday", "RT sur le côté. Polyester 600D, compartiment chaussures."], en: ["Matchday bag", "RT on the side. 600D polyester, shoe compartment."] },
    { id: "casquette-rt", cat: "acc", prix: 1800, drop: 1, tailles: null, couleurs: ["navy", "noir"], photos: ["navy", "noir"], fr: ["Casquette RT", "RT devant. Casquette baseball, taille réglable."], en: ["RT cap", "RT on the front. Baseball cap, adjustable."] },
    { id: "serviette-courtside", cat: "acc", prix: 1500, drop: 2, tailles: null, couleurs: ["noir"], photos: ["noir"], fr: ["Serviette Courtside", "RT sur la bande lisse."], en: ["Courtside towel", "RT on the smooth band."] },
    { id: "sac-a-dos", cat: "acc", prix: 3500, drop: 2, tailles: null, couleurs: ["noir"], photos: ["noir"], fr: ["Sac à dos Courtside", "RT sur la poche avant."], en: ["Courtside backpack", "RT on the front pocket."] },
    { id: "chaussettes-court", cat: "acc", prix: 1200, drop: 0, tailles: null, couleurs: ["ivoire"], photos: ["ivoire"], fr: ["Chaussettes Court", "Bandes or, RT tricoté."], en: ["Court socks", "Gold stripes, knitted RT."] },
    { id: "bonnet-cuff", cat: "acc", prix: 1600, drop: 2, tailles: null, couleurs: ["navy", "noir"], photos: ["navy", "noir"], fr: ["Bonnet Cuff", "À revers, patch RT."], en: ["Cuff beanie", "Cuffed, RT patch."] },
    { id: "gourde-rt", cat: "acc", prix: 2200, drop: 2, tailles: null, couleurs: ["noir"], photos: ["noir"], fr: ["Gourde RT", "Logo Referee Tracker. Inox, 500 ml."], en: ["RT bottle", "Referee Tracker logo. Stainless steel, 500 ml."] },
    { id: "sifflet-rt", cat: "acc", prix: 1800, drop: 1, tailles: null, couleurs: ["noir"], photos: ["noir"], fr: ["Sifflet RT", "Fox 40 Classic d'origine, personnalisé RT."], en: ["RT whistle", "Genuine Fox 40 Classic, RT custom print."] },
    { id: "boite-sifflets", cat: "acc", prix: 1500, drop: 0, tailles: null, couleurs: ["navy"], photos: ["navy"], fr: ["Boîte à sifflets", "Étui rigide pour 2 sifflets."], en: ["Whistle case", "Hard case for 2 whistles."] },
    { id: "pack-arbitre", cat: "acc", prix: 3600, avant: 4000, drop: 1, tailles: TEXTILE, couleurs: ["navy", "blanc"], photos: ["navy", "blanc"], img: "tee-session", vues2: "sifflet-rt", fr: ["Pack Arbitre", "Le Tee Session et le Sifflet RT ensemble. La taille et le coloris choisis sont ceux du tee."], en: ["Referee pack", "The Session Tee and the RT whistle together. The size and colour you pick are the tee's."] }
  ];
  var COUL = { navy: ["#0A1F44", "Marine", "Navy"], noir: ["#111111", "Noir", "Black"], blanc: ["#FFFFFF", "Blanc", "White"], ivoire: ["#F1E9DA", "Ivoire", "Ivory"],
    gris: ["#A4A7AB", "Gris chiné", "Heather grey"], graphite: ["#45484D", "Graphite", "Graphite"] };
  function coul(k) { return COUL[k][EN ? 2 : 1]; }
  var ANGLES = ["face", "dos", "trois-quarts", "porte"];
  // Vues absentes de certains coloris (déclinaisons recolorées : la vue portée n'est gardée qu'en noir).
  var MANQUE = {"hoodie-arch_navy":["porte"],"hoodie-arch_gris":["dos","porte"],"crewneck-varsity_gris":["porte"],"tee-whistle_noir":["porte"],"jogger-travel_navy":["porte"],"jogger-travel_gris":["porte"],"tee-everyday_navy":["porte"],"tee-everyday_noir":["porte"],"tee-everyday_blanc":["porte"],"tee-long-sleeve_navy":["porte"],"tee-long-sleeve_blanc":["porte"],"polo-arrival_blanc":["porte"],"tee-session_blanc":["porte"],"debardeur-session_navy":["porte"],"debardeur-session_noir":["porte"],"short-session_navy":["porte"],"pantalon-warmup_noir":["porte"],"casquette-rt_noir":["trois-quarts","porte"],"serviette-courtside_noir":["porte"],"bonnet-cuff_navy":["porte"],"bonnet-cuff_noir":["porte"]};
  var PAR_ID = {}; A.forEach(function (a) { PAR_ID[a.id] = a; });
  // 4 vues par article (planches multi-angles). Légendes par défaut, sauf objets particuliers.
  var VUES = EN ? { d: ["Front", "Back", "Three-quarter", "Worn"], "sac-matchday": ["Front", "Back", "Three-quarter", "Print detail"], "serviette-courtside": ["Folded", "Unfolded", "Three-quarter", "Band detail"],
      "sac-a-dos": ["Front", "Back", "Three-quarter", "Worn"], "chaussettes-court": ["Pair, front", "Back and heels", "Leg detail", "Worn"], "gourde-rt": ["Front", "Back", "Three-quarter", "Cap open"],
      "sifflet-rt": ["Three-quarter", "Other side", "Top", "Print detail"], "boite-sifflets": ["Closed", "Open", "Clasp", "Three-quarter"] }
    : { d: ["Face", "Dos", "Trois-quarts", "Porté"], "sac-matchday": ["Face", "Dos", "Trois-quarts", "Détail du marquage"], "serviette-courtside": ["Pliée", "Déployée", "Trois-quarts", "Détail de la bande"],
      "sac-a-dos": ["Face", "Dos", "Trois-quarts", "Porté de dos"], "chaussettes-court": ["Paire de face", "Arrière et talons", "Détail de la tige", "Portées"], "gourde-rt": ["Face", "Dos", "Trois-quarts", "Bouchon ouvert"],
      "sifflet-rt": ["Trois-quarts", "Profil opposé", "Dessus", "Détail du marquage"], "boite-sifflets": ["Fermée", "Ouverte", "Fermeture", "Trois-quarts"] };
  // Coloris dont on montre les images : celui choisi s'il a ses photos, sinon le premier jeu disponible.
  function montre(a, c) { return a.photos.indexOf(c) >= 0 ? c : a.photos[0]; }
  function fichier(id, c, angle) { return IMG + id + "_" + c + "_" + angle + ".jpg"; }
  function vues(a, c) {
    var base = a.img || a.id, m = montre(a, c);
    var sans = MANQUE[base + "_" + m] || [];
    var l = (VUES[base] || VUES.d).map(function (t, i) { return { src: fichier(base, m, ANGLES[i]), t: t, a: ANGLES[i] }; })
      .filter(function (v) { return sans.indexOf(v.a) < 0; });
    if (a.vues2) l = l.slice(0, 3).concat({ src: fichier(a.vues2, PAR_ID[a.vues2].photos[0], "face"), t: nom(PAR_ID[a.vues2]) });
    return l;
  }
  function image(a, c) { return fichier(a.img || a.id, montre(a, c || a.couleurs[0]), "face"); }

  var T = EN ? {
    cats: { tout: "All", ext: "Off court", sport: "Training", acc: "Bags & accessories" },
    drop1: "Pre-order · drop 1", drop2: "Next drop", bientot: "Coming soon", ferme: "Pre-orders open soon",
    taille: "Size", qte: "Quantity", ajouter: "Add to cart", ajoute: "Added to cart", unique: "One size", indispo: "Not available yet",
    panier: "Cart", vide: "Your cart is empty.", retirer: "Remove", sousTotal: "Subtotal", livraison: "Delivery", total: "Total",
    L: { relais: ["Pickup point", "Mondial Relay, 3 to 5 days after shipping. You enter your pickup point on the payment page."],
      domicile: ["Home delivery", "Mondial Relay or Colissimo, 3 to 5 days after shipping."],
      express: ["Express pickup point", "Chrono Relais, next day before 1 pm after shipping."],
      main_propre: ["Hand delivery", "At a referee game or course in Alsace, or at Strasbourg or Haguenau station. We set the meeting by email and send you a pickup code."] },
    offert: "offered", seuilReste: "{p} more for free pickup-point delivery.", seuilOk: "Pickup-point delivery is free.",
    prixOuverture: "price shown when pre-orders open", gratuit: "free",
    recap: ["Pre-order: made for you in 2 to 3 weeks after the drop closes, then shipped.", "Prices in euros, all charges included (VAT not applicable).", "14 days to withdraw after you receive your order; return postage is paid by you."],
    cgv: "I accept the <a href=\"../terms-of-sale.html#shop\" target=\"_blank\" rel=\"noopener\">terms of sale</a>.",
    payer: "Pay", ouverture: "Opening the secure payment page…", bientotPay: "Pay · soon available",
    merci: "Thank you! Your pre-order is recorded. You'll get a confirmation by email.", annule: "Payment cancelled: nothing has been charged.",
    erreur: "Payment could not start. Try again in a moment.", reseau: "Can't connect right now, try again in a moment.",
    E: { BOUTIQUE_FERMEE: "Pre-orders are not open yet.", ARTICLE: "An item in your cart is no longer available: remove it and try again.", TAILLE: "Pick a size for each item.", COULEUR: "A colour in your cart is no longer available: remove the item and try again.", CGV: "Tick the box to accept the terms of sale.", LIVRAISON: "Choose a delivery method." },
    voir: "See", aria: "Open the cart"
  } : {
    cats: { tout: "Tout", ext: "Extérieur", sport: "Sport", acc: "Sacs & accessoires" },
    drop1: "Précommande · drop 1", drop2: "Prochain drop", bientot: "Bientôt", ferme: "Précommandes bientôt ouvertes",
    taille: "Taille", qte: "Quantité", ajouter: "Ajouter au panier", ajoute: "Ajouté au panier", unique: "Taille unique", indispo: "Pas encore disponible",
    panier: "Panier", vide: "Ton panier est vide.", retirer: "Retirer", sousTotal: "Sous-total", livraison: "Livraison", total: "Total",
    L: { relais: ["Point relais", "Mondial Relay, 3 à 5 jours après l'expédition. Tu indiques ton point relais sur la page de paiement."],
      domicile: ["À domicile", "Mondial Relay ou Colissimo, 3 à 5 jours après l'expédition."],
      express: ["Point relais express", "Chrono Relais, livré le lendemain avant 13 h après l'expédition."],
      main_propre: ["Remise en main propre", "Lors d'un match ou d'un stage d'arbitres en Alsace, ou en gare de Strasbourg ou de Haguenau. On fixe le rendez-vous par e-mail et tu reçois un code de retrait."] },
    offert: "offerte", seuilReste: "Plus que {p} pour la livraison en point relais offerte.", seuilOk: "Livraison en point relais offerte.",
    prixOuverture: "prix affiché à l'ouverture des précommandes", gratuit: "gratuit",
    recap: ["Précommande : fabriquée pour toi en 2 à 3 semaines après la clôture du drop, puis expédiée.", "Prix en euros, toutes charges comprises (TVA non applicable).", "14 jours pour te rétracter après réception ; les frais de retour sont à ta charge."],
    cgv: "J'accepte les <a href=\"../cgv.html#boutique\" target=\"_blank\" rel=\"noopener\">conditions générales de vente</a>.",
    payer: "Payer", ouverture: "Ouverture de la page de paiement sécurisée…", bientotPay: "Payer · bientôt disponible",
    merci: "Merci ! Ta précommande est enregistrée. Tu vas recevoir une confirmation par e-mail.", annule: "Paiement annulé : rien n'a été prélevé.",
    erreur: "Le paiement n'a pas pu démarrer. Réessaie dans un instant.", reseau: "Connexion impossible pour le moment, réessaie dans un instant.",
    E: { BOUTIQUE_FERMEE: "Les précommandes ne sont pas encore ouvertes.", ARTICLE: "Un article de ton panier n'est plus disponible : retire-le et réessaie.", TAILLE: "Choisis une taille pour chaque article.", COULEUR: "Un coloris de ton panier n'est plus disponible : retire l'article et réessaie.", CGV: "Coche la case pour accepter les conditions générales de vente.", LIVRAISON: "Choisis un mode de livraison." },
    voir: "Voir", aria: "Ouvrir le panier"
  };

  function eur(c) { var n = (c / 100).toFixed(2); return EN ? "€" + n : n.replace(".", ",") + " €"; }
  function nom(a) { return (EN ? a.en : a.fr)[0]; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function $(id) { return document.getElementById(id); }

  // Vente : la base décide (fermée, ou en cas d'erreur : catalogue seul).
  // Frais de livraison en centimes : [panier sous le seuil, panier au-dessus]. Affichage seulement : le serveur applique la même grille.
  // La base peut envoyer sa propre grille (livraison) ; sinon on garde celle-ci.
  var GRILLE = { seuil: 5900, relais: [449, 0], domicile: [699, 299], express: [1200, 1200], main_propre: [0, 0] };
  var V = { actif: false, drop: 0 };
  var vente = fetch(SB + "/rest/v1/rpc/rt_boutique_public", { method: "POST", headers: { apikey: CLE, "Content-Type": "application/json" }, body: "{}" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (d && d.actif === true) V = { actif: true, drop: Number(d.drop_ouvert) || 0 };
      if (d && d.actif === true) GRILLE = d.livraison && Number.isInteger(d.livraison.seuil) ? d.livraison
        : { seuil: GRILLE.seuil, main_propre: [0, 0] };   // vente ouverte sans grille : seule la remise en main propre est possible
    }).catch(function () {});
  function enVente(a) { return V.actif && a.drop > 0 && a.drop <= V.drop; }
  function badge(a) { return a.drop === 0 ? T.bientot : a.drop === 1 ? T.drop1 : T.drop2; }

  /* ---------- Panier (localStorage : confort seulement) ---------- */
  var P = [];
  try { P = JSON.parse(localStorage.getItem(STOCK) || "[]").filter(function (l) { return PAR_ID[l.id] && l.qte > 0 && PAR_ID[l.id].couleurs.indexOf(l.couleur) >= 0; }); } catch (e) { P = []; }
  function garder() { try { localStorage.setItem(STOCK, JSON.stringify(P)); } catch (e) {} majPanier(); }
  function ajouter(id, taille, couleur, qte) {
    var l = P.filter(function (x) { return x.id === id && x.taille === taille && x.couleur === couleur; })[0];
    if (l) l.qte = Math.min(5, l.qte + qte); else P.push({ id: id, taille: taille, couleur: couleur, qte: qte });
    garder();
  }

  /* ---------- Catalogue ---------- */
  var grille = $("bq-grille"), filtre = "tout";
  // Carte produit : tuile claire (même fond que les visuels), vue de dos au survol, pastilles qui changent le coloris sur place.
  function carte(a, grande) {
    var c = el("div", "bq-carte" + (grande ? " grande" : "")), choix = a.couleurs[0];
    var lien = el("button", "bq-img"); lien.type = "button"; lien.setAttribute("aria-label", nom(a));
    var im = el("img"), dos = el("img", "dos");
    im.alt = ""; dos.alt = ""; im.loading = dos.loading = "lazy"; im.width = dos.width = 600; im.height = dos.height = 600;
    function poser() {
      var v = vues(a, choix); im.src = v[0].src;
      var d = v.filter(function (x) { return x.a === "dos" || x.a === "porte"; })[0];
      if (d) dos.src = d.src; dos.hidden = !d;
    }
    lien.append(im, dos);
    if (a.drop !== 1) lien.append(el("span", "bq-etiq", badge(a)));
    lien.addEventListener("click", function () { ouvrirFiche(a.id, choix); });
    var tx = el("div", "bq-txt"), ligne = el("div", "bq-ligne1");
    var n = el("button", "bq-nom", nom(a)); n.type = "button"; n.addEventListener("click", function () { ouvrirFiche(a.id, choix); });
    var px = el("span", "bq-prix", eur(a.prix)); if (a.avant) px.append(" ", el("s", null, eur(a.avant)));
    ligne.append(n, px); tx.append(ligne);
    if (a.couleurs.length > 1) {
      var pa = el("div", "bq-pastilles"); pa.setAttribute("role", "group"); pa.setAttribute("aria-label", EN ? "Colours" : "Coloris");
      a.couleurs.forEach(function (k) {
        var b = el("button"); b.type = "button"; b.style.background = COUL[k][0]; b.title = coul(k);
        b.setAttribute("aria-label", coul(k)); b.setAttribute("aria-pressed", String(k === choix));
        b.addEventListener("click", function () { choix = k; poser(); pa.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
        pa.append(b);
      });
      tx.append(pa);
    } else tx.append(el("span", "bq-un", coul(a.couleurs[0])));
    poser(); c.append(lien, tx);
    return c;
  }
  function dessinerGrille() {
    grille.textContent = "";
    A.filter(function (a) { return filtre === "tout" || a.cat === filtre; }).forEach(function (a) { grille.append(carte(a)); });
  }
  var zoneDrop = $("bq-drop");
  if (zoneDrop) A.filter(function (a) { return a.drop === 1 && a.id !== "pack-arbitre"; }).forEach(function (a, i) { zoneDrop.append(carte(a, i === 0)); });
  document.querySelectorAll("[data-bq-voir]").forEach(function (b) { b.addEventListener("click", function () { ouvrirFiche(b.dataset.bqVoir); }); });
  document.querySelectorAll("[data-bq-cat]").forEach(function (b) {
    b.addEventListener("click", function () {
      filtre = b.dataset.bqCat;
      document.querySelectorAll("[data-bq-cat]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      dessinerGrille();
    });
  });

  /* ---------- Fiche article ---------- */
  var fiche = $("bq-fiche");
  function ouvrirFiche(id, couleur) {
    var a = PAR_ID[id], z = $("bq-fiche-z"); z.textContent = "";
    var choixC = a.couleurs.indexOf(couleur) >= 0 ? couleur : a.couleurs[0];
    var gal = el("div", "bq-galerie"), im = el("img", "bq-fiche-img"), mini = el("div", "bq-vues"), note = el("p", "bq-note-c");
    im.width = 600; im.height = 600;
    // Images du coloris choisi (face, dos, trois-quarts, porté) ; sinon on le dit clairement.
    function montrerCouleur() {
      var V4 = vues(a, choixC), m = montre(a, choixC);
      im.src = V4[0].src; im.alt = nom(a) + ", " + coul(choixC) + " : " + V4[0].t; mini.textContent = "";
      V4.forEach(function (v, i) {
        var b = el("button", "bq-vue"); b.type = "button"; b.setAttribute("aria-label", v.t); b.setAttribute("aria-pressed", String(i === 0));
        var t = el("img"); t.src = v.src; t.alt = ""; t.width = 72; t.height = 72; t.loading = "lazy"; b.append(t);
        b.addEventListener("click", function () { im.src = v.src; im.alt = nom(a) + ", " + coul(choixC) + " : " + v.t; mini.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
        mini.append(b);
      });
      note.textContent = m === choixC ? "" : (EN ? "Image shown in " + coul(m) + ": the " + coul(choixC) + " image is coming soon." : "Visuel montré en " + coul(m).toLowerCase() + " : celui en " + coul(choixC).toLowerCase() + " arrive bientôt.");
      note.hidden = m === choixC;
      if (nomC) nomC.textContent = coul(choixC);
      lienPartage(a.id, choixC);
    }
    gal.append(im, mini, note);
    var c = el("div", "bq-fiche-c");
    c.append(el("span", "bq-badge" + (a.drop === 1 ? " or" : ""), badge(a)), el("h2", null, nom(a)));
    var px = el("p", "bq-fiche-prix", eur(a.prix)); if (a.avant) px.append(" ", el("s", null, eur(a.avant))); c.append(px);
    c.append(el("p", null, (EN ? a.en : a.fr)[1]));
    var fsC = el("fieldset", "bq-couleurs"), lg = el("legend", null, (EN ? "Colour" : "Coloris") + " : "), nomC = el("b");
    lg.append(nomC); fsC.append(lg);
    a.couleurs.forEach(function (k) {
      var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-c"; r.value = k; r.checked = k === choixC;
      var sw = el("span"); sw.style.background = COUL[k][0]; sw.title = coul(k); sw.setAttribute("aria-hidden", "true");
      var sr = el("span", "sr", coul(k));
      r.addEventListener("change", function () { choixC = k; montrerCouleur(); });
      l.append(r, sw, sr); fsC.append(l);
    });
    c.append(fsC);
    var choixT = null;
    if (a.tailles) {
      var fs = el("fieldset", "bq-tailles"); fs.append(el("legend", null, T.taille));
      a.tailles.forEach(function (t, i) {
        var l = el("label"); var r = el("input"); r.type = "radio"; r.name = "bq-t"; r.value = t; if (i === 2) r.checked = true;
        l.append(r, el("span", null, t)); fs.append(l);
      });
      c.append(fs); choixT = fs;
    } else c.append(el("p", "bq-aide", T.unique));
    var q = el("label", "bq-qte"); q.append(T.qte + " ");
    var sel = el("select"); for (var i = 1; i <= 5; i++) { var o = el("option", null, String(i)); o.value = i; sel.append(o); } q.append(sel); c.append(q);
    var b = el("button", "btn btn-gold bq-plein", T.ajouter); b.type = "button";
    if (a.drop === 0 || (V.actif && !enVente(a))) { b.disabled = true; b.textContent = a.drop === 0 ? T.indispo : T.drop2; }   // vente ouverte : seulement le drop en cours
    b.addEventListener("click", function () {
      var t = choixT ? (choixT.querySelector("input:checked") || {}).value : "";
      ajouter(a.id, t || "", choixC, Number(sel.value));
      b.textContent = T.ajoute; setTimeout(function () { fiche.close(); ouvrirPanier(); }, 400);
    });
    c.append(b, el("p", "bq-aide", EN ? "Projection visual, not the final product." : "Visuel de projection, non contractuel."));
    z.append(gal, c);
    montrerCouleur();
    fiche.showModal();
  }
  // Lien partageable : ?article=hoodie-arch&color=noir (retiré à la fermeture).
  function lienPartage(id, c) {
    try { var u = new URL(location.href); if (id) { u.searchParams.set("article", id); u.searchParams.set("color", c); } else { u.searchParams.delete("article"); u.searchParams.delete("color"); } history.replaceState(null, "", u.pathname + u.search); } catch (e) {}
  }
  fiche.addEventListener("close", function () { lienPartage(null); });
  document.querySelectorAll("[data-bq-fermer]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
  [fiche, $("bq-panier")].forEach(function (d) { d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); });

  /* ---------- Panier et précommande ---------- */
  var dlg = $("bq-panier"), bouton = $("bq-ouvrir");
  function ouvrirPanier() { majPanier(); dlg.showModal(); }
  bouton.addEventListener("click", ouvrirPanier);
  function totalArticles() { return P.reduce(function (s, l) { return s + PAR_ID[l.id].prix * l.qte; }, 0); }
  function majPanier() {
    var n = P.reduce(function (s, l) { return s + l.qte; }, 0);
    $("bq-n").textContent = n; bouton.hidden = n === 0;
    var ul = $("bq-lignes"); ul.textContent = "";
    $("bq-vide").hidden = n > 0; $("bq-commande").hidden = n === 0;
    P.forEach(function (l, i) {
      var a = PAR_ID[l.id], li = el("li", "bq-ligne");
      var im = el("img"); im.src = image(a, l.couleur); im.alt = ""; im.width = 56; im.height = 56;
      var tx = el("span", "bq-ligne-t"); tx.append(el("b", null, nom(a)), el("span", null, coul(l.couleur) + " · " + (l.taille ? l.taille + " · " : "") + "× " + l.qte + (enVente(a) || !V.actif ? "" : " · " + T.indispo)));
      var px = el("strong", null, eur(a.prix * l.qte));
      var x = el("button", "bq-retirer", "×"); x.type = "button"; x.setAttribute("aria-label", T.retirer + " " + nom(a));
      x.addEventListener("click", function () { P.splice(i, 1); garder(); });
      li.append(im, tx, px, x); ul.append(li);
    });
    var st = totalArticles(), haut = st >= GRILLE.seuil ? 1 : 0;
    var zone = $("bq-liv-opts");
    if (!zone.childElementCount) Object.keys(T.L).forEach(function (k) {
      var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-liv"; r.value = k;
      var sp = el("span"); sp.append(el("b", null, T.L[k][0]), " · ", el("span", "bq-lp"), el("small", null, T.L[k][1]));
      l.append(r, sp); zone.append(l);
    });
    zone.querySelectorAll("label").forEach(function (l) {
      var k = l.querySelector("input").value, g = GRILLE[k];
      l.hidden = !g; if (g) l.querySelector(".bq-lp").textContent = g[haut] === 0 ? (k === "main_propre" ? T.gratuit : T.offert) : eur(g[haut]);
    });
    $("bq-seuil").textContent = !GRILLE.relais ? "" : st >= GRILLE.seuil ? T.seuilOk : T.seuilReste.replace("{p}", eur(GRILLE.seuil - st));
    var coche = dlg.querySelector('input[name="bq-liv"]:checked');
    if (coche && coche.closest("label").hidden) coche.checked = false;
    var liv = (dlg.querySelector('input[name="bq-liv"]:checked') || {}).value;
    var port = liv && GRILLE[liv] ? GRILLE[liv][haut] : 0;
    $("bq-st").textContent = eur(st);
    $("bq-lv").textContent = !liv ? "—" : port === 0 ? (liv === "main_propre" ? T.gratuit : T.offert) : eur(port);
    $("bq-tt").textContent = eur(st + port) + (liv ? "" : " + " + T.livraison.toLowerCase());
    var pret = V.actif && P.length && P.every(function (l) { return enVente(PAR_ID[l.id]); }) && liv && $("bq-cgv").checked;
    var pay = $("bq-payer"); pay.disabled = !pret;
    pay.textContent = V.actif ? T.payer + (liv ? " " + eur(st + port) : "") : T.bientotPay;
  }
  dlg.addEventListener("change", majPanier);
  $("bq-payer").addEventListener("click", function () {
    var b = $("bq-payer"), m = $("bq-msg"); b.disabled = true; m.textContent = T.ouverture;
    fetch(SB + "/functions/v1/boutique", { method: "POST", headers: { apikey: CLE, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "commander", lignes: P.map(function (l) { return { id: l.id, taille: l.taille, couleur: l.couleur, qte: l.qte }; }),
        livraison: dlg.querySelector('input[name="bq-liv"]:checked').value, accepte_cgv: $("bq-cgv").checked, retour: EN ? "boutique_en" : "boutique" }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.ok && j.ok && typeof j.url === "string" && /^https:\/\/checkout\.stripe\.com\//.test(j.url)) { location.href = j.url; return; }
        if (j.error === "BOUTIQUE_FERMEE") { V.actif = false; $("bq-etat").textContent = T.ferme; $("bq-etat").hidden = false; majPanier(); }
        throw new Error(T.E[j.error] || T.erreur);
      }); }, function () { throw new Error(T.reseau); })
      .catch(function (e) { m.textContent = e.message; b.disabled = !V.actif; });
  });

  /* ---------- Démarrage ---------- */
  var retour = /[?&]commande=(merci|annule)\b/.exec(location.search);
  if (retour) {
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    if (retour[1] === "merci") { P = []; garder(); }
    var info = $("bq-info"); info.textContent = retour[1] === "merci" ? T.merci : T.annule; info.hidden = false;
  }
  dessinerGrille(); majPanier();
  var lien = new URLSearchParams(location.search);
  if (PAR_ID[lien.get("article")]) ouvrirFiche(lien.get("article"), lien.get("color"));
  vente.then(function () {
    $("bq-etat").textContent = V.actif ? "" : T.ferme; $("bq-etat").hidden = V.actif;
    majPanier();
  });
})();
