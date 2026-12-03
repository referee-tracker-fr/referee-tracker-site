// Boutique Third Team : catalogue, fiche article, panier (dans ce navigateur) et commande.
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

  // cat : ext = Extérieur, sport = Sport, acc = Sacs & accessoires. drop : 1 = janvier 2027, 2 = plus tard, 0 = sur devis (pas encore en vente).
  // couleurs : coloris en vente, le premier est celui par défaut (ses images sont dans GAL, plus bas).
  // Tailles par produit (fiches fournisseur du catalogue v07 du 30/11/2026).
  var T_XS3 = ["XS", "S", "M", "L", "XL", "XXL", "3XL"], T_S3 = ["S", "M", "L", "XL", "XXL", "3XL"], T_SX = ["S", "M", "L", "XL", "XXL"];
  var A = [
    { id: "hoodie-arch", coupe: ["Coupe droite homme — du XS au 3XL", "Men's straight fit — XS to 3XL"], cat: "ext", prix: 4500, drop: 1, tailles: T_XS3, couleurs: ["navy", "noir", "gris"], compo: ["80 % coton peigné / 20 % polyester — molleton 280 g/m²", "80% combed cotton / 20% polyester — 280 g/m² fleece"], fr: ["Hoodie Arch", "Une signature RT discrète devant, l'arche Third Team dans le dos. Molleton gratté, capuche doublée."], en: ["Hoodie Arch", "A discreet RT up front, the Third Team arch on the back. Brushed fleece, lined hood."] },
    { id: "crewneck-varsity", coupe: ["Coupe droite unisexe", "Unisex straight fit"], cat: "ext", prix: 3500, drop: 2, tailles: T_XS3, couleurs: ["navy", "noir", "gris"], compo: ["85 % coton biologique / 15 % polyester recyclé — 280 g/m²", "85% organic cotton / 15% recycled polyester — 280 g/m²"], fr: ["Crewneck Varsity", "Signature RT devant, composition BEYOND THE CALL dans le dos. Le sweat de l'après-match."], en: ["Crewneck Varsity", "RT up front, BEYOND THE CALL type piece on the back. The after-game crewneck."] },
    { id: "tee-whistle", coupe: ["Coupe oversize unisexe, épaules tombantes", "Unisex oversize fit, dropped shoulders"], cat: "ext", prix: 3200, drop: 1, tailles: TEXTILE, couleurs: ["noir", "ivoire"], compo: ["100 % coton biologique — 220 g/m²", "100% organic cotton — 220 g/m²"], fr: ["Tee Whistle oversize", "Le sifflet devient un motif graphique au dos, RT au cœur. Coupe oversize à épaules tombantes."], en: ["Tee Whistle oversize", "The whistle becomes a graphic on the back, RT on the chest. Oversize drop-shoulder fit."] },
    { id: "jogger-travel", coupe: ["Coupe unisexe", "Unisex fit"], cat: "ext", prix: 3900, drop: 2, tailles: T_S3, couleurs: ["navy", "noir", "gris"], compo: ["Noir et navy : 85 % coton biologique en conversion / 15 % polyester recyclé — 280 g/m² ; gris chiné : 82 % coton bio / 13 % polyester recyclé / 5 % viscose", "Black and navy: 85% in-conversion organic cotton / 15% recycled polyester — 280 g/m²; heather grey: 82% organic cotton / 13% recycled polyester / 5% viscose"], fr: ["Jogger Travel", "La pièce de trajet, assortie aux sweats. Monogramme RT sur la cuisse gauche, bord-côte 2×2."], en: ["Jogger Travel", "The travel piece, matching the sweats. RT monogram on the left thigh, 2×2 rib cuffs."] },
    { id: "tee-everyday", coupe: ["Coupe droite tubulaire", "Straight tubular fit"], cat: "ext", prix: 2500, drop: 2, tailles: T_XS3, couleurs: ["navy", "noir", "blanc"], compo: ["100 % coton peigné biologique en conversion — 185 g/m²", "100% in-conversion organic combed cotton — 185 g/m²"], fr: ["Tee Everyday", "Une signature quotidienne, simple et facile à associer. Coupe droite tubulaire."], en: ["Tee Everyday", "An everyday signature, simple and easy to pair. Straight tubular fit."] },
    { id: "tee-long-sleeve", coupe: ["Modèle homme, col rond", "Men's model, crew neck"], cat: "sport", prix: 2800, drop: 2, tailles: T_SX, couleurs: ["navy", "blanc"], compo: ["100 % polyester — 140 g/m²", "100% polyester — 140 g/m²"], fr: ["Tee Long Sleeve", "RT au cœur devant, et 3 designs de dos au choix : Read the Game, Signature RT ou Third Team. Séchage rapide."], en: ["Tee Long Sleeve", "RT on the chest, and 3 back designs to choose from: Read the Game, Signature RT or Third Team. Quick-dry."] },
    { id: "polo-arrival", coupe: ["Coupe droite homme", "Men's straight fit"], cat: "ext", prix: 3200, drop: 2, tailles: T_S3, couleurs: ["navy", "blanc"], compo: ["100 % coton piqué — 180 g/m²", "100% piqué cotton — 180 g/m²"], fr: ["Polo Arrival", "Le logo complet de la marque pour arriver à la salle. Maille piquée, trois boutons ton sur ton."], en: ["Polo Arrival", "The full brand logo for arriving at the venue. Piqué knit, three tonal buttons."] },
    { id: "tee-session", coupe: ["Modèle homme, manches raglan", "Men's model, raglan sleeves"], cat: "sport", prix: 2200, drop: 1, tailles: T_XS3, couleurs: ["navy", "blanc"], compo: ["100 % polyester — 140 g/m²", "100% polyester — 140 g/m²"], fr: ["Tee Session", "STAY SHARP dans le dos, logo complet au cœur. Manches raglan, séchage rapide."], en: ["Tee Session", "STAY SHARP on the back, full logo on the chest. Raglan sleeves, quick-dry."] },
    { id: "debardeur-session", coupe: ["Modèle homme, col V", "Men's model, V-neck"], cat: "sport", prix: 1800, drop: 2, tailles: T_SX, couleurs: ["navy", "noir"], compo: ["100 % polyester birdseye — 180 g/m²", "100% birdseye polyester — 180 g/m²"], fr: ["Débardeur Game Ready", "Un emblème RT compact au cœur, rien d'autre. Col V, biais blancs contrastés."], en: ["Game Ready tank", "A compact RT emblem on the chest, nothing else. V-neck, contrast white binding."] },
    { id: "short-session", coupe: ["Coupe short de basket", "Basketball short fit"], cat: "sport", prix: 2000, drop: 2, tailles: T_SX, couleurs: ["navy", "noir"], compo: ["100 % polyester birdseye — 180 g/m²", "100% birdseye polyester — 180 g/m²"], fr: ["Short Training", "Un marquage compact sur la cuisse pour accompagner la séance. Maille microaérée, taille réglable."], en: ["Training shorts", "A compact mark on the thigh for the session. Micro-vented knit, adjustable waist."] },
    { id: "haut-warmup", coupe: ["Coupe ample unisexe", "Unisex relaxed fit"], cat: "sport", prix: 3900, drop: 2, tailles: T_SX, couleurs: ["noir"], compo: ["100 % polyester — polaire 330 g/m²", "100% polyester — 330 g/m² fleece"], fr: ["1/4 Zip Warm-up Top", "Le logo de la marque sur une base polaire épaisse. Col montant, deux poches doublées."], en: ["1/4 Zip Warm-up Top", "The brand logo on a thick fleece base. High collar, two lined pockets."] },
    { id: "pantalon-warmup", coupe: ["Coupe droite, bas resserrés", "Straight fit, tapered hems"], cat: "sport", prix: 4900, drop: 2, tailles: T_SX, couleurs: ["noir"], compo: ["94 % polyester / 6 % élasthanne — 310 g/m² (doublure des poches : 65 % polyester / 35 % viscose)", "94% polyester / 6% elastane — 310 g/m² (pocket lining: 65% polyester / 35% viscose)"], fr: ["Pantalon Warm-up", "RT près de la poche gauche, REFEREE TRACKER sur la cuisse droite. Poche arrière zippée."], en: ["Warm-up pants", "RT by the left pocket, REFEREE TRACKER on the right thigh. Zipped back pocket."] },
    { id: "veste-run-shell", coupe: ["Coupe ample unisexe", "Unisex relaxed fit"], cat: "sport", prix: 3500, drop: 2, tailles: T_S3, couleurs: ["noir"], compo: ["100 % polyester — 70 g/m²", "100% polyester — 70 g/m²"], fr: ["Veste Run Shell", "Signature complète devant, wordmark encadré dans le dos. Ultra-légère, repliable dans sa poche."], en: ["Run Shell jacket", "Full signature up front, framed wordmark on the back. Ultra-light, packs into its pocket."] },
    { id: "sac-matchday", cat: "acc", prix: 3200, drop: 2, tailles: null, couleurs: ["noir"], compo: ["100 % polyester 600D", "100% 600D polyester"], fr: ["Sac Matchday", "Le logo complet sur le panneau avant. 46 litres, poche chaussures et bandoulière rembourrée."], en: ["Matchday bag", "The full logo on the front panel. 46 litres, shoe pocket and padded strap."] },
    { id: "casquette-rt", cat: "acc", prix: 2200, drop: 1, tailles: null, couleurs: ["navy", "noir"], compo: ["60 % coton / 40 % polyester — 210 g/m²", "60% cotton / 40% polyester — 210 g/m²"], fr: ["Casquette RT Trucker", "Le symbole RT seul, sur une trucker six panneaux à filet. Avant rigidifié, réglage snapback."], en: ["RT Trucker cap", "The RT symbol alone on a six-panel mesh trucker. Structured front, snapback."] },
    { id: "serviette-courtside", cat: "acc", prix: 1500, drop: 2, tailles: null, couleurs: ["noir"], compo: ["85 % polyester / 15 % polyamide — microfibre 190 g/m²", "85% polyester / 15% polyamide — 190 g/m² microfibre"], fr: ["Serviette Bench", "Une signature large, centrée en bas. Microfibre légère à séchage rapide, 50 × 100 cm."], en: ["Bench towel", "A wide signature, centred low. Light quick-dry microfibre, 50 × 100 cm."] },
    { id: "sac-a-dos", cat: "acc", prix: 3500, drop: 2, tailles: null, couleurs: ["noir"], compo: ["100 % polyester (extérieur, doublure et mesh), enduction PU", "100% polyester (shell, lining and mesh), PU coating"], fr: ["Sac à dos Daily", "Un logo centré, sans slogan. 30 litres, compartiment chaussures et dos matelassé."], en: ["Daily backpack", "A centred logo, no slogan. 30 litres, shoe compartment and padded back."] },
    { id: "chaussettes-court", cat: "acc", prix: 900, drop: 0, tailles: null, couleurs: ["navy", "noir", "blanc"], compo: ["75 % coton / 16 % polyester / 7 % polyamide / 2 % élasthanne", "75% cotton / 16% polyester / 7% polyamide / 2% elastane"], fr: ["Chaussettes RT", "Deux chaussettes, un logo sur chaque face extérieure. Bouclette et pointe plate."], en: ["RT socks", "Two socks, one logo on each outer side. Terry sole, flat toe seam."] },
    { id: "gourde-rt", cat: "acc", prix: 1200, drop: 2, tailles: null, couleurs: ["noir"], compo: ["Corps en polyéthylène, bouchon en polypropylène — sans BPA", "Polyethylene body, polypropylene cap — BPA-free"], fr: ["Bidon Sport 750 ml", "Le symbole RT sur la zone lisse, à côté des empreintes de prise. Bouchon sport."], en: ["750 ml sports bottle", "The RT symbol on the smooth band, next to the finger grips. Sports cap."] },
    { id: "gourde-inox", cat: "acc", prix: 2600, drop: 2, tailles: null, couleurs: ["inox"], compo: ["Acier inoxydable — gravure laser, 510 ml", "Stainless steel — laser engraving, 510 ml"], fr: ["Gourde Inox Gravée", "Le logo gravé au laser dans l'inox, pas d'encre. 510 ml, la pièce signature de la collection."], en: ["Engraved steel bottle", "The logo laser-engraved into the steel, no ink. 510 ml, the collection's signature piece."] },
    // Équipement arbitre : produits de marque revendus. drop 0 = pas encore en vente. car = caractéristiques [libellé, valeur, label, value].
    // Cordons vendus seulement en pack (fiche du 29/11/2026). Sonik Blast : en attente du tarif revendeur.
    { id: "fox40-classic", cat: "equip", prix: 1290, drop: 1, tailles: null, couleurs: ["noir", "bleu", "rose"], marques: ["Fox 40"], surDemande: ["rose"],
      fr: ["Fox 40 Classic édition RT", "Le Fox 40 Classic est l'un des sifflets les plus utilisés par les arbitres. Sans bille, il ne se bloque pas, ne gèle pas et sonne net dès le premier souffle. Chaque exemplaire est un vrai Fox 40, avec le logo RT appliqué sur le flanc à ta commande. Livré sans cordon. Éditions solidaires : 1 € reversé par sifflet rose vendu en octobre 2027 (recherche contre le cancer du sein) et par sifflet bleu vendu en novembre 2027 (cancers masculins)."],
      en: ["Fox 40 Classic RT edition", "The Fox 40 Classic is one of the whistles referees use most. Pealess, it never jams, never freezes and sounds clean from the first breath. Each one is a genuine Fox 40, with the RT logo applied on the side when you order. Supplied without lanyard. Charity editions: €1 donated per pink whistle sold in October 2027 (breast cancer research) and per blue whistle sold in November 2027 (men's cancers)."],
      delai: ["Logo appliqué à ta commande : expédié sous 5 à 7 jours ouvrés.", "Logo applied when you order: shipped within 5 to 7 working days."],
      car: [["Type", "3 chambres, sans bille", "Type", "3 chambers, pealess"], ["Puissance", "115 dB", "Loudness", "115 dB"], ["Matière", "Plastique ABS", "Material", "ABS plastic"], ["Poids", "Environ 9 g", "Weight", "About 9 g"], ["Logo RT", "Sur un flanc, 16 mm de diamètre au plus. Le marquage Fox 40 reste intact.", "RT logo", "On one side, 16 mm across at most. The Fox 40 marking stays intact."], ["Cordon", "non fourni", "Lanyard", "not included"]] },
    { id: "dolfin-b", cat: "equip", prix: 1190, drop: 1, tailles: null, couleurs: ["noir", "grisclair"], marques: ["Molten"],
      fr: ["Molten Dolfin B", "Conçu pour le basket, le Dolfin B est très utilisé par les arbitres de championnat. Il donne un son sec et immédiat sur deux fréquences à la fois, qu'on entend même dans une salle pleine. Embout résistant à la morsure, cordon fourni. Fabriqué au Japon."],
      en: ["Molten Dolfin B", "Designed for basketball, the Dolfin B is a favourite of league referees. It gives a sharp, instant sound on two frequencies at once, heard even in a full gym. Bite-resistant mouthpiece, lanyard included. Made in Japan."],
      delai: ["Expédié sous 48 h s'il est en stock, sinon sous 1 à 2 semaines.", "Shipped within 48 hours if in stock, otherwise within 1 to 2 weeks."],
      car: [["Type", "Sans bille, son direct", "Type", "Pealess, direct sound"], ["Puissance", "Plus de 124 dB", "Loudness", "Over 124 dB"], ["Fréquences", "4,10 et 3,74 kHz", "Frequencies", "4.10 and 3.74 kHz"], ["Dimensions", "53 × 17,5 × 25,5 mm", "Size", "53 × 17.5 × 25.5 mm"], ["Poids", "8 g", "Weight", "8 g"], ["Cordon", "fourni", "Lanyard", "included"], ["Origine", "Japon", "Made in", "Japan"]] },
    { id: "sonik-blast", cat: "equip", prix: 1190, drop: 0, tailles: null, couleurs: ["noir"], marques: ["Fox 40"],
      fr: ["Fox 40 Sonik Blast CMG", "120 dB pour passer au-dessus du bruit des tribunes. L'embout souple CMG protège les dents et tient bien en bouche. Plus tu souffles fort, plus il sonne. Chambres auto-drainantes, aucune pièce mobile. Livré sans cordon."],
      en: ["Fox 40 Sonik Blast CMG", "120 dB to cut through crowd noise. The soft CMG mouth grip protects your teeth and sits well in the mouth. The harder you blow, the louder it gets. Self-draining chambers, no moving parts. Supplied without lanyard."],
      delai: ["Expédié sous 2 à 3 semaines.", "Shipped within 2 to 3 weeks."],
      car: [["Type", "Sans bille, embout souple CMG", "Type", "Pealess, soft CMG mouth grip"], ["Puissance", "Environ 120 dB", "Loudness", "About 120 dB"], ["Cordon", "non fourni", "Lanyard", "not included"]] },
    { id: "blazza", cat: "equip", prix: 4790, drop: 1, tailles: null, couleurs: ["noir"], marques: ["Molten"],
      fr: ["Molten Blazza", "Le sifflet haut de gamme de Molten pour le basket. Son embout en titane donne un son direct qui monte très vite. Deux fréquences, 113 dB, cordon fourni. Commandé pour toi chez le fournisseur."],
      en: ["Molten Blazza", "Molten's top-end basketball whistle. Its titanium mouthpiece gives a direct sound that rises very fast. Two frequencies, 113 dB, lanyard included. Ordered for you from the supplier."],
      delai: ["Sur commande uniquement : expédié sous 2 à 3 semaines.", "Made to order only: shipped within 2 to 3 weeks."],
      car: [["Type", "Sans bille, spécial basket", "Type", "Pealess, made for basketball"], ["Embout", "Titane", "Mouthpiece", "Titanium"], ["Puissance", "113 dB", "Loudness", "113 dB"], ["Fréquences", "3,74 et 4,10 kHz", "Frequencies", "3.74 and 4.10 kHz"], ["Cordon", "fourni", "Lanyard", "included"]] },
    { id: "pack-match", cat: "equip", prix: 1490, drop: 1, tailles: null, couleurs: ["noir", "grisclair"], marques: ["Molten", "Fox 40"], note: ["Photo du cordon à venir.", "Lanyard photo coming soon."],
      fr: ["Pack Match", "Le Dolfin B avec le cordon de sécurité Fox 40 Break-away : son fermoir s'ouvre si on tire dessus. Environ 48 cm, il se referme et se règle facilement. Le coloris du cordon dépend du stock."],
      en: ["Match pack", "The Dolfin B with the Fox 40 Break-away safety lanyard: its clasp opens if pulled. About 48 cm, easy to close and adjust. Lanyard colour depends on stock."],
      delai: ["Expédié sous 1 à 2 semaines.", "Shipped within 1 to 2 weeks."],
      car: [["Contenu", "Sifflet Molten Dolfin B (noir ou gris) et cordon tour de cou Fox 40 Break-away", "Contents", "Molten Dolfin B whistle (black or grey) and Fox 40 Break-away neck lanyard"], ["Cordon", "Environ 48 cm, fermoir de sécurité", "Lanyard", "About 48 cm, safety clasp"]] },
    { id: "pack-maillot", cat: "equip", prix: 1490, drop: 1, tailles: null, couleurs: ["noir", "grisclair"], marques: ["Molten", "Smitty"],
      fr: ["Pack Maillot", "Pour arbitrer en maillot col V : le mini cordon Smitty d'origine (23 cm, 2 clips métal) s'accroche à la boucle du maillot. Le sifflet reste à portée de main, sans rien autour du cou. Avec le Dolfin B."],
      en: ["Jersey pack", "For officiating in a V-neck jersey: the original Smitty mini lanyard (23 cm, 2 metal clips) clips to the jersey loop. The whistle stays at hand with nothing round your neck. With the Dolfin B."],
      delai: ["Expédié sous 2 à 3 semaines.", "Shipped within 2 to 3 weeks."],
      car: [["Contenu", "Sifflet Molten Dolfin B (noir ou gris) et mini cordon Smitty 9 pouces noir", "Contents", "Molten Dolfin B whistle (black or grey) and black Smitty 9-inch mini lanyard"], ["Cordon", "23 cm, 2 clips métal", "Lanyard", "23 cm, 2 metal clips"]] },
    { id: "pack-pts", cat: "equip", prix: 1690, drop: 1, tailles: null, couleurs: ["noir", "grisclair"], marques: ["Molten", "Fox 40"],
      fr: ["Pack PT System", "Pour les matchs où le chrono se déclenche au sifflet : le cordon Fox 40 P.T. System, avec son adaptateur micro, compatible Precision Timing System. Il fonctionne avec les sifflets sans bille Fox 40 et le Dolfin B, fourni ici."],
      en: ["PT System pack", "For games where the clock starts on the whistle: the Fox 40 P.T. System lanyard with its microphone adapter, compatible with Precision Timing System. It works with Fox 40 pealess whistles and the Dolfin B, included here."],
      delai: ["Expédié sous 2 à 3 semaines.", "Shipped within 2 to 3 weeks."],
      car: [["Contenu", "Sifflet Molten Dolfin B (noir ou gris) et cordon Fox 40 P.T. System noir", "Contents", "Molten Dolfin B whistle (black or grey) and black Fox 40 P.T. System lanyard"], ["Cordon", "91 cm, réglable, adaptateur micro, fermoir de sécurité", "Lanyard", "91 cm, adjustable, microphone adapter, safety clasp"]] }
  ];
  var PAR_ID = {}; A.forEach(function (a) { PAR_ID[a.id] = a; });
  // Désignation du produit en français (loi du 4 août 1994), affichée sous le nom. Composition des fibres : obligatoire avant l'achat
  // (règlement UE 1007/2011) ; à remplir avec la fiche du fournisseur une fois les vêtements vierges choisis.
  var TYPE = {
    "hoodie-arch": ["Sweat à capuche", "Hooded sweatshirt"], "crewneck-varsity": ["Sweat col rond", "Crew-neck sweatshirt"], "tee-whistle": ["T-shirt oversize", "Oversize T-shirt"],
    "jogger-travel": ["Pantalon de jogging", "Joggers"], "tee-everyday": ["T-shirt", "T-shirt"], "tee-long-sleeve": ["T-shirt manches longues", "Long-sleeve T-shirt"],
    "polo-arrival": ["Polo", "Polo shirt"], "tee-session": ["T-shirt de sport", "Training T-shirt"], "debardeur-session": ["Débardeur de sport", "Training tank top"],
    "short-session": ["Short de sport", "Training shorts"], "haut-warmup": ["Haut polaire ¼ zip", "¼ zip fleece top"], "pantalon-warmup": ["Pantalon de survêtement", "Track pants"],
    "veste-run-shell": ["Veste coupe-vent", "Windbreaker"], "sac-matchday": ["Sac de sport", "Sports bag"], "casquette-rt": ["Casquette trucker", "Trucker cap"],
    "serviette-courtside": ["Serviette microfibre", "Microfibre towel"], "sac-a-dos": ["Sac à dos", "Backpack"], "chaussettes-court": ["Chaussettes", "Socks"],
    "gourde-rt": ["Bidon de sport", "Sports bottle"], "gourde-inox": ["Gourde inox gravée", "Engraved steel bottle"],
    "fox40-classic": ["Sifflet", "Whistle"], "sonik-blast": ["Sifflet", "Whistle"], "dolfin-b": ["Sifflet", "Whistle"], "blazza": ["Sifflet", "Whistle"],
    "pack-match": ["Sifflet et cordon", "Whistle and lanyard"], "pack-maillot": ["Sifflet et mini cordon", "Whistle and mini lanyard"], "pack-pts": ["Sifflet et cordon P.T. System", "Whistle and P.T. System lanyard"] };
  function type(a) { return TYPE[a.id][EN ? 1 : 0]; }
  // Guide des tailles : mesures à plat du fournisseur, en cm, par famille. null = pas encore relevé (on ne les invente pas).
  // Guide des tailles : mesures à plat des fiches fournisseur (catalogue v07 du 30/11/2026), en cm.
  var MES = {
    "hoodie-arch": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"], ["Manche", "Sleeve"]], l: [[49, 69, 60.5], [52, 71, 61.5], [55, 73, 62.5], [58, 75, 63.5], [61, 77, 64.5], [64, 79, 65.5], [67, 81, 66.5]] },
    "crewneck-varsity": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"], ["Manche", "Sleeve"]], l: [[48, 66, 65], [51, 68, 66], [54, 70, 67], [57, 72, 68], [60, 74, 69], [63, 76, 70], [66, 78, 71]] },
    "tee-whistle": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"], ["Manche", "Sleeve"]], l: [[52, 69, 21.5], [55, 71, 22], [58, 73, 22.5], [61, 75, 23], [64, 77, 23.5], [67, 79, 24]] },
    "jogger-travel": { cols: [["Entrejambe", "Inseam"], ["Demi-taille", "Half waist"]], l: [[78, 38], [78, 40], [78, 42], [78, 44], [78, 47], [78, 50]] },
    "tee-everyday": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"], ["Manche", "Sleeve"]], l: [[47, 68, 16], [50, 70, 16.5], [53, 72, 17], [56, 74, 17.5], [59, 76, 18], [62, 78, 18.5], [65, 80, 19]] },
    "polo-arrival": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"], ["Manche", "Sleeve"]], l: [[50, 70, 22.75], [53, 72, 23.5], [56, 74, 24.25], [59, 76, 25], [62, 78, 25.75], [65, 80, 26.5]] },
    "tee-long-sleeve": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"], ["Manche", "Sleeve"]], l: [[49, 70, 63.25], [52, 72, 64.25], [55, 74, 65.25], [58, 76, 66.25], [61, 78, 67.25]] },
    "tee-session": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"], ["Manche raglan", "Raglan sleeve"]], l: [[46, 68.5, 32.75], [49, 70.5, 34.75], [52, 72.5, 36.75], [55, 74.5, 38.75], [58, 76.5, 40.75], [61, 78.5, 42.75], [64, 80.5, 44.75]] },
    "debardeur-session": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"]], l: [[51, 74.5], [54, 76.5], [57, 78.5], [60, 80.5], [63, 82.5]] },
    "short-session": { cols: [["Demi-taille", "Half waist"], ["Demi-bassin", "Half hip"], ["Longueur côté", "Side length"]], l: [[34, 50.5, 50], [36, 53.5, 50.75], [38, 56.5, 51.5], [41, 59.5, 52.25], [44, 62.5, 53]] },
    "haut-warmup": { cols: [["Demi-poitrine", "Half chest"], ["Longueur dos", "Back length"], ["Épaule + manche", "Shoulder + sleeve"]], l: [[56, 69, 76], [59, 70, 78], [63, 73, 81], [66, 76, 83], [70, 79, 85]] },
    "pantalon-warmup": { cols: [["Demi-taille", "Half waist"], ["Demi-bassin", "Half hip"], ["Longueur côté", "Side length"]], l: [[35, 48.75, 100.75], [37, 51.75, 102], [39, 54.75, 103.25], [42, 57.75, 104.5], [45, 60.75, 105.75]] },
    "veste-run-shell": { cols: [["Demi-poitrine", "Half chest"], ["Longueur", "Length"], ["Manche", "Sleeve"]], l: [[58, 77.5, 61.5], [61, 79.5, 63], [64, 81.5, 64.5], [67, 83.5, 66], [70, 85.5, 67.5], [73, 87.5, 69]] } };
  function guideTailles(a) {
    var g = MES[a.id], d = el("details", "bq-guide");
    d.append(el("summary", null, EN ? "Size guide" : "Guide des tailles"));
    var t = el("table"), th = el("tr"); th.append(el("th", null, EN ? "Size" : "Taille"));
    var cols = g ? g.cols : [[EN ? "Chest width" : "Largeur de poitrine"], [EN ? "Length" : "Longueur"]];
    cols.forEach(function (c) { th.append(el("th", null, (EN && c[1] ? c[1] : c[0]) + " (cm)")); }); t.append(th);
    a.tailles.forEach(function (taille, i) {
      var tr = el("tr"); tr.append(el("th", null, taille));
      cols.forEach(function (c, j) { tr.append(el("td", null, g && g.l[i] ? String(g.l[i][j]).replace(".", EN ? "." : ",") : "—")); }); t.append(tr);
    });
    d.append(t);
    d.append(el("p", null, EN ? "Product measured flat (supplier data); these are not body measurements. Compare with a garment you already wear. Between two sizes, take the larger one. Unisex and men's cuts: for a women's fit, take one size down from your usual men's size."
      : "Mesures du produit à plat (données fournisseur), pas des mensurations du corps. Compare avec un vêtement que tu portes déjà. Entre deux tailles, prends la plus grande. Coupes homme ou unisexes : pour un porté féminin ajusté, prends une taille en dessous de ta taille homme habituelle."));
    return d;
  }
  var TEXTILES = ["sac-matchday", "casquette-rt", "serviette-courtside", "sac-a-dos", "chaussettes-court", "gourde-rt", "gourde-inox"];
  var COUL = { bleu: ["#1F5FBF", "Bleu", "Blue"], rose: ["#F0507E", "Rose", "Pink"], grisclair: ["#BFC3C8", "Gris", "Grey"], navy: ["#0A1F44", "Marine", "Navy"], noir: ["#111111", "Noir", "Black"], blanc: ["#FFFFFF", "Blanc", "White"], ivoire: ["#F1E9DA", "Ivoire", "Ivory"],
    gris: ["#A4A7AB", "Gris chiné", "Heather grey"], graphite: ["#45484D", "Graphite", "Graphite"], inox: ["#C8CBD0", "Inox", "Steel"] };
  function coul(k) { return COUL[k][EN ? 2 : 1]; }
  // Galerie : pour chaque article et chaque coloris, les vues livrées (fichier img/boutique/{article}_{coloris}_{vue}.jpg, intitulé).
  var GAL = {"hoodie-arch":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"gris":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"crewneck-varsity":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"gris":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"tee-whistle":{"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"ivoire":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"jogger-travel":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"gris":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"tee-everyday":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]],"blanc":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"tee-long-sleeve":{"navy":[["face","Face"],["dos-motif-03","Dos motif 03"],["dos-motif-05","Dos motif 05"]],"blanc":[["face","Face"],["dos-motif-03","Dos motif 03"],["dos-motif-05","Dos motif 05"]]},"polo-arrival":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"blanc":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"tee-session":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"blanc":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"debardeur-session":{"navy":[["face","Face"],["profil","Profil"]],"noir":[["face","Face"],["profil","Profil"]]},"short-session":{"navy":[["face","Face"],["dos","Dos"],["profil","Profil"]],"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"haut-warmup":{"noir":[["face","Face"],["detail-logo","Détail du logo"],["detail-zip","Détail du zip"]]},"pantalon-warmup":{"noir":[["face","Face"],["detail-cuisse","Détail de la cuisse"],["dos","Dos"]]},"veste-run-shell":{"noir":[["face","Face"],["dos","Dos"],["profil","Profil"]]},"sac-matchday":{"noir":[["trois-quarts","Trois-quarts"],["detail-logo","Détail du logo"],["detail-rangement","Détail du rangement"]]},"sac-a-dos":{"noir":[["trois-quarts","Trois-quarts"],["detail-face","Détail de la face"],["detail-logo","Détail du logo"]]},"casquette-rt":{"navy":[["face","Face"],["trois-quarts","Trois-quarts"],["dos","Dos"]],"noir":[["face","Face"],["trois-quarts","Trois-quarts"],["dos","Dos"]]},"serviette-courtside":{"noir":[["face","Face"],["detail-logo","Détail du logo"],["dos","Dos"]]},"chaussettes-court":{"navy":[["paire","La paire"],["detail-logo","Détail du logo"],["profil","Profil"]],"noir":[["paire","La paire"],["detail-logo","Détail du logo"],["profil","Profil"]],"blanc":[["paire","La paire"],["detail-logo","Détail du logo"],["profil","Profil"]]},"gourde-rt":{"noir":[["face","Face"],["detail-logo","Détail du logo"],["detail-bouchon","Détail du bouchon"]]},"gourde-inox":{"inox":[["face","Face"],["trois-quarts","Trois-quarts"],["detail-gravure","Détail de la gravure"]]},"fox40-classic":{"noir":[["rt-trois-quarts","Trois-quarts, logo RT"],["rt-profil","Profil, logo RT"],["dessus","Dessus"]],"bleu":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"],["emballage","Emballage"]],"rose":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"],["emballage","Emballage"]]},"sonik-blast":{"noir":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"]],"bleu":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"]],"rose":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"]]},"dolfin-b":{"noir":[["profil","Profil"],["emballage","Emballage"]],"grisclair":[["trois-quarts","Trois-quarts"],["profil","Profil"],["emballage","Emballage"]]},"blazza":{"noir":[["trois-quarts","Trois-quarts"],["profil","Profil"],["dessus","Dessus"],["cordon","Avec son cordon"]]},"pack-match":{"noir":[["contenu","Le contenu du pack","pack-match_noir_contenu"],["profil","Profil","dolfin-b_noir_profil"],["emballage","Emballage","dolfin-b_noir_emballage"]],"grisclair":[["trois-quarts","Trois-quarts","dolfin-b_grisclair_trois-quarts"],["profil","Profil","dolfin-b_grisclair_profil"]]},"pack-maillot":{"noir":[["contenu","Le contenu du pack","pack-maillot_noir_contenu"],["profil","Profil","dolfin-b_noir_profil"],["cordon","Cordon","mini-cordon_noir_ensemble"],["col","Attache au col","mini-cordon_noir_col"],["sifflet","Attache au sifflet","mini-cordon_noir_sifflet"],["emballage","Emballage","dolfin-b_noir_emballage"]],"grisclair":[["trois-quarts","Trois-quarts","dolfin-b_grisclair_trois-quarts"],["cordon","Cordon","mini-cordon_noir_ensemble"],["col","Attache au col","mini-cordon_noir_col"],["sifflet","Attache au sifflet","mini-cordon_noir_sifflet"],["profil","Profil","dolfin-b_grisclair_profil"]]},"pack-pts":{"noir":[["contenu","Le contenu du pack","pack-pts_noir_contenu"],["profil","Profil","dolfin-b_noir_profil"],["cordon","Cordon","cordon-breakaway_noir_ensemble"],["monte","Monté sur un sifflet","cordon-breakaway_noir_monte"],["emballage","Emballage","dolfin-b_noir_emballage"]],"grisclair":[["trois-quarts","Trois-quarts","dolfin-b_grisclair_trois-quarts"],["cordon","Cordon","cordon-breakaway_noir_ensemble"],["monte","Monté sur un sifflet","cordon-breakaway_noir_monte"],["profil","Profil","dolfin-b_grisclair_profil"]]}};
  var VUE_EN = { "Face": "Front", "Dos": "Back", "Trois-quarts": "Three-quarter", "Porté": "Worn", "Porté de dos": "Worn, back", "Détail du marquage": "Print detail",
    "Pliée de face": "Folded", "Déployée": "Unfolded", "Détail de la bande": "Band detail", "Paire de face": "Pair, front", "Arrière et talons": "Back and heels",
    "Détail de la tige": "Leg detail", "Portées aux chevilles": "Worn", "Bouchon ouvert": "Cap open", "Profil": "Side", "Dessus": "Top", "Emballage": "Packaging", "Avec son cordon": "With its lanyard", "Cordon": "Lanyard", "Détail du logo": "Logo detail",
    "Ensemble": "Full view", "Monté sur un sifflet": "Fitted on a whistle", "Attache au col": "Collar clip", "Attache au sifflet": "Whistle clip", "Trois-quarts, logo RT": "Three-quarter, RT logo", "Le contenu du pack": "What is in the pack", "Profil, logo RT": "Side, RT logo",
    "Dos motif 03": "Back, print 03", "Dos motif 05": "Back, print 05", "Détail du zip": "Zip detail", "Détail de la cuisse": "Thigh detail", "Détail du rangement": "Storage detail", "Détail de la face": "Front detail", "La paire": "The pair", "Portées": "Worn", "Portée": "Worn", "Détail du bouchon": "Cap detail", "Détail de la gravure": "Engraving detail",
    "Détail du transfert": "Transfer detail", "Détail de la maille": "Knit detail", "Porté — face": "Worn — front", "Porté — dos": "Worn — back", "Porté — trois-quarts dos": "Worn — back three-quarter" };
  // Variations : 2 designs au choix par pièce (ZIP du 02/12), Long Sleeve en 3 designs (PDF). Images dans img/boutique/v/.
  var VSRC = "/img/boutique/v/";
  var VDESIGNS = {"debardeur-session":{"A":"Make the Call","B":"Third Team / Signals"},"crewneck-varsity":{"A":"Wave","B":"Signals / Third Team"},"hoodie-arch":{"A":"Wave","B":"Third Team / Courtside Film"},"tee-whistle":{"A":"Third Team / Courtside Film","B":"Make the Call"},"tee-everyday":{"A":"Wave","B":"Signals"},"short-session":{"A":"Third Team","B":"Signals"},"polo-arrival":{"A":"Third Team","B":"Signature RT"},"veste-run-shell":{"A":"Third Team","B":"Signals"},"serviette-courtside":{"A":"Wave","B":"Signals"},"haut-warmup":{"A":"Third Team","B":"Signals"},"tee-session":{"A":"Read the Play","B":"Third Team / Signals"},"pantalon-warmup":{"A":"Third Team","B":"Make the Call"},"jogger-travel":{"A":"Third Team","B":"Signals"},"chaussettes-court":{"A":"RT essentiel","B":"RT / Third Team"}};
  var VGAL = {"debardeur-session":{"navy":{"A":[["debardeur-game-ready_navy_A_face.jpg","Face"],["debardeur-game-ready_navy_A_dos.jpg","Dos"],["debardeur-game-ready_navy_A_profil.jpg","Profil"],["debardeur-game-ready_navy_A_detail.jpg","Détail du transfert"],["debardeur-game-ready_navy_A_porte-face.jpg","Porté — face"],["debardeur-game-ready_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["debardeur-game-ready_navy_B_face.jpg","Face"],["debardeur-game-ready_navy_B_dos.jpg","Dos"],["debardeur-game-ready_navy_B_profil.jpg","Profil"],["debardeur-game-ready_navy_B_detail.jpg","Détail du transfert"],["debardeur-game-ready_navy_B_porte-face.jpg","Porté — face"],["debardeur-game-ready_navy_B_porte-dos.jpg","Porté — dos"]]},"noir":{"A":[["debardeur-game-ready_noir_A_face.jpg","Face"],["debardeur-game-ready_noir_A_dos.jpg","Dos"],["debardeur-game-ready_noir_A_profil.jpg","Profil"],["debardeur-game-ready_noir_A_detail.jpg","Détail du transfert"],["debardeur-game-ready_noir_A_porte-face.jpg","Porté — face"],["debardeur-game-ready_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["debardeur-game-ready_noir_B_face.jpg","Face"],["debardeur-game-ready_noir_B_dos.jpg","Dos"],["debardeur-game-ready_noir_B_profil.jpg","Profil"],["debardeur-game-ready_noir_B_detail.jpg","Détail du transfert"],["debardeur-game-ready_noir_B_porte-face.jpg","Porté — face"],["debardeur-game-ready_noir_B_porte-dos.jpg","Porté — dos"]]}},"crewneck-varsity":{"navy":{"A":[["crewneck-varsity_navy_A_face.jpg","Face"],["crewneck-varsity_navy_A_dos.jpg","Dos"],["crewneck-varsity_navy_A_profil.jpg","Profil"],["crewneck-varsity_navy_A_detail.jpg","Détail du transfert"],["crewneck-varsity_navy_A_porte-face.jpg","Porté — face"],["crewneck-varsity_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["crewneck-varsity_navy_B_face.jpg","Face"],["crewneck-varsity_navy_B_dos.jpg","Dos"],["crewneck-varsity_navy_B_profil.jpg","Profil"],["crewneck-varsity_navy_B_detail.jpg","Détail du transfert"],["crewneck-varsity_navy_B_porte-face.jpg","Porté — face"],["crewneck-varsity_navy_B_porte-dos.jpg","Porté — dos"]]},"noir":{"A":[["crewneck-varsity_noir_A_face.jpg","Face"],["crewneck-varsity_noir_A_dos.jpg","Dos"],["crewneck-varsity_noir_A_profil.jpg","Profil"],["crewneck-varsity_noir_A_detail.jpg","Détail du transfert"],["crewneck-varsity_noir_A_porte-face.jpg","Porté — face"],["crewneck-varsity_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["crewneck-varsity_noir_B_face.jpg","Face"],["crewneck-varsity_noir_B_dos.jpg","Dos"],["crewneck-varsity_noir_B_profil.jpg","Profil"],["crewneck-varsity_noir_B_detail.jpg","Détail du transfert"],["crewneck-varsity_noir_B_porte-face.jpg","Porté — face"],["crewneck-varsity_noir_B_porte-dos.jpg","Porté — dos"]]},"gris":{"A":[["crewneck-varsity_gris-chine_A_face.jpg","Face"],["crewneck-varsity_gris-chine_A_dos.jpg","Dos"],["crewneck-varsity_gris-chine_A_profil.jpg","Profil"],["crewneck-varsity_gris-chine_A_detail.jpg","Détail du transfert"],["crewneck-varsity_gris-chine_A_porte-face.jpg","Porté — face"],["crewneck-varsity_gris-chine_A_porte-dos.jpg","Porté — dos"]],"B":[["crewneck-varsity_gris-chine_B_face.jpg","Face"],["crewneck-varsity_gris-chine_B_dos.jpg","Dos"],["crewneck-varsity_gris-chine_B_profil.jpg","Profil"],["crewneck-varsity_gris-chine_B_detail.jpg","Détail du transfert"],["crewneck-varsity_gris-chine_B_porte-face.jpg","Porté — face"],["crewneck-varsity_gris-chine_B_porte-dos.jpg","Porté — dos"]]}},"hoodie-arch":{"navy":{"A":[["hoodie-arch_navy_A_face.jpg","Face"],["hoodie-arch_navy_A_dos.jpg","Dos"],["hoodie-arch_navy_A_profil.jpg","Profil"],["hoodie-arch_navy_A_detail.jpg","Détail du transfert"],["hoodie-arch_navy_A_porte-face.jpg","Porté — face"],["hoodie-arch_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["hoodie-arch_navy_B_face.jpg","Face"],["hoodie-arch_navy_B_dos.jpg","Dos"],["hoodie-arch_navy_B_profil.jpg","Profil"],["hoodie-arch_navy_B_detail.jpg","Détail du transfert"],["hoodie-arch_navy_B_porte-face.jpg","Porté — face"],["hoodie-arch_navy_B_porte-dos.jpg","Porté — dos"]]},"noir":{"A":[["hoodie-arch_noir_A_face.jpg","Face"],["hoodie-arch_noir_A_dos.jpg","Dos"],["hoodie-arch_noir_A_profil.jpg","Profil"],["hoodie-arch_noir_A_detail.jpg","Détail du transfert"],["hoodie-arch_noir_A_porte-face.jpg","Porté — face"],["hoodie-arch_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["hoodie-arch_noir_B_face.jpg","Face"],["hoodie-arch_noir_B_dos.jpg","Dos"],["hoodie-arch_noir_B_profil.jpg","Profil"],["hoodie-arch_noir_B_detail.jpg","Détail du transfert"],["hoodie-arch_noir_B_porte-face.jpg","Porté — face"],["hoodie-arch_noir_B_porte-dos.jpg","Porté — dos"]]},"gris":{"A":[["hoodie-arch_gris-chine_A_face.jpg","Face"],["hoodie-arch_gris-chine_A_dos.jpg","Dos"],["hoodie-arch_gris-chine_A_profil.jpg","Profil"],["hoodie-arch_gris-chine_A_detail.jpg","Détail du transfert"],["hoodie-arch_gris-chine_A_porte-face.jpg","Porté — face"],["hoodie-arch_gris-chine_A_porte-dos.jpg","Porté — dos"]],"B":[["hoodie-arch_gris-chine_B_face.jpg","Face"],["hoodie-arch_gris-chine_B_dos.jpg","Dos"],["hoodie-arch_gris-chine_B_profil.jpg","Profil"],["hoodie-arch_gris-chine_B_detail.jpg","Détail du transfert"],["hoodie-arch_gris-chine_B_porte-face.jpg","Porté — face"],["hoodie-arch_gris-chine_B_porte-dos.jpg","Porté — dos"]]}},"tee-whistle":{"noir":{"A":[["tee-whistle-oversize_noir_A_face.jpg","Face"],["tee-whistle-oversize_noir_A_dos.jpg","Dos"],["tee-whistle-oversize_noir_A_profil.jpg","Profil"],["tee-whistle-oversize_noir_A_detail.jpg","Détail du transfert"],["tee-whistle-oversize_noir_A_porte-face.jpg","Porté — face"],["tee-whistle-oversize_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-whistle-oversize_noir_B_face.jpg","Face"],["tee-whistle-oversize_noir_B_dos.jpg","Dos"],["tee-whistle-oversize_noir_B_profil.jpg","Profil"],["tee-whistle-oversize_noir_B_detail.jpg","Détail du transfert"],["tee-whistle-oversize_noir_B_porte-face.jpg","Porté — face"],["tee-whistle-oversize_noir_B_porte-dos.jpg","Porté — dos"]]},"ivoire":{"A":[["tee-whistle-oversize_ivoire_A_face.jpg","Face"],["tee-whistle-oversize_ivoire_A_dos.jpg","Dos"],["tee-whistle-oversize_ivoire_A_profil.jpg","Profil"],["tee-whistle-oversize_ivoire_A_detail.jpg","Détail du transfert"],["tee-whistle-oversize_ivoire_A_porte-face.jpg","Porté — face"],["tee-whistle-oversize_ivoire_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-whistle-oversize_ivoire_B_face.jpg","Face"],["tee-whistle-oversize_ivoire_B_dos.jpg","Dos"],["tee-whistle-oversize_ivoire_B_profil.jpg","Profil"],["tee-whistle-oversize_ivoire_B_detail.jpg","Détail du transfert"],["tee-whistle-oversize_ivoire_B_porte-face.jpg","Porté — face"],["tee-whistle-oversize_ivoire_B_porte-dos.jpg","Porté — dos"]]}},"tee-everyday":{"navy":{"A":[["tee-everyday_navy_A_face.jpg","Face"],["tee-everyday_navy_A_dos.jpg","Dos"],["tee-everyday_navy_A_profil.jpg","Profil"],["tee-everyday_navy_A_detail.jpg","Détail du transfert"],["tee-everyday_navy_A_porte-face.jpg","Porté — face"],["tee-everyday_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-everyday_navy_B_face.jpg","Face"],["tee-everyday_navy_B_dos.jpg","Dos"],["tee-everyday_navy_B_profil.jpg","Profil"],["tee-everyday_navy_B_detail.jpg","Détail du transfert"],["tee-everyday_navy_B_porte-face.jpg","Porté — face"],["tee-everyday_navy_B_porte-dos.jpg","Porté — dos"]]},"noir":{"A":[["tee-everyday_noir_A_face.jpg","Face"],["tee-everyday_noir_A_dos.jpg","Dos"],["tee-everyday_noir_A_profil.jpg","Profil"],["tee-everyday_noir_A_detail.jpg","Détail du transfert"],["tee-everyday_noir_A_porte-face.jpg","Porté — face"],["tee-everyday_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-everyday_noir_B_face.jpg","Face"],["tee-everyday_noir_B_dos.jpg","Dos"],["tee-everyday_noir_B_profil.jpg","Profil"],["tee-everyday_noir_B_detail.jpg","Détail du transfert"],["tee-everyday_noir_B_porte-face.jpg","Porté — face"],["tee-everyday_noir_B_porte-dos.jpg","Porté — dos"]]},"blanc":{"A":[["tee-everyday_blanc_A_face.jpg","Face"],["tee-everyday_blanc_A_dos.jpg","Dos"],["tee-everyday_blanc_A_profil.jpg","Profil"],["tee-everyday_blanc_A_detail.jpg","Détail du transfert"],["tee-everyday_blanc_A_porte-face.jpg","Porté — face"],["tee-everyday_blanc_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-everyday_blanc_B_face.jpg","Face"],["tee-everyday_blanc_B_dos.jpg","Dos"],["tee-everyday_blanc_B_profil.jpg","Profil"],["tee-everyday_blanc_B_detail.jpg","Détail du transfert"],["tee-everyday_blanc_B_porte-face.jpg","Porté — face"],["tee-everyday_blanc_B_porte-dos.jpg","Porté — dos"]]}},"short-session":{"navy":{"A":[["short-training_navy_A_face.jpg","Face"],["short-training_navy_A_dos.jpg","Dos"],["short-training_navy_A_profil.jpg","Profil"],["short-training_navy_A_detail.jpg","Détail du transfert"],["short-training_navy_A_porte-face.jpg","Porté — face"],["short-training_navy_A_porte-trois-quarts-droit.jpg","Porté — trois-quarts droit"]],"B":[["short-training_navy_B_face.jpg","Face"],["short-training_navy_B_dos.jpg","Dos"],["short-training_navy_B_profil.jpg","Profil"],["short-training_navy_B_detail.jpg","Détail du transfert"],["short-training_navy_B_porte-face.jpg","Porté — face"],["short-training_navy_B_porte-trois-quarts-droit.jpg","Porté — trois-quarts droit"]]},"noir":{"A":[["short-training_noir_A_face.jpg","Face"],["short-training_noir_A_dos.jpg","Dos"],["short-training_noir_A_profil.jpg","Profil"],["short-training_noir_A_detail.jpg","Détail du transfert"],["short-training_noir_A_porte-face.jpg","Porté — face"],["short-training_noir_A_porte-trois-quarts-droit.jpg","Porté — trois-quarts droit"]],"B":[["short-training_noir_B_face.jpg","Face"],["short-training_noir_B_dos.jpg","Dos"],["short-training_noir_B_profil.jpg","Profil"],["short-training_noir_B_detail.jpg","Détail du transfert"],["short-training_noir_B_porte-face.jpg","Porté — face"],["short-training_noir_B_porte-trois-quarts-droit.jpg","Porté — trois-quarts droit"]]}},"polo-arrival":{"navy":{"A":[["polo-arrival_navy_A_face.jpg","Face"],["polo-arrival_navy_A_dos.jpg","Dos"],["polo-arrival_navy_A_profil.jpg","Profil"],["polo-arrival_navy_A_detail.jpg","Détail du transfert"],["polo-arrival_navy_A_porte-face.jpg","Porté — face"],["polo-arrival_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["polo-arrival_navy_B_face.jpg","Face"],["polo-arrival_navy_B_dos.jpg","Dos"],["polo-arrival_navy_B_profil.jpg","Profil"],["polo-arrival_navy_B_detail.jpg","Détail du transfert"],["polo-arrival_navy_B_porte-face.jpg","Porté — face"],["polo-arrival_navy_B_porte-dos.jpg","Porté — dos"]]},"blanc":{"A":[["polo-arrival_blanc_A_face.jpg","Face"],["polo-arrival_blanc_A_dos.jpg","Dos"],["polo-arrival_blanc_A_profil.jpg","Profil"],["polo-arrival_blanc_A_detail.jpg","Détail du transfert"],["polo-arrival_blanc_A_porte-face.jpg","Porté — face"],["polo-arrival_blanc_A_porte-dos.jpg","Porté — dos"]],"B":[["polo-arrival_blanc_B_face.jpg","Face"],["polo-arrival_blanc_B_dos.jpg","Dos"],["polo-arrival_blanc_B_profil.jpg","Profil"],["polo-arrival_blanc_B_detail.jpg","Détail du transfert"],["polo-arrival_blanc_B_porte-face.jpg","Porté — face"],["polo-arrival_blanc_B_porte-dos.jpg","Porté — dos"]]}},"veste-run-shell":{"noir":{"A":[["veste-run-shell_noir_A_face.jpg","Face"],["veste-run-shell_noir_A_dos.jpg","Dos"],["veste-run-shell_noir_A_profil.jpg","Profil"],["veste-run-shell_noir_A_detail.jpg","Détail du transfert"],["veste-run-shell_noir_A_porte-face.jpg","Porté — face"],["veste-run-shell_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["veste-run-shell_noir_B_face.jpg","Face"],["veste-run-shell_noir_B_dos.jpg","Dos"],["veste-run-shell_noir_B_profil.jpg","Profil"],["veste-run-shell_noir_B_detail.jpg","Détail du transfert"],["veste-run-shell_noir_B_porte-face.jpg","Porté — face"],["veste-run-shell_noir_B_porte-dos.jpg","Porté — dos"]]}},"serviette-courtside":{"noir":{"A":[["serviette-bench_noir_A_face.jpg","Face"],["serviette-bench_noir_A_dos.jpg","Dos"],["serviette-bench_noir_A_detail-logo.jpg","Détail du logo"],["serviette-bench_noir_A_detail-matiere.jpg","Détail microfibre"],["serviette-bench_noir_A_porte-face.jpg","Porté — face"],["serviette-bench_noir_A_porte-trois-quarts.jpg","Porté — trois-quarts"]],"B":[["serviette-bench_noir_B_face.jpg","Face"],["serviette-bench_noir_B_dos.jpg","Dos"],["serviette-bench_noir_B_detail-logo.jpg","Détail du logo"],["serviette-bench_noir_B_detail-matiere.jpg","Détail microfibre"],["serviette-bench_noir_B_porte-face.jpg","Porté — face"],["serviette-bench_noir_B_porte-trois-quarts.jpg","Porté — trois-quarts"]]}},"haut-warmup":{"noir":{"A":[["warm-up-top_noir_A_face.jpg","Face"],["warm-up-top_noir_A_detail-logo.jpg","Détail du logo"],["warm-up-top_noir_A_detail-zip.jpg","Détail col et zip"],["warm-up-top_noir_A_detail-matiere.jpg","Détail polaire"],["warm-up-top_noir_A_porte-face.jpg","Porté — face"],["warm-up-top_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["warm-up-top_noir_B_face.jpg","Face"],["warm-up-top_noir_B_detail-logo.jpg","Détail du logo"],["warm-up-top_noir_B_detail-zip.jpg","Détail col et zip"],["warm-up-top_noir_B_detail-matiere.jpg","Détail polaire"],["warm-up-top_noir_B_porte-face.jpg","Porté — face"],["warm-up-top_noir_B_porte-dos.jpg","Porté — dos"]]}},"tee-session":{"navy":{"A":[["tee-session_navy_A_face.jpg","Face"],["tee-session_navy_A_dos.jpg","Dos"],["tee-session_navy_A_profil.jpg","Profil"],["tee-session_navy_A_detail.jpg","Détail du transfert"],["tee-session_navy_A_porte-face.jpg","Porté — face"],["tee-session_navy_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-session_navy_B_face.jpg","Face"],["tee-session_navy_B_dos.jpg","Dos"],["tee-session_navy_B_profil.jpg","Profil"],["tee-session_navy_B_detail.jpg","Détail du transfert"],["tee-session_navy_B_porte-face.jpg","Porté — face"],["tee-session_navy_B_porte-dos.jpg","Porté — dos"]]},"blanc":{"A":[["tee-session_blanc_A_face.jpg","Face"],["tee-session_blanc_A_dos.jpg","Dos"],["tee-session_blanc_A_profil.jpg","Profil"],["tee-session_blanc_A_detail.jpg","Détail du transfert"],["tee-session_blanc_A_porte-face.jpg","Porté — face"],["tee-session_blanc_A_porte-dos.jpg","Porté — dos"]],"B":[["tee-session_blanc_B_face.jpg","Face"],["tee-session_blanc_B_dos.jpg","Dos"],["tee-session_blanc_B_profil.jpg","Profil"],["tee-session_blanc_B_detail.jpg","Détail du transfert"],["tee-session_blanc_B_porte-face.jpg","Porté — face"],["tee-session_blanc_B_porte-dos.jpg","Porté — dos"]]}},"pantalon-warmup":{"noir":{"A":[["pantalon-warm-up_noir_A_face.jpg","Face"],["pantalon-warm-up_noir_A_dos.jpg","Dos"],["pantalon-warm-up_noir_A_profil.jpg","Profil"],["pantalon-warm-up_noir_A_detail.jpg","Détail du transfert"],["pantalon-warm-up_noir_A_porte-face.jpg","Porté — face"],["pantalon-warm-up_noir_A_porte-dos.jpg","Porté — dos"]],"B":[["pantalon-warm-up_noir_B_face.jpg","Face"],["pantalon-warm-up_noir_B_dos.jpg","Dos"],["pantalon-warm-up_noir_B_profil.jpg","Profil"],["pantalon-warm-up_noir_B_detail.jpg","Détail du transfert"],["pantalon-warm-up_noir_B_porte-face.jpg","Porté — face"],["pantalon-warm-up_noir_B_porte-dos.jpg","Porté — dos"]]}},"jogger-travel":{"navy":{"A":[["jogger-travel_navy_A_face.jpg","Face"],["jogger-travel_navy_A_dos.jpg","Dos"],["jogger-travel_navy_A_profil.jpg","Profil"],["jogger-travel_navy_A_detail.jpg","Détail du transfert"],["jogger-travel_navy_A_porte-face.jpg","Porté — face"],["jogger-travel_navy_A_porte-profil-droit.jpg","Porté — profil droit"]],"B":[["jogger-travel_navy_B_face.jpg","Face"],["jogger-travel_navy_B_dos.jpg","Dos"],["jogger-travel_navy_B_profil.jpg","Profil"],["jogger-travel_navy_B_detail.jpg","Détail du transfert"],["jogger-travel_navy_B_porte-face.jpg","Porté — face"],["jogger-travel_navy_B_porte-profil-droit.jpg","Porté — profil droit"]]},"noir":{"A":[["jogger-travel_noir_A_face.jpg","Face"],["jogger-travel_noir_A_dos.jpg","Dos"],["jogger-travel_noir_A_profil.jpg","Profil"],["jogger-travel_noir_A_detail.jpg","Détail du transfert"],["jogger-travel_noir_A_porte-face.jpg","Porté — face"],["jogger-travel_noir_A_porte-profil-droit.jpg","Porté — profil droit"]],"B":[["jogger-travel_noir_B_face.jpg","Face"],["jogger-travel_noir_B_dos.jpg","Dos"],["jogger-travel_noir_B_profil.jpg","Profil"],["jogger-travel_noir_B_detail.jpg","Détail du transfert"],["jogger-travel_noir_B_porte-face.jpg","Porté — face"],["jogger-travel_noir_B_porte-profil-droit.jpg","Porté — profil droit"]]},"gris":{"A":[["jogger-travel_gris-chine_A_face.jpg","Face"],["jogger-travel_gris-chine_A_dos.jpg","Dos"],["jogger-travel_gris-chine_A_profil.jpg","Profil"],["jogger-travel_gris-chine_A_detail.jpg","Détail du transfert"],["jogger-travel_gris-chine_A_porte-face.jpg","Porté — face"],["jogger-travel_gris-chine_A_porte-profil-droit.jpg","Porté — profil droit"]],"B":[["jogger-travel_gris-chine_B_face.jpg","Face"],["jogger-travel_gris-chine_B_dos.jpg","Dos"],["jogger-travel_gris-chine_B_profil.jpg","Profil"],["jogger-travel_gris-chine_B_detail.jpg","Détail du transfert"],["jogger-travel_gris-chine_B_porte-face.jpg","Porté — face"],["jogger-travel_gris-chine_B_porte-profil-droit.jpg","Porté — profil droit"]]}},"chaussettes-court":{"navy":{"A":[["chaussettes-rt_navy_A_profil.jpg","Profil"],["chaussettes-rt_navy_A_paire.jpg","La paire"],["chaussettes-rt_navy_A_detail-logo.jpg","Détail du logo"],["chaussettes-rt_navy_A_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_navy_A_porte-face.jpg","Porté — face"],["chaussettes-rt_navy_A_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]],"B":[["chaussettes-rt_navy_B_profil.jpg","Profil"],["chaussettes-rt_navy_B_paire.jpg","La paire"],["chaussettes-rt_navy_B_detail-logo.jpg","Détail du logo"],["chaussettes-rt_navy_B_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_navy_B_porte-face.jpg","Porté — face"],["chaussettes-rt_navy_B_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]]},"noir":{"A":[["chaussettes-rt_noir_A_profil.jpg","Profil"],["chaussettes-rt_noir_A_paire.jpg","La paire"],["chaussettes-rt_noir_A_detail-logo.jpg","Détail du logo"],["chaussettes-rt_noir_A_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_noir_A_porte-face.jpg","Porté — face"],["chaussettes-rt_noir_A_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]],"B":[["chaussettes-rt_noir_B_profil.jpg","Profil"],["chaussettes-rt_noir_B_paire.jpg","La paire"],["chaussettes-rt_noir_B_detail-logo.jpg","Détail du logo"],["chaussettes-rt_noir_B_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_noir_B_porte-face.jpg","Porté — face"],["chaussettes-rt_noir_B_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]]},"blanc":{"A":[["chaussettes-rt_blanc_A_profil.jpg","Profil"],["chaussettes-rt_blanc_A_paire.jpg","La paire"],["chaussettes-rt_blanc_A_detail-logo.jpg","Détail du logo"],["chaussettes-rt_blanc_A_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_blanc_A_porte-face.jpg","Porté — face"],["chaussettes-rt_blanc_A_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]],"B":[["chaussettes-rt_blanc_B_profil.jpg","Profil"],["chaussettes-rt_blanc_B_paire.jpg","La paire"],["chaussettes-rt_blanc_B_detail-logo.jpg","Détail du logo"],["chaussettes-rt_blanc_B_detail-maille.jpg","Détail de la maille"],["chaussettes-rt_blanc_B_porte-face.jpg","Porté — face"],["chaussettes-rt_blanc_B_porte-trois-quarts-dos.jpg","Porté — trois-quarts dos"]]}}};

  // Long Sleeve : 3 designs de dos au choix (PDF du 02/12), l'avant RT reste le même.
  VDESIGNS["tee-long-sleeve"] = { "D01": "Read the Game", "D02": "Signature RT", "D03": "Third Team" };
  VGAL["tee-long-sleeve"] = { "navy": {
      "D01": [["tee-long-sleeve_navy_D01_face.jpg", "Face"], ["tee-long-sleeve_navy_D01_dos.jpg", "Dos"]],
      "D02": [["tee-long-sleeve_navy_D02_face.jpg", "Face"], ["tee-long-sleeve_navy_D02_dos.jpg", "Dos"]],
      "D03": [["tee-long-sleeve_navy_D03_face.jpg", "Face"], ["tee-long-sleeve_navy_D03_dos.jpg", "Dos"]] },
    "blanc": {
      "D01": [["tee-long-sleeve_blanc_D01_face.jpg", "Face"], ["tee-long-sleeve_blanc_D01_dos.jpg", "Dos"]],
      "D02": [["tee-long-sleeve_blanc_D02_face.jpg", "Face"], ["tee-long-sleeve_blanc_D02_dos.jpg", "Dos"]],
      "D03": [["tee-long-sleeve_blanc_D03_face.jpg", "Face"], ["tee-long-sleeve_blanc_D03_dos.jpg", "Dos"]] } };
  function vues(a, c, d) {
    var vg = VGAL[a.id];
    if (vg) {   // produit à designs : galerie par coloris et par design
      var k2 = vg[c] ? c : a.couleurs[0], cles = Object.keys(vg[k2]), dd = vg[k2][d] ? d : cles[0];
      return vg[k2][dd].map(function (v) { return { src: VSRC + v[0], t: EN ? (VUE_EN[v[1]] || v[1]) : v[1], a: v[1] }; });
    }
    var g = GAL[a.id], k = g[c] ? c : a.couleurs[0];
    return g[k].map(function (v) { return { src: IMG + (v[2] || a.id + "_" + k + "_" + v[0]) + ".jpg", t: EN ? (VUE_EN[v[1]] || v[1]) : v[1], a: v[0] }; });
  }
  function image(a, c, d) { return vues(a, c || a.couleurs[0], d)[0].src; }
  function montre(a, c) { return (VGAL[a.id] || GAL[a.id])[c] ? c : a.couleurs[0]; }
  function premierDesign(a) { return VDESIGNS[a.id] ? Object.keys(VDESIGNS[a.id])[0] : null; }

  var T = EN ? {
    cats: { tout: "All", ext: "Off court", sport: "Training", acc: "Bags & accessories" },
    drop1: "Made to order", drop2: "Coming soon", bientot: "Coming soon", ferme: "The shop opens soon",
    taille: "Size", qte: "Quantity", ajouter: "Add to my cart", ajoute: "Added to cart", unique: "One size", indispo: "Not available yet", surDemande: "Colour on request",
    panier: "Cart", vide: "Your cart is empty.", retirer: "Remove", moins: "One less", plus: "One more", sousTotal: "Subtotal", livraison: "Delivery", total: "Total",
    L: { relais: ["Pickup point", "Mondial Relay, 3 to 5 days after shipping. You enter your pickup point on the payment page."],
      domicile: ["Home delivery", "Mondial Relay or Colissimo, 3 to 5 days after shipping."] },
    offert: "offered", seuilReste: "{p} more for free pickup-point delivery.", seuilOk: "Pickup-point delivery is free.",
    prixOuverture: "price shown when the shop opens", gratuit: "free",
    recap: ["Made to order: shipped within 3 weeks.", "Prices in euros, all charges included (VAT not applicable).", "14 days to withdraw after you receive your order; return postage is paid by you."],
    cgv: "I accept the <a href=\"../terms-of-sale.html#shop\" target=\"_blank\" rel=\"noopener\">terms of sale</a>.",
    payer: "Pay", ouverture: "Opening the secure payment page…", bientotPay: "Pay · soon available",
    merci: "Thank you! Your order is recorded. You'll get a confirmation by email.", annule: "Payment cancelled: nothing has been charged.",
    erreur: "Payment could not start. Try again in a moment.", reseau: "Can't connect right now, try again in a moment.",
    E: { BOUTIQUE_FERMEE: "The shop is not open yet.", ARTICLE: "An item in your cart is no longer available: remove it and try again.", TAILLE: "Pick a size for each item.", COULEUR: "A colour in your cart is no longer available: remove the item and try again.", CGV: "Tick the box to accept the terms of sale.", LIVRAISON: "Choose a delivery method." },
    voir: "See", aria: "Open the cart"
  } : {
    cats: { tout: "Tout", ext: "Extérieur", sport: "Sport", acc: "Sacs & accessoires" },
    drop1: "Fabriqué à la commande", drop2: "Bientôt", bientot: "Bientôt", ferme: "Ouverture de la boutique bientôt",
    taille: "Taille", qte: "Quantité", ajouter: "Ajouter à mon panier", ajoute: "Ajouté au panier", unique: "Taille unique", indispo: "Pas encore disponible", surDemande: "Coloris sur demande",
    panier: "Panier", vide: "Ton panier est vide.", retirer: "Retirer", moins: "Un de moins", plus: "Un de plus", sousTotal: "Sous-total", livraison: "Livraison", total: "Total",
    L: { relais: ["Point relais", "Mondial Relay, 3 à 5 jours après l'expédition. Tu indiques ton point relais sur la page de paiement."],
      domicile: ["À domicile", "Mondial Relay ou Colissimo, 3 à 5 jours après l'expédition."] },
    offert: "offerte", seuilReste: "Plus que {p} pour la livraison en point relais offerte.", seuilOk: "Livraison en point relais offerte.",
    prixOuverture: "prix affiché à l'ouverture de la boutique", gratuit: "gratuit",
    recap: ["Fabriqué à la commande : expédié sous 3 semaines.", "Prix en euros, toutes charges comprises (TVA non applicable).", "14 jours pour te rétracter après réception ; les frais de retour sont à ta charge."],
    cgv: "J'accepte les <a href=\"../cgv.html#boutique\" target=\"_blank\" rel=\"noopener\">conditions générales de vente</a>.",
    payer: "Payer", ouverture: "Ouverture de la page de paiement sécurisée…", bientotPay: "Payer · bientôt disponible",
    merci: "Merci ! Ta commande est enregistrée. Tu vas recevoir une confirmation par e-mail.", annule: "Paiement annulé : rien n'a été prélevé.",
    erreur: "Le paiement n'a pas pu démarrer. Réessaie dans un instant.", reseau: "Connexion impossible pour le moment, réessaie dans un instant.",
    E: { BOUTIQUE_FERMEE: "La boutique n'est pas encore ouverte.", ARTICLE: "Un article de ton panier n'est plus disponible : retire-le et réessaie.", TAILLE: "Choisis une taille pour chaque article.", COULEUR: "Un coloris de ton panier n'est plus disponible : retire l'article et réessaie.", CGV: "Coche la case pour accepter les conditions générales de vente.", LIVRAISON: "Choisis un mode de livraison." },
    voir: "Voir", aria: "Ouvrir le panier"
  };

  // Don solidaire (montant fixe, période précise, sans nom d'association) : affiché seulement pendant la période, heure de Paris.
  var DONS = [
    { id: "fox40-classic", couleur: "rose", debut: "2027-10-01", fin: "2027-10-31",
      fr: "Édition octobre : pour chaque sifflet rose vendu du 1er au 31 octobre 2027, 1 € est reversé à la recherche contre le cancer du sein. Montant total et preuve du don publiés le 5 novembre 2027.",
      en: "October edition: for each pink whistle sold from 1 to 31 October 2027, €1 goes to breast cancer research. Total amount and proof of the donation published on 5 November 2027." },
    { id: "fox40-classic", couleur: "bleu", debut: "2027-11-01", fin: "2027-11-30",
      fr: "Édition novembre : pour chaque sifflet bleu vendu du 1er au 30 novembre 2027, 1 € est reversé à la lutte contre les cancers masculins. Montant total et preuve du don publiés le 5 décembre 2027.",
      en: "November edition: for each blue whistle sold from 1 to 30 November 2027, €1 goes to the fight against men's cancers. Total amount and proof of the donation published on 5 December 2027." } ];
  function don(a, c) {
    var j = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });   // AAAA-MM-JJ à Paris
    return DONS.filter(function (d) { return d.id === a.id && d.couleur === c && j >= d.debut && j <= d.fin; })[0];
  }
  // Prix d'un article dans un coloris (prixC : prix propre à un coloris, aucun pour l'instant).
  function prixDe(a, c) { return a.prixC && a.prixC[c] != null ? a.prixC[c] : a.prix; }
  function eur(c) { if (c == null) return EN ? "Price coming soon" : "Prix à venir"; var n = (c / 100).toFixed(2); return EN ? "€" + n : n.replace(".", ",") + " €"; }
  function nom(a) { return (EN ? a.en : a.fr)[0]; }
  function date(s) { return new Date(s).toLocaleDateString(EN ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function $(id) { return document.getElementById(id); }

  // Vente : la base décide (fermée, ou en cas d'erreur : catalogue seul).
  // Frais de livraison en centimes : [panier sous le seuil, panier au-dessus]. Affichage seulement : le serveur applique la même grille.
  // La base peut envoyer sa propre grille (livraison) ; sinon on garde celle-ci.
  var GRILLE = { seuil: 5900, relais: [449, 0], domicile: [699, 299] };
  var V = { actif: false, drop: 0 };
  var vente = fetch(SB + "/rest/v1/rpc/rt_boutique_public", { method: "POST", headers: { apikey: CLE, "Content-Type": "application/json" }, body: "{}" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (d && d.actif === true) V = { actif: true, drop: Number(d.drop_ouvert) || 0, expedition: typeof d.expedition === "string" ? d.expedition : null };
      if (d && d.actif === true) GRILLE = d.livraison && Number.isInteger(d.livraison.seuil) ? d.livraison
        : { seuil: GRILLE.seuil };   // vente ouverte sans grille de livraison : aucun mode proposé, le paiement reste bloqué
    }).catch(function () {});
  function enVente(a) { return V.actif && a.drop > 0 && a.drop <= V.drop; }
  function badge(a) { return a.drop === 0 ? T.bientot : a.drop === 1 ? (a.cat === "equip" ? (EN ? "Available" : "Disponible") : T.drop1) : T.drop2; }

  /* ---------- Panier (localStorage : confort seulement) ---------- */
  var P = [];
  try { P = JSON.parse(localStorage.getItem(STOCK) || "[]").filter(function (l) { return PAR_ID[l.id] && l.qte > 0 && PAR_ID[l.id].couleurs.indexOf(l.couleur) >= 0; }); } catch (e) { P = []; }
  function garder() { try { localStorage.setItem(STOCK, JSON.stringify(P)); } catch (e) {} majPanier(); }
  function ajouter(id, taille, couleur, qte, design) {
    var l = P.filter(function (x) { return x.id === id && x.taille === taille && x.couleur === couleur && (x.design || null) === (design || null); })[0];
    if (l) l.qte = Math.min(5, l.qte + qte); else P.push({ id: id, taille: taille, couleur: couleur, qte: qte, design: design || null });
    garder();
  }

  /* ---------- Catalogue ---------- */
  // Rangement : une section par univers (hors terrain, entraînement, sacs et accessoires), comme le catalogue.
  // Carte produit : tuile claire (même fond que les visuels), vue de dos au survol, pastilles qui changent le coloris sur place.
  function carte(a, grande) {
    var c = el("div", "bq-carte" + (grande ? " grande" : "")), choix = a.couleurs[0], choixD = premierDesign(a);
    var lien = el("button", "bq-img"); lien.type = "button"; lien.setAttribute("aria-label", nom(a));
    var im = el("img"), dos = el("img", "dos");
    im.alt = ""; dos.alt = ""; im.loading = dos.loading = "lazy"; im.width = dos.width = 600; im.height = dos.height = 600;
    function poser() {
      var v = vues(a, choix, choixD); im.src = v[0].src;
      var d = v.filter(function (x) { return x.a === "dos" || x.a === "Dos"; })[0] || v[1];
      if (d) dos.src = d.src; dos.hidden = !d;
    }
    lien.append(im, dos);
    lien.addEventListener("click", function () { ouvrirFiche(a.id, choix); });
    // Texte façon grande boutique : statut, nom, désignation (loi de 1994), une seule ligne designs + coloris, prix.
    // La description complète vit dans la fiche : sur la carte elle finissait coupée en plein mot (b196).
    var tx = el("div", "bq-txt");
    tx.append(el("span", "bq-statut" + (a.drop === 1 ? " ok" : ""), badge(a)));
    var n = el("button", "bq-nom", nom(a)); n.type = "button"; n.addEventListener("click", function () { ouvrirFiche(a.id, choix); });
    tx.append(n, el("span", "bq-cat", type(a)));
    var meta = a.couleurs.length > 1 ? a.couleurs.length + (EN ? " colours" : " coloris") : coul(a.couleurs[0]);
    if (VDESIGNS[a.id]) meta = Object.keys(VDESIGNS[a.id]).length + " designs · " + meta;
    tx.append(el("span", "bq-cat bq-nbdesigns", meta));
    var px = el("span", "bq-prix", eur(prixDe(a, choix))); if (a.avant) px.append(" ", el("s", null, eur(a.avant)));
    if (a.couleurs.length > 1) {
      var pa = el("div", "bq-pastilles"); pa.setAttribute("role", "group"); pa.setAttribute("aria-label", EN ? "Colours" : "Coloris");
      a.couleurs.forEach(function (k) {
        var b = el("button"); b.type = "button"; b.style.background = COUL[k][0]; b.title = coul(k);
        b.setAttribute("aria-label", coul(k)); b.setAttribute("aria-pressed", String(k === choix));
        b.addEventListener("click", function () { choix = k; poser(); px.firstChild.nodeValue = eur(prixDe(a, k)); pa.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
        pa.append(b);
      });
      tx.append(pa);
    }
    tx.append(px);
    poser(); c.append(lien, tx);
    return c;
  }
  function dessinerGrille() {
    [["ext", "bq-ext"], ["sport", "bq-sport"], ["acc", "bq-acc"]].forEach(function (z) {
      var zone = $(z[1]); if (!zone) return; zone.textContent = "";
      A.filter(function (a) { return a.cat === z[0]; }).forEach(function (a) { zone.append(carte(a)); });
    });
  }
  var zoneEquip = $("bq-equip");   // rubrique à part : équipement arbitre (produits de marque)
  if (zoneEquip) A.filter(function (a) { return a.cat === "equip"; }).forEach(function (a) { zoneEquip.append(carte(a)); });
  var zoneDrop = $("bq-drop");
  if (zoneDrop) A.filter(function (a) { return a.drop === 1; }).forEach(function (a, i) { zoneDrop.append(carte(a, i === 0)); });
  document.querySelectorAll("[data-bq-voir]").forEach(function (b) { b.addEventListener("click", function () { ouvrirFiche(b.dataset.bqVoir); }); });

  /* ---------- Fiche article ---------- */
  var fiche = $("bq-fiche");
  function ouvrirFiche(id, couleur) {
    var a = PAR_ID[id], z = $("bq-fiche-z"); z.textContent = "";
    var choixC = a.couleurs.indexOf(couleur) >= 0 ? couleur : a.couleurs[0], choixD = premierDesign(a);
    var gal = el("div", "bq-galerie"), im = el("img", "bq-fiche-img"), mini = el("div", "bq-vues"), note = el("p", "bq-note-c");
    im.width = 600; im.height = 600;
    // Images du coloris choisi (face, dos, trois-quarts, porté) ; sinon on le dit clairement.
    function montrerCouleur() {
      var V4 = vues(a, choixC, choixD), m = montre(a, choixC);
      function vue(v) { im.src = v.src; im.alt = nom(a) + ", " + coul(choixC) + " : " + v.t; }
      vue(V4[0]); mini.textContent = "";
      V4.forEach(function (v, i) {
        var b = el("button", "bq-vue"); b.type = "button"; b.setAttribute("aria-label", v.t); b.setAttribute("aria-pressed", String(i === 0));
        var t = el("img"); t.src = v.src; t.alt = ""; t.width = 72; t.height = 72; t.loading = "lazy"; b.append(t);
        b.addEventListener("click", function () { vue(v); mini.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
        mini.append(b);
      });
      var sansLogo = a.id === "fox40-classic" && choixC !== "noir";   // seules les maquettes noires montrent le logo RT
      note.textContent = sansLogo ? (EN ? "Photo of the plain whistle: the RT logo is added on the side, as on the black one." : "Photo du sifflet sans logo : le logo RT est ajouté sur le flanc, comme sur le noir.") : m === choixC ? "" : (EN ? "Image shown in " + coul(m) + ": the " + coul(choixC) + " image is coming soon." : "Visuel montré en " + coul(m).toLowerCase() + " : celui en " + coul(choixC).toLowerCase() + " arrive bientôt.");
      note.hidden = m === choixC && !sansLogo;
      if (nomC) nomC.textContent = coul(choixC);
      lienPartage(a.id, choixC);
      if (px) px.firstChild.nodeValue = eur(prixDe(a, choixC));   // prix du coloris choisi
      var d = don(a, choixC); if (ligneDon) { ligneDon.hidden = !d; ligneDon.textContent = d ? (EN ? d.en : d.fr) : ""; }
      var sd = !!a.surDemande && a.surDemande.indexOf(choixC) >= 0;
      if (b && !bloque) { b.disabled = sd; b.textContent = sd ? T.surDemande : T.ajouter + " (" + eur(prixDe(a, choixC)) + ")"; }
      if (noteSD) { noteSD.hidden = !sd; noteSD.textContent = EN ? coul(choixC) + " is available on request: write to contact@referee-tracker.fr." : coul(choixC) + " : disponible sur demande, écris à contact@referee-tracker.fr."; }
    }
    var cadre = el("div", "bq-cadre"); cadre.append(im);   // photos des supports fournisseurs, marquages simulés (note générale en bas de page)
    gal.classList.toggle("blanc", a.cat === "equip");
    gal.append(cadre, mini, note);
    var c = el("div", "bq-fiche-c");
    c.append(el("span", "bq-statut" + (a.drop === 1 ? " ok" : ""), badge(a)), el("h2", null, nom(a)), el("p", "bq-fiche-cat", type(a)));
    var px = el("p", "bq-fiche-prix", eur(prixDe(a, choixC))); if (a.avant) px.append(" ", el("s", null, eur(a.avant))); c.append(px);
    c.append(el("p", null, (EN ? a.en : a.fr)[1]));
    // Informations obligatoires avant l'achat : composition (textiles), délai, garanties légales.
    var infos = el("ul", "bq-infos");
    if (a.cat === "ext" || a.cat === "sport" || TEXTILES.indexOf(a.id) >= 0) infos.append(el("li", null, (EN ? "Composition: " : "Composition : ") + (a.compo ? (EN ? a.compo[1] : a.compo[0]) : (EN ? "[to be completed]" : "[à compléter]"))));
    if (a.coupe) infos.append(el("li", null, (EN ? "Fit: " : "Coupe : ") + (EN ? a.coupe[1] : a.coupe[0])));
    if (a.cat !== "equip") infos.append(el("li", null, EN ? "Images: supplier photos with digitally simulated RT marking, generated views — not contractual." : "Visuels : photos du support fournisseur avec marquage RT simulé par IA, vues générées — non contractuels."));
    if (a.cat === "equip") infos.append(el("li", null, a.delai[EN ? 1 : 0]));
    else infos.append(el("li", null, V.expedition && a.drop > 0 && a.drop <= V.drop ? (EN ? "Made to order: shipped by " : "Fabriqué à la commande : expédié au plus tard le ") + date(V.expedition) : (EN ? "Made to order: shipped within 3 weeks." : "Fabriqué à la commande : expédié sous 3 semaines.")));
    if (a.cat === "equip") {
      var mq = a.marques.join(EN ? " and " : " et "), plus = a.marques.length > 1;
      // Exception d'hygiène (art. L. 221-28, 5°) : valable seulement si chaque sifflet part sous sachet scellé.
      infos.append(el("li", null, EN ? "14 days to withdraw after delivery, if the whistle's sealed bag has not been opened (hygiene). 2-year legal guarantee of conformity." : "14 jours pour te rétracter après réception, si le sachet scellé du sifflet n'a pas été ouvert (hygiène). Garantie légale de conformité de 2 ans."),
        el("li", null, EN ? "Genuine " + mq + (plus ? " products" : " product") + (a.id === "fox40-classic" ? ", customised by Referee Tracker" : ", resold by Referee Tracker") + ". Referee Tracker has no partnership with " + mq + "."
          : (plus ? "Produits officiels " : "Produit officiel ") + mq + (a.id === "fox40-classic" ? ", personnalisé par Referee Tracker" : (plus ? ", revendus par Referee Tracker" : ", revendu par Referee Tracker")) + ". Referee Tracker n'a pas de partenariat avec " + mq + "."));
    } else infos.append(el("li", null, EN ? "14 days to withdraw after delivery. 2-year legal guarantee of conformity." : "14 jours pour te rétracter après réception. Garantie légale de conformité de 2 ans."));
    var ligneDon = el("p", "bq-don"); ligneDon.hidden = true;
    c.append(infos, ligneDon);
    if (a.car) {
      var dc = el("details", "bq-guide bq-car"), tb = el("table");
      dc.append(el("summary", null, EN ? "Specifications" : "Caractéristiques"));
      a.car.forEach(function (r) { var tr = el("tr"); tr.append(el("th", null, r[EN ? 2 : 0]), el("td", null, r[EN ? 3 : 1])); tb.append(tr); });
      dc.append(tb); c.append(dc);
    }
    var fsC = el("fieldset", "bq-couleurs"), lg = el("legend", null, (EN ? "Colour" : "Coloris") + " : "), nomC = el("b");
    lg.append(nomC); fsC.append(lg);
    a.couleurs.forEach(function (k) {
      var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-c"; r.value = k; r.checked = k === choixC;
      var sw = el("span"); sw.title = coul(k); sw.setAttribute("aria-hidden", "true");
      var vi = el("img"); vi.src = image(a, k, choixD); vi.alt = ""; vi.width = 64; vi.height = 64; sw.append(vi);   // vignette du produit dans ce coloris
      var sr = el("span", "sr", coul(k));
      r.addEventListener("change", function () { choixC = k; montrerCouleur(); });
      l.append(r, sw, sr); fsC.append(l);
    });
    c.append(fsC);
    // Choix du design (marquage) : chaque pièce existe en plusieurs designs, le client choisit à l'achat.
    if (VDESIGNS[a.id]) {
      var fsD = el("fieldset", "bq-tailles bq-designs"), lgD = el("legend", null, "Design : "), nomD = el("b");
      lgD.append(nomD); fsD.append(lgD);
      Object.keys(VDESIGNS[a.id]).forEach(function (k) {
        var l = el("label"), r = el("input"); r.type = "radio"; r.name = "bq-d"; r.value = k; r.checked = k === choixD;
        l.append(r, el("span", null, VDESIGNS[a.id][k])); fsD.append(l);
      });
      nomD.textContent = VDESIGNS[a.id][choixD];
      fsD.addEventListener("change", function (e) { choixD = e.target.value; nomD.textContent = VDESIGNS[a.id][choixD]; montrerCouleur(); });
      c.append(fsD);
    }
    var choixT = null;
    if (a.tailles) {
      var fs = el("fieldset", "bq-tailles"); fs.append(el("legend", null, T.taille));
      a.tailles.forEach(function (t, i) {
        var l = el("label"); var r = el("input"); r.type = "radio"; r.name = "bq-t"; r.value = t; if (i === 2) r.checked = true;
        l.append(r, el("span", null, t)); fs.append(l);
      });
      c.append(fs, guideTailles(a)); choixT = fs;
    } else c.append(el("p", "bq-aide", T.unique));
    var q = el("label", "bq-qte"); q.append(T.qte + " ");
    var sel = el("select"); for (var i = 1; i <= 5; i++) { var o = el("option", null, String(i)); o.value = i; sel.append(o); } q.append(sel); c.append(q);
    var b = el("button", "btn btn-gold bq-plein", T.ajouter + " (" + eur(prixDe(a, choixC)) + ")"); b.type = "button";
    var bloque = a.drop === 0 || (V.actif && !enVente(a)), noteSD = el("p", "bq-aide"); noteSD.hidden = true;
    if (bloque) { b.disabled = true; b.textContent = a.drop === 0 ? T.indispo : T.drop2; }   // vente ouverte : seulement le drop en cours
    b.addEventListener("click", function () {
      var t = choixT ? (choixT.querySelector("input:checked") || {}).value : "";
      ajouter(a.id, t || "", choixC, Number(sel.value), choixD);
      b.textContent = T.ajoute; setTimeout(function () { fiche.close(); ouvrirPanier(); }, 400);
    });
    c.append(b, noteSD, el("p", "bq-aide", a.cat === "equip" ? (a.note ? a.note[EN ? 1 : 0] + " " : "") + (a.id === "fox40-classic" ? (EN ? "Black RT edition: AI-generated images. Other photos: manufacturer or retailer." : "Édition RT noire : images générées par IA. Autres photos : fabricant ou distributeur.") : (EN ? "Manufacturer or retailer photos." : "Photos du fabricant ou du distributeur.")) : (EN ? "Images and models are generated by artificial intelligence; they are not contractual." : "Visuels et mannequins générés par intelligence artificielle, non contractuels.")));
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

  /* ---------- Panier et commande ---------- */
  var dlg = $("bq-panier"), bouton = $("bq-ouvrir");
  function ouvrirPanier() { majPanier(); dlg.showModal(); }
  bouton.addEventListener("click", ouvrirPanier);
  function totalArticles() { return P.reduce(function (s, l) { return s + prixDe(PAR_ID[l.id], l.couleur) * l.qte; }, 0); }
  function majPanier() {
    var n = P.reduce(function (s, l) { return s + l.qte; }, 0);
    $("bq-n").textContent = n; bouton.hidden = n === 0;
    $("bq-nb").textContent = n ? "(" + n + ")" : "";
    var ul = $("bq-lignes"); ul.textContent = "";
    $("bq-vide").hidden = n > 0; $("bq-commande").hidden = $("bq-pied").hidden = $("bq-jauge").hidden = n === 0;
    P.forEach(function (l, i) {
      var a = PAR_ID[l.id], li = el("li", "bq-ligne");
      var im = el("img"); im.src = image(a, l.couleur, l.design); im.alt = ""; im.width = 84; im.height = 84;
      var tx = el("div", "bq-ligne-t");
      tx.append(el("b", null, nom(a)), el("span", null, coul(l.couleur) + (l.taille ? ", " + T.taille.toLowerCase() + " " + l.taille : "") + (l.design && VDESIGNS[l.id] ? (EN ? ", design " : ", design ") + VDESIGNS[l.id][l.design] : "")));
      if (V.actif && !enVente(a)) tx.append(el("span", "bq-indispo", T.indispo));
      // quantité : − 1 +
      var q = el("div", "bq-pas"), moins = el("button", null, "−"), plus = el("button", null, "+"), nq = el("span", null, String(l.qte));
      moins.type = plus.type = "button"; moins.setAttribute("aria-label", T.moins + " " + nom(a)); plus.setAttribute("aria-label", T.plus + " " + nom(a));
      plus.disabled = l.qte >= 5;
      moins.addEventListener("click", function () { if (l.qte > 1) l.qte--; else P.splice(i, 1); garder(); });
      plus.addEventListener("click", function () { if (l.qte < 5) { l.qte++; garder(); } });
      q.append(moins, nq, plus);
      var x = el("button", "bq-retirer", T.retirer); x.type = "button"; x.setAttribute("aria-label", T.retirer + " " + nom(a));
      x.addEventListener("click", function () { P.splice(i, 1); garder(); });
      var bas = el("div", "bq-ligne-b"); bas.append(q, x); tx.append(bas);
      li.append(im, tx, el("strong", "bq-ligne-p", eur(prixDe(a, l.couleur) * l.qte))); ul.append(li);
    });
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
    var ex = $("bq-exp"); ex.hidden = !V.expedition; if (V.expedition) ex.textContent = (EN ? "Shipped by " : "Expédition au plus tard le ") + date(V.expedition) + (EN ? ", then 3 to 5 days of transport." : ", puis 3 à 5 jours de transport.");
    $("bq-barre").style.width = Math.min(100, Math.round(st / GRILLE.seuil * 100)) + "%";
    $("bq-jauge").classList.toggle("ok", st >= GRILLE.seuil);
    $("bq-seuil").textContent = !GRILLE.relais ? "" : st >= GRILLE.seuil ? T.seuilOk : T.seuilReste.replace("{p}", eur(GRILLE.seuil - st));
    var coche = dlg.querySelector('input[name="bq-liv"]:checked');
    if (coche && coche.closest("label").hidden) coche.checked = false;
    var liv = (dlg.querySelector('input[name="bq-liv"]:checked') || {}).value;
    var port = liv && GRILLE[liv] ? GRILLE[liv][haut] : 0;
    $("bq-st").textContent = eur(st);
    $("bq-lv").textContent = !liv ? "—" : port === 0 ? T.offert : eur(port);
    $("bq-tt").textContent = eur(st + port) + (liv ? "" : " + " + T.livraison.toLowerCase());
    var pret = V.actif && P.length && P.every(function (l) { return enVente(PAR_ID[l.id]); }) && liv && $("bq-cgv").checked;
    var pay = $("bq-payer"); pay.disabled = !pret;
    pay.textContent = V.actif ? T.payer + (liv ? " " + eur(st + port) : "") : T.bientotPay;
  }
  dlg.addEventListener("change", majPanier);
  $("bq-payer").addEventListener("click", function () {
    var b = $("bq-payer"), m = $("bq-msg"); b.disabled = true; m.textContent = T.ouverture;
    fetch(SB + "/functions/v1/boutique", { method: "POST", headers: { apikey: CLE, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "commander", lignes: P.map(function (l) { return { id: l.id, taille: l.taille, couleur: l.couleur, qte: l.qte, design: l.design || "" }; }),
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
  vente.then(function () { if (PAR_ID[lien.get("article")]) ouvrirFiche(lien.get("article"), lien.get("color")); });
  // Fiches produit pour Google (prix, disponibilité) : ajoutées seulement quand la vente est ouverte et que l'article a un vrai prix.
  function fichesGoogle() {
    var liste = A.filter(function (a) { return enVente(a) && a.prix != null; }).map(function (a) {
      return { "@type": "Product", name: nom(a), category: type(a), description: (EN ? a.en : a.fr)[1], image: location.origin + image(a),
        brand: { "@type": "Brand", name: a.marques ? a.marques.join(" / ") : "Referee Tracker" },
        offers: { "@type": "Offer", price: (a.prix / 100).toFixed(2), priceCurrency: "EUR", availability: "https://schema.org/" + (a.cat === "equip" ? "InStock" : "MadeToOrder"),
          url: location.origin + location.pathname + "?article=" + a.id } };
    });
    if (!liste.length) return;
    var sc = document.createElement("script"); sc.type = "application/ld+json";
    sc.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList", itemListElement: liste.map(function (p, i) { return { "@type": "ListItem", position: i + 1, item: p }; }) });
    document.head.appendChild(sc);
  }
  vente.then(function () {
    if (V.actif) fichesGoogle();
    $("bq-etat").textContent = V.actif ? "" : T.ferme; $("bq-etat").hidden = V.actif;
    majPanier();
  });
})();
