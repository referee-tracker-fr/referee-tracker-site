// Boutique Third Team : catalogue, fiche article, panier (dans ce navigateur), commande et suivi de commande.
// Les prix affichés ici servent à l'affichage : le serveur recalcule tout avant le paiement Stripe.
// La vente est fermée tant que la base ne l'ouvre pas (rt_boutique_public.actif).
// b197 (03/12/2026) : direction artistique du site (fond marine, or réservé à l'action), fiches réécrites d'après les fiches
// fournisseur vérifiées (ETUDES-2026-12-02/verification-fournisseurs.md), coupe homme / femme, pointures des chaussettes,
// guide des tailles ouvert et relié à la taille choisie, code promo vérifié avant de payer, page de suivi de commande.
(function () {
  "use strict";
  var page = document.querySelector(".bq");
  if (!page) return;
  var EN = page.dataset.lang === "en";
  // Adresse propre de chaque produit (/boutique/<id>/) : servie par le worker du site en ligne seulement.
  var RACINE = EN ? "/en/shop/" : "/boutique/", PROPRE = location.hostname === "www.referee-tracker.fr";
  function urlProduit(id) { return RACINE + id + "/"; }
  var SB = "https://jlstedchnmdteazuqbly.supabase.co";
  var CLE = "sb_publishable_B1w244FrkzbIn-SZ-T_z8w_4HVg9stb"; // clé publique (publishable) : pas un secret
  var IMG = "/img/boutique/";
  var STOCK = "rt_boutique_panier";

  // cat : ext = Hors terrain, sport = Entraînement, acc = Sacs & accessoires, equip = sifflets. drop : 1 = en vente, 0 = pas en vente (masqué).
  // couleurs : coloris en vente, le premier est celui par défaut. Tailles par produit : fiches fournisseur (catalogue v07, vérifiées le 03/12).
  // Textes : fr / en = [nom, accroche] ; pts = points clés [fr[], en[]] ; soin = entretien [fr, en] ; coupe = coupe des pièces sans choix homme / femme.
  // Le marquage dépend du design choisi : il est décrit avec chaque design (VDESC), jamais dans l'accroche.
  var T_XS3 = ["XS", "S", "M", "L", "XL", "XXL", "3XL"], T_XS2 = ["XS", "S", "M", "L", "XL", "XXL"], T_S3 = ["S", "M", "L", "XL", "XXL", "3XL"], T_SX = ["S", "M", "L", "XL", "XXL"];
  var SOIN_TEXTILE = ["Lavage à 30 °C sur l'envers. Séchage à l'air libre, sans sèche-linge. Ne pas repasser sur le marquage.", "Wash at 30 °C inside out. Air dry, no tumble dryer. Do not iron over the print."];
  var SOIN_SPORT = ["Lavage à 30 °C sur l'envers. Séchage à l'air libre. Pas de sèche-linge, de javel, de nettoyage à sec ni de repassage.", "Wash at 30 °C inside out. Air dry. No tumble dryer, bleach, dry cleaning or ironing."];
  var A = [
    { id: "hoodie-arch", cat: "ext", prix: 4500, drop: 1, tailles: T_XS3, couleurs: ["navy", "noir", "gris"],
      compo: ["80 % coton peigné, 20 % polyester — molleton 280 g/m²", "80% combed cotton, 20% polyester — 280 g/m² fleece"],
      fr: ["Hoodie Arch", "Ton sweat d'avant-match et du trajet retour. Molleton épais et doux, capuche doublée, poche kangourou."],
      en: ["Hoodie Arch", "Your hoodie for the drive in and the drive home. Thick soft fleece, lined hood, kangaroo pocket."],
      pts: [["Molleton gratté 280 g/m² : chaud sans être lourd", "Capuche doublée, cordon ton sur ton", "Poignets et bas en bord-côte qui tiennent", "Marquage par transfert DTF, posé à plat"],
        ["280 g/m² brushed fleece: warm, not heavy", "Lined hood, tonal drawcord", "Ribbed cuffs and hem that hold their shape", "DTF transfer print, applied flat"]], soin: SOIN_TEXTILE },
    { id: "crewneck-varsity", cat: "ext", prix: 4500, drop: 1, tailles: T_XS3, couleurs: ["navy", "noir", "gris"], coupe: ["Coupe droite unisexe", "Unisex straight fit"],
      compo: ["85 % coton, 15 % polyester — 280 g/m², face extérieure 100 % coton peigné", "85% cotton, 15% polyester — 280 g/m², 100% combed cotton outer face"],
      fr: ["Crewneck Varsity", "Le col rond sobre pour la route, le débrief et le café d'après-match. Intérieur gratté, coupe droite."],
      en: ["Crewneck Varsity", "The clean crewneck for the road, the debrief and the post-game coffee. Brushed inside, straight fit."],
      pts: [["Molleton 3 fils gratté, 280 g/m²", "Col, poignets et bas en bord-côte 1 × 1", "Coupe unisexe : ta taille habituelle, une en dessous si tu portes du féminin", "Marquage par transfert DTF, posé à plat"],
        ["Brushed 3-end fleece, 280 g/m²", "1 × 1 ribbed collar, cuffs and hem", "Unisex fit: your usual size, one down if you wear women's sizes", "DTF transfer print, applied flat"]], soin: SOIN_TEXTILE },
    { id: "tee-whistle", cat: "ext", prix: 3200, drop: 0, tailles: T_XS2, couleurs: ["noir", "ivoire"],
      compo: ["100 % coton — 220 g/m²", "100% cotton — 220 g/m²"],
      fr: ["Tee Whistle oversize", "Le tee-shirt ample des jours sans match. Coton épais, épaules tombantes, tombé large."],
      en: ["Tee Whistle oversize", "The loose tee for days off. Heavy cotton, dropped shoulders, roomy fit."],
      pts: [["Coton épais, toucher légèrement brut", "Coupe oversize, épaules tombantes", "Col en bord-côte, renfort aux épaules", "Marquage posé à plat (transfert DTF)"],
        ["Heavy cotton with a slightly raw feel", "Oversize fit, dropped shoulders", "Ribbed collar, shoulder tape", "Print applied flat (DTF transfer)"]],
      soin: ["Lavage à 30 °C sur l'envers avec une lessive douce, surtout pour l'ivoire. Séchage à l'air libre. Ne pas repasser sur le marquage.", "Wash at 30 °C inside out with a mild detergent, especially the ivory. Air dry. Do not iron over the print."] },
    { id: "jogger-travel", cat: "ext", prix: 4500, drop: 1, tailles: T_S3, couleurs: ["navy", "noir", "gris"], coupe: ["Coupe unisexe (pas de modèle femme chez le fabricant)", "Unisex fit (no women's model from the maker)"],
      compo: ["Noir et marine : 85 % coton, 15 % polyester — 280 g/m². Gris chiné : 82 % coton, 13 % polyester, 5 % viscose", "Black and navy: 85% cotton, 15% polyester — 280 g/m². Heather grey: 82% cotton, 13% polyester, 5% viscose"],
      fr: ["Jogger Travel", "Le jogging des déplacements : confortable pendant le trajet, propre en arrivant à la salle. Chevilles resserrées."],
      en: ["Jogger Travel", "The jogger for away games: comfy on the road, smart when you walk into the gym. Cuffed ankles."],
      pts: [["Molleton gratté 280 g/m², assorti aux sweats", "Deux poches à l'italienne et une poche arrière", "Taille et chevilles en bord-côte, cordon ton sur ton", "Marquage sur la cuisse (transfert DTF)"],
        ["280 g/m² brushed fleece, matching the sweatshirts", "Two slanted pockets and a back pocket", "Ribbed waist and ankles, tonal drawcord", "Print on the thigh (DTF transfer)"]], soin: SOIN_TEXTILE },
    { id: "tee-everyday", cat: "ext", prix: 2500, drop: 1, tailles: T_XS3, couleurs: ["navy", "noir", "blanc"],
      compo: ["100 % coton peigné — 185 g/m²", "100% combed cotton — 185 g/m²"],
      fr: ["Tee Everyday", "Le t-shirt de tous les jours, sous le sweat ou tout seul. Coton peigné doux, coupe droite, col qui tient."],
      en: ["Tee Everyday", "The everyday tee, under a sweatshirt or on its own. Soft combed cotton, straight fit, a collar that keeps its shape."],
      pts: [["Coton peigné, 185 g/m²", "Tricoté en tube : pas de couture sur les côtés", "Col en bord-côte avec élasthanne", "Marquage par transfert DTF, posé à plat"],
        ["Combed cotton, 185 g/m²", "Tubular knit: no side seams", "Ribbed collar with elastane", "DTF transfer print, applied flat"]], soin: SOIN_TEXTILE },
    { id: "polo-arrival", cat: "ext", prix: 2800, drop: 1, tailles: T_S3, couleurs: ["navy", "blanc"],
      compo: ["100 % coton piqué — 180 g/m²", "100% piqué cotton — 180 g/m²"],
      fr: ["Polo Arrival", "Le polo pour arriver à la salle avec une tenue nette. Maille piquée en coton, trois boutons ton sur ton."],
      en: ["Polo Arrival", "The polo for walking into the gym looking sharp. Cotton piqué, three tonal buttons."],
      pts: [["Maille piquée en coton peigné prérétréci", "Col et bas de manches en bord-côte", "Patte trois boutons, bande de propreté au col", "Marquage par transfert DTF, posé à plat"],
        ["Pre-shrunk combed cotton piqué", "Ribbed collar and sleeve hems", "Three-button placket, neck tape", "DTF transfer print, applied flat"]], soin: SOIN_TEXTILE },
    { id: "tee-long-sleeve", cat: "sport", prix: 3200, drop: 1, tailles: T_SX, couleurs: ["navy", "blanc"],
      compo: ["100 % polyester — 140 g/m²", "100% polyester — 140 g/m²"],
      fr: ["Tee Long Sleeve", "Les manches longues de l'échauffement et des séances d'hiver. Léger, il sèche vite. « THIRD TEAM » au cœur, dos au choix."],
      en: ["Tee Long Sleeve", "Long sleeves for warm-ups and winter sessions. Light and quick-drying. “THIRD TEAM” on the chest, choice of back."],
      pts: [["Polyester 140 g/m², séchage rapide", "Col rond avec bande de propreté", "Finitions double aiguille", "Petit « THIRD TEAM » au cœur, dos au choix parmi 3 designs"],
        ["140 g/m² polyester, quick-dry", "Crew neck with neck tape", "Twin-needle finish", "Small “THIRD TEAM” on the chest, back from 3 designs"]], soin: SOIN_SPORT },
    { id: "tee-session", cat: "sport", prix: 2600, drop: 1, tailles: T_XS3, couleurs: ["navy", "blanc"],
      compo: ["100 % polyester — 140 g/m²", "100% polyester — 140 g/m²"],
      fr: ["Tee Session", "Le tee technique des séances physiques et des tests. Manches raglan pour bouger librement, il sèche vite."],
      en: ["Tee Session", "The technical tee for fitness sessions and tests. Raglan sleeves to move freely, quick-drying."],
      pts: [["Polyester 140 g/m², séchage rapide", "Manches raglan", "Col rond avec bande de propreté", "Marquage posé à plat (transfert DTF)"],
        ["140 g/m² polyester, quick-dry", "Raglan sleeves", "Crew neck with neck tape", "Print applied flat (DTF transfer)"]], soin: SOIN_SPORT },
    { id: "debardeur-session", cat: "sport", prix: 3000, drop: 1, tailles: T_SX, couleurs: ["navy", "noir"],
      compo: ["100 % polyester birdseye — 180 g/m²", "100% birdseye polyester — 180 g/m²"],
      fr: ["Débardeur Game Ready", "Le débardeur des séances en salle quand ça chauffe. Maille aérée, col V, finitions blanches."],
      en: ["Game Ready tank", "The tank top for gym sessions when it heats up. Airy mesh, V-neck, white trims."],
      pts: [["Maille birdseye aérée, 180 g/m²", "Col V, biais blancs au col et aux emmanchures", "Coloris : noir et blanc, ou marine et blanc", "Marquage posé à plat (transfert DTF)"],
        ["Breathable birdseye knit, 180 g/m²", "V-neck, white binding at neck and armholes", "Colours: black and white, or navy and white", "Print applied flat (DTF transfer)"]], soin: SOIN_SPORT },
    { id: "short-session", cat: "sport", prix: 2500, drop: 1, tailles: T_SX, couleurs: ["navy", "noir"],
      compo: ["100 % polyester birdseye — 180 g/m²", "100% birdseye polyester — 180 g/m²"],
      fr: ["Short Training", "Le short des séances de préparation physique. Maille aérée, taille élastique réglable, rien ne gêne."],
      en: ["Training shorts", "The shorts for fitness sessions. Airy mesh, adjustable elastic waist, nothing gets in the way."],
      pts: [["Maille birdseye aérée, traitement antistatique", "Taille élastique avec cordon plat", "Fentes latérales, entrejambe 21 cm", "Marquage sur la cuisse (transfert DTF)"],
        ["Breathable birdseye knit, antistatic finish", "Elastic waist with flat drawcord", "Side splits, 21 cm inseam", "Print on the thigh (DTF transfer)"]], soin: SOIN_SPORT },
    { id: "haut-warmup", cat: "sport", prix: 3900, drop: 1, tailles: T_SX, couleurs: ["noir"], coupe: ["Taillé homme, coupe ample (pas de modèle femme chez le fabricant)", "Men's sizing, relaxed fit (no women's model from the maker)"],
      compo: ["100 % polyester — polaire 330 g/m²", "100% polyester — 330 g/m² fleece"],
      fr: ["1/4 Zip Warm-up Top", "La polaire à enfiler avant d'entrer sur le terrain. Col montant, quart de zip, épaisse et chaude."],
      en: ["1/4 Zip Warm-up Top", "The fleece to pull on before stepping onto the court. High collar, quarter zip, thick and warm."],
      pts: [["Polaire épaisse 330 g/m², non doublée", "Col montant, fermeture quart de zip", "Deux poches doublées, bas réglable par cordon", "Logo au cœur"],
        ["Thick 330 g/m² fleece, unlined", "High collar, quarter zip", "Two lined pockets, drawcord hem", "Logo on the chest"]], soin: ["Lavage doux à 30 °C sur l'envers. Séchage à l'air libre. Pas de sèche-linge ni de repassage.", "Gentle wash at 30 °C inside out. Air dry. No tumble dryer or ironing."] },
    { id: "pantalon-warmup", cat: "sport", prix: 4900, drop: 0, tailles: T_SX, couleurs: ["noir"],
      compo: ["94 % polyester, 6 % élasthanne — 310 g/m² (doublure des poches : 65 % polyester, 35 % viscose)", "94% polyester, 6% elastane — 310 g/m² (pocket lining: 65% polyester, 35% viscose)"],
      fr: ["Pantalon Warm-up", "Le pantalon des déplacements et des échauffements. Tissu extensible, bas resserrés, poche zippée."],
      en: ["Warm-up pants", "The pants for travel and warm-ups. Stretch fabric, tapered hems, zipped pocket."],
      pts: [["Tissu extensible 310 g/m²", "Coupe droite, bas resserrés, empiècements aux genoux", "Deux poches devant, une poche arrière zippée", "Marquage sur la jambe (transfert DTF)"],
        ["310 g/m² stretch fabric", "Straight fit, tapered hems, knee panels", "Two front pockets, one zipped back pocket", "Print on the leg (DTF transfer)"]], soin: SOIN_TEXTILE },
    { id: "veste-run-shell", cat: "sport", prix: 3500, drop: 1, tailles: T_S3, couleurs: ["noir"], coupe: ["Coupe ample unisexe", "Unisex relaxed fit"],
      compo: ["100 % polyester — 70 g/m²", "100% polyester — 70 g/m²"],
      fr: ["Veste Run Shell", "Le coupe-vent ultraléger qui se range dans sa propre poche : toujours au fond du sac, jamais encombrant."],
      en: ["Run Shell jacket", "The ultralight windbreaker that packs into its own pocket: always in your bag, never in the way."],
      pts: [["Polyester 70 g/m², ultraléger", "Capuche rangée dans le col", "Deux poches zippées, poignets élastiqués, cordon au bas", "Se replie dans sa poche"],
        ["70 g/m² polyester, ultralight", "Hood stowed in the collar", "Two zipped pockets, elastic cuffs, drawcord hem", "Packs into its pocket"]],
      soin: ["Lavage à 30 °C sur l'envers. Séchage à l'air libre. Pas de sèche-linge, de repassage ni de vapeur.", "Wash at 30 °C inside out. Air dry. No tumble dryer, ironing or steam."] },
    { id: "sac-matchday", cat: "acc", prix: 3600, drop: 1, tailles: null, couleurs: ["noir"],
      compo: ["100 % polyester 600D", "100% 600D polyester"],
      fr: ["Sac Matchday", "Le sac du jour de match : tenue, chaussures et serviette, chacun à sa place. 46 litres."],
      en: ["Matchday bag", "The match-day bag: kit, shoes and towel, each in its place. 46 litres."],
      pts: [["56 × 28 × 32 cm, 46 litres", "Poche chaussures et poche filet sur les côtés", "Bandoulière rembourrée amovible, deux poignées", "Logo Referee Tracker sur le panneau avant"],
        ["56 × 28 × 32 cm, 46 litres", "Shoe pocket and mesh pocket on the sides", "Removable padded strap, two handles", "Referee Tracker logo on the front panel"]],
      soin: ["Nettoyage local avec un chiffon humide. Pas de machine, de sèche-linge ni de repassage.", "Spot clean with a damp cloth. No machine wash, dryer or ironing."] },
    { id: "casquette-rt", cat: "acc", prix: 2800, drop: 0, tailles: null, couleurs: ["navy", "noir"],
      compo: ["60 % coton, 40 % polyester — 210 g/m²", "60% cotton, 40% polyester — 210 g/m²"],
      fr: ["Casquette Trucker", "La trucker du trajet : avant rigide, filet respirant sur les côtés et à l'arrière."],
      en: ["Trucker cap", "The trucker cap for the drive: structured front, breathable mesh at the sides and back."],
      pts: [["Six panneaux, avant rigidifié", "Filet sur les côtés et à l'arrière", "Visière incurvée", "Taille unique, languette de réglage à l'arrière"],
        ["Six panels, structured front", "Mesh at the sides and back", "Curved peak", "One size, adjustable strap at the back"]],
      soin: ["Nettoyage à l'éponge. Pas de machine ni de sèche-linge.", "Sponge clean. No machine wash or dryer."] },
    { id: "serviette-courtside", cat: "acc", prix: 1800, drop: 1, tailles: null, couleurs: ["noir"],
      compo: ["85 % polyester, 15 % polyamide — microfibre 190 g/m²", "85% polyester, 15% polyamide — 190 g/m² microfibre"],
      fr: ["Serviette Bench", "La serviette du banc et de la mi-temps. Microfibre légère qui sèche vite, elle se roule et se glisse dans le sac."],
      en: ["Bench towel", "The towel for the bench and half-time. Light quick-dry microfibre that rolls up into your bag."],
      pts: [["Format 50 × 100 cm", "Microfibre qui sèche vite", "Élastique cousu pour la rouler"], ["50 × 100 cm", "Quick-dry microfibre", "Sewn elastic to roll it up"]],
      soin: ["Lavage à 30 °C, marquage replié vers l'intérieur. Séchage à l'air libre, pas de sèche-linge.", "Wash at 30 °C with the print folded inwards. Air dry, no tumble dryer."] },
    { id: "sac-a-dos", cat: "acc", prix: 3800, drop: 1, tailles: null, couleurs: ["noir"],
      compo: ["Polyester 600D et ripstop 300D, enduction PU ; doublure et filet 100 % polyester", "600D polyester and 300D ripstop, PU coated; lining and mesh 100% polyester"],
      fr: ["Sac à dos Daily", "Le sac à dos de tous les jours, avec un compartiment chaussures séparé en bas. 30 litres."],
      en: ["Daily backpack", "The everyday backpack, with a separate shoe compartment at the bottom. 30 litres."],
      pts: [["50 × 27 × 21 cm, 30 litres", "Compartiment chaussures aéré par œillets", "Dos matelassé, bretelles réglables", "Logo centré sur la face avant"],
        ["50 × 27 × 21 cm, 30 litres", "Shoe compartment with air eyelets", "Padded back, adjustable straps", "Centred logo on the front"]],
      soin: ["Ne pas laver. Dépoussiérer avec une brosse souple sèche.", "Do not wash. Dust with a soft dry brush."] },
    { id: "chaussettes-court", cat: "acc", prix: 900, drop: 0, tailles: ["35/38", "39/42", "43/46"], couleurs: ["navy", "noir", "blanc"], coupe: ["Modèle unisexe, choisi à la pointure", "Unisex, chosen by shoe size"],
      compo: ["75 % coton, 16 % polyester, 7 % polyamide, 2 % élasthanne", "75% cotton, 16% polyester, 7% polyamide, 2% elastane"],
      fr: ["Chaussettes Third Team", "Les chaussettes du quotidien, sans bandes. Bouclette à l'intérieur, logo sur la face extérieure."],
      en: ["Third Team socks", "Everyday socks, no stripes. Terry inside, logo on the outer side."],
      pts: [["Vendues par paire, 3 pointures", "Bouclette intérieure, couture plate au bout du pied", "Tige de 17 à 19 cm selon la pointure", "Un logo sur la face extérieure de chaque chaussette"],
        ["Sold as a pair, 3 sizes", "Terry inside, flat toe seam", "17 to 19 cm leg depending on size", "One logo on the outer side of each sock"]], soin: SOIN_SPORT },
    { id: "gourde-rt", cat: "acc", prix: 1500, drop: 1, tailles: null, couleurs: ["noir"],
      compo: ["Corps en polyéthylène haute densité, bouchon en polypropylène, sans BPA", "High-density polyethylene body, polypropylene cap, BPA-free"],
      fr: ["Bidon Sport 750 ml", "Le bidon souple et léger à garder près du banc ou dans le sac de séance. 750 ml."],
      en: ["750 ml sports bottle", "The light squeeze bottle to keep by the bench or in your training bag. 750 ml."],
      pts: [["750 ml, 23,5 × 7,5 cm", "Bouchon sport, accroche-doigt", "« THIRD TEAM » au milieu du corps"], ["750 ml, 23.5 × 7.5 cm", "Sports cap, finger grip", "“THIRD TEAM” in the middle"]],
      soin: ["Lavage à la main. Pas de lave-vaisselle ni de produit abrasif sur le logo.", "Hand wash. No dishwasher or abrasive cleaner on the logo."] },
    { id: "gourde-inox", cat: "acc", prix: 2900, drop: 1, tailles: null, couleurs: ["inox"],
      compo: ["Acier inoxydable, double paroi", "Stainless steel, double wall"],
      fr: ["Gourde Inox Gravée", "La gourde gravée au laser : pas d'encre, rien ne s'efface. Double paroi, 510 ml, livrée dans sa boîte."],
      en: ["Engraved steel bottle", "Laser-engraved: no ink, nothing fades. Double wall, 510 ml, comes in its own box."],
      pts: [["510 ml, acier inoxydable double paroi", "Bouchon de sécurité", "Logo Referee Tracker gravé au laser", "Livrée dans sa boîte"], ["510 ml, double-wall stainless steel", "Safety cap", "Laser-engraved Referee Tracker logo", "Comes in its own box"]],
      soin: ["Lavage à la main avec une éponge douce, puis séchage.", "Hand wash with a soft sponge, then dry."] },
    // Équipement arbitre : produits de marque revendus. drop 0 = pas encore en vente. car = caractéristiques [libellé, valeur, label, value].
    // 05/12 (Clément) : cordons vendus seuls (et en pack), Sonik Blast en vente.
    // 05/12 soir (décision de Clément) : Fox 40 vendu avec le logo RT, ajouté par nous sur un côté ; photo « Avec le logo RT » = marquage simulé.
    // Pack PT System masqué : cordon P.T. System à essayer sur un Dolfin B et à photographier avant de le vendre.
    { id: "fox40-classic", cat: "equip", prix: 990, drop: 1, tailles: null, couleurs: ["noir", "bleu", "rose"], marques: ["Fox 40"],
      fr: ["Fox 40 Classic", "Le classique sans bille : il ne se bloque pas, ne gèle pas et sonne net dès le premier souffle. Marqué du logo RT par nos soins, livré neuf en sachet scellé, sans cordon. Pour chaque sifflet rose ou bleu, 1 € reversé à la recherche contre le cancer."],
      en: ["Fox 40 Classic", "The classic pealess whistle: never jams, never freezes, sounds clean from the first breath. Marked with the RT logo by us, supplied new in a sealed bag, without lanyard. For every pink or blue whistle, €1 goes to cancer research."],
      delai: ["Expédié sous 48 h s'il est en stock, sinon sous 1 à 2 semaines.", "Shipped within 48 hours if in stock, otherwise within 1 to 2 weeks."],
      car: [["Type", "3 chambres, sans bille", "Type", "3 chambers, pealess"], ["Puissance", "115 dB", "Loudness", "115 dB"], ["Matière", "Plastique ABS", "Material", "ABS plastic"], ["Poids", "Environ 9 g", "Weight", "About 9 g"], ["Marquage", "Logo RT sur un côté, ajouté par nos soins", "Marking", "RT logo on one side, added by us"], ["Cordon", "non fourni", "Lanyard", "not included"]] },
    { id: "dolfin-b", cat: "equip", prix: 1550, drop: 1, tailles: null, couleurs: ["noir", "grisclair"], marques: ["Molten"],
      fr: ["Molten Dolfin B", "Pensé pour le basket : un son sec sur deux fréquences, qui passe au-dessus d'une salle pleine. Embout résistant à la morsure, cordon fourni."],
      en: ["Molten Dolfin B", "Designed for basketball: a sharp sound on two frequencies that cuts through a full gym. Bite-resistant mouthpiece, lanyard included."],
      delai: ["Expédié sous 48 h s'il est en stock, sinon sous 1 à 2 semaines.", "Shipped within 48 hours if in stock, otherwise within 1 to 2 weeks."],
      car: [["Type", "Sans bille, son direct", "Type", "Pealess, direct sound"], ["Puissance", "Plus de 124 dB", "Loudness", "Over 124 dB"], ["Fréquences", "4,10 et 3,74 kHz", "Frequencies", "4.10 and 3.74 kHz"], ["Dimensions", "53 × 17,5 × 25,5 mm", "Size", "53 × 17.5 × 25.5 mm"], ["Poids", "8 g", "Weight", "8 g"], ["Cordon", "fourni", "Lanyard", "included"], ["Origine", "Japon", "Made in", "Japan"]] },
    { id: "sonik-blast", cat: "equip", prix: 1530, drop: 1, tailles: null, couleurs: ["noir"], marques: ["Fox 40"],
      fr: ["Fox 40 Sonik Blast CMG", "120 dB pour passer au-dessus du bruit des tribunes. L'embout souple CMG protège les dents et tient bien en bouche. Plus tu souffles fort, plus il sonne. Chambres auto-drainantes, aucune pièce mobile. Livré sans cordon."],
      en: ["Fox 40 Sonik Blast CMG", "120 dB to cut through crowd noise. The soft CMG mouth grip protects your teeth and sits well in the mouth. The harder you blow, the louder it gets. Self-draining chambers, no moving parts. Supplied without lanyard."],
      delai: ["Expédié sous 2 à 3 semaines.", "Shipped within 2 to 3 weeks."],
      car: [["Type", "Sans bille, embout souple CMG", "Type", "Pealess, soft CMG mouth grip"], ["Puissance", "Environ 120 dB", "Loudness", "About 120 dB"], ["Cordon", "non fourni", "Lanyard", "not included"]] },
    { id: "blazza", cat: "equip", prix: 5900, drop: 1, tailles: null, couleurs: ["noir"], marques: ["Molten"],
      fr: ["Molten Blazza", "Le haut de gamme de Molten pour le basket : embout en titane, son direct qui monte très vite. Cordon fourni. Commandé pour toi chez le fournisseur."],
      en: ["Molten Blazza", "Molten's top-end basketball whistle: titanium mouthpiece, a direct sound that rises very fast. Lanyard included. Ordered for you from the supplier."],
      delai: ["Sur commande uniquement : expédié sous 2 à 3 semaines.", "Made to order only: shipped within 2 to 3 weeks."],
      car: [["Type", "Sans bille, spécial basket", "Type", "Pealess, made for basketball"], ["Embout", "Titane", "Mouthpiece", "Titanium"], ["Puissance", "113 dB", "Loudness", "113 dB"], ["Fréquences", "3,74 et 4,10 kHz", "Frequencies", "3.74 and 4.10 kHz"], ["Cordon", "fourni", "Lanyard", "included"]] },
    { id: "pack-match", cat: "equip", prix: 2590, drop: 1, tailles: null, couleurs: ["noir", "grisclair"], marques: ["Molten", "Fox 40"],
      fr: ["Pack Match", "Le Dolfin B et son cordon de sécurité Fox 40 Break-away, qui s'ouvre si on tire dessus. Prêt pour le match. Coloris du cordon selon le stock du fournisseur."],
      en: ["Match pack", "The Dolfin B with its Fox 40 Break-away safety lanyard, which opens if pulled. Ready for the game. Lanyard colour depends on the supplier's stock."],
      delai: ["Expédié sous 1 à 2 semaines.", "Shipped within 1 to 2 weeks."],
      car: [["Contenu", "Sifflet Molten Dolfin B (noir ou gris) et cordon tour de cou Fox 40 Break-away", "Contents", "Molten Dolfin B whistle (black or grey) and Fox 40 Break-away neck lanyard"], ["Cordon", "Environ 48 cm, fermoir de sécurité", "Lanyard", "About 48 cm, safety clasp"]] },
    { id: "pack-maillot", cat: "equip", prix: 2690, drop: 1, tailles: null, couleurs: ["noir", "grisclair"], marques: ["Molten", "Smitty"],
      fr: ["Pack Maillot", "Pour arbitrer en maillot col V : le mini cordon Smitty (23 cm, 2 clips) s'accroche au maillot, le Dolfin B reste à portée de main, rien autour du cou."],
      en: ["Jersey pack", "For refereeing in a V-neck jersey: the Smitty mini lanyard (23 cm, 2 clips) clips to the jersey, the Dolfin B stays at hand, nothing round your neck."],
      delai: ["Expédié sous 2 à 3 semaines.", "Shipped within 2 to 3 weeks."],
      car: [["Contenu", "Sifflet Molten Dolfin B (noir ou gris) et mini cordon Smitty 9 pouces noir", "Contents", "Molten Dolfin B whistle (black or grey) and black Smitty 9-inch mini lanyard"], ["Cordon", "23 cm, 2 clips métal", "Lanyard", "23 cm, 2 metal clips"]] },
    { id: "pack-pts", cat: "equip", prix: 1690, drop: 0, tailles: null, couleurs: ["noir", "grisclair"], marques: ["Molten", "Fox 40"],
      fr: ["Pack PT System", "Pour les matchs où le chrono démarre au sifflet : le cordon Fox 40 P.T. System et son adaptateur micro, compatible Precision Timing, avec le Dolfin B."],
      en: ["PT System pack", "For games where the clock starts on the whistle: the Fox 40 P.T. System lanyard and its microphone adapter, Precision Timing compatible, with the Dolfin B."],
      delai: ["Expédié sous 2 à 3 semaines.", "Shipped within 2 to 3 weeks."],
      car: [["Contenu", "Sifflet Molten Dolfin B (noir ou gris) et cordon Fox 40 P.T. System noir", "Contents", "Molten Dolfin B whistle (black or grey) and black Fox 40 P.T. System lanyard"], ["Cordon", "91 cm, réglable, adaptateur micro, fermoir de sécurité", "Lanyard", "91 cm, adjustable, microphone adapter, safety clasp"]] },
    { id: "cordon-breakaway", cat: "equip", prix: 420, drop: 1, tailles: null, couleurs: ["noir"], marques: ["Fox 40"],
      fr: ["Cordon Fox 40 Break-away", "Le cordon tour de cou des arbitres : son fermoir de sécurité s'ouvre si on tire dessus. Va avec tous les sifflets à anneau. Sifflet non fourni."],
      en: ["Fox 40 Break-away lanyard", "The referee's neck lanyard: its safety clasp opens if it is pulled. Fits any whistle with a ring. Whistle not included."],
      delai: ["Expédié sous 1 à 2 semaines.", "Shipped within 1 to 2 weeks."],
      car: [["Longueur", "Environ 48 cm", "Length", "About 48 cm"], ["Fermoir", "De sécurité, s'ouvre si on tire", "Clasp", "Safety breakaway"], ["Attache", "Mousqueton pour l'anneau du sifflet", "Clip", "Snap hook for the whistle ring"], ["Sifflet", "non fourni", "Whistle", "not included"]] },
    { id: "mini-cordon", cat: "equip", prix: 460, drop: 1, tailles: null, couleurs: ["noir"], marques: ["Smitty"],
      fr: ["Mini cordon Smitty", "Le mini cordon de 23 cm qui s'accroche au col du maillot : le sifflet reste à portée de bouche, sans rien autour du cou. Sifflet non fourni."],
      en: ["Smitty mini lanyard", "The 23 cm mini lanyard that clips to your jersey collar: the whistle stays within reach, with nothing round your neck. Whistle not included."],
      delai: ["Expédié sous 2 à 3 semaines.", "Shipped within 2 to 3 weeks."],
      car: [["Longueur", "23 cm (9 pouces)", "Length", "23 cm (9 inches)"], ["Attaches", "2 clips métal", "Clips", "2 metal clips"], ["Sifflet", "non fourni", "Whistle", "not included"]] }
  ];
  var PAR_ID = {}; A.forEach(function (a) { PAR_ID[a.id] = a; });
  // Désignation du produit en français (loi du 4 août 1994), affichée au-dessus du nom.
  var TYPE = {
    "hoodie-arch": ["Sweat à capuche", "Hooded sweatshirt"], "crewneck-varsity": ["Sweat col rond", "Crew-neck sweatshirt"], "tee-whistle": ["T-shirt oversize", "Oversize T-shirt"],
    "jogger-travel": ["Pantalon de jogging", "Joggers"], "tee-everyday": ["T-shirt", "T-shirt"], "tee-long-sleeve": ["T-shirt manches longues", "Long-sleeve T-shirt"],
    "polo-arrival": ["Polo", "Polo shirt"], "tee-session": ["T-shirt de sport", "Training T-shirt"], "debardeur-session": ["Débardeur de sport", "Training tank top"],
    "short-session": ["Short de sport", "Training shorts"], "haut-warmup": ["Haut polaire ¼ zip", "¼ zip fleece top"], "pantalon-warmup": ["Pantalon de survêtement", "Track pants"],
    "veste-run-shell": ["Veste coupe-vent", "Windbreaker"], "sac-matchday": ["Sac de sport", "Sports bag"], "casquette-rt": ["Casquette trucker", "Trucker cap"],
    "serviette-courtside": ["Serviette microfibre", "Microfibre towel"], "sac-a-dos": ["Sac à dos", "Backpack"], "chaussettes-court": ["Chaussettes", "Socks"],
    "gourde-rt": ["Bidon de sport", "Sports bottle"], "gourde-inox": ["Gourde inox gravée", "Engraved steel bottle"],
    "cordon-breakaway": ["Cordon", "Lanyard"], "mini-cordon": ["Mini cordon", "Mini lanyard"],
    "fox40-classic": ["Sifflet", "Whistle"], "sonik-blast": ["Sifflet", "Whistle"], "dolfin-b": ["Sifflet", "Whistle"], "blazza": ["Sifflet", "Whistle"],
    "pack-match": ["Sifflet et cordon", "Whistle and lanyard"], "pack-maillot": ["Sifflet et mini cordon", "Whistle and mini lanyard"], "pack-pts": ["Sifflet et cordon P.T. System", "Whistle and P.T. System lanyard"] };
  function type(a) { return TYPE[a.id][EN ? 1 : 0]; }

  // Coupe homme / femme (03/12) : même pièce, même marquage, même prix, deux références chez le même fournisseur.
  // H = modèle homme (catalogue v07), F = modèle femme vérifié sur la fiche fournisseur. Même table que le serveur (COUPES de logique.ts).
  var COUPES = {
    "hoodie-arch": { F: { tailles: T_XS2 } },
    "tee-whistle": { F: { tailles: ["XXS/XS", "S/M", "L/XL"], compo: ["100 % coton — 180 g/m² (modèle femme)", "100% cotton — 180 g/m² (women's model)"] } },
    "tee-everyday": { F: { tailles: T_XS3 } },
    "polo-arrival": { F: { tailles: T_XS3 } },
    "tee-long-sleeve": { F: { tailles: ["XS", "S", "M", "L", "XL"] } },
    "tee-session": { F: { tailles: T_XS2 } },
    "debardeur-session": { F: { tailles: T_XS3 } },
    "short-session": { F: { tailles: T_XS3 } },
    "pantalon-warmup": { F: { tailles: T_XS2 } } };
  var NOM_COUPE = { H: ["Homme", "Men"], F: ["Femme", "Women"] };
  var AIDE_COUPE = { H: ["Coupe homme, droite.", "Men's cut, straight."], F: ["Coupe femme : plus ajustée aux épaules et à la taille.", "Women's cut: more fitted at the shoulders and waist."] };
  function aCoupes(a) { return !!COUPES[a.id]; }
  function taillesDe(a, k) { return k === "F" && COUPES[a.id] ? COUPES[a.id].F.tailles : a.tailles; }
  function compoDe(a, k) { var f = k === "F" && COUPES[a.id] && COUPES[a.id].F.compo; return f ? f[EN ? 1 : 0] : a.compo ? a.compo[EN ? 1 : 0] : ""; }
  function coupeTxt(k) { return k ? NOM_COUPE[k][EN ? 1 : 0] : ""; }

  // Guide des tailles : mesures du vêtement posé à plat, en cm, relevées sur les fiches fournisseur (catalogue v07, vérifiées le 03/12).
  // cols : [libellé fr, libellé en, clé] ; la clé dit comment lire la mesure (une demi-largeur se double pour donner le tour).
  var C_HAUT = [["Demi-poitrine", "Half chest", "poitrine"], ["Longueur", "Length", "longueur"], ["Manche", "Sleeve", "manche"]];
  var MES = {
    "hoodie-arch": { cols: C_HAUT, l: [[49, 69, 60.5], [52, 71, 61.5], [55, 73, 62.5], [58, 75, 63.5], [61, 77, 64.5], [64, 79, 65.5], [67, 81, 66.5]] },
    "crewneck-varsity": { cols: C_HAUT, l: [[48, 66, 65], [51, 68, 66], [54, 70, 67], [57, 72, 68], [60, 74, 69], [63, 76, 70], [66, 78, 71]] },
    "tee-whistle": { cols: C_HAUT, l: [[52, 69, 21.5], [55, 71, 22], [58, 73, 22.5], [61, 75, 23], [64, 77, 23.5], [67, 79, 24]] },
    "jogger-travel": { cols: [["Demi-taille", "Half waist", "taille"], ["Entrejambe", "Inseam", "entrejambe"]], l: [[38, 78], [40, 78], [42, 78], [44, 78], [47, 78], [50, 78]] },
    "tee-everyday": { cols: C_HAUT, l: [[47, 68, 16], [50, 70, 16.5], [53, 72, 17], [56, 74, 17.5], [59, 76, 18], [62, 78, 18.5], [65, 80, 19]] },
    "polo-arrival": { cols: C_HAUT, l: [[50, 70, 22.75], [53, 72, 23.5], [56, 74, 24.25], [59, 76, 25], [62, 78, 25.75], [65, 80, 26.5]] },
    "tee-long-sleeve": { cols: C_HAUT, l: [[49, 70, 63.25], [52, 72, 64.25], [55, 74, 65.25], [58, 76, 66.25], [61, 78, 67.25]] },
    "tee-session": { cols: [["Demi-poitrine", "Half chest", "poitrine"], ["Longueur", "Length", "longueur"], ["Manche raglan", "Raglan sleeve", "manche"]], l: [[46, 68.5, 32.75], [49, 70.5, 34.75], [52, 72.5, 36.75], [55, 74.5, 38.75], [58, 76.5, 40.75], [61, 78.5, 42.75], [64, 80.5, 44.75]] },
    "debardeur-session": { cols: [["Demi-poitrine", "Half chest", "poitrine"], ["Longueur", "Length", "longueur"]], l: [[51, 74.5], [54, 76.5], [57, 78.5], [60, 80.5], [63, 82.5]] },
    "short-session": { cols: [["Demi-taille", "Half waist", "taille"], ["Demi-bassin", "Half hip", "bassin"], ["Longueur côté", "Side length", "cote"]], l: [[34, 50.5, 50], [36, 53.5, 50.75], [38, 56.5, 51.5], [41, 59.5, 52.25], [44, 62.5, 53]] },
    "haut-warmup": { cols: [["Demi-poitrine", "Half chest", "poitrine"], ["Longueur dos", "Back length", "longueur"], ["Épaule + manche", "Shoulder + sleeve", "manche"]], l: [[56, 69, 76], [59, 70, 78], [63, 73, 81], [66, 76, 83], [70, 79, 85]] },
    "pantalon-warmup": { cols: [["Demi-taille", "Half waist", "taille"], ["Demi-bassin", "Half hip", "bassin"], ["Longueur côté", "Side length", "cote"]], l: [[35, 48.75, 100.75], [37, 51.75, 102], [39, 54.75, 103.25], [42, 57.75, 104.5], [45, 60.75, 105.75]] },
    "veste-run-shell": { cols: C_HAUT, l: [[58, 77.5, 61.5], [61, 79.5, 63], [64, 81.5, 64.5], [67, 83.5, 66], [70, 85.5, 67.5], [73, 87.5, 69]] },
    "chaussettes-court": { cols: [["Hauteur de tige", "Leg height", "tige"], ["Talon à pointe", "Heel to toe", "pied"]], l: [[17, 17], [18, 19], [19, 21]] } };
  // Modèles femme : fiches techniques Kariban Brands relayées par TopTex (ETUDES-2026-12-02/guides-tailles-femme.md, 03/12).
  // Mesures non publiées (demi-bassin PA1051, entrejambe PA1009) : colonne absente, jamais de case inventée.
  var C_HAUT_F = [["Demi-poitrine", "Half chest", "poitrine"], ["Longueur devant", "Front length", "longueur"], ["Manche raglan", "Raglan sleeve", "manche"]];
  var MESF = {
    "hoodie-arch": { cols: C_HAUT, l: [[45, 62, 59], [48, 64, 60], [51, 66, 61], [54, 68, 62], [57, 70, 63], [60, 72, 64]] },                                   // K473
    "tee-whistle": { cols: C_HAUT, l: [[52, 58, 17], [58, 62, 18.5], [61, 64, 19.25]] },                                                                    // NS313
    "tee-everyday": { cols: [["Demi-poitrine", "Half chest", "poitrine"], ["Longueur devant", "Front length", "longueur"], ["Manche", "Sleeve", "manche"]],
      l: [[43, 61, 16], [46, 63, 16.75], [49, 65, 17.5], [52, 67, 18.25], [55, 69, 19], [58, 71, 19.75], [61, 73, 20.5]] },                                 // K3052ORG
    "polo-arrival": { cols: C_HAUT, l: [[43, 60, 13], [46, 62, 13.75], [49, 64, 14.5], [52, 66, 15.25], [55, 68, 16], [58, 70, 16.75], [61, 72, 17.5]] },   // K255
    "tee-long-sleeve": { cols: C_HAUT_F, l: [[42, 62.5, 67.75], [45, 64.5, 69.5], [48, 66.5, 71.25], [51, 68.5, 73], [54, 70.5, 74.75]] },                // PA444
    "tee-session": { cols: C_HAUT_F, l: [[42, 62, 26], [45, 64.5, 27.75], [48, 66.5, 29.5], [51, 68.75, 31.25], [54, 71, 33], [57, 73.25, 34.75]] },       // PA439
    "debardeur-session": { cols: [["Demi-poitrine", "Half chest", "poitrine"], ["Longueur", "Length", "longueur"]], l: [[41, 65.5], [44, 67.5], [47, 69.5], [50, 71.5], [53, 73.5], [56, 75.5], [59, 77.5]] }, // PA4051
    "short-session": { cols: [["Demi-taille (au repos)", "Half waist (relaxed)", "taille"], ["Longueur côté", "Side length", "cote"], ["Entrejambe", "Inseam", "entrejambe"]],
      l: [[32, 37, 14.5], [34, 37.75, 14.5], [36, 38.5, 14.5], [39, 39.25, 14.5], [42, 40, 14.5], [45, 40.75, 14.5], [48, 41.5, 14.5]] },                  // PA1051
    "pantalon-warmup": { cols: [["Demi-taille (au repos)", "Half waist (relaxed)", "taille"], ["Demi-bassin", "Half hip", "bassin"], ["Longueur côté", "Side length", "cote"]],
      l: [[33, 44, 98], [35, 47, 99], [37, 50, 100], [39.5, 53, 101], [42, 56, 102], [44.5, 59, 103]] } };                                                  // PA1009
  function mesDe(a, k) { return k === "F" ? MESF[a.id] || null : MES[a.id] || null; }
  // Phrase lisible pour la taille choisie : une demi-largeur se double (tour du vêtement).
  var LECTURE = { poitrine: [2, "de tour de poitrine", "chest all round"], taille: [2, "de tour de taille", "waist all round"], bassin: [2, "de tour de bassin", "hip all round"],
    longueur: [1, "de long", "long"], cote: [1, "de long (côté)", "side length"], manche: [1, "de manche", "sleeve"], entrejambe: [1, "d'entrejambe", "inseam"],
    tige: [1, "de tige", "leg"], pied: [1, "du talon à la pointe", "heel to toe"] };
  function chiffre(n) { return String(Math.round(n * 100) / 100).replace(".", EN ? "." : ","); }
  function lectureTaille(m, i) {
    return m.cols.map(function (c, j) { var L = LECTURE[c[2]], v = m.l[i] && m.l[i][j]; if (v == null) return "";
      if (!L) return chiffre(v) + " cm (" + (EN ? c[1] || c[0] : c[0]).toLowerCase() + ")";   // mesure libre ajoutée dans l'admin
      return EN ? chiffre(v * L[0]) + " cm " + L[2] : chiffre(v * L[0]) + " cm " + L[1]; }).filter(Boolean).join(", ");
  }
  var TEXTILES = ["sac-matchday", "casquette-rt", "serviette-courtside", "sac-a-dos", "chaussettes-court"];
  var COUL = { bleu: ["#1F5FBF", "Bleu", "Blue"], rose: ["#F0507E", "Rose", "Pink"], grisclair: ["#BFC3C8", "Gris", "Grey"], navy: ["#0A1F44", "Marine", "Navy"], noir: ["#111111", "Noir", "Black"], blanc: ["#FFFFFF", "Blanc", "White"], ivoire: ["#F1E9DA", "Ivoire", "Ivory"],
    gris: ["#A4A7AB", "Gris chiné", "Heather grey"], graphite: ["#45484D", "Graphite", "Graphite"], inox: ["#C8CBD0", "Inox", "Steel"] };
  function coul(k) { return COUL[k][EN ? 2 : 1]; }
  // Galerie : pour chaque article et chaque coloris, les vues livrées (fichier img/boutique/{article}_{coloris}_{vue}.jpg, intitulé).
  var GAL = {"hoodie-arch":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"gris":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"crewneck-varsity":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"gris":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"tee-whistle":{"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"ivoire":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"jogger-travel":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"gris":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"tee-everyday":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"blanc":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"tee-long-sleeve":{"navy":[["face","Face"],["dos-motif-03","Dos motif 03"],["dos-motif-05","Dos motif 05"]],"blanc":[["face","Face"],["dos-motif-03","Dos motif 03"],["dos-motif-05","Dos motif 05"]]},"polo-arrival":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"blanc":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"tee-session":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"blanc":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"debardeur-session":{"navy":[["face","Face"],["profil","Profil"]],"noir":[["face","Face"],["profil","Profil"]]},"short-session":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"haut-warmup":{"noir":[["face","Face"],["detail-logo","Détail du logo"],["detail-zip","Détail du zip"]]},"pantalon-warmup":{"noir":[["face","Face"],["detail-cuisse","Détail de la cuisse"],["dos","Dos"]]},"veste-run-shell":{"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"sac-matchday":{"noir":[["trois-quarts","Trois-quarts"],["detail-logo","Détail du logo"],["detail-rangement","Détail du rangement"]]},"sac-a-dos":{"noir":[["trois-quarts","Trois-quarts"],["detail-face","Détail de la face"],["detail-logo","Détail du logo"]]},"casquette-rt":{"navy":[["face","Face"],["trois-quarts","Trois-quarts"],["dos","Dos"]],"noir":[["face","Face"],["trois-quarts","Trois-quarts"],["dos","Dos"]]},"serviette-courtside":{"noir":[["face","Face"],["detail-logo","Détail du logo"],["dos","Dos"]]},"chaussettes-court":{"navy":[["paire","La paire"],["detail-logo","Détail du logo"],["profil","Profil"]],"noir":[["paire","La paire"],["detail-logo","Détail du logo"],["profil","Profil"]],"blanc":[["paire","La paire"],["detail-logo","Détail du logo"],["profil","Profil"]]},"gourde-rt":{"noir":[["face","Face"],["detail-logo","Détail du logo"],["detail-bouchon","Détail du bouchon"]]},"gourde-inox":{"inox":[["face","Face"],["detail-gravure","Détail de la gravure"]]},"fox40-classic":{"noir":[["logo-rt","Avec le logo RT"],["trois-quarts","Trois-quarts"],["dessus","Dessus"]],"bleu":[["logo-rt","Avec le logo RT"],["trois-quarts","Trois-quarts"],["dessus","Dessus"]],"rose":[["logo-rt","Avec le logo RT"],["trois-quarts","Trois-quarts"],["dessus","Dessus"]]},"sonik-blast":{"noir":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"]],"bleu":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"]],"rose":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"]]},"dolfin-b":{"noir":[["trois-quarts","Trois-quarts"],["arriere","Vue arrière"],["profil","Profil"],["cordon","Avec son cordon"]],"grisclair":[["trois-quarts","Trois-quarts"],["profil","Profil"],["cordon","Avec son cordon"]]},"blazza":{"noir":[["trois-quarts","Trois-quarts"],["dessus","Dessus"],["cordon","Avec son cordon"]]},"cordon-breakaway":{"noir":[["ensemble","Le cordon"],["monte","Monté sur un sifflet (sifflet non fourni)"]]},"mini-cordon":{"noir":[["ensemble","Le mini cordon"]]},"pack-match":{"noir":[["contenu","Le contenu du pack","pack-match_noir_contenu"],["cordon","Cordon","cordon-breakaway_noir_ensemble"],["sifflet","Le sifflet Dolfin B","dolfin-b_noir_trois-quarts"]],"grisclair":[["contenu","Le contenu du pack","pack-match_grisclair_contenu"],["cordon","Cordon","cordon-breakaway_noir_ensemble"],["sifflet","Le sifflet Dolfin B","dolfin-b_grisclair_trois-quarts"],["profil","Profil","dolfin-b_grisclair_profil"]]},"pack-maillot":{"noir":[["contenu","Le contenu du pack","pack-maillot_noir_contenu"],["cordon","Cordon","mini-cordon_noir_ensemble"],["sifflet","Le sifflet Dolfin B","dolfin-b_noir_trois-quarts"]],"grisclair":[["contenu","Le contenu du pack","pack-maillot_grisclair_contenu"],["cordon","Cordon","mini-cordon_noir_ensemble"],["sifflet","Le sifflet Dolfin B","dolfin-b_grisclair_trois-quarts"],["profil","Profil","dolfin-b_grisclair_profil"]]},"pack-pts":{"noir":[["contenu","Le sifflet du pack","pack-pts_noir_contenu"],["trois-quarts","Trois-quarts","dolfin-b_noir_trois-quarts"],["profil","Profil","dolfin-b_noir_profil"]],"grisclair":[["contenu","Le sifflet du pack","pack-pts_grisclair_contenu"],["trois-quarts","Trois-quarts","dolfin-b_grisclair_trois-quarts"],["profil","Profil","dolfin-b_grisclair_profil"]]}};
  var VUE_EN = { "Face": "Front", "Dos": "Back", "Trois-quarts": "Three-quarter", "Porté": "Worn", "Porté de dos": "Worn, back", "Détail du marquage": "Print detail",
    "Pliée de face": "Folded", "Déployée": "Unfolded", "Détail de la bande": "Band detail", "Paire de face": "Pair, front", "Arrière et talons": "Back and heels",
    "Détail de la tige": "Leg detail", "Portées aux chevilles": "Worn", "Bouchon ouvert": "Cap open", "Profil": "Side", "Dessus": "Top", "Emballage": "Packaging", "Avec son cordon": "With its lanyard", "Cordon": "Lanyard", "Détail du logo": "Logo detail",
    "Ensemble": "Full view", "Monté sur un sifflet": "Fitted on a whistle", "Attache au col": "Collar clip", "Attache au sifflet": "Whistle clip", "Trois-quarts, logo RT": "Three-quarter, RT logo", "Le contenu du pack": "What is in the pack", "Le sifflet du pack": "The whistle in the pack", "Profil, logo RT": "Side, RT logo",
    "Dos motif 03": "Back, print 03", "Dos motif 05": "Back, print 05", "Détail du zip": "Zip detail", "Détail de la cuisse": "Thigh detail", "Détail du rangement": "Storage detail", "Détail de la face": "Front detail", "La paire": "The pair", "Portées": "Worn", "Portée": "Worn", "Détail du bouchon": "Cap detail", "Détail de la gravure": "Engraving detail",
    "Détail du transfert": "Transfer detail", "Détail de la maille": "Knit detail", "Porté — face": "Worn — front", "Porté — dos": "Worn — back", "Porté — trois-quarts dos": "Worn — back three-quarter" };
  VUE_EN["Vue arrière"] = "Rear view"; VUE_EN["Le cordon"] = "The lanyard"; VUE_EN["Le mini cordon"] = "The mini lanyard"; VUE_EN["Monté sur un sifflet (sifflet non fourni)"] = "Fitted on a whistle (whistle not included)";
  // Rotation de la fiche : pièces dont la vue de profil est unie, donc reprise en miroir pour l'autre côté. Pas les chaussettes ni le
  // pantalon warm-up (marquage sur le côté : en miroir il serait à l'envers) ; une pièce inconnue tourne sur 3 vues, sans miroir.
  var MIROIR = /^(tc-)?(hoodie|crewneck|tee|polo|veste|haut|debardeur|short|jogger)-/;
  // Variations : 2 designs au choix par pièce (ZIP du 02/12), Long Sleeve en 3 designs (PDF). Images dans img/boutique/v/.
  var VSRC = "/img/boutique/v/";
  var VDESIGNS = {"debardeur-session":{"A":"Make the Call","B":"Third Team / Signals"},"crewneck-varsity":{"A":"Wave","B":"Signals / Third Team"},"hoodie-arch":{"A":"Wave","B":"Third Team / Courtside Film"},"tee-whistle":{"A":"Third Team / Courtside Film","B":"Make the Call"},"tee-everyday":{"A":"Wave","B":"Signals"},"short-session":{"A":"Referee Tracker","B":"Third Team"},"polo-arrival":{"A":"Third Team","B":"Signature"},"veste-run-shell":{"A":"Third Team","B":"Signals"},"serviette-courtside":{"A":"Wave","B":"Signals"},"haut-warmup":{"A":"Referee Tracker","B":"Third Team"},"tee-session":{"A":"Read the Play","B":"Third Team / Signals"},"pantalon-warmup":{"A":"Third Team","B":"Make the Call"},"jogger-travel":{"A":"Referee Tracker","B":"Third Team"},"chaussettes-court":{"A":"Referee Tracker","B":"Third Team"}};
  var VGAL = {"debardeur-session":{"navy":{"A":[["debardeur-game-ready_navy_A_face.jpg","Face"],["debardeur-game-ready_navy_A_dos.jpg","Dos"],["debardeur-game-ready_navy_A_profil.jpg","Profil"],["debardeur-game-ready_navy_A_detail.jpg","Détail du transfert"],["debardeur-game-ready_navy_A_porte-face.jpg","Porté — face"],["debardeur-game-ready_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["debardeur-game-ready_navy_B_face.jpg","Face"],["debardeur-game-ready_navy_B_dos.jpg","Dos"],["debardeur-game-ready_navy_B_profil.jpg","Profil"],["debardeur-game-ready_navy_B_detail.jpg","Détail du transfert"],["debardeur-game-ready_navy_B_porte-face.jpg","Porté — face"],["debardeur-game-ready_navy_B_porte-dos.jpg","Porté — dos"]]},"noir":{"A":[["debardeur-game-ready_noir_A_face.jpg","Face"],["debardeur-game-ready_noir_A_dos.jpg","Dos"],["debardeur-game-ready_noir_A_profil.jpg","Profil"],["debardeur-game-ready_noir_A_detail.jpg","Détail du transfert"],["debardeur-game-ready_noir_A_porte-face.jpg","Porté — face"],["debardeur-game-ready_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["debardeur-game-ready_noir_B_face.jpg","Face"],["debardeur-game-ready_noir_B_dos.jpg","Dos"],["debardeur-game-ready_noir_B_profil.jpg","Profil"],["debardeur-game-ready_noir_B_detail.jpg","Détail du transfert"],["debardeur-game-ready_noir_B_porte-face.jpg","Porté — face"],["debardeur-game-ready_noir_B_porte-dos.jpg","Porté — dos"]]}},"crewneck-varsity":{"navy":{"A":[["crewneck-varsity_navy_A_face.jpg","Face"],["crewneck-varsity_navy_A_dos.jpg","Dos"],["crewneck-varsity_navy_A_profil.jpg","Profil"],["crewneck-varsity_navy_A_detail.jpg","Détail du transfert"],["crewneck-varsity_navy_A_porte-face.jpg","Porté — face"],["crewneck-varsity_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["crewneck-varsity_navy_B_face.jpg","Face"],["crewneck-varsity_navy_B_dos.jpg","Dos"],["crewneck-varsity_navy_B_profil.jpg","Profil"],["crewneck-varsity_navy_B_detail.jpg","Détail du transfert"],["crewneck-varsity_navy_B_porte-face.jpg","Porté — face"],["crewneck-varsity_navy_B_porte-dos.jpg","Porté — dos"]]},"noir":{"A":[["crewneck-varsity_noir_A_face.jpg","Face"],["crewneck-varsity_noir_A_dos.jpg","Dos"],["crewneck-varsity_noir_A_profil.jpg","Profil"],["crewneck-varsity_noir_A_detail.jpg","Détail du transfert"],["crewneck-varsity_noir_A_porte-face.jpg","Porté — face"],["crewneck-varsity_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["crewneck-varsity_noir_B_face.jpg","Face"],["crewneck-varsity_noir_B_dos.jpg","Dos"],["crewneck-varsity_noir_B_profil.jpg","Profil"],["crewneck-varsity_noir_B_detail.jpg","Détail du transfert"],["crewneck-varsity_noir_B_porte-face.jpg","Porté — face"],["crewneck-varsity_noir_B_porte-dos.jpg","Porté — dos"]]},"gris":{"A":[["crewneck-varsity_gris-chine_A_face.jpg","Face"],["crewneck-varsity_gris-chine_A_dos.jpg","Dos"],["crewneck-varsity_gris-chine_A_profil.jpg","Profil"],["crewneck-varsity_gris-chine_A_detail.jpg","Détail du transfert"],["crewneck-varsity_gris-chine_A_porte-face.jpg","Porté — face"],["crewneck-varsity_gris-chine_A_porte-dos.jpg","Porté — dos"]],"B":[["crewneck-varsity_gris-chine_B_face.jpg","Face"],["crewneck-varsity_gris-chine_B_dos.jpg","Dos"],["crewneck-varsity_gris-chine_B_profil.jpg","Profil"],["crewneck-varsity_gris-chine_B_detail.jpg","Détail du transfert"],["crewneck-varsity_gris-chine_B_porte-face.jpg","Porté — face"],["crewneck-varsity_gris-chine_B_porte-dos.jpg","Porté — dos"]]}},"hoodie-arch":{"navy":{"A":[["hoodie-arch_navy_A_face.jpg","Face"],["hoodie-arch_navy_A_dos.jpg","Dos"],["hoodie-arch_navy_A_profil.jpg","Profil"],["hoodie-arch_navy_A_detail.jpg","Détail du transfert"],["hoodie-arch_navy_A_porte-face.jpg","Porté — face"],["hoodie-arch_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["hoodie-arch_navy_B_face.jpg","Face"],["hoodie-arch_navy_B_dos.jpg","Dos"],["hoodie-arch_navy_B_profil.jpg","Profil"],["hoodie-arch_navy_B_detail.jpg","Détail du transfert"],["hoodie-arch_navy_B_porte-face.jpg","Porté — face"],["hoodie-arch_navy_B_porte-dos.jpg","Porté — dos"]]},"noir":{"A":[["hoodie-arch_noir_A_face.jpg","Face"],["hoodie-arch_noir_A_dos.jpg","Dos"],["hoodie-arch_noir_A_profil.jpg","Profil"],["hoodie-arch_noir_A_detail.jpg","Détail du transfert"],["hoodie-arch_noir_A_porte-face.jpg","Porté — face"],["hoodie-arch_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["hoodie-arch_noir_B_face.jpg","Face"],["hoodie-arch_noir_B_dos.jpg","Dos"],["hoodie-arch_noir_B_profil.jpg","Profil"],["hoodie-arch_noir_B_detail.jpg","Détail du transfert"],["hoodie-arch_noir_B_porte-face.jpg","Porté — face"],["hoodie-arch_noir_B_porte-dos.jpg","Porté — dos"]]},"gris":{"A":[["hoodie-arch_gris-chine_A_face.jpg","Face"],["hoodie-arch_gris-chine_A_dos.jpg","Dos"],["hoodie-arch_gris-chine_A_profil.jpg","Profil"],["hoodie-arch_gris-chine_A_detail.jpg","Détail du transfert"],["hoodie-arch_gris-chine_A_porte-face.jpg","Porté — face"],["hoodie-arch_gris-chine_A_porte-dos.jpg","Porté — dos"]],"B":[["hoodie-arch_gris-chine_B_face.jpg","Face"],["hoodie-arch_gris-chine_B_dos.jpg","Dos"],["hoodie-arch_gris-chine_B_profil.jpg","Profil"],["hoodie-arch_gris-chine_B_detail.jpg","Détail du transfert"],["hoodie-arch_gris-chine_B_porte-face.jpg","Porté — face"],["hoodie-arch_gris-chine_B_porte-dos.jpg","Porté — dos"]]}},"tee-whistle":{"noir":{"A":[["tee-whistle-oversize_noir_A_face.jpg","Face"],["tee-whistle-oversize_noir_A_dos.jpg","Dos"],["tee-whistle-oversize_noir_A_profil.jpg","Profil"],["tee-whistle-oversize_noir_A_detail.jpg","Détail du transfert"],["tee-whistle-oversize_noir_A_porte-face.jpg","Porté — face"],["tee-whistle-oversize_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-whistle-oversize_noir_B_face.jpg","Face"],["tee-whistle-oversize_noir_B_dos.jpg","Dos"],["tee-whistle-oversize_noir_B_profil.jpg","Profil"],["tee-whistle-oversize_noir_B_detail.jpg","Détail du transfert"],["tee-whistle-oversize_noir_B_porte-face.jpg","Porté — face"],["tee-whistle-oversize_noir_B_porte-dos.jpg","Porté — dos"]]},"ivoire":{"A":[["tee-whistle-oversize_ivoire_A_face.jpg","Face"],["tee-whistle-oversize_ivoire_A_dos.jpg","Dos"],["tee-whistle-oversize_ivoire_A_profil.jpg","Profil"],["tee-whistle-oversize_ivoire_A_detail.jpg","Détail du transfert"],["tee-whistle-oversize_ivoire_A_porte-face.jpg","Porté — face"],["tee-whistle-oversize_ivoire_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-whistle-oversize_ivoire_B_face.jpg","Face"],["tee-whistle-oversize_ivoire_B_dos.jpg","Dos"],["tee-whistle-oversize_ivoire_B_profil.jpg","Profil"],["tee-whistle-oversize_ivoire_B_detail.jpg","Détail du transfert"],["tee-whistle-oversize_ivoire_B_porte-face.jpg","Porté — face"],["tee-whistle-oversize_ivoire_B_porte-dos.jpg","Porté — dos"]]}},"tee-everyday":{"navy":{"A":[["tee-everyday_navy_A_face.jpg","Face"],["tee-everyday_navy_A_dos.jpg","Dos"],["tee-everyday_navy_A_profil.jpg","Profil"],["tee-everyday_navy_A_detail.jpg","Détail du transfert"],["tee-everyday_navy_A_porte-face.jpg","Porté — face"],["tee-everyday_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-everyday_navy_B_face.jpg","Face"],["tee-everyday_navy_B_dos.jpg","Dos"],["tee-everyday_navy_B_profil.jpg","Profil"],["tee-everyday_navy_B_detail.jpg","Détail du transfert"],["tee-everyday_navy_B_porte-face.jpg","Porté — face"],["tee-everyday_navy_B_porte-dos.jpg","Porté — dos"]]},"noir":{"A":[["tee-everyday_noir_A_face.jpg","Face"],["tee-everyday_noir_A_dos.jpg","Dos"],["tee-everyday_noir_A_profil.jpg","Profil"],["tee-everyday_noir_A_detail.jpg","Détail du transfert"],["tee-everyday_noir_A_porte-face.jpg","Porté — face"],["tee-everyday_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-everyday_noir_B_face.jpg","Face"],["tee-everyday_noir_B_dos.jpg","Dos"],["tee-everyday_noir_B_profil.jpg","Profil"],["tee-everyday_noir_B_detail.jpg","Détail du transfert"],["tee-everyday_noir_B_porte-face.jpg","Porté — face"],["tee-everyday_noir_B_porte-dos.jpg","Porté — dos"]]},"blanc":{"A":[["tee-everyday_blanc_A_face.jpg","Face"],["tee-everyday_blanc_A_dos.jpg","Dos"],["tee-everyday_blanc_A_profil.jpg","Profil"],["tee-everyday_blanc_A_detail.jpg","Détail du transfert"],["tee-everyday_blanc_A_porte-face.jpg","Porté — face"],["tee-everyday_blanc_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-everyday_blanc_B_face.jpg","Face"],["tee-everyday_blanc_B_dos.jpg","Dos"],["tee-everyday_blanc_B_profil.jpg","Profil"],["tee-everyday_blanc_B_detail.jpg","Détail du transfert"],["tee-everyday_blanc_B_porte-face.jpg","Porté — face"],["tee-everyday_blanc_B_porte-dos.jpg","Porté — dos"]]}},"short-session":{"navy":{"A":[["short-training_navy_A_face.jpg","Face"],["short-training_navy_A_dos.jpg","Dos"],["short-training_navy_A_profil.jpg","Profil"],["short-training_navy_A_detail.jpg","Détail du transfert"],["short-training_navy_A_porte-face.jpg","Porté — face"]],"B":[["short-training_navy_B_face.jpg","Face"],["short-training_navy_B_dos.jpg","Dos"],["short-training_navy_B_profil.jpg","Profil"],["short-training_navy_B_detail.jpg","Détail du transfert"],["short-training_navy_B_porte-face.jpg","Porté — face"]]},"noir":{"A":[["short-training_noir_A_face.jpg","Face"],["short-training_noir_A_dos.jpg","Dos"],["short-training_noir_A_profil.jpg","Profil"],["short-training_noir_A_detail.jpg","Détail du transfert"],["short-training_noir_A_porte-face.jpg","Porté — face"]],"B":[["short-training_noir_B_face.jpg","Face"],["short-training_noir_B_dos.jpg","Dos"],["short-training_noir_B_profil.jpg","Profil"],["short-training_noir_B_detail.jpg","Détail du transfert"],["short-training_noir_B_porte-face.jpg","Porté — face"]]}},"polo-arrival":{"navy":{"A":[["polo-arrival_navy_A_face.jpg","Face"],["polo-arrival_navy_A_dos.jpg","Dos"],["polo-arrival_navy_A_profil.jpg","Profil"],["polo-arrival_navy_A_detail.jpg","Détail du transfert"],["polo-arrival_navy_A_porte-face.jpg","Porté — face"],["polo-arrival_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["polo-arrival_navy_B_face.jpg","Face"],["polo-arrival_navy_B_dos.jpg","Dos"],["polo-arrival_navy_B_profil.jpg","Profil"],["polo-arrival_navy_B_detail.jpg","Détail du transfert"],["polo-arrival_navy_B_porte-face.jpg","Porté — face"],["polo-arrival_navy_B_porte-dos.jpg","Porté — dos"]]},"blanc":{"A":[["polo-arrival_blanc_A_face.jpg","Face"],["polo-arrival_blanc_A_dos.jpg","Dos"],["polo-arrival_blanc_A_profil.jpg","Profil"],["polo-arrival_blanc_A_detail.jpg","Détail du transfert"],["polo-arrival_blanc_A_porte-face.jpg","Porté — face"],["polo-arrival_blanc_A_porte-dos.jpg","Porté — dos"]],"B":[["polo-arrival_blanc_B_face.jpg","Face"],["polo-arrival_blanc_B_dos.jpg","Dos"],["polo-arrival_blanc_B_profil.jpg","Profil"],["polo-arrival_blanc_B_detail.jpg","Détail du transfert"],["polo-arrival_blanc_B_porte-face.jpg","Porté — face"],["polo-arrival_blanc_B_porte-dos.jpg","Porté — dos"]]}},"veste-run-shell":{"noir":{"A":[["veste-run-shell_noir_A_face.jpg","Face"],["veste-run-shell_noir_A_dos.jpg","Dos"],["veste-run-shell_noir_A_profil.jpg","Profil"],["veste-run-shell_noir_A_detail.jpg","Détail du transfert"],["veste-run-shell_noir_A_porte-face.jpg","Porté — face"],["veste-run-shell_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["veste-run-shell_noir_B_face.jpg","Face"],["veste-run-shell_noir_B_dos.jpg","Dos"],["veste-run-shell_noir_B_profil.jpg","Profil"],["veste-run-shell_noir_B_detail.jpg","Détail du transfert"],["veste-run-shell_noir_B_porte-face.jpg","Porté — face"],["veste-run-shell_noir_B_porte-dos.jpg","Porté — dos"]]}},"serviette-courtside":{"noir":{"A":[["serviette-bench_noir_A_face.jpg","Face"],["serviette-bench_noir_A_dos.jpg","Dos"],["serviette-bench_noir_A_detail-logo.jpg","Détail du logo"],["serviette-bench_noir_A_detail-matiere.jpg","Détail microfibre"],["serviette-bench_noir_A_porte-face.jpg","Porté — face"],["serviette-bench_noir_A_porte-trois-quarts.jpg","Porté — trois-quarts"]],"B":[["serviette-bench_noir_B_face.jpg","Face"],["serviette-bench_noir_B_dos.jpg","Dos"],["serviette-bench_noir_B_detail-logo.jpg","Détail du logo"],["serviette-bench_noir_B_detail-matiere.jpg","Détail microfibre"],["serviette-bench_noir_B_porte-face.jpg","Porté — face"],["serviette-bench_noir_B_porte-trois-quarts.jpg","Porté — trois-quarts"]]}},"haut-warmup":{"noir":{"A":[["warm-up-top_noir_A_face.jpg","Face"],["warm-up-top_noir_A_detail-logo.jpg","Détail du logo"],["warm-up-top_noir_A_detail-zip.jpg","Détail col et zip"],["warm-up-top_noir_A_detail-matiere.jpg","Détail polaire"],["warm-up-top_noir_A_porte-face.jpg","Porté — face"]],"B":[["warm-up-top_noir_B_face.jpg","Face"],["warm-up-top_noir_B_detail-logo.jpg","Détail du logo"],["warm-up-top_noir_B_detail-zip.jpg","Détail col et zip"],["warm-up-top_noir_B_detail-matiere.jpg","Détail polaire"],["warm-up-top_noir_B_porte-face.jpg","Porté — face"]]}},"tee-session":{"navy":{"A":[["tee-session_navy_A_face.jpg","Face"],["tee-session_navy_A_dos.jpg","Dos"],["tee-session_navy_A_profil.jpg","Profil"],["tee-session_navy_A_detail.jpg","Détail du transfert"],["tee-session_navy_A_porte-face.jpg","Porté — face"],["tee-session_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-session_navy_B_face.jpg","Face"],["tee-session_navy_B_dos.jpg","Dos"],["tee-session_navy_B_profil.jpg","Profil"],["tee-session_navy_B_detail.jpg","Détail du transfert"],["tee-session_navy_B_porte-face.jpg","Porté — face"],["tee-session_navy_B_porte-dos.jpg","Porté — dos"]]},"blanc":{"A":[["tee-session_blanc_A_face.jpg","Face"],["tee-session_blanc_A_dos.jpg","Dos"],["tee-session_blanc_A_profil.jpg","Profil"],["tee-session_blanc_A_detail.jpg","Détail du transfert"],["tee-session_blanc_A_porte-face.jpg","Porté — face"],["tee-session_blanc_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-session_blanc_B_face.jpg","Face"],["tee-session_blanc_B_dos.jpg","Dos"],["tee-session_blanc_B_profil.jpg","Profil"],["tee-session_blanc_B_detail.jpg","Détail du transfert"],["tee-session_blanc_B_porte-face.jpg","Porté — face"],["tee-session_blanc_B_porte-dos.jpg","Porté — dos"]]}},"pantalon-warmup":{"noir":{"A":[["pantalon-warm-up_noir_A_face.jpg","Face"],["pantalon-warm-up_noir_A_dos.jpg","Dos"],["pantalon-warm-up_noir_A_profil.jpg","Profil"],["pantalon-warm-up_noir_A_detail.jpg","Détail du transfert"],["pantalon-warm-up_noir_A_porte-face.jpg","Porté — face"],["pantalon-warm-up_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["pantalon-warm-up_noir_B_face.jpg","Face"],["pantalon-warm-up_noir_B_dos.jpg","Dos"],["pantalon-warm-up_noir_B_profil.jpg","Profil"],["pantalon-warm-up_noir_B_detail.jpg","Détail du transfert"],["pantalon-warm-up_noir_B_porte-face.jpg","Porté — face"],["pantalon-warm-up_noir_B_porte-dos.jpg","Porté — dos"]]}},"jogger-travel":{"navy":{"A":[["jogger-travel_navy_A_face.jpg","Face"],["jogger-travel_navy_A_dos.jpg","Dos"],["jogger-travel_navy_A_profil.jpg","Profil"],["jogger-travel_navy_A_detail.jpg","Détail du transfert"],["jogger-travel_navy_A_porte-face.jpg","Porté — face"]],"B":[["jogger-travel_navy_B_face.jpg","Face"],["jogger-travel_navy_B_dos.jpg","Dos"],["jogger-travel_navy_B_profil.jpg","Profil"],["jogger-travel_navy_B_detail.jpg","Détail du transfert"],["jogger-travel_navy_B_porte-face.jpg","Porté — face"]]},"noir":{"A":[["jogger-travel_noir_A_face.jpg","Face"],["jogger-travel_noir_A_dos.jpg","Dos"],["jogger-travel_noir_A_profil.jpg","Profil"],["jogger-travel_noir_A_detail.jpg","Détail du transfert"],["jogger-travel_noir_A_porte-face.jpg","Porté — face"]],"B":[["jogger-travel_noir_B_face.jpg","Face"],["jogger-travel_noir_B_dos.jpg","Dos"],["jogger-travel_noir_B_profil.jpg","Profil"],["jogger-travel_noir_B_detail.jpg","Détail du transfert"],["jogger-travel_noir_B_porte-face.jpg","Porté — face"]]},"gris":{"A":[["jogger-travel_gris-chine_A_face.jpg","Face"],["jogger-travel_gris-chine_A_dos.jpg","Dos"],["jogger-travel_gris-chine_A_profil.jpg","Profil"],["jogger-travel_gris-chine_A_detail.jpg","Détail du transfert"],["jogger-travel_gris-chine_A_porte-face.jpg","Porté — face"]],"B":[["jogger-travel_gris-chine_B_face.jpg","Face"],["jogger-travel_gris-chine_B_dos.jpg","Dos"],["jogger-travel_gris-chine_B_profil.jpg","Profil"],["jogger-travel_gris-chine_B_detail.jpg","Détail du transfert"],["jogger-travel_gris-chine_B_porte-face.jpg","Porté — face"]]}},"chaussettes-court":{"navy":{"A":[["chaussettes-rt_navy_A_profil.jpg","Profil"],["chaussettes-rt_navy_A_paire.jpg","La paire"],["chaussettes-rt_navy_A_detail-logo.jpg","Détail du logo"],["chaussettes-rt_navy_A_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_navy_A_porte-face.jpg","Porté — face"],["chaussettes-rt_navy_A_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]],"B":[["chaussettes-rt_navy_B_profil.jpg","Profil"],["chaussettes-rt_navy_B_paire.jpg","La paire"],["chaussettes-rt_navy_B_detail-logo.jpg","Détail du logo"],["chaussettes-rt_navy_B_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_navy_B_porte-face.jpg","Porté — face"],["chaussettes-rt_navy_B_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]]},"noir":{"A":[["chaussettes-rt_noir_A_profil.jpg","Profil"],["chaussettes-rt_noir_A_paire.jpg","La paire"],["chaussettes-rt_noir_A_detail-logo.jpg","Détail du logo"],["chaussettes-rt_noir_A_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_noir_A_porte-face.jpg","Porté — face"],["chaussettes-rt_noir_A_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]],"B":[["chaussettes-rt_noir_B_profil.jpg","Profil"],["chaussettes-rt_noir_B_paire.jpg","La paire"],["chaussettes-rt_noir_B_detail-logo.jpg","Détail du logo"],["chaussettes-rt_noir_B_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_noir_B_porte-face.jpg","Porté — face"],["chaussettes-rt_noir_B_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]]},"blanc":{"A":[["chaussettes-rt_blanc_A_profil.jpg","Profil"],["chaussettes-rt_blanc_A_paire.jpg","La paire"],["chaussettes-rt_blanc_A_detail-logo.jpg","Détail du logo"],["chaussettes-rt_blanc_A_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_blanc_A_porte-face.jpg","Porté — face"],["chaussettes-rt_blanc_A_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]],"B":[["chaussettes-rt_blanc_B_profil.jpg","Profil"],["chaussettes-rt_blanc_B_paire.jpg","La paire"],["chaussettes-rt_blanc_B_detail-logo.jpg","Détail du logo"],["chaussettes-rt_blanc_B_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_blanc_B_porte-face.jpg","Porté — face"],["chaussettes-rt_blanc_B_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]]}}};

  // Tee Long Sleeve : 3 designs de dos (PDF du 02/12). L'avant est le même pour les trois (petit « THIRD TEAM » au cœur depuis le 11/12) :
  // la vue de face du D03 livrée dans le ZIP montrait le dos par erreur, on reprend celle du D01 (b197).
  VDESIGNS["tee-long-sleeve"] = { "D01": "Read the Game", "D02": "Referee Tracker", "D03": "Third Team" };
  VGAL["tee-long-sleeve"] = {};
  ["navy", "blanc"].forEach(function (c) {
    VGAL["tee-long-sleeve"][c] = {};
    ["D01", "D02", "D03"].forEach(function (d) { VGAL["tee-long-sleeve"][c][d] = [["tee-long-sleeve_" + c + "_D01_face.jpg", "Face"], ["tee-long-sleeve_" + c + "_" + d + "_dos.jpg", "Dos"]]; });
  });
  // Ce que porte chaque design, devant et dos (relevé sur les visuels du 02/12) : affiché sous le choix du design.
  var VDESC = {
    "hoodie-arch": { A: ["Devant : petit logo RT Referee Tracker au cœur. Dos : « THREE TEAMS ONE GAME » en grand.", "Front: small RT Referee Tracker logo on the chest. Back: large “THREE TEAMS ONE GAME”."],
      B: ["Devant : « THIRD TEAM » en grand. Dos : « THIRD TEAM », photo de salle et « READ THE PLAY, MAKE THE CALL ».", "Front: large “THIRD TEAM”. Back: “THIRD TEAM”, arena photo and “READ THE PLAY, MAKE THE CALL”."] },
    "crewneck-varsity": { A: ["Devant : « THREE TEAMS ONE GAME » en grand. Dos : « REFEREE TRACKER » sous la nuque.", "Front: large “THREE TEAMS ONE GAME”. Back: “REFEREE TRACKER” below the collar."],
      B: ["Devant : graphisme Third Team aux lignes de terrain. Dos : « THIRD TEAM » en haut du dos.", "Front: Third Team court-line graphic. Back: “THIRD TEAM” across the upper back."] },
    "tee-whistle": { A: ["Devant : « THIRD TEAM » au cœur. Dos : « THIRD TEAM », photo de salle et « READ THE PLAY, MAKE THE CALL ».", "Front: “THIRD TEAM” on the chest. Back: “THIRD TEAM”, arena photo and “READ THE PLAY, MAKE THE CALL”."],
      B: ["Devant : logo RT Referee Tracker au cœur. Dos : « MAKE THE CALL » en grand, en lettres manuscrites.", "Front: RT Referee Tracker logo on the chest. Back: large hand-lettered “MAKE THE CALL”."] },
    "jogger-travel": { A: ["Logo RT Referee Tracker sur la cuisse.", "RT Referee Tracker logo on the thigh."], B: ["« THIRD TEAM » sur la cuisse.", "“THIRD TEAM” on the thigh."] },
    "tee-everyday": { A: ["Devant : « THREE TEAMS ONE GAME » en grand. Dos : « REFEREE TRACKER » sous la nuque.", "Front: large “THREE TEAMS ONE GAME”. Back: “REFEREE TRACKER” below the collar."],
      B: ["Devant : petit logo au cœur. Dos : graphisme Third Team aux lignes de terrain.", "Front: small logo on the chest. Back: Third Team court-line graphic."] },
    "polo-arrival": { A: ["Devant : logo RT Referee Tracker au cœur. Dos : « THIRD TEAM » en haut du dos.", "Front: RT Referee Tracker logo on the chest. Back: “THIRD TEAM” across the upper back."],
      B: ["Devant : « THIRD TEAM » au cœur. Dos : « REFEREE TRACKER » en haut du dos.", "Front: “THIRD TEAM” on the chest. Back: “REFEREE TRACKER” across the upper back."] },
    "tee-long-sleeve": { D01: ["Devant : petit « THIRD TEAM » au cœur. Dos : « READ THE GAME » et un ballon.", "Front: small “THIRD TEAM” on the chest. Back: “READ THE GAME” and a ball."],
      D02: ["Devant : petit « THIRD TEAM » au cœur. Dos : logo RT Referee Tracker.", "Front: small “THIRD TEAM” on the chest. Back: RT Referee Tracker logo."],
      D03: ["Devant : petit « THIRD TEAM » au cœur. Dos : « THIRD TEAM » en grand.", "Front: small “THIRD TEAM” on the chest. Back: large “THIRD TEAM”."] },
    "tee-session": { A: ["Devant : petit logo au cœur. Dos : « READ THE PLAY » en grand.", "Front: small logo on the chest. Back: large “READ THE PLAY”."],
      B: ["Devant : « THIRD TEAM ». Dos : graphisme Third Team aux lignes de terrain.", "Front: “THIRD TEAM”. Back: Third Team court-line graphic."] },
    "debardeur-session": { A: ["Devant : logo RT Referee Tracker au cœur. Dos : « MAKE THE CALL » en grand.", "Front: RT Referee Tracker logo on the chest. Back: large “MAKE THE CALL”."],
      B: ["Devant : « THIRD TEAM ». Dos : graphisme Third Team aux lignes de terrain.", "Front: “THIRD TEAM”. Back: Third Team court-line graphic."] },
    "short-session": { A: ["Logo RT Referee Tracker sur la cuisse.", "RT Referee Tracker logo on the thigh."], B: ["« THIRD TEAM » sur la cuisse.", "“THIRD TEAM” on the thigh."] },
    "haut-warmup": { A: ["Logo RT Referee Tracker au cœur.", "RT Referee Tracker logo on the chest."], B: ["« THIRD TEAM » au cœur.", "“THIRD TEAM” on the chest."] },
    "pantalon-warmup": { A: ["Logo RT Referee Tracker près de la poche, « THIRD TEAM » le long de la jambe.", "RT Referee Tracker logo by the pocket, “THIRD TEAM” down the leg."], B: ["« THIRD TEAM » près de la poche, « MAKE THE CALL » sur la cuisse.", "“THIRD TEAM” by the pocket, “MAKE THE CALL” on the thigh."] },
    "veste-run-shell": { A: ["Devant : logo RT Referee Tracker au cœur. Dos : « THIRD TEAM » en grand.", "Front: RT Referee Tracker logo on the chest. Back: large “THIRD TEAM”."],
      B: ["Devant : « THIRD TEAM » au cœur. Dos : graphisme Third Team aux lignes de terrain.", "Front: “THIRD TEAM” on the chest. Back: Third Team court-line graphic."] },
    "serviette-courtside": { A: ["« THREE TEAMS ONE GAME » en bas de la serviette.", "“THREE TEAMS ONE GAME” at the bottom of the towel."], B: ["Graphisme Third Team aux lignes de terrain, en bas de la serviette.", "Third Team court-line graphic at the bottom of the towel."] },
    "chaussettes-court": { A: ["Logo RT Referee Tracker sur la face extérieure de chaque chaussette.", "RT Referee Tracker logo on the outer side of each sock."], B: ["« THIRD TEAM » sur la face extérieure de chaque chaussette.", "“THIRD TEAM” on the outer side of each sock."] } };

  /* ---------- Table Crew (06/12/2026) : la collection OTM Tracker, pour les officiels de table de marque ----------
     PDF « Table-Crew-OTM-Tracker » : les mêmes vêtements que Third Team (mêmes références fournisseur), avec les écritures de la table.
     06/12 soir (Clément) : débardeur et short retirés (un officiel de table ne fait pas d'effort physique), les 2 gourdes ajoutées au logo OTM,
     et les textes « séance / échauffement » réécrits pour la table de marque (acc = accroche propre, pt = [rang, fr, en] d'un point clé, ty = désignation).
     Tailles, matières, coupes, mesures, prix et mise en vente : repris de la pièce Third Team (base). Changent : le nom, les 2 designs
     au choix (le pantalon n'en a qu'un) et les photos (img/boutique/tc/{id}_{coloris}_{design}_{vue}.jpg).
     coll "tc" : l'article s'affiche sur la page Table Crew (/boutique/table-crew/), jamais sur la page Third Team, et inversement.
     Le design A « Wave » du PDF est nommé « One Table One Team » : « Wave » est déjà un design Third Team (l'atelier ne doit pas les confondre). */
  var TC_SRC = "/img/boutique/tc/";
  var V_HAUT = [["face", "Face"], ["dos", "Dos"], ["profil", "Profil"], ["detail", "Détail du transfert"], ["porte-face", "Porté — face"], ["porte-dos", "Porté — dos"]];
  function vBas(der) { return V_HAUT.slice(0, 5).concat([der]); }
  var TC = [
    { id: "tc-hoodie-arch", base: "hoodie-arch", v: V_HAUT,
      d: { A: ["One Table One Team", "Devant : petit logo OTM Tracker au cœur. Dos : « ONE TABLE ONE TEAM » en grand.", "Front: small OTM Tracker logo on the chest. Back: large “ONE TABLE ONE TEAM”."],
        B: ["Table Crew / Tableside Film", "Devant : « TABLE CREW » en grand. Dos : « TABLE CREW », dessin de la table de marque et « KEEP SCORE, KEEP TIME ».", "Front: large “TABLE CREW”. Back: “TABLE CREW”, a drawing of the scorer's table and “KEEP SCORE, KEEP TIME”."] } },
    { id: "tc-crewneck-varsity", base: "crewneck-varsity", v: V_HAUT,
      d: { A: ["One Table One Team", "Devant : « ONE TABLE ONE TEAM » en grand. Dos : « OTM TRACKER » sous la nuque.", "Front: large “ONE TABLE ONE TEAM”. Back: “OTM TRACKER” below the collar."],
        B: ["Table Signature / Table Crew", "Devant : signature « Table Crew » et lignes de terrain. Dos : « TABLE CREW » en haut du dos.", "Front: “Table Crew” signature and court lines. Back: “TABLE CREW” across the upper back."] } },
    { id: "tc-tee-oversize", base: "tee-whistle", n: ["Tee Table Crew oversize", "Table Crew oversize tee"], v: V_HAUT,
      d: { A: ["Table Crew / Tableside Film", "Devant : « TABLE CREW » au cœur. Dos : « TABLE CREW », dessin de la table de marque et « KEEP SCORE, KEEP TIME ».", "Front: “TABLE CREW” on the chest. Back: “TABLE CREW”, a drawing of the scorer's table and “KEEP SCORE, KEEP TIME”."],
        B: ["Every Second Counts", "Devant : logo OTM au cœur. Dos : « EVERY SECOND COUNTS » en grand, en lettres manuscrites.", "Front: OTM logo on the chest. Back: large hand-lettered “EVERY SECOND COUNTS”."] } },
    { id: "tc-jogger-travel", base: "jogger-travel", v: vBas(["porte-profil-droit", "Porté — profil droit"]),
      d: { A: ["OTM essentiel", "Logo OTM sur la cuisse.", "OTM logo on the thigh."], B: ["OTM / Table Crew", "Logo OTM et « TABLE CREW » sur la cuisse.", "OTM logo and “TABLE CREW” on the thigh."] } },
    { id: "tc-tee-everyday", base: "tee-everyday", v: V_HAUT,
      d: { A: ["One Table One Team", "Devant : « ONE TABLE ONE TEAM » en grand. Dos : « OTM TRACKER » sous la nuque.", "Front: large “ONE TABLE ONE TEAM”. Back: “OTM TRACKER” below the collar."],
        B: ["Table Signature", "Devant : petit logo OTM Tracker au cœur. Dos : signature « Table Crew » et lignes de terrain.", "Front: small OTM Tracker logo on the chest. Back: “Table Crew” signature and court lines."] } },
    { id: "tc-polo-arrival", base: "polo-arrival", v: V_HAUT,
      d: { A: ["Table Crew", "Devant : logo OTM Tracker au cœur. Dos : « TABLE CREW » en haut du dos.", "Front: OTM Tracker logo on the chest. Back: “TABLE CREW” across the upper back."],
        B: ["Signature OTM", "Devant : logo OTM et « TABLE CREW » au cœur. Dos : « OTM TRACKER » en haut du dos.", "Front: OTM logo and “TABLE CREW” on the chest. Back: “OTM TRACKER” across the upper back."] } },
    { id: "tc-tee-long-sleeve", base: "tee-long-sleeve", v: V_HAUT,
      acc: ["Les manches longues des salles fraîches et des matchs d'hiver. Léger, il sèche vite. Logo OTM Tracker au cœur, dos au choix.", "Long sleeves for cold gyms and winter games. Light and quick-drying. OTM Tracker logo on the chest, choice of back."],
      pt: [3, "Logo OTM Tracker au cœur, dos au choix parmi 2 designs", "OTM Tracker logo on the chest, back from 2 designs"],
      d: { A: ["Tableside Film", "Devant : logo OTM Tracker au cœur. Dos : « TABLE CREW », dessin de la table de marque et « KEEP SCORE, KEEP TIME ».", "Front: OTM Tracker logo on the chest. Back: “TABLE CREW”, a drawing of the scorer's table and “KEEP SCORE, KEEP TIME”."],
        B: ["Track the Score", "Devant : logo OTM Tracker au cœur. Dos : « TRACK THE SCORE » en grand et « every point counts » au marqueur.", "Front: OTM Tracker logo on the chest. Back: large “TRACK THE SCORE” and “every point counts” in marker."] } },
    { id: "tc-tee-session", base: "tee-session", v: V_HAUT, ty: ["T-shirt technique", "Technical T-shirt"],
      acc: ["Le tee léger des salles où il fait chaud. Manches raglan pour rester à l'aise assis à la table, il sèche vite.", "The light tee for warm gyms. Raglan sleeves to stay comfortable sitting at the table, quick-drying."],
      d: { A: ["Track the Score", "Devant : petit logo OTM Tracker au cœur. Dos : « TRACK THE SCORE » en grand et « every point counts ».", "Front: small OTM Tracker logo on the chest. Back: large “TRACK THE SCORE” and “every point counts”."],
        B: ["Table Crew / Table Signature", "Devant : « TABLE CREW » en grand. Dos : signature « Table Crew » et lignes de terrain.", "Front: large “TABLE CREW”. Back: “Table Crew” signature and court lines."] } },
    { id: "tc-haut-warmup", base: "haut-warmup",
      acc: ["La polaire à garder sur le dos quand la salle est froide. Col montant, quart de zip, épaisse et chaude.", "The fleece to keep on when the gym is cold. High collar, quarter zip, thick and warm."],
      v: [["face", "Face"], ["detail-logo", "Détail du logo"], ["detail-zip", "Détail col et zip"], ["detail-matiere", "Détail polaire"], ["porte-face", "Porté — face"]],
      d: { A: ["OTM Tracker", "Logo OTM Tracker au cœur.", "OTM Tracker logo on the chest."],
        B: ["OTM essentiel", "Logo OTM au cœur.", "OTM logo on the chest."] } },
    { id: "tc-pantalon-warmup", base: "pantalon-warmup", v: V_HAUT, d: null,
      acc: ["Le pantalon des déplacements et des longues journées de tournoi. Tissu extensible, bas resserrés, poche zippée.", "The pants for travel and long tournament days. Stretch fabric, tapered hems, zipped pocket."] },   // un seul marquage : logo OTM sur la cuisse
    { id: "tc-veste-run-shell", base: "veste-run-shell", v: V_HAUT,
      d: { A: ["Table Crew", "Devant : logo OTM Tracker au cœur. Dos : « TABLE CREW » en grand.", "Front: OTM Tracker logo on the chest. Back: large “TABLE CREW”."],
        B: ["Table Signature", "Devant : logo OTM au cœur. Dos : signature « Table Crew » et lignes de terrain.", "Front: OTM logo on the chest. Back: “Table Crew” signature and court lines."] } },
    { id: "tc-serviette-bench", base: "serviette-courtside",
      acc: ["La serviette à garder sous la table. Microfibre légère qui sèche vite, elle se roule et se glisse dans le sac.", "The towel to keep under the table. Light quick-dry microfibre that rolls up into your bag."],
      v: [["face", "Face"], ["dos", "Dos"], ["detail", "Détail du transfert"], ["detail-matiere", "Détail microfibre"], ["porte-face", "Porté — face"], ["porte-trois-quarts", "Porté — trois-quarts"]],
      d: { A: ["One Table One Team", "« ONE TABLE ONE TEAM » en bas de la serviette.", "“ONE TABLE ONE TEAM” at the bottom of the towel."], B: ["Table Signature", "Signature « Table Crew » et lignes de terrain, en bas de la serviette.", "“Table Crew” signature and court lines at the bottom of the towel."] } },
    { id: "tc-chaussettes", base: "chaussettes-court", n: ["Chaussettes OTM", "OTM socks"],
      v: [["profil", "Profil"], ["paire", "La paire"], ["detail-logo", "Détail du logo"], ["detail-maille", "Détail de la maille"], ["porte-face", "Porté — face"], ["porte-trois-quarts-dos", "Porté — trois-quarts dos"]],
      d: { A: ["OTM essentiel", "Logo OTM sur la face extérieure de chaque chaussette.", "OTM logo on the outer side of each sock."], B: ["OTM / Table Crew", "Logo OTM et « TABLE CREW » sur la face extérieure.", "OTM logo and “TABLE CREW” on the outer side."] } },
    { id: "tc-gourde-sport", base: "gourde-rt", n: ["Bidon 750 ml", "750 ml bottle"], ty: ["Gourde souple", "Squeeze bottle"], v: [["face", "Face"], ["detail-bouchon", "Détail du bouchon", "gourde-rt_noir_detail-bouchon"]], d: null,
      acc: ["Le bidon souple et léger à garder sous la table de marque. 750 ml.", "The light squeeze bottle to keep under the scorer's table. 750 ml."],
      pt: [2, "Logo OTM au milieu du corps", "OTM logo in the middle"] },
    { id: "tc-gourde-inox", base: "gourde-inox", v: [["face", "Face"]], d: null,
      pt: [2, "Logo OTM Tracker gravé au laser", "Laser-engraved OTM Tracker logo"] }];
  TC.forEach(function (t) {
    var b = PAR_ID[t.base], a = JSON.parse(JSON.stringify(b));
    a.id = t.id; a.coll = "tc"; a.fr = [t.n ? t.n[0] : b.fr[0], t.acc ? t.acc[0] : b.fr[1]]; a.en = [t.n ? t.n[1] : b.en[0], t.acc ? t.acc[1] : b.en[1]];   // même nom que la pièce Third Team, sauf le tee oversize et les chaussettes
    if (t.pt) { a.pts[0][t.pt[0]] = t.pt[1]; a.pts[1][t.pt[0]] = t.pt[2]; }
    A.push(a); PAR_ID[a.id] = a; TYPE[a.id] = t.ty || TYPE[t.base];
    if (COUPES[t.base]) COUPES[a.id] = COUPES[t.base];
    if (MES[t.base]) MES[a.id] = MES[t.base];
    if (MESF[t.base]) MESF[a.id] = MESF[t.base];
    if (t.d) {
      VDESIGNS[a.id] = {}; VDESC[a.id] = {}; VGAL[a.id] = {};
      Object.keys(t.d).forEach(function (k) { VDESIGNS[a.id][k] = t.d[k][0]; VDESC[a.id][k] = [t.d[k][1], t.d[k][2]]; });
      a.couleurs.forEach(function (c) { VGAL[a.id][c] = {}; Object.keys(t.d).forEach(function (k) { VGAL[a.id][c][k] = t.v.map(function (x) { return [TC_SRC + a.id + "_" + c + "_" + k + "_" + x[0] + ".jpg", x[1]]; }); }); });
    } else {
      GAL[a.id] = {}; a.couleurs.forEach(function (c) { GAL[a.id][c] = t.v.map(function (x) { return [x[0], x[1], x[2] || "tc/" + a.id + "_" + c + "_" + x[0]]; }); });   // x[2] : photo reprise telle quelle (vue sans logo)
    }
  });
  Object.assign(VUE_EN, { "Porté — profil droit": "Worn — right side", "Porté — trois-quarts droit": "Worn — right three-quarter", "Porté — trois-quarts": "Worn — three-quarter",
    "Détail col et zip": "Collar and zip detail", "Détail polaire": "Fleece detail", "Détail microfibre": "Microfibre detail" });
  var COLL_PAGE = page.dataset.collection === "tc" ? "tc" : "tt";   // collection de la page : Third Team (défaut) ou Table Crew
  function collDe(a) { return a.coll === "tc" ? "tc" : "tt"; }
  var DEUX = ["sac-matchday"];   // logo RT seul, sans nom de collection : montré aux arbitres et à la table

  /* ---------- Catalogue : fiches (même format que la table boutique_produits, gérée dans REFEREE ADMIN) ----------
     Les données écrites plus haut sont le catalogue de départ : elles deviennent des fiches (FICHES_LOCALES), qui servent
     d'import initial de la base et de secours si la base ne répond pas. Dès que la base renvoie ses fiches, ce sont elles
     qui s'affichent (le serveur facture d'après les mêmes). appliquer() remplit toutes les tables utilisées par la page. */
  var IMAGES = {};   // IMAGES[id][coloris][design ou "_"] = [[adresse, libellé fr, libellé en]]
  function imagesLocales(a) {
    var out = {};
    a.couleurs.forEach(function (k) {
      if (VGAL[a.id]) { if (VGAL[a.id][k]) { out[k] = {}; Object.keys(VGAL[a.id][k]).forEach(function (d) { out[k][d] = VGAL[a.id][k][d].map(function (v) { return [(v[0].charAt(0) === "/" ? "" : VSRC) + v[0], v[1], VUE_EN[v[1]] || v[1]]; }); }); } }
      else if (GAL[a.id] && GAL[a.id][k]) out[k] = { _: GAL[a.id][k].map(function (v) { return [IMG + (v[2] || a.id + "_" + k + "_" + v[0]) + ".jpg", v[1], VUE_EN[v[1]] || v[1]]; }) };
    });
    return out;
  }
  function fichesLocales() {
    return A.map(function (a, i) {
      var f = { id: a.id, ordre: (i + 1) * 10, cat: a.cat, drop: a.drop, visible: true, prix: a.prix, nom: [a.fr[0], a.en[0]], type: TYPE[a.id], accroche: [a.fr[1], a.en[1]],
        points: a.pts || [[], []], compo: a.compo || ["", ""], soin: a.soin || ["", ""], coupe: a.coupe || null, tailles: a.tailles || null,
        couleurs: a.couleurs.map(function (k) { return { k: k, fr: COUL[k][1], en: COUL[k][2], hex: COUL[k][0] }; }), surDemande: a.surDemande || [],
        designs: VDESIGNS[a.id] ? Object.keys(VDESIGNS[a.id]).map(function (k) { return { k: k, nom: VDESIGNS[a.id][k], desc: (VDESC[a.id] || {})[k] || ["", ""] }; }) : [],
        femme: COUPES[a.id] ? { tailles: COUPES[a.id].F.tailles, compo: COUPES[a.id].F.compo || null, mesures: MESF[a.id] || null } : null,
        mesures: MES[a.id] || null, images: imagesLocales(a), fabrique: a.cat !== "equip",
        equip: a.cat === "equip" ? { marques: a.marques || [], delai: a.delai || ["", ""], note: a.note || null, car: a.car || [] } : null };
      if (a.coll) f.collection = a.coll;
      return JSON.parse(JSON.stringify(f));
    });
  }
  function vider(o) { Object.keys(o).forEach(function (k) { delete o[k]; }); }
  function appliquer(fiches) {
    A.length = 0; [PAR_ID, TYPE, COUPES, MES, MESF, VDESIGNS, VDESC, IMAGES].forEach(vider);
    fiches.forEach(function (f) {
      if (!f || !f.id || !Array.isArray(f.couleurs) || !f.couleurs.length) return;
      f.couleurs.forEach(function (c) { COUL[c.k] = [c.hex || "#888888", c.fr, c.en || c.fr]; });
      var acc = f.accroche || ["", ""], nomF = f.nom || [f.id, f.id];
      var a = { id: f.id, cat: f.cat, prix: f.prix, drop: f.drop, tailles: f.tailles && f.tailles.length ? f.tailles : null, couleurs: f.couleurs.map(function (c) { return c.k; }),
        compo: f.compo && f.compo[0] ? f.compo : null, fr: [nomF[0], acc[0] || ""], en: [nomF[1] || nomF[0], acc[1] || acc[0] || ""],
        pts: f.points || [[], []], soin: f.soin && f.soin[0] ? f.soin : null, coupe: f.coupe || null, surDemande: f.surDemande || [], coll: f.collection === "tc" ? "tc" : "", barre: f.barre || null };
      if (f.equip) { a.marques = f.equip.marques || []; a.car = f.equip.car || []; a.delai = f.equip.delai || ["", ""]; if (f.equip.note) a.note = f.equip.note; }
      A.push(a); PAR_ID[a.id] = a; TYPE[a.id] = f.type || [a.fr[0], a.en[0]];
      if (f.femme && f.femme.tailles && f.femme.tailles.length) { COUPES[a.id] = { F: { tailles: f.femme.tailles, compo: f.femme.compo || null } }; if (f.femme.mesures) MESF[a.id] = f.femme.mesures; }
      if (f.mesures) MES[a.id] = f.mesures;
      if (f.designs && f.designs.length) { VDESIGNS[a.id] = {}; VDESC[a.id] = {}; f.designs.forEach(function (d) { VDESIGNS[a.id][d.k] = d.nom; VDESC[a.id][d.k] = d.desc || ["", ""]; }); }
      IMAGES[a.id] = f.images || {};
    });
  }
  var FICHES_LOCALES = fichesLocales();
  appliquer(JSON.parse(JSON.stringify(FICHES_LOCALES)));
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__bqFichesLocales = FICHES_LOCALES;   // outil local : import du catalogue de départ
  var SANS_PHOTO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="#E8ECF3"/><text x="300" y="310" font-family="sans-serif" font-size="30" fill="#7F8BA6" text-anchor="middle">' + (EN ? "Photo coming soon" : "Photo à venir") + "</text></svg>");
  function vues(a, c, d) {
    var I = IMAGES[a.id] || {}, k = I[c] ? c : a.couleurs.filter(function (x) { return I[x]; })[0];
    if (!k) return [{ src: SANS_PHOTO, t: "", a: "" }];
    var g = I[k], dd = d && g[d] ? d : g._ ? "_" : Object.keys(g)[0];
    return (g[dd] || []).map(function (v) { return { src: v[0], t: EN ? (v[2] || VUE_EN[v[1]] || v[1]) : v[1], a: v[1] }; });
  }
  function image(a, c, d) { var v = vues(a, c || a.couleurs[0], d); return (v[0] || { src: SANS_PHOTO }).src; }
  function montre(a, c) { var I = IMAGES[a.id] || {}; return I[c] ? c : a.couleurs.filter(function (x) { return I[x]; })[0] || a.couleurs[0]; }
  function premierDesign(a) { return VDESIGNS[a.id] ? Object.keys(VDESIGNS[a.id])[0] : null; }
  // Vignette d'un design : la vue qui le montre le mieux (le dos, sinon le détail du marquage).
  function vueDesign(a, c, d) { var v = vues(a, c, d); return (v.filter(function (x) { return /^(Dos|Détail du transfert|Détail du logo)/.test(x.a); })[0] || v[0]).src; }

  var T = EN ? {
    bientot: "Coming soon", drop2: "Coming soon", ferme: "The shop opens soon: browse the collection now.",
    taille: "Size", qte: "Quantity", ajouter: "Add to cart", ajoute: "Added", choisirTaille: "Choose your size", unique: "One size", indispo: "Not available yet", epuise: "Out of stock", surDemande: "Colour on request",
    coloris: "Colour", design: "Design", coupe: "Fit", guide: "Size guide", fermerGuide: "Hide the size guide",
    guideAide: "Garment measurements laid flat, from the maker, in cm. Lay a garment that fits you well on a table and compare. Between two sizes, take the larger one.",
    guideAbsent: "The maker does not publish a size chart for this model: take your usual size.", photoHomme: "Photos show the men's model; the women's model has a more fitted cut.",
    matiere: "Material and fit", entretien: "Care", livraisonRetours: "Delivery and returns", carac: "Specifications",
    livListe: function (st) { return [
      ["Lead time.", "Made to order: shipped within 3 weeks" + (st ? " (by " + st + " at the latest)" : "") + ", then 3 to 5 days in transit."],
      ["Delivery.", "Pickup point " + eur(GRILLE.relais ? GRILLE.relais[0] : 449) + " or home " + eur(GRILLE.domicile ? GRILLE.domicile[0] : 799) + ". Pickup point free from " + eur(GRILLE.seuil) + "."],
      ["You change your mind.", "14 days after delivery to withdraw. You pay the return postage; we refund the item and the original delivery."],
      ["Wrong size.", "Exchange within 30 days. You send the item back; we ship the right size at no cost."],
      ["Defect or our mistake.", "Everything is on us. 2-year legal guarantee of conformity."]]; },
    panier: "Cart", vide: "Your cart is empty.", retirer: "Remove", moins: "One less", plus: "One more", sousTotal: "Subtotal", livraison: "Delivery", total: "Total", remise: "Promo code",
    L: { relais: ["Pickup point", "Mondial Relay, 3 to 5 days after shipping."], domicile: ["Home delivery", "Mondial Relay or Colissimo, 3 to 5 days after shipping."] },
    offert: "free", seuilReste: "{p} more for free pickup-point delivery.", seuilOk: "Pickup-point delivery is free.",
    promo: "Promo code", appliquer: "Apply", retirerCode: "Remove", verif: "Checking…", promoOk: "Code {c}: −{p}",
    payer: "Pay", ouverture: "Opening the secure payment page…", bientotPay: "Pay · opens soon",
    merci: "Thank you! Your payment is accepted. Your order and its tracking are below; a confirmation is on its way by email.", annule: "Payment cancelled: nothing has been charged.",
    erreur: "Payment could not start. Try again in a moment.", reseau: "Can't connect right now, try again in a moment.",
    E: { BOUTIQUE_FERMEE: "The shop is not open yet.", ARTICLE: "An item in your cart is no longer available: remove it and try again.", TAILLE: "Pick a size for each item.", COULEUR: "A colour in your cart is no longer available: remove the item and try again.",
      DESIGN: "A design in your cart is no longer available: remove the item and try again.", COUPE: "A fit in your cart is no longer available: remove the item and try again.",
      MFA_ANNULE: "Two-factor code needed to continue.", PROMO: "This code is not valid (unknown, expired or used up).", ADRESSE: "Check your delivery address (name, street, 5-digit postcode, town).", MINIMUM: "Orders start from {m} of items.", VACANCES: "The shop is on a break: orders resume after {d}.", STOCK: "{n} is out of stock right now. Remove it from your cart or lower the quantity.", STOCK_RESTE: "Only {d} × {n} left in stock: lower the quantity.", COMPLEMENT: "Whistles and lanyards sold on their own come with another item: add a garment, an accessory or a whistle pack.", PROMO_MIN: "This code applies from {m} of items.", PROMO_TOTAL: "This code cannot be used on this cart (the total would fall below €0.50).", AUTH: "Sign in to order.", EMAIL_A_CONFIRMER: "Confirm your email address first (link in the email received when you created your account).", CGV: "Tick the box to accept the terms of sale.", LIVRAISON: "Choose a delivery method.",
      TROP: "Too many requests right now: try again in an hour.", PROMO_TROP: "Too many codes tried: try again in an hour.", DATE: "Check the date.", MINEUR: "The birthday code is for adults only." },
    desabonne: "You will no longer receive our offers by email.", retReste: "This withdrawal would leave an order that cannot be shipped on its own. You can withdraw from the whole order.", retTout: "Tick all items",
    ofTitre: "Offers and birthday", ofCase: "Receive news and offers by email", ofDate: "Your date of birth (optional): a gift code on your birthday", ofRgpd: "Your date of birth is only used to send you this code. You can delete it whenever you want.", ofOk: "Saved.",
    suivi: "Your order", suiviDu: "Order of ", suiviAttente: "Payment received: your order is being recorded…", suiviIntrouvable: "We can't find this order. Write to boutique@referee-tracker.fr with your payment email.",
    etapes: ["Order received", "Ordered from the supplier", "Printing and packing", "Shipped", "Delivered"], suivreColis: "Track my parcel", expAuPlusTard: "Shipped by {d} at the latest.",
    enRelais: "Your parcel is waiting for you at your pickup point: bring an ID.", livreLe: "Delivered on {d}.",
    annTitre: "Cancel my order", annIntro: "Nothing has been made yet: you can cancel and get a full refund to your card.", annBouton: "Cancel my order",
    annEmail: "Email address used for the order", annConfirmer: "Confirm cancellation", annOk: "Your order is cancelled. You are refunded {m} to your card, within 5 to 10 business days depending on your bank.",
    annTard: "Production has started: cancellation is no longer possible, but you can withdraw, from now and until 14 days after delivery.", annInconnue: "This email address does not match the order.",
    rembourse: "This order has been refunded.", rembPartiel: "Partial refund: {m} returned to your card.", conteste: "A payment dispute is open on this order.", garderLien: "You also find it in My account. Direct link (sign-in required):", garderLienSans: "Keep this link: it lets you follow your order without an account.",
    livAuPlusTard: "Delivered by {d} at the latest.", reference: "Order reference:",
    adrTitre: "Delivery address", adrNom: "First and last name", adrRue: "Street address", adrCplt: "Building, floor… (optional)", adrCp: "Postcode", adrVille: "Town", adrManque: "Fill in your delivery address to pay.", relLibre: "Give the postcode where you want to collect your parcel and, if you know it, the pickup point. We confirm the point by email before shipping.", relLibreNom: "Preferred pickup point (optional)", relManque: "Give the postcode of your pickup point to pay.", relaisTitre: "Your pickup point", relaisCp: "Postcode", relaisVoir: "Show pickup points", relaisChoisis: "Choose your pickup point to be able to pay.",
    relaisAucun: "No pickup point found around this postcode.", relaisChanger: "Change pickup point", relaisRecherche: "Looking for pickup points…",
    retTitre: "Withdraw from your order", retIntro: "You have 14 days after receiving your order to withdraw, without giving a reason. You will receive an acknowledgement by email right away.",
    retBouton: "Withdraw from the contract here", retRef: "Order reference (in your confirmation email)", retEmail: "Email address used for the order", retArticles: "Items concerned",
    retMessage: "Message (optional)", retConfirmer: "Confirm withdrawal", retEnvoi: "Sending…", retErrRef: "Enter the order reference, for example TT-A1B2C3.",
    retErrEmail: "Enter the email address used for the order.", retErrArticles: "Tick at least one item.", retMerciTitre: "Withdrawal received",
    retMerci: "Your withdrawal from order {ref} was received on {d}.", retMail: "An acknowledgement has been sent to you by email, with the return address. Return the items within 14 days; we refund you within 14 days.",
    retAvantEnvoi: "Your order had not left yet: these items will not be sent, there is nothing to return. We refund you within 14 days; an acknowledgement has been sent to you by email.",
    retHorsDelai: "The 14-day period after receipt seems to have passed: we are looking at your request and will reply by email within 2 business days. Please do not send anything back before our answer.",
    retPasMail: "Our email could not be sent: keep this page and write to boutique@referee-tracker.fr if needed.", retInconnue: "No order matches this reference and email address.",
    retDeja: "Your withdrawal has already been recorded for this order.", retDejaLe: "Withdrawal received on {d}. Return the items within 14 days; we refund you within 14 days.", retErreur: "Sending failed. Try again in a moment or write to boutique@referee-tracker.fr.",
    commander: "Checkout", livEtape: "chosen at the next step", livOfferte: "free (pickup point)",
    complement: "Sold only with another item (garment, accessory or whistle pack).", complementPanier: "Add a garment or a pack to order", cnxTitre: "Sign in", cnxSans: "No account needed", cnxOuvrir: "I have an account: sign in", cnxIntro: "You give your email at checkout and follow your order with the link we send you. Signed in, it also appears in My account.", cnxEmail: "Email", cnxMdp: "Password", cnxBouton: "Sign in",
    cnxCreer: "Create an account", cnxOubli: "Forgot your password?", cnxManque: "Enter your email and password.", cnxEnCours: "Signing in…", cnxFaux: "Wrong email or password.",
    cpCreerTitre: "Create your account", cpCreerIntro: "An email and a password are all you need. We send you a code to check your address.",
    cpMdpTitre: "New password", cpMdpIntro: "Enter your email: we send you a code to choose a new password.", cpPrenom: "First name (optional)",
    cpEnvoyer: "Get my code", cpEnvoye: "Code sent to {e}. It can take a minute; check your spam folder too.", cpCodeLib: "Code received by email (6 digits)",
    cpMdpLib: "Choose a password (at least 10 characters)", cpMdpNouveau: "New password (at least 10 characters)", cpCreerBouton: "Create my account", cpMdpBouton: "Change my password",
    cpRenvoyer: "Send a new code", cpRenvoye: "New code sent.", cpAutreEmail: "Change email", cpDejaCompte: "I already have an account", cpRetour: "Back to sign in",
    cpRgpd: "Your email and first name are used for your orders and their tracking.", cpRgpdLien: "Privacy",
    cpErrEmail: "Enter a valid email address.", cpTrop: "Too many requests: try again in an hour.", cpMail: "The email could not be sent: try again in a few minutes.",
    cpCode: "Wrong code ({n} tries left).", cpCodeFormat: "The code has 6 digits.", cpExpire: "This code is no longer valid: ask for a new one.", cpBloque: "Too many tries: ask for a new code.",
    cpMdpCourt: "Password too short: at least 10 characters.", cpDeja: "This address already has an account: sign in.", cpPret: "Your account is ready: sign in with your new password.",
    cnxConnecte: "Signed in as", cnxChanger: "Use another account", cnxRequis: "Your session has expired: sign in again or continue without an account.", autreCompte: "This order belongs to another account: sign in with the email address used for the order.",
    savTitre: "Customer service", savIntro: "A question, a size to exchange, a problem with your parcel? Write to us: we answer within 2 business days, usually sooner.",
    savMotif: "Your request", savMotifs: { question: "Question before buying", suivi: "Where is my order?", echange: "Exchange a size", defaut: "Damaged item or print defect", colis: "Parcel not received or delivery problem", retour: "Return", groupe: "Group order (club, committee, league)", autre: "Other request" },
    savRef: "Order reference (in your confirmation email)", savEmail: "Your email address (the one used for the order)", savEmailSimple: "Your email address", savNom: "First name (optional)", savMessage: "Your message", savEnvoyer: "Send my request",
    savRetourAide: "To withdraw (14 days after delivery), the withdrawal form is faster: you get the return address right away.", savRetourLien: "Open the withdrawal form",
    savEchangeAide: "One size exchange per order, within 30 days of delivery, item unworn and unwashed: you send it back, we ship the new size at no cost.", savDefautAide: "After sending, reply to our acknowledgement email with a photo of the defect.",
    savGroupeAide: "Tell us the items, sizes and quantities, your organisation and the date you need them by: we reply with a proposal (prices, lead time, payment).", savGroupeMsg: "Items, sizes and quantities:\nOrganisation:\nDate needed:\n",
    savOk: "Request {n} sent. An acknowledgement is on its way by email; we answer within 2 business days.", savOkSansMail: "Request {n} sent. Our acknowledgement email could not be sent, but we will answer you.",
    savErrMessage: "Write a few words about your request.", savErrRef: "Enter the order reference, for example TT-A1B2C3.", savTrop: "Too many requests today: write directly to boutique@referee-tracker.fr.",
    savQuestion: "A question about this order?", savBoutonSuivi: "Contact customer service", savMail: "Or by email: boutique@referee-tracker.fr",
    voir: "View", aria: "Open the cart",
    sugTitre: "Complete your kit", sugSifflet: "The whistle to go with it", sugCordon: "Your whistle comes without a lanyard", sugRelais: "Free pickup point with it", sugPour: { ext: "For the journey", sport: "For training", acc: "For match day" }, sugPourTc: { ext: "For the journey", sport: "For match day", acc: "For the scorer's table" }, sugChoisir: "Choose", sugAjouter: "Add"
  } : {
    bientot: "Bientôt", drop2: "Bientôt", ferme: "La boutique ouvre bientôt : découvre la collection dès maintenant.",
    taille: "Taille", qte: "Quantité", ajouter: "Ajouter au panier", ajoute: "Ajouté", choisirTaille: "Choisis ta taille", unique: "Taille unique", indispo: "Pas encore disponible", epuise: "Épuisé pour le moment", surDemande: "Coloris sur demande",
    coloris: "Coloris", design: "Design", coupe: "Coupe", guide: "Guide des tailles", fermerGuide: "Masquer le guide des tailles",
    guideAide: "Mesures du vêtement posé à plat, données par le fabricant, en cm. Pose sur une table un vêtement qui te va bien et compare. Entre deux tailles, prends la plus grande.",
    guideAbsent: "Le fabricant ne publie pas de tableau pour ce modèle : prends ta taille habituelle.", photoHomme: "Photos du modèle homme ; le modèle femme a une coupe plus ajustée.",
    matiere: "Matière et coupe", entretien: "Entretien", livraisonRetours: "Livraison et retours", carac: "Caractéristiques",
    livListe: function (st) { return [
      ["Délai.", "Fabriqué à la commande : expédié sous 3 semaines" + (st ? " (au plus tard le " + st + ")" : "") + ", puis 3 à 5 jours de transport."],
      ["Livraison.", "Point relais " + eur(GRILLE.relais ? GRILLE.relais[0] : 449) + " ou domicile " + eur(GRILLE.domicile ? GRILLE.domicile[0] : 799) + ". Point relais offert dès " + eur(GRILLE.seuil) + "."],
      ["Tu changes d'avis.", "14 jours après réception pour te rétracter. Le retour est à ta charge ; on te rembourse l'article et la livraison de départ."],
      ["Mauvaise taille.", "Échange sous 30 jours. Tu renvoies l'article ; on t'expédie la bonne taille sans frais."],
      ["Défaut ou erreur de notre part.", "Tout est à notre charge. Garantie légale de conformité de 2 ans."]]; },
    panier: "Panier", vide: "Ton panier est vide.", retirer: "Retirer", moins: "Un de moins", plus: "Un de plus", sousTotal: "Sous-total", livraison: "Livraison", total: "Total", remise: "Code promo",
    L: { relais: ["Point relais", "Mondial Relay, 3 à 5 jours après l'expédition."], domicile: ["À domicile", "Mondial Relay ou Colissimo, 3 à 5 jours après l'expédition."] },
    offert: "offerte", seuilReste: "Plus que {p} pour la livraison en point relais offerte.", seuilOk: "Livraison en point relais offerte.",
    promo: "Code promo", appliquer: "Appliquer", retirerCode: "Retirer", verif: "Vérification…", promoOk: "Code {c} : −{p}",
    payer: "Payer", ouverture: "Ouverture de la page de paiement sécurisée…", bientotPay: "Payer · bientôt disponible",
    merci: "Merci ! Ton paiement est accepté. Ta commande et son suivi sont ci-dessous ; une confirmation part par e-mail.", annule: "Paiement annulé : rien n'a été prélevé.",
    erreur: "Le paiement n'a pas pu démarrer. Réessaie dans un instant.", reseau: "Connexion impossible pour le moment, réessaie dans un instant.",
    E: { BOUTIQUE_FERMEE: "La boutique n'est pas encore ouverte.", ARTICLE: "Un article de ton panier n'est plus disponible : retire-le et réessaie.", TAILLE: "Choisis une taille pour chaque article.", COULEUR: "Un coloris de ton panier n'est plus disponible : retire l'article et réessaie.",
      DESIGN: "Un design de ton panier n'est plus disponible : retire l'article et réessaie.", COUPE: "Une coupe de ton panier n'est plus disponible : retire l'article et réessaie.",
      MFA_ANNULE: "Le code de double authentification est demandé pour continuer.", PROMO: "Ce code n'est pas valable (inconnu, expiré ou épuisé).", ADRESSE: "Vérifie ton adresse de livraison (nom, rue, code postal à 5 chiffres, ville).", MINIMUM: "Les commandes commencent à {m} d'articles.", VACANCES: "La boutique fait une pause : les commandes reprennent après le {d}.", STOCK: "{n} est épuisé pour le moment. Retire-le du panier ou baisse la quantité.", STOCK_RESTE: "Il ne reste que {d} × {n} en stock : baisse la quantité.", COMPLEMENT: "Les sifflets et cordons à l'unité s'ajoutent à un autre article : ajoute un vêtement, un accessoire ou un pack sifflet.", PROMO_MIN: "Ce code est valable à partir de {m} d'articles.", PROMO_TOTAL: "Ce code ne peut pas servir sur ce panier (le total passerait sous 0,50 €).", AUTH: "Connecte-toi pour commander.", EMAIL_A_CONFIRMER: "Confirme d'abord ton adresse e-mail (lien dans le mail reçu à la création de ton compte).", CGV: "Coche la case pour accepter les conditions générales de vente.", LIVRAISON: "Choisis un mode de livraison.",
      TROP: "Trop de demandes pour le moment : réessaie dans une heure.", PROMO_TROP: "Trop de codes essayés : réessaie dans une heure.", DATE: "Vérifie la date.", MINEUR: "Le code d'anniversaire est réservé aux majeurs." },
    desabonne: "Tu ne recevras plus nos offres par e-mail.", retReste: "Ce retrait laisserait une commande qui ne peut pas être expédiée seule. Tu peux te rétracter de toute la commande.", retTout: "Tout cocher",
    ofTitre: "Offres et anniversaire", ofCase: "Recevoir les nouveautés et les offres par e-mail", ofDate: "Ta date de naissance (facultatif) : un code cadeau le jour de ton anniversaire", ofRgpd: "Ta date de naissance sert seulement à t'envoyer ce code. Tu peux l'effacer quand tu veux.", ofOk: "C'est enregistré.",
    suivi: "Ta commande", suiviDu: "Commande du ", suiviAttente: "Paiement reçu : ta commande s'enregistre…", suiviIntrouvable: "Commande introuvable. Écris à boutique@referee-tracker.fr avec l'adresse e-mail de ton paiement.",
    etapes: ["Commande reçue", "Commandée au fournisseur", "Marquage et préparation", "Expédiée", "Livrée"], suivreColis: "Suivre mon colis", expAuPlusTard: "Expédition au plus tard le {d}.",
    enRelais: "Ton colis t'attend en point relais : prends une pièce d'identité.", livreLe: "Livrée le {d}.",
    annTitre: "Annuler ma commande", annIntro: "Rien n'est encore fabriqué : tu peux annuler et être remboursé intégralement sur ta carte.", annBouton: "Annuler ma commande",
    annEmail: "Adresse e-mail de la commande", annConfirmer: "Confirmer l'annulation", annOk: "Ta commande est annulée. Tu es remboursé de {m} sur ta carte, sous 5 à 10 jours ouvrés selon ta banque.",
    annTard: "La fabrication a commencé : l'annulation n'est plus possible, mais tu peux te rétracter, dès maintenant et jusqu'à 14 jours après la réception.", annInconnue: "Cette adresse e-mail ne correspond pas à la commande.",
    rembourse: "Cette commande a été remboursée.", rembPartiel: "Remboursement partiel : {m} rendus sur ta carte.", conteste: "Une contestation de paiement est en cours sur cette commande.", garderLien: "Tu la retrouves aussi dans Mon compte. Lien direct (connexion demandée) :", garderLienSans: "Garde ce lien : il te permet de suivre ta commande sans compte.",
    livAuPlusTard: "Livraison au plus tard le {d}.", reference: "Référence de commande :",
    adrTitre: "Adresse de livraison", adrNom: "Prénom et nom", adrRue: "Adresse", adrCplt: "Bâtiment, étage… (facultatif)", adrCp: "Code postal", adrVille: "Ville", adrManque: "Remplis ton adresse de livraison pour pouvoir payer.", relLibre: "Indique le code postal où tu veux retirer ton colis et, si tu le connais, le point relais. On te confirme le point par e-mail avant l'envoi.", relLibreNom: "Point relais souhaité (facultatif)", relManque: "Indique le code postal de ton point relais pour pouvoir payer.", relaisTitre: "Ton point relais", relaisCp: "Code postal", relaisVoir: "Voir les points relais", relaisChoisis: "Choisis ton point relais pour pouvoir payer.",
    relaisAucun: "Aucun point relais trouvé autour de ce code postal.", relaisChanger: "Changer de point relais", relaisRecherche: "Recherche des points relais…",
    retTitre: "Se rétracter d'une commande", retIntro: "Tu as 14 jours après la réception pour te rétracter, sans donner de motif. Tu reçois aussitôt un accusé de réception par e-mail.",
    retBouton: "Me rétracter du contrat", retRef: "Référence de commande (dans ton e-mail de confirmation)", retEmail: "Adresse e-mail de la commande", retArticles: "Articles concernés",
    retMessage: "Message (facultatif)", retConfirmer: "Confirmer la rétractation", retEnvoi: "Envoi…", retErrRef: "Indique la référence de commande, par exemple TT-A1B2C3.",
    retErrEmail: "Indique l'adresse e-mail utilisée pour la commande.", retErrArticles: "Coche au moins un article.", retMerciTitre: "Rétractation reçue",
    retMerci: "Ta rétractation pour la commande {ref} a été reçue le {d}.", retMail: "Un accusé de réception t'a été envoyé par e-mail, avec l'adresse de retour. Renvoie les articles sous 14 jours ; nous te remboursons sous 14 jours.",
    retAvantEnvoi: "Ta commande n'était pas encore partie : ces articles ne te seront pas envoyés, rien à renvoyer. Nous te remboursons sous 14 jours ; un accusé de réception t'a été envoyé par e-mail.",
    retHorsDelai: "Le délai de 14 jours après la réception semble dépassé : on regarde ta demande et on te répond par e-mail sous 2 jours ouvrés. Ne renvoie rien avant notre réponse.",
    retPasMail: "Notre e-mail n'a pas pu partir : garde cette page et écris à boutique@referee-tracker.fr si besoin.", retInconnue: "Aucune commande ne correspond à cette référence et à cette adresse e-mail.",
    retDeja: "Ta rétractation est déjà enregistrée pour cette commande.", retDejaLe: "Rétractation reçue le {d}. Renvoie les articles sous 14 jours ; nous te remboursons sous 14 jours.", retErreur: "L'envoi a échoué. Réessaie dans un instant ou écris à boutique@referee-tracker.fr.",
    commander: "Commander", livEtape: "choisie à l'étape suivante", livOfferte: "offerte (point relais)",
    complement: "Vendu seulement avec un autre article (vêtement, accessoire ou pack sifflet).", complementPanier: "Ajoute un vêtement ou un pack pour commander", cnxTitre: "Me connecter", cnxSans: "Pas besoin de compte", cnxOuvrir: "J'ai un compte : me connecter", cnxIntro: "Tu donnes ton e-mail au paiement et tu suis ta commande avec le lien reçu. Connecté, elle s'ajoute aussi à « Mon compte ».", cnxEmail: "E-mail", cnxMdp: "Mot de passe", cnxBouton: "Me connecter",
    cnxCreer: "Créer un compte", cnxOubli: "Mot de passe oublié ?", cnxManque: "Indique ton e-mail et ton mot de passe.", cnxEnCours: "Connexion…", cnxFaux: "E-mail ou mot de passe incorrect.",
    cpCreerTitre: "Crée ton compte", cpCreerIntro: "Un e-mail et un mot de passe suffisent. On t'envoie un code pour vérifier ton adresse.",
    cpMdpTitre: "Nouveau mot de passe", cpMdpIntro: "Indique ton e-mail : on t'envoie un code pour choisir un nouveau mot de passe.", cpPrenom: "Prénom (facultatif)",
    cpEnvoyer: "Recevoir mon code", cpEnvoye: "Code envoyé à {e}. Il peut mettre une minute à arriver ; regarde aussi dans les indésirables.", cpCodeLib: "Code reçu par e-mail (6 chiffres)",
    cpMdpLib: "Choisis un mot de passe (10 caractères minimum)", cpMdpNouveau: "Nouveau mot de passe (10 caractères minimum)", cpCreerBouton: "Créer mon compte", cpMdpBouton: "Changer mon mot de passe",
    cpRenvoyer: "Renvoyer un code", cpRenvoye: "Nouveau code envoyé.", cpAutreEmail: "Changer d'e-mail", cpDejaCompte: "J'ai déjà un compte", cpRetour: "Retour à la connexion",
    cpRgpd: "Ton e-mail et ton prénom servent à tes commandes et à leur suivi.", cpRgpdLien: "Confidentialité",
    cpErrEmail: "Indique une adresse e-mail valide.", cpTrop: "Trop de demandes : réessaie dans une heure.", cpMail: "L'e-mail n'a pas pu partir : réessaie dans quelques minutes.",
    cpCode: "Code incorrect ({n} essais restants).", cpCodeFormat: "Le code a 6 chiffres.", cpExpire: "Ce code n'est plus valable : demande un nouveau code.", cpBloque: "Trop d'essais : demande un nouveau code.",
    cpMdpCourt: "Mot de passe trop court : 10 caractères minimum.", cpDeja: "Cette adresse a déjà un compte : connecte-toi.", cpPret: "Ton compte est prêt : connecte-toi avec ton nouveau mot de passe.",
    cnxConnecte: "Connecté :", cnxChanger: "Changer de compte", cnxRequis: "Ta session a expiré : reconnecte-toi ou continue sans compte.", autreCompte: "Cette commande appartient à un autre compte : connecte-toi avec l'adresse e-mail de la commande.",
    savTitre: "Service client", savIntro: "Une question, une taille à échanger, un souci de colis ? Écris-nous : on te répond sous 2 jours ouvrés, souvent bien avant.",
    savMotif: "Ta demande", savMotifs: { question: "Question avant d'acheter", suivi: "Où en est ma commande ?", echange: "Échanger une taille", defaut: "Article abîmé ou défaut de flocage", colis: "Colis non reçu ou problème de livraison", retour: "Retour", groupe: "Commande de groupe (club, comité, ligue)", autre: "Autre demande" },
    savRef: "Référence de commande (dans ton e-mail de confirmation)", savEmail: "Ton adresse e-mail (celle de la commande)", savEmailSimple: "Ton adresse e-mail", savNom: "Prénom (facultatif)", savMessage: "Ton message", savEnvoyer: "Envoyer ma demande",
    savRetourAide: "Pour te rétracter (14 jours après réception), le formulaire de rétractation est plus rapide : tu reçois tout de suite l'adresse de retour.", savRetourLien: "Ouvrir le formulaire de rétractation",
    savEchangeAide: "Un échange de taille par commande, dans les 30 jours après réception, article non porté et non lavé : tu le renvoies, on t'expédie la nouvelle taille sans frais.", savDefautAide: "Après l'envoi, réponds à notre accusé de réception avec une photo du défaut.",
    savGroupeAide: "Indique les articles, les tailles et les quantités, ta structure et la date souhaitée : on te répond avec une proposition (prix, délai, paiement).", savGroupeMsg: "Articles, tailles et quantités :\nStructure (club, comité, ligue) :\nDate souhaitée :\n",
    savOk: "Demande {n} envoyée. Un accusé de réception part par e-mail ; on te répond sous 2 jours ouvrés.", savOkSansMail: "Demande {n} envoyée. Notre accusé de réception n'a pas pu partir, mais on te répondra.",
    savErrMessage: "Écris quelques mots sur ta demande.", savErrRef: "Indique la référence de commande, par exemple TT-A1B2C3.", savTrop: "Trop de demandes aujourd'hui : écris directement à boutique@referee-tracker.fr.",
    savQuestion: "Une question sur cette commande ?", savBoutonSuivi: "Contacter le service client", savMail: "Ou par e-mail : boutique@referee-tracker.fr",
    voir: "Voir", aria: "Ouvrir le panier",
    sugTitre: "Pour compléter", sugSifflet: "Le sifflet qui va avec", sugCordon: "Ton sifflet est livré sans cordon", sugRelais: "Avec lui, le point relais est offert", sugPour: { ext: "Pour le trajet", sport: "Pour l'entraînement", acc: "Pour le jour de match" }, sugPourTc: { ext: "Pour le trajet", sport: "Pour le jour de match", acc: "Pour la table de marque" }, sugChoisir: "Choisir", sugAjouter: "Ajouter"
  };

  // Don solidaire toute l'année (05/12, Clément) : 1 € par sifflet rose ou bleu vendu, quel que soit le mois.
  // ORGANISMES : nom de l'organisme bénéficiaire, à remplir avant l'ouverture (la loi demande de le nommer, C. conso L121-2).
  var ORGANISMES = { rose: "", bleu: "" };
  var DONS = {
    rose: { fr: "1 € reversé à la recherche contre le cancer du sein", en: "€1 goes to breast cancer research" },
    bleu: { fr: "1 € reversé à la lutte contre les cancers masculins", en: "€1 goes to the fight against men's cancers" } };
  function don(a, c) {
    var d = a.cat === "equip" && DONS[c]; if (!d) return null;
    // 05/12 : organismes réglés dans l'admin (Boutique › Réglages), lus avec l'état de la boutique ; sinon ceux écrits ici.
    var nomO = (V.dons && typeof V.dons[c] === "string" && V.dons[c]) || ORGANISMES[c];
    var o = nomO ? " (" + nomO + ")" : "";
    return { fr: d.fr + o + " pour chaque sifflet " + (c === "rose" ? "rose" : "bleu") + " vendu, toute l'année. Montant et preuve du don publiés chaque trimestre.",
      en: d.en + o + " for every " + (c === "rose" ? "pink" : "blue") + " whistle sold, all year round. Total and proof of the donation published every quarter." };
  }
  function prixDe(a, c) { return a.prixC && a.prixC[c] != null ? a.prixC[c] : a.prix; }
  // Réduction (Black Friday, soldes) : barre.ref = le plus bas prix des 30 jours d'avant (art. L112-1-1 du code de la consommation), calculé par le
  // serveur ; le prix de la fiche est déjà le prix réduit. Sans barre, ou après barre.fin, rien ne s'affiche.
  function refDe(a, c) { var b = a && a.barre, p = prixDe(a, c); return b && b.ref > p && (!b.fin || new Date().toISOString().slice(0, 10) <= b.fin) ? b.ref : 0; }
  function pctDe(a, c) { return Math.round((1 - prixDe(a, c) / refDe(a, c)) * 100); }
  function poserPrix(n, a, c) { var ref = refDe(a, c); n.textContent = ""; n.classList.toggle("promo", !!ref); if (ref) n.append(el("s", "", eur(ref))); n.append(eur(prixDe(a, c))); }
  function jourLong(j) { return new Date(j + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "fr-FR", { day: "numeric", month: "long" }); }
  function texteOp(a) { var b = a.barre; return (b.nom || (EN ? "Offer" : "Offre")) + (b.fin ? (EN ? " until " : " jusqu'au ") + jourLong(b.fin) : "") + (EN ? ". Crossed-out price: the lowest in the last 30 days." : ". Prix barré : le plus bas des 30 derniers jours."); }
  function ligneRgpd() { var p = el("p", "bq-aide"), l = el("a", null, T.cpRgpdLien); l.href = "https://app.referee-tracker.fr/confidentialite.html"; l.target = "_blank"; l.rel = "noopener"; p.append((EN ? "Your details are only used to handle this request. " : "Tes informations servent seulement à traiter cette demande. "), l, "."); return p; }
  function mini(u) { return u.indexOf("/img/boutique/") === 0 && u.indexOf("/img/boutique/m/") < 0 ? u.replace("/img/boutique/", "/img/boutique/m/") : u; }
  function eur(c) { if (c == null) return EN ? "Price coming soon" : "Prix à venir"; var n = (c / 100).toFixed(2); return EN ? "€" + n : n.replace(".", ",") + " €"; }
  function nom(a) { return (EN ? a.en : a.fr)[0]; }
  function date(s) { return new Date(s).toLocaleDateString(EN ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function $(id) { return document.getElementById(id); }
  // Compteurs anonymes de la boutique (politique de confidentialité, sections 2, 4 et 10) : visite, fiche vue, article ajouté ou retiré,
  // panier commencé, paiement commencé. Aucun cookie, rien lu ni écrit dans le navigateur pour compter, aucun identifiant envoyé : le serveur
  // fait « +1 » sur le total du jour. Seulement quand la vente est ouverte, sans les testeurs ni les robots qui se déclarent.
  function mesurer(e, id) {
    if (!V.actif || V.testeur || navigator.webdriver) return;
    try { fetch(SB + "/functions/v1/boutique", { method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer", headers: { apikey: CLE, "Content-Type": "application/json" }, body: JSON.stringify({ action: "mesure", e: e, id: id || "" }) }).catch(function () {}); } catch (x) { /* jamais bloquant */ }
  }
  function appel(corps, jt, deja) {   // jt : jeton du compte connecté (commande, suivi), facultatif
    var h = { apikey: CLE, "Content-Type": "application/json" }; if (jt) h.Authorization = "Bearer " + jt;
    return fetch(SB + "/functions/v1/boutique", { method: "POST", headers: h, body: JSON.stringify(corps) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.statusHttp = r.status; return j; }); }, function () { return { ok: false, error: "RESEAU" }; })
      .then(function (j) {
        // Compte protégé par la double authentification (audit du compte unique, trou 5) : la fonction demande le code, comme Mon compte.
        if (j.error !== "MFA_REQUIRED" || !jt || deja) return j;
        return codeMfa(jt).then(function (j2) { return j2 ? appel(corps, j2, true) : { ok: false, error: "MFA_ANNULE" }; });
      });
  }
  // Code à 6 chiffres de l'application d'authentification (même règle et mêmes textes que compte.js) ; renvoie le nouveau jeton, ou null.
  function codeMfa(jt) {
    var au = function (chemin, corps, methode) {
      return fetch(SB + "/auth/v1/" + chemin, { method: methode || "POST", headers: { apikey: CLE, Authorization: "Bearer " + jt, "Content-Type": "application/json" }, body: corps ? JSON.stringify(corps) : undefined })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); }, function () { return { ok: false, j: {} }; });
    };
    return au("user", null, "GET").then(function (r) {
      var fa = ((r.j && r.j.factors) || []).filter(function (x) { return x.factor_type === "totp" && x.status === "verified" && !/^admin/i.test(x.friendly_name || ""); })[0];
      if (!fa) return null;
      return new Promise(function (fin) {
        var d = el("dialog", "bq-mfa"), f = el("form"); f.method = "dialog"; f.noValidate = true;
        var c = champ2(EN ? "Code" : "Code", "text", "one-time-code", 6); c.i.inputMode = "numeric"; c.i.pattern = "[0-9]{6}";
        var ok = el("button", "btn btn-gold", EN ? "Confirm" : "Valider"); ok.type = "submit";
        var non = el("button", "bq-lien", EN ? "Cancel" : "Annuler"); non.type = "button";
        var msg = el("p", "bq-msg"); msg.setAttribute("role", "status"); msg.setAttribute("aria-live", "polite");
        f.append(el("p", "bq-compte-t", EN ? "Two-factor authentication" : "Double authentification"),
          el("p", "bq-aide", EN ? "Enter the 6-digit code from your authenticator app." : "Tape le code à 6 chiffres de ton application d'authentification."), c.l, ok, non, msg);
        d.append(f); document.body.append(d);
        var finir = function (v) { d.close(); d.remove(); fin(v); };
        non.addEventListener("click", function () { finir(null); });
        d.addEventListener("cancel", function (e) { e.preventDefault(); finir(null); });
        f.addEventListener("submit", function (e) {
          e.preventDefault();
          var code = c.i.value.replace(/\D/g, "");
          if (code.length !== 6) { msg.textContent = EN ? "Enter the 6 digits of the code." : "Tape les 6 chiffres du code."; return; }
          ok.disabled = true; msg.textContent = "";
          au("factors/" + encodeURIComponent(fa.id) + "/challenge", {}).then(function (r) {
            if (!r.ok || !r.j.id) throw 0;
            return au("factors/" + encodeURIComponent(fa.id) + "/verify", { challenge_id: r.j.id, code: code });
          }).then(function (r) {
            if (!r.ok || !r.j.access_token) throw 0;
            finir(sessionGardee(r.j, (sessionLue() || {}).email).access_token);
          }).catch(function () { ok.disabled = false; msg.textContent = EN ? "Wrong code, try again." : "Code incorrect, réessaie."; c.i.select(); });
        });
        d.showModal(); c.i.focus();
      });
    });
  }

  // Vente : la base décide (fermée, ou en cas d'erreur : catalogue seul).
  // Frais de livraison en centimes : [panier sous le seuil, panier au-dessus]. Affichage seulement : le serveur applique la même grille.
  var GRILLE = { seuil: 5900, relais: [449, 0], domicile: [799, 599] };   // grille en base depuis le 26/12 (domicile 7,99 € puis 5,99 €) ; le texte de livraison la lit
  var V = { actif: false, drop: 0 };
  var vente = fetch(SB + "/rest/v1/rpc/rt_boutique_public", { method: "POST", headers: { apikey: CLE, "Content-Type": "application/json" }, body: "{}" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(ouverturePour)
    .then(function (d) {
      if (d && d.actif === true) V = { testeur: d.testeur === true, actif: true, expedition: typeof d.expedition === "string" ? d.expedition : null, relais_choix: d.relais_choix === true, vendeur: typeof d.vendeur === "string" ? d.vendeur.slice(0, 200) : null,
        dons: d.dons && typeof d.dons === "object" ? { rose: String(d.dons.rose || "").slice(0, 120), bleu: String(d.dons.bleu || "").slice(0, 120) } : null,
        stock: d.stock && typeof d.stock === "object" ? d.stock : null,   // 26/12 (lot 2) : disponible des sifflets, cordons et packs
        message: typeof d.message === "string" ? d.message.slice(0, 160) : "", vacances: d.vacances && typeof d.vacances.au === "string" ? { du: String(d.vacances.du), au: d.vacances.au, message: String(d.vacances.message || "").slice(0, 200) } : null };   // 26/12 (lot 2) : disponible des sifflets, cordons et packs (« article|couleur »), absent = pas connu
      if (d && d.actif === true) GRILLE = d.livraison && Number.isInteger(d.livraison.seuil) ? d.livraison
        : { seuil: GRILLE.seuil };   // vente ouverte sans grille de livraison : aucun mode proposé, le paiement reste bloqué
      if (dessine && V.testeur) afficherVente();   // réponse arrivée après l'affichage
    }).catch(function () {});
  // Boutique fermée et quelqu'un de connecté : le serveur dit si ce compte est testeur. Session absente ou expirée, erreur, ancienne
  // fonction : rien ne change. « true » : jamais de demande de code à l'ouverture de la page.
  function ouverturePour(d) {
    var s = d && d.actif === true ? null : sessionLue();
    if (!s || !(s.expires_at - 60 > Date.now() / 1000)) return d;
    return appel({ action: "ouverture" }, s.access_token, true).then(function (j) {
      return j.ok === true && j.vente && j.vente.actif === true ? Object.assign({}, j.vente, { testeur: true }) : d;
    });
  }
  function enComplement(a) { return !!a && a.cat === "equip" && !/^pack-/.test(a.id); }   // D20 : sifflet ou cordon à l'unité
  function enVente(a) { return V.actif && a.drop > 0; }   // 05/12 : plus de vagues (drops) : tout ce qui est en vente s'achète tout de suite

  /* ---------- Panier (localStorage : confort seulement) ---------- */
  // Une ligne = article + coupe + taille + coloris + design. Les lignes devenues impossibles (catalogue changé) sont oubliées.
  function ligneValide(l) {
    var a = PAR_ID[l.id]; if (!a || !(l.qte > 0) || a.couleurs.indexOf(l.couleur) < 0) return false;
    var k = l.coupe || (aCoupes(a) ? "H" : ""); if (k && !aCoupes(a)) return false;
    var t = taillesDe(a, k); if (t ? t.indexOf(l.taille) < 0 : l.taille) return false;
    if (VDESIGNS[a.id] && l.design && !VDESIGNS[a.id][l.design]) return false;
    l.coupe = k; return true;
  }
  var P = [];
  try { P = JSON.parse(localStorage.getItem(STOCK) || "[]").filter(ligneValide); } catch (e) { P = []; }
  var PROMO = null, promoMinuterie = null;
  function garder() { try { localStorage.setItem(STOCK, JSON.stringify(P)); } catch (e) {} majPanier(); if (PROMO) { clearTimeout(promoMinuterie); promoMinuterie = setTimeout(function () { verifierPromo(PROMO.code, true); }, 400); } garderServeur(); }
  // Panier gardé aussi côté serveur, pour un client connecté seulement : il sert à la relance de panier, envoyée uniquement avec son accord
  // ou s'il a déjà commandé. Jamais pour un visiteur sans compte.
  var gsMin = null;
  function garderServeur() {
    if (!V.actif || !sessionLue()) return; clearTimeout(gsMin);
    gsMin = setTimeout(function () { jeton().then(function (jt) { if (jt) appel({ action: "panier.garder", lignes: lignesServeur() }, jt).catch(function () {}); }).catch(function () {}); }, 1500);
  }
  // Disponible connu d'un article tenu en stock, sinon null (vêtements à la commande, ancienne base) : le serveur tranche de toute façon.
  function dispo(id, couleur) { var k = id + "|" + couleur; return V.stock && Object.prototype.hasOwnProperty.call(V.stock, k) ? Math.max(0, Number(V.stock[k]) || 0) : null; }
  function ajouter(id, taille, couleur, qte, design, coupe) {
    var d = dispo(id, couleur); if (d === 0) return;
    var l = P.filter(function (x) { return x.id === id && x.taille === taille && x.couleur === couleur && (x.design || null) === (design || null) && (x.coupe || "") === (coupe || ""); })[0];
    if (d != null) qte = Math.min(qte, d - (l ? l.qte : 0)); if (qte < 1) return;
    if (!P.length) mesurer("panier"); mesurer("ajout", id);
    if (l) l.qte = Math.min(5, l.qte + qte); else P.push({ id: id, taille: taille, couleur: couleur, qte: qte, design: design || null, coupe: coupe || "" });
    garder();
  }
  function lignesServeur() { return P.map(function (l) { return { id: l.id, taille: l.taille, couleur: l.couleur, qte: l.qte, design: l.design || "", coupe: l.coupe || "" }; }); }
  function detailLigne(l) {
    var a = PAR_ID[l.id];
    return [a && a.coll === "tc" ? "Table Crew" : "", coul(l.couleur), l.design && VDESIGNS[l.id] ? (EN ? "design " : "design ") + VDESIGNS[l.id][l.design] : "", l.coupe && aCoupes(a) ? (EN ? coupeTxt(l.coupe).toLowerCase() + "'s fit" : "coupe " + coupeTxt(l.coupe).toLowerCase()) : "",
      l.taille ? (EN ? "size " : "taille ") + l.taille : ""].filter(Boolean).join(" · ");
  }

  /* ---------- Catalogue ---------- */
  // Carte : la pièce sur sa vitrine claire, vue de dos au survol ; dessous, sur le fond du site : nom, désignation, options, prix.
  function carte(a) {
    var c = el("div", "bq-carte"), choix = a.couleurs[0], choixD = premierDesign(a);   // pas <article> : site.css centre les articles des guides
    var lien = el("button", "bq-img"); lien.type = "button"; lien.setAttribute("aria-label", (EN ? "View " : "Voir ") + nom(a));
    var im = el("img"), dos = el("img", "dos");
    im.alt = ""; dos.alt = ""; im.loading = dos.loading = "lazy"; im.width = dos.width = 600; im.height = dos.height = 600;
    // La pièce seule d'abord, son dos au survol (sinon une autre vue de la pièce ; la photo portée en dernier).
    function poser() {
      var v = vues(a, choix, choixD); im.src = mini(v[0].src);
      var d = v.filter(function (x) { return x.a === "dos" || x.a === "Dos"; })[0] || v.filter(function (x, k) { return k > 0 && !/^Port/.test(x.a); })[0] || v[1];
      if (d) dos.src = mini(d.src); dos.hidden = !d;
    }
    im.onerror = dos.onerror = function () { if (this.src.indexOf("/img/boutique/m/") >= 0) this.src = this.src.replace("/img/boutique/m/", "/img/boutique/"); };
    lien.append(im, dos);
    var dn = a.cat === "equip" && (a.couleurs.indexOf("rose") >= 0 || a.couleurs.indexOf("bleu") >= 0);
    if (dn) lien.append(el("span", "bq-statut bq-statut-don", EN ? "€1 donated" : "1 € reversé"));
    lien.addEventListener("click", function () { ouvrirFiche(a.id, choix); });
    var tx = el("div", "bq-txt");
    // Le nom est un vrai lien vers la page du produit (/boutique/<id>/, servie par le worker) : Google peut le suivre.
    // Clic simple : la fiche s'ouvre sur place ; Ctrl/Cmd-clic ou clic molette : nouvel onglet, comme un lien normal.
    var n = el("a", "bq-nom", nom(a)); n.href = urlProduit(a.id);
    n.addEventListener("click", function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return; e.preventDefault(); ouvrirFiche(a.id, choix); });
    tx.append(n, el("span", "bq-cat", type(a)));
    var bas = el("div", "bq-bas"), px = el("span", "bq-prix", eur(prixDe(a, choix)));
    if (a.couleurs.length > 1) {
      var pa = el("div", "bq-pastilles"); pa.setAttribute("role", "group"); pa.setAttribute("aria-label", T.coloris);
      a.couleurs.forEach(function (k) {
        var b = el("button"); b.type = "button"; b.style.background = COUL[k][0]; b.title = coul(k);
        b.setAttribute("aria-label", coul(k)); b.setAttribute("aria-pressed", String(k === choix));
        b.addEventListener("click", function () { choix = k; poser(); poserPrix(px, a, k); pa.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
        pa.append(b);
      });
      bas.append(pa);
    }
    poserPrix(px, a, choix); if (refDe(a, choix)) lien.append(el("span", "bq-statut bq-statut-promo", "−" + pctDe(a, choix) + " %"));
    bas.append(px); tx.append(bas);
    poser(); c.append(lien, tx);
    return c;
  }
  function dessinerGrille() {
    [["ext", "bq-ext"], ["sport", "bq-sport"], ["acc", "bq-acc"], ["equip", "bq-equip"]].forEach(function (z) {
      var zone = $(z[1]); if (!zone) return; zone.textContent = "";
      A.filter(function (a) { return a.cat === z[0] && a.drop > 0 && (collDe(a) === COLL_PAGE || DEUX.indexOf(a.id) >= 0); }).forEach(function (a) { zone.append(carte(a)); });   // pas en vente : pas montré
    });
    // Bascule entre les deux collections : montrée dès que l'autre collection a un article en vente (Table Crew fermée : rien ne change ici).
    var bc = $("bq-colls"); if (bc) bc.hidden = !A.some(function (a) { return a.drop > 0 && collDe(a) !== COLL_PAGE; });
    // Page Table Crew quand la collection est masquée dans l'admin : pas de rayons vides, un mot d'attente à la place.
    if (COLL_PAGE === "tc") {
      var vide = !A.some(function (a) { return a.drop > 0 && collDe(a) === "tc"; }), mot = $("bq-tc-vide");
      document.querySelectorAll(".bq-cats, .bq-sec").forEach(function (s) { s.hidden = vide; });
      if (vide && !mot) { mot = el("p", "bq-etat", EN ? "The Table Crew collection is coming soon." : "La collection Table Crew arrive bientôt."); mot.id = "bq-tc-vide"; var ou = document.querySelector(".bq-cats"); if (ou) ou.before(mot); }
      if (mot) mot.hidden = !vide;
    }
    // Les sifflets à l'honneur en haut de page : le prix du sifflet le moins cher (pas d'un cordon vendu seul, ce serait trompeur)
    var ps = $("bq-sifflets-prix"), pmin = A.filter(function (a) { return a.cat === "equip" && a.drop > 0 && !/cordon/.test(a.id); }).map(function (a) { return a.prix; }).sort(function (x, y) { return x - y; })[0];
    if (ps && pmin) ps.textContent = (EN ? "From " : "Dès ") + eur(pmin);
    // Tuiles du haut : montrées seulement si l'article est en vente, avec le prix de la base
    document.querySelectorAll("[data-bq-si]").forEach(function (t) { var a = PAR_ID[t.dataset.bqSi], ok = !!a && a.drop > 0; t.hidden = !ok; if (ok) t.querySelector("[data-bq-prix]").textContent = eur(a.prix); });
    // Bandeau de réduction : seulement si un article de la page porte un prix barré valable
    var enPromo = A.filter(function (a) { return a.drop > 0 && collDe(a) === COLL_PAGE && refDe(a, a.couleurs[0]); }), bp = $("bq-promo-b");
    if (bp) bp.remove();
    if (enPromo.length) {
      var op = enPromo[0].barre, mx = Math.max.apply(null, enPromo.map(function (a) { return pctDe(a, a.couleurs[0]); }));
      bp = el("p", "bq-promo-b", (op.nom || (EN ? "Offer" : "Offre")) + (EN ? ": up to −" : " : jusqu'à −") + mx + " %"); bp.id = "bq-promo-b";
      if (op.fin) bp.append(el("small", "", (EN ? "until " : "jusqu'au ") + jourLong(op.fin)));
      var av = document.querySelector(".bq-tuiles") || document.querySelector(".bq-cats"); if (av) av.before(bp);
    }
    // Tuiles du haut : montrées seulement si l'article est en vente, avec le prix de la base
    document.querySelectorAll("[data-bq-si]").forEach(function (t) { var a = PAR_ID[t.dataset.bqSi], ok = !!a && a.drop > 0; t.hidden = !ok; if (ok) t.querySelector("[data-bq-prix]").textContent = eur(a.prix); });
  }
  document.querySelectorAll("[data-bq-voir]").forEach(function (b) { b.addEventListener("click", function () { ouvrirFiche(b.dataset.bqVoir); }); });

  /* ---------- Fiche article ---------- */
  var fiche = $("bq-fiche");
  // Vue 3D (02/01/2027, Clément : « bouger l'article dans tous les sens à la souris ») : fabriquée par boutique-3d.js à partir des
  // photos face, dos et profil de l'article. Le script n'est chargé qu'à l'ouverture d'une fiche qui a ces photos.
  var P3D = null, FERMER3D = null;
  function script3d() {
    return P3D || (P3D = new Promise(function (ok, ko) { if (window.RT3D) { ok(); return; } var s = document.createElement("script"); s.src = "/boutique-3d.js?v=1"; s.onload = function () { ok(); }; s.onerror = ko; document.head.append(s); }));
  }
  // Pièce claire sur fond blanc : le contour est lu sur le même article dans un coloris foncé.
  function gabarit(a, c, d) {
    var k = ["noir", "navy", "marine", "anthracite", "bleu-nuit"].filter(function (x) { return x !== c && a.couleurs.indexOf(x) >= 0 && (IMAGES[a.id] || {})[x]; })[0]; if (!k) return null;
    var par = {}; vues(a, k, d).forEach(function (v) { if (!par[v.a]) par[v.a] = v.src; });
    return par.Face && par.Dos ? { face: par.Face, dos: par.Dos, profil: par.Profil } : null;
  }
  function champ(cls, libelle) {   // groupe d'options : légende « Libellé : valeur choisie »
    var fs = el("fieldset", "bq-opt " + cls), lg = el("legend"), v = el("b");
    lg.append(libelle + (EN ? ": " : " : "), v); fs.append(lg); return { fs: fs, v: v, lg: lg };
  }
  function pli(titre, contenu, ouvert) {
    var d = el("details", "bq-pli"); d.open = !!ouvert; d.append(el("summary", null, titre));
    var b = el("div", "bq-pli-c"); contenu.forEach(function (x) { b.append(typeof x === "string" ? el("p", null, x) : x); }); d.append(b); return d;
  }
  // Après « Ajouter au panier » (02/01/2027, Clément : « continuer mes achats ou acheter direct ») : une fenêtre qui reste
  // affichée, avec l'article ajouté, où en est la livraison offerte, et les deux suites possibles.
  var dAjout = el("dialog", "bq-dlg bq-ajoute"); dAjout.setAttribute("aria-labelledby", "bq-ajoute-h"); page.append(dAjout);
  function confirmerAjout(a, E) {
    dAjout.textContent = "";
    var x = el("button", "bq-fermer", "×"); x.type = "button"; x.setAttribute("aria-label", EN ? "Close" : "Fermer"); x.addEventListener("click", function () { dAjout.close(); });
    var h = el("h2", null, EN ? "Added to your cart" : "Ajouté à ton panier"); h.id = "bq-ajoute-h";
    var l = el("div", "bq-ajoute-l"), im = el("img"); im.src = mini(image(a, E.c, E.d)); im.alt = ""; im.width = 96; im.height = 96;
    var tx = el("div"); tx.append(el("b", null, nom(a)), el("span", null, [coul(E.c), E.t, E.q > 1 ? "× " + E.q : ""].filter(Boolean).join(" · ")), el("strong", null, eur(prixDe(a, E.c) * E.q)));
    l.append(im, tx);
    var n = P.reduce(function (s, y) { return s + y.qte; }, 0), st = totalArticles();
    var etat = el("p", "bq-ajoute-e", (EN ? "Cart: " + n + (n > 1 ? " items" : " item") : "Panier : " + n + (n > 1 ? " articles" : " article")) + " · " + eur(st));
    var seuil = el("p", "bq-ajoute-s" + (st >= GRILLE.seuil ? " ok" : ""), !GRILLE.relais ? "" : st >= GRILLE.seuil ? T.seuilOk : T.seuilReste.replace("{p}", eur(GRILLE.seuil - st)));
    var bs = el("div", "bq-ajoute-b"), cont = el("button", "btn btn-ghost", EN ? "Continue shopping" : "Continuer mes achats"), pay = el("button", "btn btn-gold", EN ? "Checkout" : "Passer commande");
    cont.type = pay.type = "button";
    cont.addEventListener("click", function () { dAjout.close(); fiche.close(); });
    pay.addEventListener("click", function () { dAjout.close(); fiche.close(); ouvrirPanier(); });
    bs.append(cont, pay); dAjout.append(x, h, l, etat, seuil, bs);
    if (enComplement(a) && P.every(function (y) { return enComplement(PAR_ID[y.id]); })) dAjout.insertBefore(el("p", "bq-ajoute-c", T.complement), bs);
    dAjout.showModal(); pay.focus();
  }
  function ouvrirFiche(id, couleur, taille) {
    mesurer("vue", id);
    if (FERMER3D) FERMER3D();
    var a = PAR_ID[id], z = $("bq-fiche-z"); z.textContent = "";
    var E = { c: a.couleurs.indexOf(couleur) >= 0 ? couleur : a.couleurs[0], d: premierDesign(a), k: aCoupes(a) ? "H" : "", t: "", q: 1 };
    // Taille présélectionnée par l'adresse (?size=M, liens Google Shopping) ; une taille du seul modèle femme bascule sur la coupe femme.
    if (taille) { if (taillesDe(a, E.k).indexOf(taille) >= 0) E.t = taille; else if (aCoupes(a) && taillesDe(a, "F").indexOf(taille) >= 0) { E.k = "F"; E.t = taille; } }
    var bloque = a.drop === 0;
    // Galerie (10/12, Clément : « améliorer le design de la fiche », « faire tourner à 360 ») : la vitrine claire occupe toute la moitié
    // gauche, vignettes en colonne, intitulé de la vue écrit sur la photo (« sifflet non fourni » se lit enfin), flèches, zoom au clic.
    // Rotation sans rien charger de plus : les vues face, profil et dos déjà affichées en vignettes s'enchaînent avec une bascule
    // (le profil est repris en miroir pour le 4e quart de tour, sauf sur les pièces marquées sur le côté).
    var gal = el("div", "bq-galerie"), scene = el("div", "bq-scene"), plateau = el("div", "bq-plateau"), im = el("img", "bq-fiche-img"), mini = el("div", "bq-vues"), note = el("p", "bq-note-c");
    im.width = 600; im.height = 600; im.draggable = false; plateau.append(im);
    var legende = el("p", "bq-legende"), prec = el("button", "bq-fl bq-fl-p"), suiv = el("button", "bq-fl bq-fl-s"), aide3 = el("p", "bq-3d-aide", EN ? "Drag to turn" : "Glisse pour tourner");
    prec.type = suiv.type = "button"; legende.setAttribute("aria-live", "polite");
    prec.setAttribute("aria-label", EN ? "Previous view" : "Vue précédente"); suiv.setAttribute("aria-label", EN ? "Next view" : "Vue suivante");
    scene.append(plateau, prec, suiv, legende, aide3); gal.append(scene, mini, note);
    gal.classList.toggle("equip", a.cat === "equip");
    var G = { v: [], seq: [], pos: 0, tour: 0, occupe: false, zoom: false, file: null, d3: null, d3cle: "", sans3d: !window.WebGLRenderingContext };
    var REDUIT = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches);
    // La suite des vues : d'abord le tour de la pièce (face, trois-quarts, profil, dos, profil en miroir), puis les autres vues (détail, porté).
    function sequence(V4) {
      var par = {}, t = []; V4.forEach(function (v, i) { if (par[v.a] == null) par[v.a] = i; });
      if (a.cat !== "equip" && par.Face != null && par.Dos != null) {
        t.push({ i: par.Face, t: 1 });
        if (par["Trois-quarts"] != null) t.push({ i: par["Trois-quarts"], t: 1 });
        if (par.Profil != null) t.push({ i: par.Profil, t: 1 });
        t.push({ i: par.Dos, t: 1 });
        if (par.Profil != null && MIROIR.test(a.id)) t.push({ i: par.Profil, t: 1, m: 1 });
      }
      var pris = {}; t.forEach(function (c) { pris[c.i] = 1; }); G.tour = t.length;
      if (G.tour >= 2 && !G.sans3d) t.unshift({ d3: 1, i: par.Face });   // la vue 3D d'abord ; tant qu'elle se prépare, on voit la photo de face
      return t.concat(V4.map(function (v, i) { return { i: i }; }).filter(function (c) { return !pris[c.i]; }));
    }
    function poser(k) {   // affiche la vue k de la suite, sans animation
      var c = G.seq[k]; G.pos = k; if (!c) { im.src = SANS_PHOTO; im.alt = nom(a); legende.hidden = true; return; }
      var v = G.v[c.i]; im.src = v.src; im.alt = nom(a) + ", " + coul(E.c) + " : " + v.t; im.classList.toggle("miroir", !!c.m);
      // « Monté sur un sifflet (sifflet non fourni) » : la précision entre parenthèses ressort dans sa propre pastille
      var pr = /^(.*?)\s*\((.+)\)$/.exec(v.t); legende.textContent = pr ? pr[1] : v.t; legende.hidden = !!c.d3;
      scene.classList.toggle("d3", !!c.d3);
      if (pr) legende.append(el("b", null, pr[2].charAt(0).toUpperCase() + pr[2].slice(1)));
      mini.querySelectorAll("button").forEach(function (x, j) { x.setAttribute("aria-pressed", String(j === c.r)); });
    }
    function dezoomer() { if (!G.zoom) return; G.zoom = false; plateau.style.transform = ""; scene.classList.remove("zoom"); }
    function origineZoom(e) { var r = scene.getBoundingClientRect(); plateau.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + "% " + ((e.clientY - r.top) / r.height * 100) + "%"; }
    function zoomer(e) {
      if (G.occupe) return; if (G.zoom) { dezoomer(); return; }
      G.zoom = true; origineZoom(e); plateau.style.transition = REDUIT ? "none" : "transform .2s ease-out"; plateau.style.transform = "scale(2.2)"; scene.classList.add("zoom");
    }
    function aller(k, sens) {   // sens : 1 = vers la suite (la pièce tourne vers la gauche), -1 = retour
      var n = G.seq.length; if (G.occupe || n < 2) return; k = ((k % n) + n) % n; if (k === G.pos) return;
      dezoomer(); plateau.style.transformOrigin = "";
      var tourne = G.seq[G.pos].t && G.seq[k].t, quart = function (s) { return "perspective(1100px) rotateY(" + (s * 88) + "deg)"; };
      if (REDUIT) { poser(k); var f0 = G.file; G.file = null; if (f0) f0(); return; }
      G.occupe = true;
      plateau.style.transition = "transform .15s ease-in, opacity .15s ease-in";
      if (tourne) plateau.style.transform = quart(-sens); else plateau.style.opacity = "0";
      setTimeout(function () {
        poser(k);
        plateau.style.transition = "none"; if (tourne) plateau.style.transform = quart(sens);
        void plateau.offsetWidth;
        plateau.style.transition = "transform .18s ease-out, opacity .18s ease-out"; plateau.style.transform = ""; plateau.style.opacity = "";
        setTimeout(function () { G.occupe = false; var f = G.file; G.file = null; if (f) f(); }, 190);
      }, 150);
    }
    prec.addEventListener("click", function () { aller(G.pos - 1, -1); });
    suiv.addEventListener("click", function () { aller(G.pos + 1, 1); });
    function arreter3d() { if (G.d3) G.d3.detruire(); G.d3 = null; G.d3cle = ""; scene.classList.remove("pret"); var c0 = scene.querySelector("canvas"); if (c0) c0.remove(); }
    FERMER3D = arreter3d;
    function lancer3d(V4) {
      var par = {}; V4.forEach(function (v) { if (!par[v.a]) par[v.a] = v.src; });
      if (G.sans3d || G.tour < 2 || !par.Face || !par.Dos) { arreter3d(); return; }
      var cle = par.Face + "|" + par.Dos; if (cle === G.d3cle) return;
      arreter3d(); G.d3cle = cle;
      var toile = el("canvas", "bq-3d"); toile.tabIndex = 0; toile.setAttribute("role", "img");
      toile.setAttribute("aria-label", EN ? "3D view of the item: drag it or use the arrow keys to turn it" : "Vue 3D de l'article : glisse-la ou utilise les flèches pour la tourner");
      toile.addEventListener("rt3d-tourne", function () { scene.classList.add("tourne"); }, { once: true });
      scene.insertBefore(toile, prec);
      script3d().then(function () { return window.RT3D.creer(toile, { face: par.Face, dos: par.Dos, profil: par.Profil, gabarit: gabarit(a, E.c, E.d) }); }).then(function (v) {
        if (G.d3cle !== cle || !toile.isConnected) { v.detruire(); return; }
        G.d3 = v; scene.classList.add("pret");
      }).catch(function () { if (G.d3cle !== cle) return; G.sans3d = true; arreter3d(); rendre(); });   // pas de 3D possible : les photos, comme avant
    }
    // glisser sur la photo (souris ou doigt) : on passe d'une vue à l'autre tous les 56 px ; un clic sans bouger zoome (souris)
    var D = null;
    scene.addEventListener("pointerdown", function (e) { if (e.target.closest("button,canvas")) return; D = { x: e.clientX, x0: e.clientX, bouge: false, souris: e.pointerType === "mouse" }; });
    scene.addEventListener("pointermove", function (e) {
      if (G.zoom) { origineZoom(e); return; }
      if (!D) return; var dx = e.clientX - D.x;
      if (Math.abs(e.clientX - D.x0) > 8) D.bouge = true;
      if (Math.abs(dx) >= 56) { D.x = e.clientX; G.file = null; aller(G.pos + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    });
    scene.addEventListener("pointerup", function (e) { var d = D; D = null; if (d && !d.bouge && d.souris && e.button === 0) zoomer(e); });
    scene.addEventListener("pointercancel", function () { D = null; });
    scene.addEventListener("pointerleave", function () { D = null; dezoomer(); });
    gal.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); aller(G.pos + 1, 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); aller(G.pos - 1, -1); }
    });
    var c = el("div", "bq-fiche-c");
    var etq = el("p", "bq-fiche-type"); if (a.cat !== "equip") etq.append(el("b", null, a.coll === "tc" ? "Table Crew" : "Third Team"), " "); etq.append(type(a));
    c.append(etq, el("h2", "bq-fiche-nom", nom(a)));
    var px = el("p", "bq-fiche-prix", ""); poserPrix(px, a, E.c); c.append(px); if (refDe(a, E.c)) c.append(el("p", "bq-fiche-op", texteOp(a)));
    c.append(el("p", "bq-accroche", (EN ? a.en : a.fr)[1]));
    var compoV = el("p", "bq-compo"); if (a.cat !== "equip") c.append(compoV);   // composition lisible sans ouvrir un pli (règlement UE 1007/2011)
    var ligneDon = el("p", "bq-don"); ligneDon.hidden = true; c.append(ligneDon);
    // coloris
    var fC = champ("bq-couleurs", T.coloris);
    a.couleurs.forEach(function (k) {
      var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-c"; r.value = k; r.checked = k === E.c;
      var sw = el("span", "bq-vign"); sw.setAttribute("aria-hidden", "true"); var vi = el("img"); vi.alt = ""; vi.width = 64; vi.height = 64; sw.append(vi);
      l.append(r, sw, el("span", "sr", coul(k))); l.title = coul(k); fC.fs.append(l);
      r.addEventListener("change", function () { E.c = k; rendre(); });
    });
    c.append(fC.fs);
    // design : vignette du marquage + ce qu'il y a devant et au dos
    var fD = null, descD = null;
    if (VDESIGNS[a.id]) {
      fD = champ("bq-designs", T.design);
      Object.keys(VDESIGNS[a.id]).forEach(function (k) {
        var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-d"; r.value = k; r.checked = k === E.d;
        var sw = el("span", "bq-vign"); var vi = el("img"); vi.alt = ""; vi.width = 96; vi.height = 96; sw.append(vi);
        l.append(r, sw, el("span", "bq-dnom", VDESIGNS[a.id][k])); fD.fs.append(l);
        r.addEventListener("change", function () { E.d = k; rendre(); });
      });
      descD = el("p", "bq-aide bq-ddesc"); fD.fs.append(descD); c.append(fD.fs);
    }
    // coupe homme / femme (pièces qui existent dans les deux modèles)
    var fK = null, aideK = null;
    if (aCoupes(a)) {
      fK = champ("bq-coupes", T.coupe);
      var seg = el("div", "bq-seg");
      ["H", "F"].forEach(function (k) {
        var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-k"; r.value = k; r.checked = k === E.k;
        l.append(r, el("span", null, coupeTxt(k))); seg.append(l);
        r.addEventListener("change", function () { E.k = k; if (taillesDe(a, k).indexOf(E.t) < 0) E.t = ""; dessinerTailles(); rendre(); });
      });
      aideK = el("p", "bq-aide"); fK.fs.append(seg, aideK); c.append(fK.fs);
    } else if (a.coupe) c.append(el("p", "bq-aide bq-coupe-fixe", a.coupe[EN ? 1 : 0] + "."));
    // taille : boutons, guide relié à la taille choisie, lecture en clair des mesures
    var fT = null, zoneT = null, infoT = null, guide = null, btnGuide = null;
    if (a.tailles) {
      fT = champ("bq-tailles", T.taille);
      btnGuide = el("button", "bq-lien", T.guide); btnGuide.type = "button"; btnGuide.setAttribute("aria-expanded", "false");
      fT.lg.append(btnGuide);   // dans la légende : sur la ligne « Taille », jamais par-dessus les boutons
      zoneT = el("div", "bq-pills"); infoT = el("p", "bq-aide bq-tinfo"); infoT.setAttribute("aria-live", "polite");
      guide = el("div", "bq-guide"); guide.hidden = true;
      fT.fs.append(zoneT, infoT, guide); c.append(fT.fs);
      btnGuide.addEventListener("click", function () { guide.hidden = !guide.hidden; btnGuide.setAttribute("aria-expanded", String(!guide.hidden)); btnGuide.textContent = guide.hidden ? T.guide : T.fermerGuide; dessinerGuide(); });
    } else if (a.cat !== "equip") c.append(el("p", "bq-aide bq-coupe-fixe", T.unique + "."));   // « taille unique » sur un sifflet : inutile
    function dessinerTailles() {
      if (!zoneT) return; zoneT.textContent = "";
      taillesDe(a, E.k).forEach(function (t) {
        var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-t"; r.value = t; r.checked = t === E.t;
        l.append(r, el("span", null, t)); zoneT.append(l);
        r.addEventListener("change", function () { E.t = t; majTaille(); });
      });
      majTaille();
    }
    function majTaille() {
      if (!fT) return;
      fT.v.textContent = E.t || "";
      var m = mesDe(a, E.k), i = taillesDe(a, E.k).indexOf(E.t);
      infoT.textContent = !E.t ? "" : m && m.l[i] ? (EN ? "Size " : "Taille ") + E.t + (EN ? ": " : " : ") + lectureTaille(m, i) + (EN ? " (garment, laid flat)." : " (vêtement posé à plat).") : "";
      infoT.hidden = !infoT.textContent;
      dessinerGuide(); majBouton();
    }
    function dessinerGuide() {
      if (!guide || guide.hidden) return; guide.textContent = "";
      var m = mesDe(a, E.k), ts = taillesDe(a, E.k);
      if (!m) { guide.append(el("p", null, T.guideAbsent)); return; }
      var tb = el("table"), th = el("tr"); th.append(el("th", null, T.taille));
      m.cols.forEach(function (col) { th.append(el("th", null, col[EN ? 1 : 0] + " (cm)")); }); tb.append(th);
      ts.forEach(function (t, i) {
        var tr = el("tr", t === E.t ? "choisie" : null); tr.append(el("th", null, t));
        m.cols.forEach(function (col, j) { tr.append(el("td", null, m.l[i] && m.l[i][j] != null ? chiffre(m.l[i][j]) : "—")); }); tb.append(tr);
      });
      var w = el("div", "bq-guide-t"); w.append(tb); guide.append(w, el("p", null, T.guideAide));
    }
    // quantité + ajout au panier
    var ligneAchat = el("div", "bq-achat"), pas = el("div", "bq-pas"), moins = el("button", null, "−"), plus = el("button", null, "+"), nq = el("span", null, "1");
    moins.type = plus.type = "button"; moins.setAttribute("aria-label", T.moins); plus.setAttribute("aria-label", T.plus);
    moins.addEventListener("click", function () { if (E.q > 1) { E.q--; nq.textContent = E.q; majBouton(); } });
    plus.addEventListener("click", function () { if (E.q < 5) { E.q++; nq.textContent = E.q; majBouton(); } });
    pas.append(moins, nq, plus); pas.setAttribute("role", "group"); pas.setAttribute("aria-label", T.qte);
    var b = el("button", "btn btn-gold bq-plein"); b.type = "button";
    ligneAchat.append(pas, b); c.append(ligneAchat);
    var noteSD = el("p", "bq-aide"); noteSD.hidden = true; c.append(noteSD);
    // L'essentiel juste sous le bouton (05/12, « trop de texte ») : la date d'expédition et l'avantage qui rassure ; le détail est dans les plis.
    // 02/01/2027 : ce qu'un acheteur cherche avant de cliquer (quand, combien pour la livraison, et si ça ne va pas), en trois lignes.
    var promesse = el("ul", "bq-promesse"), relP = GRILLE.relais ? GRILLE.relais[0] : 449;
    [a.cat === "equip" ? a.delai[EN ? 1 : 0].replace(/\.$/, "")
        : V.expedition && enVente(a) ? (EN ? "Made for you to order: delivered by " + date(plus7(V.expedition)) + " at the latest" : "Fabriqué pour toi à la commande : chez toi au plus tard le " + date(plus7(V.expedition)))
        : (EN ? "Made for you to order: delivered within 4 weeks" : "Fabriqué pour toi à la commande : chez toi sous 4 semaines"),
      (EN ? "Pickup point " + eur(relP) + ", free from " + eur(GRILLE.seuil) : "Point relais " + eur(relP) + ", offert dès " + eur(GRILLE.seuil)),
      a.cat === "equip" ? (EN ? "New, sealed packaging" : "Neuf, emballage scellé") : a.tailles ? (EN ? "14 days to change your mind, free reshipping on a size exchange" : "14 jours pour changer d'avis, échange de taille réexpédié sans frais") : (EN ? "14 days to change your mind" : "14 jours pour changer d'avis")]
      .forEach(function (t, i) { promesse.append(el("li", "p" + i, t)); });
    c.append(promesse);
    function majBouton() {
      var sd = !!a.surDemande && a.surDemande.indexOf(E.c) >= 0;
      if (bloque) { b.disabled = true; b.textContent = T.indispo; }
      else if (sd) { b.disabled = true; b.textContent = T.surDemande; }
      else if (dispo(a.id, E.c) === 0) { b.disabled = true; b.textContent = T.epuise; }
      else if (a.tailles && !E.t) { b.disabled = true; b.textContent = T.choisirTaille; }
      else { b.disabled = false; b.textContent = T.ajouter + " · " + eur(prixDe(a, E.c) * E.q); }
      moins.disabled = E.q <= 1; plus.disabled = E.q >= 5;
      noteSD.hidden = !sd; if (sd) noteSD.textContent = EN ? coul(E.c) + " is available on request: write to boutique@referee-tracker.fr." : coul(E.c) + " : disponible sur demande, écris à boutique@referee-tracker.fr.";
    }
    b.addEventListener("click", function () {
      if (b.disabled) return;
      ajouter(a.id, E.t || "", E.c, E.q, E.d, E.k);
      confirmerAjout(a, E);
    });
    // informations : matière et coupe, entretien, livraison et retours (obligatoires avant l'achat), caractéristiques des sifflets
    var compo = el("p"), listePts = el("ul");
    var contenuMat = [compo, listePts];
    if (a.cat !== "equip") c.append(pli(T.matiere, contenuMat));
    if (a.soin) c.append(pli(T.entretien, [a.soin[EN ? 1 : 0]]));
    if (enComplement(a)) c.append(el("p", "bq-aide", T.complement));
    if (a.cat === "equip") {
      var tb2 = el("table", "bq-car"); (a.car || []).forEach(function (r) { var tr = el("tr"); tr.append(el("th", null, r[EN ? 2 : 0]), el("td", null, r[EN ? 3 : 1])); tb2.append(tr); });
      var mq = a.marques.join(EN ? " and " : " et "), plusM = a.marques.length > 1;
      c.append(pli(T.carac, [tb2, EN ? "Genuine " + mq + (plusM ? " products" : " product") + ", resold new by Referee Tracker. Referee Tracker has no partnership with " + mq + "."
        : (plusM ? "Produits " : "Produit ") + mq + (plusM ? " d'origine, revendus neufs" : " d'origine, revendu neuf") + " par Referee Tracker. Referee Tracker n'a pas de partenariat avec " + mq + "."], true));
      var cordon = /cordon/.test(a.id);   // un cordon seul n'est pas concerné par l'exception d'hygiène des sifflets
      c.append(pli(T.livraisonRetours, [a.delai[EN ? 1 : 0], cordon ? (EN ? "14 days to withdraw after delivery. 2-year legal guarantee of conformity." : "14 jours pour te rétracter après réception. Garantie légale de conformité de 2 ans.") : EN ? "14 days to withdraw after delivery, if the whistle's sealed bag has not been opened (hygiene). 2-year legal guarantee of conformity." : "14 jours pour te rétracter après réception, si le sachet scellé du sifflet n'a pas été ouvert (hygiène). Garantie légale de conformité de 2 ans."]));
    } else { var lr = el("ul", "bq-lr"); T.livListe(V.expedition && enVente(a) ? date(V.expedition) : "").forEach(function (x) { var li = el("li"); li.append(el("b", null, x[0]), " " + x[1]); lr.append(li); }); c.append(pli(T.livraisonRetours, [lr])); }
    // « Va bien avec » : 3 pièces en vente de la même page (même rayon d'abord, autre désignation), en images, un clic ouvre leur fiche.
    var memePage = function (x) { return x !== a && x.drop > 0 && (x.cat === "equip" ? COLL_PAGE === "tt" && a.cat === "equip" : a.cat !== "equip" && collDe(x) === collDe(a)); };
    var autres = A.filter(memePage).sort(function (x, y) {
      var rg = function (o) { return (o.cat === a.cat ? 0 : 3) + (TYPE[o.id][0] === TYPE[a.id][0] ? 1 : 0) + (/^pack-/.test(o.id) ? 1 : 0); };   // les packs (qui contiennent déjà un sifflet) passent après
      return rg(x) - rg(y);
    }).slice(0, 3);
    if (autres.length) {
      var aussi = el("div", "bq-aussi"), la = el("div", "bq-aussi-l"); aussi.append(el("h3", null, EN ? "Goes well with" : "Va bien avec"), la);
      autres.forEach(function (x) {
        var bx = el("button"), sw = el("span", "bq-vign"), ix = el("img"); bx.type = "button"; ix.src = image(x, null, premierDesign(x)); ix.alt = ""; ix.width = 160; ix.height = 160; ix.loading = "lazy"; sw.append(ix);
        bx.append(sw, el("b", null, nom(x)), el("span", "bq-aussi-p", eur(prixDe(x, x.couleurs[0])))); bx.addEventListener("click", function () { ouvrirFiche(x.id); });
        la.append(bx);
      });
      c.append(aussi);
    }
    // Une seule ligne de mentions en bas : origine des images (IA signalée), puis sécurité des produits (UE 2023/988, art. 19) :
    // qui répond du produit, avec adresses postale et électronique, et sa référence. Vêtements : personnalisés et vendus par
    // Referee Tracker (le vendeur, EI) ; sifflets : marque du fabricant, revendus par Referee Tracker.
    var LG = V.legal || {}, vd = (LG.fabricant || "Referee Tracker" + (typeof V.vendeur === "string" && V.vendeur ? " (" + V.vendeur + ")" : "")) + (LG.adresse ? ", " + LG.adresse : "") + ", " + (LG.mail || "boutique@referee-tracker.fr");
    // Tri (REP textiles) : affiché dès que l'identifiant de la filière est saisi dans l'admin.
    var tri = LG.refashion && a.cat !== "equip" && a.tailles ? (EN ? " Sorting: take this garment to a textile collection point. Unique identifier: " : " Tri : ce vêtement se dépose dans un point de collecte textile. Identifiant unique : ") + LG.refashion + "." : "";
    c.append(el("p", "bq-mention", a.cat === "equip"
      ? (a.note ? a.note[EN ? 1 : 0] + " " : "") + (EN ? "Manufacturer or retailer photos. Manufacturer: " + a.marques.join(", ") + " (details on the packaging). Sold by " : "Photos du fabricant ou du distributeur. Fabricant : " + a.marques.join(", ") + " (coordonnées sur l'emballage). Vendu par ") + vd + (EN ? ". Ref. " : ". Réf. ") + a.id + "."
      : (EN ? "AI-generated images (people included), print simulated: not contractual. 3D view built from these images. Customised and sold by " : "Visuels générés par IA (personnes comprises), marquage simulé : non contractuels. Vue 3D fabriquée à partir de ces visuels. Personnalisé et vendu par ") + vd + (EN ? ". Ref. " : ". Réf. ") + a.id + "." + tri));
    // rendu : tout ce qui dépend du coloris, du design et de la coupe
    function rendre() {
      var V4 = vues(a, E.c, E.d), m = montre(a, E.c), avant = G.seq[G.pos];
      G.v = V4; G.seq = sequence(V4); G.occupe = false; G.file = null; dezoomer(); plateau.style.cssText = ""; mini.textContent = "";
      var rang = 0, parVue = {};
      G.seq.forEach(function (c) {   // une vignette par vue, dans l'ordre de la suite (le profil en miroir n'a pas la sienne)
        if (c.m) { c.r = parVue[c.i]; return; }
        c.r = parVue[c.i] = rang++; var v = V4[c.i];
        var bb = el("button", "bq-vue"); bb.type = "button"; bb.setAttribute("aria-label", v.t); bb.title = v.t;
        if (c.d3) { bb.classList.add("bq-vue-3d"); bb.title = EN ? "3D view" : "Vue 3D"; bb.setAttribute("aria-label", bb.title); bb.append(el("span", null, "3D")); }
        var t = el("img"); t.src = v.src; t.alt = ""; t.width = 72; t.height = 72; bb.append(t);   // pas de « lazy » : dans la fenêtre, les vignettes restaient blanches un moment
        bb.addEventListener("click", function () { aller(G.seq.indexOf(c), 1); });
        mini.append(bb);
      });
      // on garde la vue regardée quand on change de coloris ou de design (ex. le dos), sinon retour à la première
      var garde = avant ? G.seq.map(function (c) { return c.i + "|" + (c.m || 0); }).indexOf(avant.i + "|" + (avant.m || 0)) : 0;
      poser(garde > 0 ? garde : 0);
      mini.hidden = rang < 2; prec.hidden = suiv.hidden = rang < 2;
      lancer3d(V4);
      var msgs = [];
      if (m !== E.c) msgs.push(EN ? "Image shown in " + coul(m) + ": the " + coul(E.c) + " image is coming soon." : "Visuel montré en " + coul(m).toLowerCase() + " : celui en " + coul(E.c).toLowerCase() + " arrive bientôt.");
      if (E.k === "F") msgs.push(T.photoHomme);
      note.textContent = msgs.join(" "); note.hidden = !msgs.length;
      fC.v.textContent = coul(E.c);
      fC.fs.querySelectorAll("label").forEach(function (l) { var k = l.querySelector("input").value; l.querySelector("img").src = image(a, k, E.d); });
      if (fD) {
        fD.v.textContent = VDESIGNS[a.id][E.d];
        fD.fs.querySelectorAll("label").forEach(function (l) { l.querySelector("img").src = vueDesign(a, E.c, l.querySelector("input").value); });
        descD.textContent = VDESC[a.id] && VDESC[a.id][E.d] ? VDESC[a.id][E.d][EN ? 1 : 0] : "";
      }
      if (fK) { fK.v.textContent = coupeTxt(E.k); aideK.textContent = E.k === "F" ? AIDE_COUPE.F[EN ? 1 : 0] : ""; aideK.hidden = E.k !== "F"; }   // « coupe homme, droite » n'apprenait rien
      compo.textContent = (EN ? "Composition: " : "Composition : ") + compoDe(a, E.k); compoV.textContent = compoDe(a, E.k);
      listePts.textContent = ""; (a.pts ? a.pts[EN ? 1 : 0] : []).forEach(function (p) { listePts.append(el("li", null, p)); });
      lienPartage(a.id, E.c);
      poserPrix(px, a, E.c);
      var d = don(a, E.c); ligneDon.hidden = !d; ligneDon.textContent = d ? (EN ? d.en : d.fr) : "";
      majBouton();
    }
    z.append(gal, c);
    dessinerTailles(); rendre();
    if (!fiche.open) fiche.showModal();   // « Va bien avec » ouvre une autre fiche dans la même fenêtre
    z.scrollTop = 0; fiche.scrollTop = 0; c.scrollTop = 0;
  }
  // Lien partageable. En ligne (www) : l'adresse propre du produit, /boutique/hoodie-arch/?color=noir, servie par le worker
  // avec une page complète pour Google ; ailleurs (essais en local, secours GitHub Pages) : ?article=hoodie-arch&color=noir.
  function lienPartage(id, c) {
    try {
      if (PROPRE) { history.replaceState(null, "", id ? urlProduit(id) + (c ? "?color=" + encodeURIComponent(c) : "") : RACINE); return; }
      var u = new URL(location.href); if (id) { u.searchParams.set("article", id); u.searchParams.set("color", c); } else { u.searchParams.delete("article"); u.searchParams.delete("color"); } history.replaceState(null, "", u.pathname + u.search);
    } catch (e) {}
  }
  fiche.addEventListener("close", function () {
    if (FERMER3D) { FERMER3D(); FERMER3D = null; }
    lienPartage(null);
    var ssr = document.querySelector(".bq-ssr"); if (ssr) ssr.remove();   // résumé du produit écrit par le worker pour Google : plus utile une fois la fiche fermée
  });

  /* ---------- Compte (05/12, Clément : on se connecte pour commander et pour suivre) ----------
     Même session que « Mon compte » (sessionStorage rt_compte_session, fermée avec l'onglet). La commande est rattachée au compte :
     elle apparaît dans Mon compte, et sa page de suivi demande d'être connecté avec ce compte. 
     12/12 (Clément) : le compte devient FACULTATIF. Sans compte, Stripe demande l'e-mail et la commande se suit par le lien du mail ;
     elle apparaît aussi dans Mon compte si le client crée plus tard un compte avec la même adresse. */
  var SESSION_CLE = "rt_compte_session";
  function sessionLue() { try { var s = JSON.parse(sessionStorage.getItem(SESSION_CLE) || "null"); return s && s.access_token ? s : null; } catch (e) { return null; } }
  function sessionGardee(j, email) {
    var s = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600), email: (j.user && j.user.email) || email || "" };
    try { sessionStorage.setItem(SESSION_CLE, JSON.stringify(s)); } catch (e) { /* navigation privée stricte */ }
    return s;
  }
  function oublierSession() { try { sessionStorage.removeItem(SESSION_CLE); } catch (e) {} }
  function authAppel(chemin, corps) {
    return fetch(SB + "/auth/v1/" + chemin, { method: "POST", headers: { apikey: CLE, "Content-Type": "application/json" }, body: JSON.stringify(corps) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); }, function () { return { ok: false, j: {} }; });
  }
  // Jeton valide (rafraîchi s'il expire dans moins d'une minute) ; null si personne n'est connecté.
  function jeton() {
    var s = sessionLue(); if (!s) return Promise.resolve(null);
    if (s.expires_at - 60 > Date.now() / 1000) return Promise.resolve(s.access_token);
    return authAppel("token?grant_type=refresh_token", { refresh_token: s.refresh_token }).then(function (r) {
      if (!r.ok || !r.j.access_token) { oublierSession(); return null; }
      return sessionGardee(r.j, s.email).access_token;
    });
  }
  /* Trois écrans dans le panier (05/12, « comme une vraie boutique ») : se connecter ; créer un compte (e-mail → code à 6 chiffres
     reçu par mail → mot de passe) ; mot de passe oublié (même chemin). Le compte créé est un compte Referee Tracker simple, sans rien
     d'arbitre : il sert aux commandes et à leur suivi. Après création ou changement, la connexion se fait toute seule. */
  var EMAIL_OK = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  function champ2(libelle, type, auto, max) { var l = el("label", null, libelle), i = el("input"); i.type = type; i.autocomplete = auto; i.maxLength = max; l.append(i); return { l: l, i: i }; }
  function lienBouton(txt, fn) { var a = el("button", "bq-lien", txt); a.type = "button"; a.addEventListener("click", fn); return a; }
  function erreurCompte(j) {
    var e = j && j.error;
    return e === "EMAIL" ? T.cpErrEmail : e === "TROP" ? T.cpTrop : e === "MAIL" ? T.cpMail : e === "CODE" ? T.cpCode.replace("{n}", j.reste != null ? j.reste : "?")
      : e === "CODE_EXPIRE" ? T.cpExpire : e === "CODE_BLOQUE" ? T.cpBloque : e === "MDP" ? T.cpMdpCourt : e === "DEJA" ? T.cpDeja : e === "RESEAU" ? T.reseau : T.retErreur;
  }
  function seConnecter(email, mdp) {
    return authAppel("token?grant_type=password", { email: email, password: mdp }).then(function (r) {
      if (!r.ok || !r.j.access_token) return false; sessionGardee(r.j, email); return true;
    });
  }
  function formConnexion(apres) {
    var box = el("div", "bq-connexion");
    function info() { var p = el("p", "bq-msg"); p.setAttribute("role", "status"); p.setAttribute("aria-live", "polite"); return p; }
    function vueCnx(email0, msg0) {
      box.textContent = "";
      var f = el("form", "bq-retract-f"); f.noValidate = true;
      box.append(el("p", "bq-compte-t", T.cnxTitre));
      var m = champ2(T.cnxEmail, "email", "username", 200), p = champ2(T.cnxMdp, "password", "current-password", 200); m.i.value = email0 || "";
      var ok = el("button", "btn btn-gold", T.cnxBouton); ok.type = "submit"; var msg = info(); msg.textContent = msg0 || "";
      var liens = el("p", "bq-aide bq-cnx-liens");
      liens.append(lienBouton(T.cnxCreer, function () { vueCode("creer", m.i.value.trim()); }), " · ", lienBouton(T.cnxOubli, function () { vueCode("mdp", m.i.value.trim()); }));
      f.append(m.l, p.l, ok, msg); box.append(f, liens);
      f.addEventListener("submit", function (e) {
        e.preventDefault(); msg.textContent = "";
        var em = m.i.value.trim();
        if (!EMAIL_OK.test(em) || !p.i.value) { msg.textContent = T.cnxManque; return; }
        ok.disabled = true; msg.textContent = T.cnxEnCours;
        seConnecter(em, p.i.value).then(function (bon) { ok.disabled = false; p.i.value = ""; if (bon) apres(); else msg.textContent = T.cnxFaux; });
      });
    }
    // but : « creer » (nouveau compte) ou « mdp » (mot de passe oublié). Étape 1 : l'adresse ; étape 2 : le code et le mot de passe.
    function vueCode(but, email0) {
      box.textContent = "";
      var creer = but === "creer";
      box.append(el("p", "bq-compte-t", creer ? T.cpCreerTitre : T.cpMdpTitre), el("p", "bq-aide", creer ? T.cpCreerIntro : T.cpMdpIntro));
      var f1 = el("form", "bq-retract-f"); f1.noValidate = true;
      var pr = creer ? champ2(T.cpPrenom, "text", "given-name", 40) : null, m = champ2(T.cnxEmail, "email", "email", 200); m.i.value = email0 || "";
      // Champ piège : invisible et hors clavier pour un humain, rempli par les robots (le serveur ne fait alors rien).
      var piege = el("input", "bq-piege"); piege.name = "site_web"; piege.tabIndex = -1; piege.autocomplete = "off"; piege.setAttribute("aria-hidden", "true");
      var ok1 = el("button", "btn btn-gold", T.cpEnvoyer); ok1.type = "submit"; var msg1 = info();
      if (pr) f1.append(pr.l); f1.append(m.l, piege, ok1, msg1);
      if (creer) { var rg = el("p", "bq-aide"), a = el("a", null, T.cpRgpdLien); a.href = "https://app.referee-tracker.fr/confidentialite.html"; rg.append(T.cpRgpd + " ", a, "."); f1.append(rg); }
      var retour = el("p", "bq-aide bq-cnx-liens"); retour.append(lienBouton(creer ? T.cpDejaCompte : T.cpRetour, function () { vueCnx(m.i.value.trim()); }));
      box.append(f1, retour);
      function demander(email, prenom, apresEnvoi, bouton, zone) {
        bouton.disabled = true; zone.textContent = T.retEnvoi;
        appel({ action: "compte_code", email: email, but: but, prenom: prenom, langue: EN ? "en" : "fr", site_web: piege.value }).then(function (j) {
          bouton.disabled = false; zone.textContent = "";
          if (j.ok) apresEnvoi(); else zone.textContent = erreurCompte(j);
        });
      }
      f1.addEventListener("submit", function (e) {
        e.preventDefault(); msg1.textContent = "";
        var em = m.i.value.trim(), prenom = pr ? pr.i.value.trim() : "";
        if (!EMAIL_OK.test(em)) { msg1.textContent = T.cpErrEmail; m.i.focus(); return; }
        demander(em, prenom, function () { etape2(em, prenom); }, ok1, msg1);
      });
      function etape2(email, prenom) {
        box.textContent = "";
        box.append(el("p", "bq-compte-t", creer ? T.cpCreerTitre : T.cpMdpTitre), el("p", "bq-aide bq-cp-envoye", T.cpEnvoye.replace("{e}", email)));
        var f2 = el("form", "bq-retract-f"); f2.noValidate = true;
        var c = champ2(T.cpCodeLib, "text", "one-time-code", 6); c.i.inputMode = "numeric"; c.i.pattern = "[0-9]*";
        var n = champ2(creer ? T.cpMdpLib : T.cpMdpNouveau, "password", "new-password", 72); n.i.minLength = 10;
        var ok2 = el("button", "btn btn-gold", creer ? T.cpCreerBouton : T.cpMdpBouton); ok2.type = "submit"; var msg2 = info();
        f2.append(c.l, n.l, ok2, msg2);
        var liens = el("p", "bq-aide bq-cnx-liens");
        var renvoi = lienBouton(T.cpRenvoyer, function () { demander(email, prenom, function () { msg2.textContent = T.cpRenvoye; }, renvoi, msg2); });
        liens.append(renvoi, " · ", lienBouton(T.cpAutreEmail, function () { vueCode(but, email); }));
        box.append(f2, liens); c.i.focus();
        f2.addEventListener("submit", function (e) {
          e.preventDefault(); msg2.textContent = "";
          var code = c.i.value.replace(/\s/g, ""), mdp = n.i.value;
          if (!/^\d{6}$/.test(code)) { msg2.textContent = T.cpCodeFormat; c.i.focus(); return; }
          if (mdp.length < 10) { msg2.textContent = T.cpMdpCourt; n.i.focus(); return; }
          ok2.disabled = true; msg2.textContent = T.cnxEnCours;
          appel({ action: "compte_valider", email: email, but: but, code: code, mdp: mdp, prenom: prenom }).then(function (j) {
            if (!j.ok) { ok2.disabled = false; if (j.error === "DEJA") vueCnx(email, T.cpDeja); else msg2.textContent = erreurCompte(j); return; }
            seConnecter(email, mdp).then(function (bon) {
              ok2.disabled = false; n.i.value = "";
              if (bon) apres(); else vueCnx(email, T.cpPret);   // compte prêt mais connexion impossible pour l'instant : on la propose
            });
          });
        });
      }
    }
    vueCnx("");
    return box;
  }
  // Ce que le serveur garde pour un client connecté : accord pour les offres, date de naissance, panier. Sans demander le code de double
  // authentification (« deja ») : ce bloc est un confort, il reste caché si le serveur le demande.
  function monCompte() { return jeton().then(function (jt) { return jt ? appel({ action: "mes_commandes" }, jt, true) : null; }).catch(function () { return null; }); }
  // « Offres et anniversaire » : chaque réglage est enregistré dès qu'il change ; refusé, il revient à sa valeur d'avant.
  function blocOffres() {
    var box = el("div", "bq-offres-c"); box.hidden = true;
    monCompte().then(function (j) {
      if (!j || !j.ok) return;
      var lc = el("label", "bq-retract-c"), cb = el("input"), ld = el("label", null, T.ofDate), d = el("input"), info = el("p", "bq-msg"), avant = j.anniversaire || "";
      cb.type = "checkbox"; cb.checked = j.offres_mail === true; lc.append(cb, el("span", null, T.ofCase));
      d.type = "date"; d.value = avant; d.max = new Date().toLocaleDateString("sv-SE"); d.autocomplete = "bday"; ld.append(d);
      info.setAttribute("role", "status"); info.setAttribute("aria-live", "polite");
      var regler = function (corps, ok, non) {
        info.textContent = "";
        jeton().then(function (jt) { return jt ? appel(corps, jt) : { ok: false, error: "AUTH" }; }).then(function (r) {
          if (r.ok) ok(); else non();
          info.textContent = r.ok ? T.ofOk : r.error === "RESEAU" ? T.reseau : r.error === "AUTH" ? T.cnxRequis : T.E[r.error] || T.retErreur;
        });
      };
      cb.addEventListener("change", function () { regler({ action: "offres_mail.set", oui: cb.checked }, function () {}, function () { cb.checked = !cb.checked; }); });
      d.addEventListener("change", function () { regler({ action: "anniversaire.set", date: d.value || null }, function () { avant = d.value; }, function () { d.value = avant; }); });
      box.append(el("p", "bq-compte-t", T.ofTitre), lc, ld, el("p", "bq-aide", T.ofRgpd), info); box.hidden = false;
    });
    return box;
  }
  function dessinerCompte() {
    var z = $("bq-compte"); if (!z) return; z.textContent = "";
    var s = sessionLue();
    if (s) {
      var p = el("p", "bq-compte-ok"); p.append(el("span", null, T.cnxConnecte + " "), el("b", null, s.email || ""));
      var x = el("button", "bq-lien", T.cnxChanger); x.type = "button";
      x.addEventListener("click", function () { oublierSession(); dessinerCompte(); majPanier(); });
      z.append(p, x, blocOffres());
    } else {
      // 12/12 : sans compte par défaut ; la connexion reste à un clic (formulaire déplié seulement si on le demande).
      var intro = el("p", "bq-aide", T.cnxIntro), lien = el("button", "bq-lien", T.cnxOuvrir); lien.type = "button";
      lien.addEventListener("click", function () { z.textContent = ""; z.append(formConnexion(function () { dessinerCompte(); majPanier(); })); var e = z.querySelector("input"); if (e) e.focus(); });
      z.append(el("p", "bq-compte-t", T.cnxSans), intro, lien);
    }
  }

  /* ---------- Panier et commande (05/12 : deux étapes — 1. le panier ; 2. compte, livraison et paiement) ---------- */
  var dlg = $("bq-panier"), bouton = $("bq-ouvrir"), ETAPE = 1;
  function ouvrirPanier() { ETAPE = 1; majPanier(); dlg.showModal(); }
  bouton.addEventListener("click", ouvrirPanier);
  function etape(n) { ETAPE = n; if (n === 2) dessinerCompte(); majPanier(); var z = dlg.querySelector(".bq-t-corps"); if (z) z.scrollTop = 0; }
  $("bq-suite").addEventListener("click", function () { if (P.length) etape(2); });
  $("bq-retour").addEventListener("click", function () { etape(1); });
  function totalArticles() { return P.reduce(function (s, l) { return s + prixDe(PAR_ID[l.id], l.couleur) * l.qte; }, 0); }
  function majPanier() {
    var n = P.reduce(function (s, l) { return s + l.qte; }, 0);
    if (!n) ETAPE = 1;
    $("bq-n").textContent = n; bouton.hidden = n === 0;
    $("bq-nb").textContent = n ? "(" + n + ")" : "";
    var ul = $("bq-lignes"); ul.textContent = "";
    $("bq-vide").hidden = n > 0; $("bq-pied").hidden = n === 0;
    $("bq-etape1").hidden = n === 0 || ETAPE !== 1; $("bq-etape2").hidden = n === 0 || ETAPE !== 2;
    var et = dlg.querySelector(".bq-pas-etapes"); if (et) et.hidden = n === 0;
    [["bq-e1", 1], ["bq-e2", 2]].forEach(function (x) { if (ETAPE === x[1]) $(x[0]).setAttribute("aria-current", "step"); else $(x[0]).removeAttribute("aria-current"); });
    $("bq-e1").classList.toggle("fait", ETAPE === 2);
    $("bq-retour").hidden = ETAPE !== 2;
    P.forEach(function (l, i) {
      var a = PAR_ID[l.id], li = el("li", "bq-ligne");
      var im = el("img"); im.src = image(a, l.couleur, l.design); im.alt = ""; im.width = 84; im.height = 84;
      var tx = el("div", "bq-ligne-t");
      tx.append(el("b", null, nom(a)), el("span", null, detailLigne(l)));
      if (V.actif && !enVente(a)) tx.append(el("span", "bq-indispo", T.indispo));
      var q = el("div", "bq-pas"), moins = el("button", null, "−"), plus = el("button", null, "+"), nq = el("span", null, String(l.qte));
      moins.type = plus.type = "button"; moins.setAttribute("aria-label", T.moins + " " + nom(a)); plus.setAttribute("aria-label", T.plus + " " + nom(a));
      plus.disabled = l.qte >= 5;
      moins.addEventListener("click", function () { if (l.qte > 1) l.qte--; else { mesurer("retrait", l.id); P.splice(i, 1); } garder(); });
      plus.addEventListener("click", function () { if (l.qte < 5) { l.qte++; garder(); } });
      q.append(moins, nq, plus);
      var x = el("button", "bq-retirer", T.retirer); x.type = "button"; x.setAttribute("aria-label", T.retirer + " " + nom(a));
      x.addEventListener("click", function () { mesurer("retrait", l.id); P.splice(i, 1); garder(); });
      var bas = el("div", "bq-ligne-b"); bas.append(q, x); tx.append(bas);
      li.append(im, tx, el("strong", "bq-ligne-p", eur(prixDe(a, l.couleur) * l.qte))); ul.append(li);
    });
    dessinerSuggestions();
    var st = totalArticles(), haut = st >= GRILLE.seuil ? 1 : 0;
    var zone = $("bq-liv-opts");
    if (!zone.childElementCount) Object.keys(T.L).forEach(function (k) {
      var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-liv"; r.value = k;
      var sp = el("span", "bq-liv-t"); sp.append(el("b", null, T.L[k][0]), el("small", null, T.L[k][1]));
      l.append(r, sp, el("span", "bq-lp")); zone.append(l);
    });
    zone.querySelectorAll("label").forEach(function (l) {
      var k = l.querySelector("input").value, g = GRILLE[k];
      l.hidden = !g; if (g) l.querySelector(".bq-lp").textContent = g[haut] === 0 ? T.offert : eur(g[haut]);
    });
    var ex = $("bq-exp"); ex.hidden = !V.expedition; if (V.expedition) ex.textContent = (EN ? "Shipped by " : "Expédition au plus tard le ") + date(V.expedition) + (EN ? ", delivered by " : ", livraison au plus tard le ") + date(plus7(V.expedition)) + ".";
    // Informations obligatoires avant de payer (C. conso L221-5) : prix, délai, rétractation ; rappelées juste au-dessus des CGV.
    $("bq-legal").textContent = (V.expedition ? ex.textContent + " " : "") + (EN ? "Prices include all charges (VAT not applicable). 14 days to withdraw after delivery; return postage paid by you." : "Prix toutes charges comprises (TVA non applicable). 14 jours pour te rétracter après réception ; retour à ta charge.");
    $("bq-barre").style.width = Math.min(100, Math.round(st / GRILLE.seuil * 100)) + "%";
    $("bq-jauge").classList.toggle("ok", st >= GRILLE.seuil);
    $("bq-seuil").textContent = !GRILLE.relais ? "" : st >= GRILLE.seuil ? T.seuilOk : T.seuilReste.replace("{p}", eur(GRILLE.seuil - st));
    var coche = dlg.querySelector('input[name="bq-liv"]:checked');
    if (coche && coche.closest("label").hidden) coche.checked = false;
    var liv = (dlg.querySelector('input[name="bq-liv"]:checked') || {}).value;
    dessinerRelais(liv); dessinerAdresse(liv);
    var port = liv && GRILLE[liv] ? GRILLE[liv][haut] : 0, rem = PROMO ? Math.min(PROMO.remise, st) : 0;
    $("bq-st").textContent = eur(st);
    $("bq-rm-l").hidden = !rem; $("bq-rm").textContent = "−" + eur(rem); $("bq-rm-c").textContent = PROMO ? PROMO.code : "";
    // Étape 1 : la livraison se choisit à l'étape suivante (le point relais devient offert dès le seuil, la jauge le montre).
    $("bq-lv").textContent = ETAPE === 1 ? (st >= GRILLE.seuil && GRILLE.relais ? T.livOfferte : T.livEtape) : !liv ? "—" : port === 0 ? T.offert : eur(port);
    $("bq-tt").textContent = eur(st - rem + (ETAPE === 2 ? port : 0));
    $("bq-code-x").hidden = !PROMO; $("bq-code-ok").hidden = !!PROMO; $("bq-code").readOnly = !!PROMO;
    var suite = $("bq-suite"), pay = $("bq-payer");
    suite.hidden = ETAPE !== 1; pay.hidden = ETAPE !== 2;
    // D20 (12/12) : sifflets et cordons à l'unité seulement avec un autre article ; le serveur refuse aussi (COMPLEMENT).
    var seul = P.length && P.every(function (l) { return enComplement(PAR_ID[l.id]); });
    suite.disabled = !!seul;
    suite.textContent = seul ? T.complementPanier : T.commander + " · " + eur(st - rem);
    // 12/12 (Clément) : le compte est facultatif ; sans compte, Stripe demande l'e-mail.
    var pret = V.actif && P.length && P.every(function (l) { return enVente(PAR_ID[l.id]); }) && !seul && liv && $("bq-cgv").checked && !(liv === "relais" && relaisExige() && !RELAIS) && adresseOk(liv);
    pay.disabled = !pret;
    pay.textContent = !V.actif ? T.bientotPay : T.payer + (liv ? " " + eur(st - rem + port) : "");
  }
  /* « Pour compléter » (05/12) : deux articles au plus sous les lignes du panier, à l'étape 1.
     1. un sifflet (le moins cher en vente) s'il n'y en a pas encore dans le panier ;
     2. l'article le moins cher qui fait passer le seuil du point relais offert ; sinon le moins cher d'une catégorie absente du panier.
     Rien à régler dans l'admin : les choix suivent le catalogue (prix, mises en vente). */
  function suggestions() {
    var dans = {}; P.forEach(function (l) { dans[l.id] = 1; });
    var px = function (a) { return prixDe(a, a.couleurs[0]); };
    // Vêtements proposés : ceux de la collection de la page (pas de Third Team sur la page Table Crew, et inversement) ; sifflets : page Third Team.
    var dispo = A.filter(function (a) { return a.drop > 0 && !dans[a.id] && (a.cat === "equip" ? COLL_PAGE === "tt" : collDe(a) === COLL_PAGE); }).sort(function (x, y) { return px(x) - px(y); });
    var cats = {}; P.forEach(function (l) { if (PAR_ID[l.id]) cats[PAR_ID[l.id].cat] = 1; });
    var out = [], libre = function (a) { return out.every(function (o) { return o.a !== a; }); };
    var sansCordon = P.some(function (l) { return l.id === "fox40-classic" || l.id === "sonik-blast"; }) && !P.some(function (l) { return /cordon|pack-/.test(l.id); });
    if (sansCordon && PAR_ID["cordon-breakaway"] && PAR_ID["cordon-breakaway"].drop > 0) out.push({ a: PAR_ID["cordon-breakaway"], t: T.sugCordon });
    else if (!cats.equip) { var s = dispo.filter(function (a) { return a.cat === "equip" && !/cordon/.test(a.id); })[0]; if (s) out.push({ a: s, t: T.sugSifflet }); }
    var reste = GRILLE.relais ? GRILLE.seuil - totalArticles() : 0;
    var cible = reste > 0 ? dispo.filter(function (a) { return a.cat !== "equip" && libre(a) && px(a) >= reste; })[0] : null;
    if (cible) out.push({ a: cible, t: T.sugRelais });
    else { var autre = dispo.filter(function (a) { return a.cat !== "equip" && !cats[a.cat] && libre(a); })[0]; if (autre) out.push({ a: autre, t: (COLL_PAGE === "tc" ? T.sugPourTc : T.sugPour)[autre.cat] || "" }); }
    return out.slice(0, 2);
  }
  function dessinerSuggestions() {
    var z = $("bq-sug");
    if (!z) { z = el("div", "bq-sug"); z.id = "bq-sug"; $("bq-lignes").after(z); }
    var l = P.length ? suggestions() : [];
    z.hidden = !l.length; z.textContent = ""; if (!l.length) return;
    var ul = el("ul");
    l.forEach(function (o) {
      var a = o.a, c = a.couleurs[0], li = el("li");
      var im = el("img"); im.src = image(a, c, premierDesign(a)); im.alt = ""; im.width = 56; im.height = 56; im.loading = "lazy";
      var tx = el("div", "bq-sug-t"); tx.append(el("b", null, nom(a)), el("span", null, o.t));
      // Sans choix à faire (une couleur, pas de taille ni de design), l'article s'ajoute d'un clic ; sinon la fiche s'ouvre.
      var direct = !a.tailles && a.couleurs.length === 1 && !VDESIGNS[a.id] && !aCoupes(a);
      var b = el("button", "btn btn-ghost btn-sm", direct ? T.sugAjouter : T.sugChoisir); b.type = "button";
      b.setAttribute("aria-label", (direct ? T.sugAjouter : T.sugChoisir) + " " + nom(a));
      b.addEventListener("click", function () {
        if (direct) { ajouter(a.id, "", c, 1, premierDesign(a), ""); return; }
        dlg.close(); ouvrirFiche(a.id, c);
      });
      li.append(im, tx, el("strong", null, eur(prixDe(a, c))), b); ul.append(li);
    });
    z.append(el("p", "bq-sug-titre", T.sugTitre), ul);
  }
  /* Point relais choisi dans le panier (liste du transporteur, quand la boutique l'a branché : V.relais_choix).
     Sans service, ou s'il ne répond pas : champ libre (code postal + point souhaité) juste en dessous, voir dessinerAdresse. */
  var RELAIS = null, relaisPanne = false, relaisListe = null;
  function relaisExige() { return V.relais_choix === true && !relaisPanne; }
  function dessinerRelais(liv) {
    var z = $("bq-relais");
    if (!z) { z = el("div", "bq-relais"); z.id = "bq-relais"; $("bq-liv-opts").after(z); }
    z.hidden = !(liv === "relais" && relaisExige());
    if (z.hidden || z.dataset.etat === (RELAIS ? "choisi:" + RELAIS.code : relaisListe ? "liste" : "vide")) return;
    z.dataset.etat = RELAIS ? "choisi:" + RELAIS.code : relaisListe ? "liste" : "vide"; z.textContent = "";
    z.append(el("p", "bq-relais-t", T.relaisTitre));
    if (RELAIS) {
      var c = el("p", "bq-relais-ok"); c.append(el("b", null, RELAIS.nom), el("span", null, RELAIS.adresse + ", " + RELAIS.cp + " " + RELAIS.ville));
      var ch = el("button", "bq-lien", T.relaisChanger); ch.type = "button"; ch.addEventListener("click", function () { RELAIS = null; majPanier(); });
      z.append(c, ch); return;
    }
    var f = el("div", "bq-relais-f"), cp = el("input"), go = el("button", "btn btn-ghost btn-sm", T.relaisVoir), msg = el("p", "bq-msg");
    cp.inputMode = "numeric"; cp.maxLength = 5; cp.placeholder = T.relaisCp; cp.setAttribute("aria-label", T.relaisCp); cp.autocomplete = "postal-code"; go.type = "button";
    f.append(cp, go); z.append(f, msg, el("p", "bq-aide", T.relaisChoisis));
    function chercher() {
      if (!/^\d{5}$/.test(cp.value.trim())) { msg.textContent = T.relaisCp + " ?"; cp.focus(); return; }
      msg.textContent = T.relaisRecherche; go.disabled = true;
      appel({ action: "points_relais", cp: cp.value.trim() }).then(function (j) {
        go.disabled = false;
        if (!j.ok && j.error === "INDISPONIBLE") { relaisPanne = true; z.hidden = true; majPanier(); return; }   // service absent : page de paiement
        if (!j.ok || !(j.points || []).length) { msg.textContent = j.ok ? T.relaisAucun : T.reseau; return; }
        msg.textContent = ""; relaisListe = j.points;
        var ul = el("ul", "bq-relais-l");
        j.points.forEach(function (p) {
          var li = el("li"), lab = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-relais-c"; r.value = p.code;
          var t = el("span"); t.append(el("b", null, p.nom), el("span", null, p.adresse + ", " + p.cp + " " + p.ville + " · " + (p.distance >= 1000 ? (p.distance / 1000).toFixed(1).replace(".", EN ? "." : ",") + " km" : p.distance + " m")));
          if (p.horaires) t.append(el("small", null, p.horaires));
          lab.append(r, t); li.append(lab); ul.append(li);
          r.addEventListener("change", function () { RELAIS = p; relaisListe = null; majPanier(); });
        });
        z.querySelector(".bq-relais-l") && z.querySelector(".bq-relais-l").remove(); z.append(ul);
      });
    }
    go.addEventListener("click", chercher);
    cp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); chercher(); } });
  }
  /* Adresse à domicile et point relais sans liste (26/12, Clément : « on demande pas l'adresse ») : demandés ici, jamais sur la page
     de paiement. Dès que la liste des points relais est branchée (V.relais_choix, compte Boxtal), elle remplace le champ libre. */
  var ADR = { nom: "", rue: "", complement: "", cp: "", ville: "" }, RLIB = { cp: "", nom: "" };
  function adresseOk(liv) {
    if (liv === "domicile") return ADR.nom.trim().length >= 2 && ADR.rue.trim().length >= 3 && /^\d{5}$/.test(ADR.cp.trim()) && ADR.ville.trim().length >= 2;
    if (liv === "relais" && !relaisExige()) return /^\d{5}$/.test(RLIB.cp.trim());
    return true;
  }
  function champAdr(obj, k, lib, opts) {
    var l = el("label", "bq-adr-c"), i = el("input"); i.value = obj[k]; i.autocomplete = opts.ac || "off"; if (opts.max) i.maxLength = opts.max;
    if (opts.num) { i.inputMode = "numeric"; i.pattern = "[0-9]{5}"; }
    i.addEventListener("input", function () { obj[k] = i.value; majPanier(); });
    l.append(el("span", null, lib), i); return l;
  }
  function dessinerAdresse(liv) {
    var mode = liv === "domicile" ? "domicile" : liv === "relais" && !relaisExige() ? "relais" : "";
    var z = $("bq-adr");
    if (!z) { z = el("div", "bq-relais bq-adr"); z.id = "bq-adr"; ($("bq-relais") || $("bq-liv-opts")).after(z); }
    z.hidden = !mode;
    var m = z.querySelector(".bq-adr-m");
    if (z.dataset.mode !== mode) {
      z.dataset.mode = mode; z.textContent = "";
      if (mode === "domicile") {
        var g = el("div", "bq-adr-g");
        g.append(champAdr(ADR, "nom", T.adrNom, { ac: "shipping name", max: 80 }), champAdr(ADR, "rue", T.adrRue, { ac: "shipping address-line1", max: 120 }),
          champAdr(ADR, "complement", T.adrCplt, { ac: "shipping address-line2", max: 120 }), champAdr(ADR, "cp", T.adrCp, { ac: "shipping postal-code", max: 5, num: true }),
          champAdr(ADR, "ville", T.adrVille, { ac: "shipping address-level2", max: 60 }));
        z.append(el("p", "bq-relais-t", T.adrTitre), g);
      } else if (mode === "relais") {
        var g2 = el("div", "bq-adr-g");
        g2.append(champAdr(RLIB, "cp", T.adrCp, { ac: "postal-code", max: 5, num: true }), champAdr(RLIB, "nom", T.relLibreNom, { max: 100 }));
        z.append(el("p", "bq-relais-t", T.relaisTitre), el("p", "bq-aide", T.relLibre), g2);
      }
      m = el("p", "bq-aide bq-adr-m"); z.append(m);
    }
    if (m) m.textContent = !mode || adresseOk(liv) ? "" : mode === "domicile" ? T.adrManque : T.relManque;
  }
  dlg.addEventListener("change", function (e) { if (e.target.id !== "bq-code" && e.target.name !== "bq-relais-c") majPanier(); });
  // Code promo : le serveur le vérifie sur le panier réel (prix du serveur) ; il sera revérifié au paiement.
  function verifierPromo(code, silencieux) {
    var m = $("bq-code-msg"); code = String(code || "").trim().toUpperCase();
    if (!code) { PROMO = null; m.textContent = ""; majPanier(); return; }
    if (!silencieux) m.textContent = T.verif;
    (V.testeur ? jeton() : Promise.resolve(null)).then(function (jt) { return appel({ action: "promo", code_promo: code, lignes: lignesServeur() }, jt); }).then(function (j) {
      if (j.ok) { PROMO = { code: j.code, remise: j.remise }; m.textContent = T.promoOk.replace("{c}", j.code).replace("{p}", eur(j.remise)); m.className = "bq-code-msg ok"; }
      else { PROMO = null; m.textContent = j.error === "RESEAU" ? T.reseau : j.error === "PROMO_MIN" ? T.E.PROMO_MIN.replace("{m}", eur(j.min)) : T.E[j.error] || T.E.PROMO; m.className = "bq-code-msg"; }
      majPanier();
    });
  }
  $("bq-code-ok").addEventListener("click", function () { verifierPromo($("bq-code").value); });
  $("bq-code").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); verifierPromo($("bq-code").value); } });
  $("bq-code-x").addEventListener("click", function () { PROMO = null; $("bq-code").value = ""; $("bq-code-msg").textContent = ""; majPanier(); $("bq-code").focus(); });
  $("bq-payer").addEventListener("click", function () {
    var b = $("bq-payer"), m = $("bq-msg"); b.disabled = true; m.textContent = T.ouverture;
    var livC = dlg.querySelector('input[name="bq-liv"]:checked').value, pr = livC === "relais" && RELAIS ? { relais_id: RELAIS.code, relais_nom: RELAIS.nom + ", " + RELAIS.adresse + ", " + RELAIS.cp + " " + RELAIS.ville }
      : livC === "relais" ? { relais_cp: RLIB.cp.trim(), relais_libre: RLIB.nom.trim() } : { adresse: { nom: ADR.nom.trim(), rue: ADR.rue.trim(), complement: ADR.complement.trim(), cp: ADR.cp.trim(), ville: ADR.ville.trim() } };
    jeton().then(function (jt) {   // pas de jeton = commande sans compte
      return appel(Object.assign({ action: "commander", lignes: lignesServeur(), livraison: livC, accepte_cgv: $("bq-cgv").checked, offres_mail: !!($("bq-offres") || {}).checked,
        retour: EN ? "boutique_en" : "boutique", code_promo: PROMO ? PROMO.code : "" }, pr), jt);
    }).then(function (j) {
      if (!j) return;
      if (j.error === "AUTH") { oublierSession(); dessinerCompte(); majPanier(); m.textContent = T.cnxRequis; return; }
      if (j.ok && typeof j.url === "string" && /^https:\/\/checkout\.stripe\.com\//.test(j.url)) { mesurer("paiement"); location.href = j.url; return; }
      if (j.error === "BOUTIQUE_FERMEE") { V.actif = false; $("bq-etat").textContent = T.ferme; $("bq-etat").hidden = false; majPanier(); }
      var tx = j.error === "PROMO_MIN" ? T.E.PROMO_MIN.replace("{m}", eur(j.min)) : null;
      // 26/12 (lot 2) : sifflet, cordon ou pack épuisé, contrôlé par le serveur avant la page de paiement.
      if (j.error === "MINIMUM") tx = T.E.MINIMUM.replace("{m}", eur(j.min));
      if (j.error === "VACANCES") tx = j.message || T.E.VACANCES.replace("{d}", new Date(j.au + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "fr-FR"));
      if (j.error === "STOCK") tx = (j.dispo > 0 ? T.E.STOCK_RESTE.replace("{d}", j.dispo) : T.E.STOCK).replace("{n}", (PAR_ID[j.article] ? nom(PAR_ID[j.article]) : j.nom || "") + (j.couleur && COUL[j.couleur] ? " " + coul(j.couleur).toLowerCase() : ""));
      if (j.error === "PROMO" || j.error === "PROMO_MIN" || j.error === "PROMO_TOTAL") { PROMO = null; $("bq-code-msg").textContent = tx || T.E[j.error] || T.E.PROMO; majPanier(); }
      m.textContent = j.error === "RESEAU" ? T.reseau : tx || T.E[j.error] || T.erreur; b.disabled = !V.actif;
    });
  });
  document.querySelectorAll("[data-bq-fermer]").forEach(function (b) { b.addEventListener("click", function () { b.closest("dialog").close(); }); });
  [fiche, dlg].forEach(function (d) { d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); });

  /* ---------- Suivi de commande (retour de paiement, lien du mail) ---------- */
  var dSuivi = el("dialog", "bq-dlg bq-suivi"), zS = el("div", "bq-suivi-z"), xS = el("button", "bq-fermer", "×");
  xS.type = "button"; xS.setAttribute("aria-label", EN ? "Close" : "Fermer"); xS.addEventListener("click", function () { dSuivi.close(); });
  dSuivi.setAttribute("aria-labelledby", "bq-suivi-h"); dSuivi.append(xS, zS); page.append(dSuivi);
  dSuivi.addEventListener("click", function (e) { if (e.target === dSuivi) dSuivi.close(); });
  var ETAPES = ["payee", "fournisseur", "marquage", "expediee", "livree"];
  function ouvrirSuivi(session, essai) {
    zS.textContent = ""; zS.append(el("h2", null, T.suivi), el("p", "bq-aide", T.suiviAttente)); zS.firstChild.id = "bq-suivi-h";
    if (!dSuivi.open) dSuivi.showModal();
    // Commande passée connecté : suivie avec son compte. Commande sans compte (12/12) : le lien du mail suffit ; le serveur répond AUTH
    // seulement si la commande est rattachée à un compte, et on propose alors de se connecter.
    jeton().then(function (jt) {
      appel({ action: "suivi", session: session }, jt).then(function (j) {
        if (j.ok) return rendreSuivi(j.commande, session);
        if (j.error === "AUTH") {
          if (jt) { oublierSession(); return ouvrirSuivi(session, 0); }
          zS.lastChild.remove(); zS.append(formConnexion(function () { ouvrirSuivi(session, 0); })); return;
        }
        if (j.error === "AUTRE_COMPTE") {
          zS.lastChild.textContent = T.autreCompte;
          var x = el("button", "btn btn-ghost", T.cnxChanger); x.type = "button"; x.addEventListener("click", function () { oublierSession(); ouvrirSuivi(session, 0); }); zS.append(x); return;
        }
        if (j.statusHttp === 404 && (essai || 0) < 5) { setTimeout(function () { ouvrirSuivi(session, (essai || 0) + 1); }, 2000); return; }   // Stripe prévient le serveur quelques secondes après le paiement
        zS.lastChild.textContent = j.error === "RESEAU" ? T.reseau : T.suiviIntrouvable;
      });
    });
  }
  function rendreSuivi(cmd, session) {
    zS.textContent = "";
    var h = el("h2", null, T.suivi); h.id = "bq-suivi-h"; zS.append(h, el("p", "bq-aide", T.suiviDu + date(cmd.cree_le)));
    if (cmd.statut === "remboursee" || cmd.statut === "remboursee_partiel") zS.append(el("p", "bq-alerte", T.rembourse));
    else if (cmd.statut === "contestee") zS.append(el("p", "bq-alerte", T.conteste));
    else {
      var ol = el("ol", "bq-etapes"), rang = Math.max(0, ETAPES.indexOf(cmd.statut === "remise" ? "expediee" : cmd.statut)), fini = rang === ETAPES.length - 1;
      T.etapes.forEach(function (t, i) { var li = el("li", i < rang || fini ? "fait" : i === rang ? "en-cours" : null, t); if (i === rang) li.setAttribute("aria-current", "step"); ol.append(li); });
      zS.append(ol);
      if (cmd.statut === "livree" && cmd.livree_le) zS.append(el("p", "bq-ok", T.livreLe.replace("{d}", date(cmd.livree_le))));
      else if (cmd.suivi_etat === "en_relais") zS.append(el("p", "bq-ok", T.enRelais));
      if (cmd.lien_suivi) { var a2 = el("a", "btn btn-gold", T.suivreColis); a2.href = cmd.lien_suivi; a2.target = "_blank"; a2.rel = "noopener"; zS.append(a2, el("p", "bq-aide", (cmd.transporteur === "colissimo" ? "Colissimo" : "Mondial Relay") + " · " + cmd.suivi)); }
      else if (cmd.expedition) zS.append(el("p", "bq-aide", T.expAuPlusTard.replace("{d}", date(cmd.expedition)) + " " + T.livAuPlusTard.replace("{d}", date(cmd.livraison_max || plus7(cmd.expedition)))));
    }
    if (cmd.rembourse > 0 && cmd.statut !== "remboursee") zS.append(el("p", "bq-aide", T.rembPartiel.replace("{m}", eur(cmd.rembourse))));
    if (cmd.reference) zS.append(el("p", "bq-aide", T.reference + " " + cmd.reference));
    var ul = el("ul", "bq-suivi-lignes");
    (cmd.lignes || []).forEach(function (l) {
      var a = PAR_ID[l.id], li = el("li");
      li.append(el("b", null, l.qte + " × " + (a ? nom(a) : l.nom)), el("span", null, [l.couleur && COUL[l.couleur] ? coul(l.couleur) : "", l.design ? "design " + l.design : "", l.coupe ? (EN ? coupeTxt(l.coupe).toLowerCase() + "'s fit" : "coupe " + coupeTxt(l.coupe).toLowerCase()) : "", l.taille ? (EN ? "size " : "taille ") + l.taille : ""].filter(Boolean).join(" · ")));
      ul.append(li);
    });
    zS.append(ul, el("p", "bq-suivi-total", T.total + (EN ? ": " : " : ") + eur(cmd.total)));
    var lien = location.origin + RACINE + "?suivi=" + encodeURIComponent(session);
    var p = el("p", "bq-aide bq-garder"); p.append((sessionLue() ? T.garderLien : T.garderLienSans) + " ", (function () { var x = el("a", null, lien); x.href = lien; return x; })()); zS.append(p);
    if (cmd.annulable) zS.append(formAnnulation(session));   // rien n'est encore fabriqué : annulation et remboursement immédiats
    if (cmd.retractation_le) zS.append(el("p", "bq-ok", T.retDejaLe.replace("{d}", new Date(cmd.retractation_le).toLocaleString(EN ? "en-GB" : "fr-FR", { dateStyle: "long", timeStyle: "short" }))));
    else if (["remboursee", "contestee"].indexOf(cmd.statut) < 0 && !/^cs_ech_/.test(session) && cmd.total > 0) {   // échange à 0 € : pas de rétractation
      var fr = formRetractation(cmd, session); zS.append(fr);
      // Lien « se rétracter » de Mon compte (?suivi=<session>&retractation=1) : le formulaire s'ouvre directement, une seule fois.
      if (retractAuto) { retractAuto = false; fr.querySelector(".bq-retract-b").click(); fr.scrollIntoView({ block: "start" }); }
    }
    // Service client depuis la commande : la commande est déjà connue (pas de référence à retaper).
    var sv = el("section", "bq-retract"), bs = el("button", "btn btn-ghost", T.savBoutonSuivi); bs.type = "button";
    sv.append(el("h3", null, T.savQuestion), bs); zS.append(sv);
    bs.addEventListener("click", function () { var f = formSav(cmd.statut === "livree" ? "echange" : "suivi", session); sv.replaceWith(f); f.querySelector("select").focus(); });
  }
  function plus7(j) { var d = new Date(j + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 7); return d.toISOString().slice(0, 10); }

  /* ---------- Rétractation en ligne (obligatoire depuis le 19/06/2026, C. conso L221-21) ----------
     Depuis la page de suivi (commande connue), ou par la référence TT-XXXXXX et l'e-mail de la commande (lien « Me rétracter d'une
     commande » de la boutique). Le serveur envoie aussitôt un accusé de réception daté par mail et prévient Clément. */
  function formRetractation(cmd, session) {
    var box = el("section", "bq-retract"); box.setAttribute("aria-labelledby", "bq-retract-h");
    var h = el("h3", null, T.retTitre); h.id = "bq-retract-h"; box.append(h, el("p", "bq-aide", T.retIntro));
    var ouvrir = el("button", "btn btn-ghost bq-retract-b", T.retBouton); ouvrir.type = "button"; box.append(ouvrir);
    function formulaire() {
      ouvrir.remove();
      var f = el("form", "bq-retract-f"); f.noValidate = true;
      var refIn = null, mail = el("input"), msg = el("textarea"), choix = [];
      if (!session) { var lr = el("label", null, T.retRef); refIn = el("input"); refIn.placeholder = "TT-XXXXXX"; refIn.autocomplete = "off"; refIn.maxLength = 12; lr.append(refIn); f.append(lr); }
      var le = el("label", null, T.retEmail); mail.type = "email"; mail.autocomplete = "email"; mail.maxLength = 200; le.append(mail); f.append(le);
      if (cmd && (cmd.lignes || []).length > 1) {
        var fs = el("fieldset"); fs.append(el("legend", null, T.retArticles));
        cmd.lignes.forEach(function (l, i) { var lab = el("label", "bq-retract-c"), cb = el("input"); cb.type = "checkbox"; cb.checked = true; cb.value = String(i); choix.push(cb);
          lab.append(cb, el("span", null, l.qte + " × " + (PAR_ID[l.id] ? nom(PAR_ID[l.id]) : l.nom) + (l.taille ? " · " + l.taille : ""))); fs.append(lab); });
        f.append(fs);
      }
      var lm = el("label", null, T.retMessage); msg.rows = 2; msg.maxLength = 500; lm.append(msg); f.append(lm);
      var ok = el("button", "btn btn-gold", T.retConfirmer); ok.type = "submit";
      var info = el("p", "bq-msg"); info.setAttribute("role", "status"); info.setAttribute("aria-live", "polite");
      f.append(ligneRgpd(), ok, info); box.append(f); (refIn || mail).focus();
      f.addEventListener("submit", function (e) {
        e.preventDefault(); info.textContent = "";
        if (refIn && !/^\s*(TT[-\s]?)?[A-Za-z0-9_]{6}\s*$/i.test(refIn.value)) { info.textContent = T.retErrRef; refIn.focus(); return; }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { info.textContent = T.retErrEmail; mail.focus(); return; }
        var arts = choix.filter(function (c) { return c.checked; }).map(function (c) { return Number(c.value); });
        if (choix.length && !arts.length) { info.textContent = T.retErrArticles; return; }
        ok.disabled = true; info.textContent = T.retEnvoi;
        appel({ action: "retractation", session: session || "", reference: refIn ? refIn.value.trim() : "", email: mail.value.trim(), articles: arts.length === choix.length ? [] : arts, message: msg.value.trim(), confirme: true }).then(function (j) {
          ok.disabled = false;
          if (j.ok) {
            box.textContent = "";
            var quand = new Date(j.le).toLocaleString(EN ? "en-GB" : "fr-FR", { dateStyle: "long", timeStyle: "short" });
            // 05/12 : pas encore partie (rien à renvoyer) ; hors délai (on regarde, rien n'est promis) ; sinon renvoi des articles.
            box.append(el("h3", null, T.retMerciTitre), el("p", "bq-ok", T.retMerci.replace("{ref}", j.reference).replace("{d}", quand)),
              el("p", "bq-aide", j.hors_delai ? T.retHorsDelai : j.avant_envoi ? T.retAvantEnvoi : j.mail ? T.retMail : T.retPasMail));
            return;
          }
          // Retrait partiel refusé avant l'expédition (le reste ne partirait pas seul) : toute la commande reste possible, en un clic.
          if ((j.error === "COMPLEMENT" || j.error === "MINIMUM") && choix.length) {
            info.textContent = T.retReste;
            if (!f.querySelector(".bq-retract-tout")) { var tout = el("button", "btn btn-ghost btn-sm bq-retract-tout", T.retTout); tout.type = "button"; tout.addEventListener("click", function () { choix.forEach(function (c) { c.checked = true; }); ok.focus(); }); info.before(tout); }
            return;
          }
          info.textContent = j.error === "INCONNUE" ? T.retInconnue : j.error === "ECHANGE" ? (EN ? "This is a size exchange: write to boutique@referee-tracker.fr." : "C'est un échange de taille : écris à boutique@referee-tracker.fr.") : j.error === "DEJA_REMBOURSEE" ? T.rembourse : j.error === "DEJA_FAITE" ? T.retDeja : j.error === "RESEAU" ? T.reseau : T.retErreur;
        });
      });
    }
    ouvrir.addEventListener("click", formulaire);
    return box;
  }
  /* ---------- Annulation en ligne (tant que rien n'est fabriqué) : remboursement intégral immédiat par le serveur ---------- */
  function formAnnulation(session) {
    var box = el("section", "bq-retract bq-annul"); box.setAttribute("aria-labelledby", "bq-annul-h");
    var h = el("h3", null, T.annTitre); h.id = "bq-annul-h"; box.append(h, el("p", "bq-aide", T.annIntro));
    var ouvrir = el("button", "btn btn-ghost", T.annBouton); ouvrir.type = "button"; box.append(ouvrir);
    ouvrir.addEventListener("click", function () {
      ouvrir.remove();
      var f = el("form", "bq-retract-f"); f.noValidate = true;
      var le = el("label", null, T.annEmail), mail = el("input"); mail.type = "email"; mail.autocomplete = "email"; mail.maxLength = 200; le.append(mail);
      var ok = el("button", "btn btn-gold", T.annConfirmer); ok.type = "submit";
      var info = el("p", "bq-msg"); info.setAttribute("role", "status"); info.setAttribute("aria-live", "polite");
      f.append(le, ok, info); box.append(f); mail.focus();
      f.addEventListener("submit", function (e) {
        e.preventDefault(); info.textContent = "";
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { info.textContent = T.retErrEmail; mail.focus(); return; }
        ok.disabled = true; info.textContent = T.retEnvoi;
        appel({ action: "annuler", session: session, email: mail.value.trim(), confirme: true }).then(function (j) {
          ok.disabled = false;
          if (j.ok) { box.textContent = ""; box.append(el("h3", null, T.annTitre), el("p", "bq-ok", T.annOk.replace("{m}", eur(j.montant)))); return; }
          info.textContent = j.error === "INCONNUE" ? T.annInconnue : j.error === "TROP_TARD" ? T.annTard : j.error === "RESEAU" ? T.reseau : T.retErreur;
        });
      });
    });
    return box;
  }
  function ouvrirRetractation() {
    zS.textContent = ""; var h = el("h2", null, T.retTitre); h.id = "bq-suivi-h"; zS.append(h);
    var f = formRetractation(null, null); f.querySelector("h3").remove(); zS.append(f); f.querySelector(".bq-retract-b").click();
    if (!dSuivi.open) dSuivi.showModal();
  }
  var lienRet = $("bq-retract-ouvrir");
  if (lienRet) lienRet.addEventListener("click", function (e) { e.preventDefault(); ouvrirRetractation(); });

  /* ---------- Service client : motif, commande, message → accusé daté au client par mail, demande dans l'admin et la boîte boutique@ ----------
     Motifs liés à une commande : le serveur vérifie la référence (ou la page de suivi) avec l'e-mail de la commande. */
  var MOTIFS_CMD = ["suivi", "echange", "defaut", "colis", "retour"];
  function formSav(motif0, session) {
    var box = el("section", "bq-retract bq-sav"); box.setAttribute("aria-labelledby", "bq-sav-h");
    var h = el("h3", null, T.savTitre); h.id = "bq-sav-h"; box.append(h, el("p", "bq-aide", T.savIntro));
    var f = el("form", "bq-retract-f"); f.noValidate = true;
    var lmo = el("label", null, T.savMotif), mo = el("select");
    Object.keys(T.savMotifs).forEach(function (k) { var o = el("option", null, T.savMotifs[k]); o.value = k; mo.append(o); });
    mo.value = T.savMotifs[motif0] ? motif0 : "question"; lmo.append(mo);
    var aide = el("p", "bq-aide");
    var lr = el("label", null, T.savRef), refIn = el("input"); refIn.placeholder = "TT-XXXXXX"; refIn.autocomplete = "off"; refIn.maxLength = 12; lr.append(refIn);
    var le = el("label", null, T.savEmail), mail = el("input"); mail.type = "email"; mail.autocomplete = "email"; mail.maxLength = 200; le.append(mail);
    var ln = el("label", null, T.savNom), nomIn = el("input"); nomIn.autocomplete = "given-name"; nomIn.maxLength = 80; ln.append(nomIn);
    var lm = el("label", null, T.savMessage), msg = el("textarea"); msg.rows = 4; msg.maxLength = 2000; lm.append(msg);
    // Champ piège : invisible et hors clavier pour un humain, rempli par les robots (le serveur ignore alors la demande).
    var piege = el("input", "bq-piege"); piege.name = "site_web"; piege.tabIndex = -1; piege.autocomplete = "off"; piege.setAttribute("aria-hidden", "true");
    var ok = el("button", "btn btn-gold", T.savEnvoyer); ok.type = "submit";
    var info = el("p", "bq-msg"); info.setAttribute("role", "status"); info.setAttribute("aria-live", "polite");
    f.append(lmo, aide); if (!session) f.append(lr);
    f.append(le, ln, lm, piege, ligneRgpd(), ok, info, el("p", "bq-aide", T.savMail)); box.append(f);
    function maj() {
      var k = mo.value; lr.style.display = MOTIFS_CMD.indexOf(k) < 0 ? "none" : ""; aide.textContent = "";   // (display:grid des labels l'emporterait sur hidden)
      le.firstChild.textContent = MOTIFS_CMD.indexOf(k) < 0 ? T.savEmailSimple : T.savEmail;
      if (k === "retour") {
        var a = el("a", null, T.savRetourLien); a.href = "?retractation";
        a.addEventListener("click", function (e) {
          e.preventDefault();
          var b = session ? zS.querySelector(".bq-retract-b") : null;
          if (b) { b.click(); b.closest(".bq-retract") && b.closest(".bq-retract").scrollIntoView({ block: "start" }); } else if (!session) ouvrirRetractation();
        });
        aide.append(T.savRetourAide + " ", a);
      } else if (k === "echange") aide.textContent = T.savEchangeAide;
      else if (k === "defaut") aide.textContent = T.savDefautAide;
      else if (k === "groupe") { aide.textContent = T.savGroupeAide; if (!msg.value.trim()) msg.value = T.savGroupeMsg; }   // trame à compléter
      if (k !== "groupe" && msg.value === T.savGroupeMsg) msg.value = "";
      aide.style.display = aide.textContent ? "" : "none";
    }
    mo.addEventListener("change", maj); maj();
    f.addEventListener("submit", function (e) {
      e.preventDefault(); info.textContent = "";
      var k = mo.value, avecCmd = MOTIFS_CMD.indexOf(k) >= 0;
      if (avecCmd && !session && !/^\s*(TT[-\s]?)?[A-Za-z0-9_]{6}\s*$/i.test(refIn.value)) { info.textContent = T.savErrRef; refIn.focus(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { info.textContent = T.retErrEmail; mail.focus(); return; }
      if (msg.value.trim().length < 5) { info.textContent = T.savErrMessage; msg.focus(); return; }
      ok.disabled = true; info.textContent = T.retEnvoi;
      appel({ action: "sav", motif: k, session: avecCmd ? session || "" : "", reference: avecCmd && !session ? refIn.value.trim() : "", email: mail.value.trim(), nom: nomIn.value.trim(),
        message: msg.value.trim(), site_web: piege.value, langue: EN ? "en" : "fr" }).then(function (j) {
        ok.disabled = false;
        if (j.ok) { var titre = !!box.querySelector("h3"); box.textContent = ""; if (titre) box.append(el("h3", null, T.savTitre)); box.append(el("p", "bq-ok", (j.accuse === false ? T.savOkSansMail : T.savOk).replace("{n}", j.numero))); return; }
        info.textContent = j.error === "INCONNUE" ? T.retInconnue : j.error === "TROP" ? T.savTrop : j.error === "MESSAGE" ? T.savErrMessage : j.error === "EMAIL" ? T.retErrEmail : j.error === "RESEAU" ? T.reseau : T.retErreur;
      });
    });
    return box;
  }
  function ouvrirSav(motif) {
    zS.textContent = ""; var h = el("h2", null, T.savTitre); h.id = "bq-suivi-h"; zS.append(h);
    var f = formSav(motif, null); f.querySelector("h3").remove(); zS.append(f);
    if (!dSuivi.open) dSuivi.showModal();
    f.querySelector("select").focus();
  }
  document.querySelectorAll("[data-bq-sav]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); ouvrirSav(a.getAttribute("data-bq-sav")); }); });

  /* ---------- Démarrage ---------- */
  var q0 = new URLSearchParams(location.search), retractAuto = q0.get("retractation") !== null;
  // Page produit (/boutique/<id>/ ou /en/shop/<id>/, servie par le worker) : la fiche de ce produit s'ouvre d'elle-même.
  var mChemin = /^\/(?:boutique|en\/shop)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/.exec(location.pathname), idChemin = mChemin ? mChemin[1] : null;
  var retour = q0.get("commande"), sessionRetour = q0.get("session"), sessionSuivi = q0.get("suivi");
  // Liens des mails d'offre : ?panier=1 ouvre le panier ; ?desabonne=1 confirme le désabonnement (déjà fait par le serveur quand le lien a été ouvert).
  var panierMail = q0.get("panier") === "1", desabonne = q0.get("desabonne") === "1";
  if (desabonne) { $("bq-info").textContent = T.desabonne; $("bq-info").hidden = false; }
  if (retour === "merci" || retour === "annule" || sessionSuivi || panierMail || desabonne) {
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    if (retour === "merci") { P = []; garder(); }
    if (retour) { var info = $("bq-info"); info.textContent = retour === "merci" ? T.merci : T.annule; info.hidden = false; }
  }
  // Catalogue de la base (géré dans l'admin) : il remplace le catalogue de départ dès qu'il arrive.
  var catalogue = fetch(SB + "/rest/v1/rpc/rt_boutique_catalogue", { method: "POST", headers: { apikey: CLE, "Content-Type": "application/json" }, body: "{}" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (l) { if (Array.isArray(l) && l.length) { appliquer(l); P = P.filter(ligneValide); garder(); if (dessine) dessinerGrille(); } })   // arrivé en retard : on redessine
    .catch(function () {});
  var dessine = false;
  function afficherVente() {
    dessinerGrille();
    // 26/12 (lot 2) : message de la boutique et pause « vacances » (réglages de l'admin), au-dessus des articles.
    var jour = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }), vac = V.vacances && jour >= V.vacances.du && jour <= V.vacances.au;
    var mot = !V.actif ? T.ferme : vac ? (V.vacances.message || T.E.VACANCES.replace("{d}", new Date(V.vacances.au + "T12:00:00").toLocaleDateString(EN ? "en-GB" : "fr-FR"))) : V.message || "";
    $("bq-etat").textContent = mot; $("bq-etat").hidden = !mot;
    majPanier();
  }
  Promise.race([Promise.all([vente, catalogue]), new Promise(function (ok) { setTimeout(ok, 3500); })]).then(function () {
    dessine = true; afficherVente();
    var s = retour === "merci" ? sessionRetour : sessionSuivi;
    if (s && /^cs_[A-Za-z0-9_]{2,200}$/.test(s)) ouvrirSuivi(s, 0);
    else if (q0.get("retractation") !== null) ouvrirRetractation();
    // Panier vide ici mais gardé par le serveur (autre appareil, relance par mail) : il revient d'abord, avec les seules lignes encore vendues.
    else if (panierMail) (P.length ? Promise.resolve(null) : monCompte()).then(function (j) {
      if (j && j.ok && Array.isArray(j.panier) && !P.length) { P = j.panier.map(function (l) { return { id: l.id, taille: l.taille, couleur: l.couleur, qte: Math.min(5, Math.max(1, Math.floor(Number(l.qte)) || 1)), design: l.design || null, coupe: l.coupe || "" }; }).filter(ligneValide); garder(); }
      ouvrirPanier();
    });
    else if (q0.get("service-client") !== null || q0.get("support") !== null) ouvrirSav(q0.get("motif"));
    else if (PAR_ID[q0.get("article") || idChemin] && PAR_ID[q0.get("article") || idChemin].drop > 0) ouvrirFiche(q0.get("article") || idChemin, q0.get("color"), q0.get("size"));   // pas en vente : masqué
  });
  vente.then(function () { if (!retour && !sessionSuivi) mesurer("visite"); });   // revenir de Stripe ou suivre sa commande n'est pas une visite de plus
  // Bouton du résumé produit écrit par le worker : ouvre la fiche sur place.
  document.querySelectorAll(".bq-ssr-choisir").forEach(function (b) {
    b.addEventListener("click", function (e) { if (!PAR_ID[b.dataset.id]) return; e.preventDefault(); ouvrirFiche(b.dataset.id); });
  });
  // Données structurées des produits : écrites par le worker dans chaque page produit (/boutique/<id>/), dans le HTML de départ
  // comme Google le demande (un balisage ajouté par JavaScript est lu moins souvent et moins sûrement pour Shopping).
})();
