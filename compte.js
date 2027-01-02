// Page « Mon compte » (D11 : 7 onglets, rubriques dans compte-espace.js) : connexion avec le compte de l'app (2FA comprise), état de la formule, changement, résiliation, portail Stripe.
// Seule la clé publishable est ici ; les vraies règles (prix payé, droits) sont appliquées par le serveur.
(function () {
  "use strict";
  var page = document.querySelector(".cp");
  if (!page) return;
  var EN = page.dataset.lang === "en";
  var SB = "https://jlstedchnmdteazuqbly.supabase.co";
  var CLE = "sb_publishable_B1w244FrkzbIn-SZ-T_z8w_4HVg9stb";
  var STOCK = "rt_compte_session";
  // otm_* : gamme OTM Tracker (02/01/2027), ni Élite ni REF CLIPS. Sur une seule ligne, sans commentaire au bout : outils/test-flou.mjs la relit.
  var PRIX = { essentiel: [2.49, 19.99], pro: [4.99, 39.99], elite: [6.99, 55.99], clips: [3.99, 31.99], option: [2.49, 19.99], fondateur: 34.99, otm_table: [1.99, 15.99], otm_table_pro: [3.49, 27.99] };
  var NOMS = { essentiel: "Essentiel", pro: "Pro", elite: "Élite", otm_table: "Table", otm_table_pro: "Table Pro", clips: EN ? "REF CLIPS only" : "REF CLIPS seul", fondateur: EN ? "Founder" : "Fondateur" };
  // Contenu des cartes de la page de choix : 3 points par formule (direction A, 19/12).
  var LISTES = EN ? {
    essentiel: ["Appointments read automatically", "Fees and mileage", "Who owes you what"],
    pro: ["Everything in Essentiel", "PDF export for your tax return", "Season statistics"],
    elite: ["Everything in Pro", "REF CLIPS included (Mac or Linux)", "300 AI rules questions a month"],
    otm_table: ["Appointments read with your position", "Fees and mileage", "Who owes you what"],
    otm_table_pro: ["Everything in Table", "Statistics by position", "Export for your tax return"]
  } : {
    essentiel: ["Convocations lues toutes seules", "Indemnités et kilomètres", "Qui te doit quoi"],
    pro: ["Tout Essentiel", "Export PDF pour les impôts", "Statistiques de saison"],
    elite: ["Tout Pro", "REF CLIPS inclus (Mac ou Linux)", "300 questions à l'IA par mois"],
    otm_table: ["Convocations lues avec ton poste", "Indemnités et kilomètres", "Qui te doit quoi"],
    otm_table_pro: ["Tout Table", "Statistiques par poste", "Export pour les impôts"]
  };
  // Cartes de chaque gamme, dans l'ordre d'affichage ; la plus complète porte le badge. La formule d'en dessous sert d'autre choix à la résiliation.
  var GAMMES = { arbitre: ["essentiel", "elite", "pro"], otm: ["otm_table", "otm_table_pro"] }, HAUT = { arbitre: "elite", otm: "otm_table_pro" };
  var MOINS = { elite: "pro", pro: "essentiel", otm_table_pro: "otm_table" };
  function gammeDe(f) { return /^otm_/.test(f || "") ? "otm" : "arbitre"; }
  // Liens de l'app (?gamme=otm#choisir) et des mails (?action=resilier), lus avant que l'adresse soit nettoyée.
  var gammeVue = (/[?&]gamme=(otm|arbitre)\b/.exec(location.search) || [])[1] || "";
  var ouvrirResil = /[?&]action=resilier\b/.test(location.search) || location.hash === "#resilier";
  if (/[?&]action=resilier\b/.test(location.search)) { try { history.replaceState(null, "", location.pathname + "#resilier"); } catch (e) {} }
  var T = EN ? {
    reseau: "Can't connect right now, try again in a moment.", erreur: "Something went wrong, try again in a moment.",
    identifiants: "Wrong email or password.", champs: "Enter your email and password.", connexion: "Logging in…",
    oubliEmail: "Enter your email above first.", oubliOk: "If this email has an account, you'll get a link to choose a new password.",
    code: "Enter the 6 digits of the code.", codeFaux: "Wrong code, try again.",
    merci: "Thank you, your payment is recorded. Your plan turns on in a moment.", annule: "Payment cancelled: nothing was charged.",
    nomComplet: "Full access", nomEssai: "Free trial", nomLecture: "Read-only account",
    etatOffert: "Free", etatEssai: "Trial", etatActif: "Active", etatResilie: "Cancelled", etatLecture: "Inactive",
    lComplet: "Every feature of the app is open during the test phase.", lEssai: "Every feature is open until {d}.",
    lLecture: "Your games, payments and exports stay visible. Choose a plan to open everything again.",
    lFondateur: "Every feature until {d}, paid once.", lMois: "Paid until {d}. Charged each month from September to June, nothing in July and August.",
    lSaison: "Access until {d}. Paid for the season: nothing renews automatically.", lResilie: "Contract cancelled: access until {d}, no more payments.",
    suite: "Then: {f}.", suiteLe: "Then: {f}, from {d}.", modeMois: "monthly", modeSaison: "per season",
    prixMoisT: "{p} a month", prixSaisonT: "{p} for the season", prixUneT: "{p} once",
    fermeAide: "Your plan, its payments and your invoices will show here as soon as subscriptions open.",
    voirFactures: "Payment and card", tag: "Your plan", parMoisCourt: "/ month",
    resilier: "Cancel my contract",
    lEssaiCarte: "Trial until {d}. First payment {q}: {p}.", ceJour: "that day", decEssai: "15-day trial with the plan of your choice: €0 today.", decEssaiPris: "Your 15-day trial has already been used.",
    essaiB: "Start the trial: €0 today", essaiNote: "15-day trial, €0 today", avPaie: "Nothing to pay today. First payment {d}: {p}.",
    gammeArb: "You referee too? See the Referee Tracker plans", gammeOtm: "Table official only? See the OTM Tracker plans",
    rsT: "Cancel {f}", rsGarde: "You keep {f} until {d}.", rsFin: "{f} stops today.", rsRien: "Nothing will be charged.", rsPlus: "No more payments.", rsAnnule: "The payment of {p} planned for {d} is cancelled.",
    rsMail: "You get a confirmation email.", rsDec: "After that, your account moves to Découverte, the free plan: your next game in full, this month's summary and My space. Your saved games are not deleted.",
    rsLect: "After that, your account becomes read-only: your games, payments and exports stay visible.", rsOui: "Confirm cancellation", rsMoins: "Switch to {f}: {p}", rsCharge: "Loading your summary…", rsDeja: "Your contract is already cancelled.", resilFin: "Access until {d}.",
    nomDec: "Découverte", etatDec: "Free", lDec: "Free, with no time limit: your next game in full, this month's summary and My space. Nothing is deleted.",
    annuler: "Back",
    codeL: "Discount code", codeB: "Apply", codeNon: "Unknown code, or no longer valid.", offOui: "{r} with {c}. The discount shows on the payment page.", offPas: "{c} doesn't apply to this choice.", offMois: "First {n} months free", offMois1: "First month free", offN: "on your first {n} payments", off1: "on your first payment",
    chTitre: "Choose your plan", renouvT: "Renew for the {a} season", periodeL: "Payment", moins20: "-20%",
    plusComplet: "Most complete", laSaison: "per season", dixMois: "September to June", auLieu: "instead of {p} monthly", auMoisFerait: "monthly would be {p}", moisRestants: "{n} payment{s}, until June",
    choisir: "Choose", choisie: "Selected", seulT: "Just the video?",
    soutienT: "A boost for the project?", facultatif: "(optional)",
    fondTag: "Support the project", fondTitre: "Élite until August 2028", fondBtn: "Choose Founder →", uneFoisC: "once",
    rSoutien: "Support", aujourdhui: "today", leJour: "on {d}",
    recapMois: "First payment {d} · no commitment", recapSaison: "Paid today, valid until 31 August {a}", recapUn: "Paid today, Élite until 31 August 2028",
    renonceC: "I want access now; if I withdraw within 14 days, I pay for the part used.", majeurC: "I am 18 or have a legal guardian's consent. <a href=\"/en/terms-of-sale.html\" target=\"_blank\" rel=\"noopener\">Terms of sale</a>",
    payerP: "Pay {p}", abonnerC: "Subscribe",
    changerT: "Change plan", formule: "Plan", auMoisL: "Monthly", saisonL: "Per season",
    macSeul: "REF CLIPS: Mac (macOS 13 or later) or Linux.", ajout: "Add REF CLIPS",
    retracter: "Withdraw from the contract here", retrT: "Withdraw before {d}:", r1: "<b>You bought your plan less than 14 days ago</b>: your access stops straight away and your account becomes read-only (your games, payments and exports stay visible). You are refunded for the part not used, on your card.", r1D: "<b>You bought your plan less than 14 days ago</b>: your access stops straight away and your account moves to Découverte, the free plan, with fewer features (your saved games are not deleted). You are refunded for the part not used, on your card.", r2: "<b>You bought it more than 14 days ago and moved up since</b> (plan, REF CLIPS option or Support): only what you added less than 14 days ago is cancelled. Your access continues, you go back to what you had before and you are refunded for the unused part of that addition. On a monthly plan, if you have already been charged the new price, the difference is refunded too for the days left.",
    retrOui: "Confirm withdrawal", retrEnCours: "Recording your withdrawal…", retrFait: "Done: your withdrawal is recorded.", retrRien: "Done: your withdrawal is recorded. The whole period paid has been used: nothing to refund.",
    retrHausse: "Done: only what you added less than 14 days ago is cancelled, your access continues.", retrAvant: "Your plan is now: {f}.", retrMain: "We will put your previous plan back by hand: nothing to do on your side.", retrRendu: "Refund: {p}, on your card within 5 to 10 days.", retrARendre: "Refund: {p}. The automatic refund did not go through: we will do it by hand, no later than 14 days after your withdrawal.", retrPartie: "Refund: {p}. The automatic refund of {m} of this amount did not go through: we will do it by hand, no later than 14 days after your withdrawal. The rest arrives on your card within 5 to 10 days.", retrZero: "Nothing to refund.", retrCompl: "If anything is still due to you, you will receive it no later than 14 days after your withdrawal.", retrCalcul: "We are checking by hand whether there is an amount to refund. If anything is still due to you, you will receive it no later than 14 days after your withdrawal.",
    payer: "Pay", abonner: "Subscribe", valider: "Switch to this plan", validerTard: "Switch next season", enregistrer: "Save this change", prevue: "This change is already planned.", garder: "Keep my plan", regler: "Pay the overdue invoice", retard: "Your last monthly payment is overdue: your plan has not changed. Pay it, then come back to change plan.", montant: "If there is a difference to pay, the exact amount is shown on the next page, before you pay.", gardee: "You keep your current plan. The planned change is cancelled.", tard: "You keep your current plan until the next payment, then the new one starts.",
    reprT: "Resume my subscription", reprB: "Resume for {p} a month", reprPaie: "Pay the difference and resume", reprRien: "Nothing to pay today. Next payment {d}: {p}, then every month.",
    reprBas: "Nothing to pay today: you keep {a} until the next payment. {d}, you move to {f}, for {p} a month.", reprHausse: "The difference for the current month is charged now, pro rata of the days left ({h} at most). Then {p} a month.",
    reprFait: "Your subscription resumes.", echFait: "You keep your current plan until the next payment, then you move to {f}.",
    total: "Total: {p}", uneFois: " once", pourSaison: " for the season", parMois: " a month",
    actuelle: "This is your current plan.", diff: "You only pay the difference: {p}, right away.",
    nouveau: "New price: {p} a month. The difference for the current month is charged now, pro rata of the days left.",
    gardeClips: "You keep REF CLIPS until the end of the season. Your change starts after that. To get it right away, keep the REF CLIPS add-on.",
    moins: "This change starts next season. You keep your current plan until then.",
    ouverture: "Opening the secure payment page…", enreg: "Saving…",
    noteSaison: "Noted: your new plan starts next season.", fait: "Done: your change is saved.", soutPaye: "Your support is already paid for this season.", offerte: "The difference is on us, nothing to pay.", baisse: "Applied right away, nothing to pay now. New price from the next payment: {p} a month.",
    resil: "Cancelling…", resilFait: "Done: your contract is cancelled, no more payments. {d}A confirmation email has been sent.",
    E: { PAIEMENT_FERME: "Payment is not open yet.", FONDATEUR_FERME: "The Founder offer isn't available right now.", DEJA_FONDATEUR: "You already have the Founder offer.",
      AUCUN_ABONNEMENT: "No monthly subscription in progress.", RENONCIATION: "Tick the « immediate access » box to continue.", ACCES_IMMEDIAT: "Tick the « immediate access » box to continue.",
      PAIEMENT_REFUSE: "A card payment did not go through: your plan has not changed. Update your card under Payment, then try again. If a monthly payment is overdue, it has to be paid first.", MEME_FORMULE: "This is already your plan.",
      PAS_DE_FORMULE: "No paid plan in progress: choose a plan.", AUCUN_PAIEMENT: "No payment found for this account.", MAJEUR: "Tick the box « I am 18 or have my legal guardian's consent » to continue.", DELAI_DEPASSE: "The 14-day withdrawal period is over. You can still cancel your contract.", FORMULE: "This plan isn't available.",
      AUTH: "Your session has expired: log in again.", MFA_REQUIRED: "Log out, then log in again with your two-factor code.", SOUTIEN_FERME: "Support isn't available right now: untick it to continue.", DEJA_ABONNE: "You already have an active plan: use “Change plan”.",
      OFFRE_REFUSEE: "This code doesn't apply to this choice, or it is no longer valid.", OFFRE_EPUISEE: "This code has been used up.",
      DEJA_EN_COURS: "A request is already in progress. Wait a few moments, then reload the page.", PAIEMENT_EN_COURS: "A payment is in progress: try again in a few minutes." }
  } : {
    reseau: "Connexion impossible pour le moment, réessaie dans un instant.", erreur: "Une erreur est survenue, réessaie dans un instant.",
    identifiants: "E-mail ou mot de passe incorrect.", champs: "Indique ton e-mail et ton mot de passe.", connexion: "Connexion…",
    oubliEmail: "Indique d'abord ton e-mail au-dessus.", oubliOk: "Si cet e-mail a un compte, tu vas recevoir un lien pour choisir un nouveau mot de passe.",
    code: "Tape les 6 chiffres du code.", codeFaux: "Code incorrect, réessaie.",
    merci: "Merci, ton paiement est enregistré, ta formule s'active dans un instant.", annule: "Paiement annulé : rien n'a été prélevé.",
    nomComplet: "Accès complet", nomEssai: "Essai gratuit", nomLecture: "Compte en lecture seule",
    etatOffert: "Offert", etatEssai: "Essai", etatActif: "Actif", etatResilie: "Résilié", etatLecture: "Inactif",
    lComplet: "Toutes les fonctions de l'app sont ouvertes pendant la phase de test.", lEssai: "Toutes les fonctions sont ouvertes jusqu'au {d}.",
    lLecture: "Tes matchs, tes paiements et tes exports restent visibles. Choisis une formule pour tout rouvrir.",
    lFondateur: "Toutes les fonctions jusqu'au {d}, payé en une fois.", lMois: "Payé jusqu'au {d}. Prélèvement chaque mois de septembre à juin, rien en juillet et août.",
    lSaison: "Accès jusqu'au {d}. Payé pour la saison : rien ne se renouvelle tout seul.", lResilie: "Contrat résilié : accès jusqu'au {d}, plus aucun prélèvement.",
    suite: "Ensuite : {f}.", suiteLe: "Ensuite : {f}, à partir du {d}.", modeMois: "au mois", modeSaison: "à la saison",
    prixMoisT: "{p} par mois", prixSaisonT: "{p} pour la saison", prixUneT: "{p} en une fois",
    fermeAide: "Ta formule, ses prélèvements et tes factures s'afficheront ici dès l'ouverture des abonnements.",
    voirFactures: "Paiement et carte", tag: "Ta formule", parMoisCourt: "/ mois",
    resilier: "Résilier votre contrat",
    lEssaiCarte: "Essai jusqu'au {d}. Premier prélèvement {q} : {p}.", ceJour: "ce jour-là", decEssai: "15 jours d'essai avec la formule de ton choix : 0 € aujourd'hui.", decEssaiPris: "Ton essai de 15 jours a déjà été utilisé.",
    essaiB: "Commencer l'essai : 0 € aujourd'hui", essaiNote: "15 jours d'essai, 0 € aujourd'hui", avPaie: "Rien à payer aujourd'hui. Premier prélèvement {d} : {p}.",
    gammeArb: "Tu arbitres aussi ? Voir les formules Referee Tracker", gammeOtm: "Officiel de table seulement ? Voir les formules OTM Tracker",
    rsT: "Résilier {f}", rsGarde: "Tu gardes {f} jusqu'au {d}.", rsFin: "{f} s'arrête aujourd'hui.", rsRien: "Rien ne sera prélevé.", rsPlus: "Plus aucun prélèvement.", rsAnnule: "Le prélèvement de {p} prévu le {d} est annulé.",
    rsMail: "Tu reçois un mail de confirmation.", rsDec: "Ensuite, ton compte passe en Découverte, la formule gratuite : ton prochain match en entier, le récap du mois et Mon espace. Tes matchs enregistrés ne sont pas effacés.",
    rsLect: "Ensuite, ton compte passe en lecture seule : tes matchs, tes paiements et tes exports restent visibles.", rsOui: "Confirmer la résiliation", rsMoins: "Passer à {f} : {p}", rsCharge: "Chargement de ton récapitulatif…", rsDeja: "Ton contrat est déjà résilié.", resilFin: "Accès jusqu'au {d}.",
    nomDec: "Découverte", etatDec: "Gratuit", lDec: "Gratuit, sans limite de durée : ton prochain match en entier, le récap du mois et Mon espace. Rien n'est effacé.",
    annuler: "Annuler",
    codeL: "Code de réduction", codeB: "Appliquer", codeNon: "Code inconnu, ou plus valable.", offOui: "{r} avec {c}. La réduction s'affiche sur la page de paiement.", offPas: "{c} ne marche pas avec ce choix.", offMois: "{n} mois gratuits", offMois1: "1 mois gratuit", offN: "sur tes {n} premiers prélèvements", off1: "sur ton premier prélèvement",
    chTitre: "Choisis ta formule", renouvT: "Renouvelle pour la saison {a}", periodeL: "Paiement", moins20: "-20 %",
    plusComplet: "Le plus complet", laSaison: "la saison", dixMois: "De septembre à juin", auLieu: "au lieu de {p} au mois", auMoisFerait: "au mois, ça ferait {p}", moisRestants: "{n} prélèvement{s}, jusqu'en juin",
    choisir: "Choisir", choisie: "Choisie", seulT: "Seulement la vidéo ?",
    soutienT: "Un coup de pouce au projet ?", facultatif: "(facultatif)",
    fondTag: "Soutiens le projet", fondTitre: "Élite jusqu'en août 2028", fondBtn: "Choisir Fondateur →", uneFoisC: "une fois",
    rSoutien: "Soutien", aujourdhui: "aujourd'hui", leJour: "le {d}",
    recapMois: "Premier prélèvement {d} · sans engagement", recapSaison: "Payé aujourd'hui, valable jusqu'au 31 août {a}", recapUn: "Payé aujourd'hui, Élite jusqu'au 31 août 2028",
    renonceC: "Je veux l'accès tout de suite ; si je me rétracte sous 14 jours, je paie la part utilisée.", majeurC: "J'ai 18 ans ou l'accord d'un responsable légal. <a href=\"/cgv.html\" target=\"_blank\" rel=\"noopener\">CGV</a>",
    payerP: "Payer {p}", abonnerC: "M'abonner",
    changerT: "Changer de formule", formule: "Formule", auMoisL: "Au mois", saisonL: "À la saison",
    macSeul: "REF CLIPS : Mac (macOS 13 ou plus récent) ou Linux.", ajout: "Ajouter REF CLIPS",
    retracter: "Renoncer au contrat ici", retrT: "Te rétracter avant le {d}\u00a0:", r1: "<b>Tu as acheté ta formule il y a moins de 14 jours</b> : ton accès s'arrête tout de suite et ton compte passe en lecture seule (tes matchs, tes paiements et tes exports restent visibles). Tu es remboursé de la part non utilisée, sur ta carte.", r1D: "<b>Tu as acheté ta formule il y a moins de 14 jours</b> : ton accès s'arrête tout de suite et ton compte passe en Découverte, la formule gratuite, avec moins de fonctions (tes matchs enregistrés ne sont pas effacés). Tu es remboursé de la part non utilisée, sur ta carte.", r2: "<b>Tu l'as achetée il y a plus de 14 jours et tu es monté depuis</b> (formule, option REF CLIPS ou Soutien) : seul ce que tu as ajouté depuis moins de 14 jours est annulé. Ton accès continue, tu retrouves ce que tu avais avant et tu es remboursé de la part non utilisée de cet ajout. Au mois, si tu as déjà été prélevé au nouveau prix, la différence est rendue aussi pour les jours restants.",
    retrOui: "Confirmer la rétractation", retrEnCours: "Enregistrement de ta rétractation…", retrFait: "C'est fait : ta rétractation est enregistrée.", retrRien: "C'est fait : ta rétractation est enregistrée. Toute la période payée a été utilisée : rien à rembourser.",
    retrHausse: "C'est fait : seul ce que tu as ajouté depuis moins de 14 jours est annulé, ton accès continue.", retrAvant: "Ta formule est maintenant : {f}.", retrMain: "Nous remettons ta formule d'avant à la main : tu n'as rien à faire.", retrRendu: "Remboursement : {p}, sur ta carte sous 5 à 10 jours.", retrARendre: "Remboursement : {p}. Le remboursement automatique n'a pas abouti : nous le faisons à la main, au plus tard 14 jours après ta rétractation.", retrPartie: "Remboursement : {p}. Le remboursement automatique de {m} sur cette somme n'a pas abouti : nous le faisons à la main, au plus tard 14 jours après ta rétractation. Le reste arrive sur ta carte sous 5 à 10 jours.", retrZero: "Rien à rembourser.", retrCompl: "S'il te reste quelque chose à recevoir, tu le reçois au plus tard 14 jours après ta rétractation.", retrCalcul: "Nous vérifions à la main s'il y a un montant à te rendre. S'il te reste quelque chose à recevoir, tu le reçois au plus tard 14 jours après ta rétractation.",
    payer: "Payer", abonner: "S'abonner", valider: "Passer à cette formule", validerTard: "Changer à la saison prochaine", enregistrer: "Enregistrer ce changement", prevue: "Ce changement est déjà prévu.", garder: "Garder ma formule", regler: "Régler la mensualité", retard: "Ta dernière mensualité n'est pas payée : ta formule n'a pas changé. Règle-la, puis reviens changer de formule.", montant: "S'il y a une différence à payer, le montant exact s'affiche sur la page suivante, avant de payer.", gardee: "Tu gardes ta formule actuelle. Le changement prévu est annulé.", tard: "Tu gardes ta formule actuelle jusqu'au prochain prélèvement, puis la nouvelle commence.",
    reprT: "Reprendre mon abonnement", reprB: "Reprendre pour {p} par mois", reprPaie: "Payer la différence et reprendre", reprRien: "Rien à payer aujourd'hui. Prochain prélèvement {d} : {p}, puis chaque mois.",
    reprBas: "Rien à payer aujourd'hui : tu gardes {a} jusqu'au prochain prélèvement. {d}, tu passes à {f}, pour {p} par mois.", reprHausse: "La différence pour le mois en cours est prélevée tout de suite, au prorata des jours restants ({h} au plus). Ensuite, {p} par mois.",
    reprFait: "Ton abonnement reprend.", echFait: "Tu gardes ta formule actuelle jusqu'au prochain prélèvement, puis tu passes à {f}.",
    total: "Total : {p}", uneFois: " en une fois", pourSaison: " pour la saison", parMois: " par mois",
    actuelle: "C'est ta formule actuelle.", diff: "Tu paies seulement la différence : {p}, tout de suite.",
    nouveau: "Nouveau prix : {p} par mois. La différence pour le mois en cours est prélevée tout de suite, au prorata des jours restants.",
    gardeClips: "Tu gardes REF CLIPS jusqu'à la fin de la saison. Ton changement prendra effet ensuite. Pour l'avoir tout de suite, garde l'option REF CLIPS.",
    moins: "Ce changement prendra effet à la saison prochaine. Tu gardes ta formule actuelle jusque-là.",
    ouverture: "Ouverture de la page de paiement sécurisée…", enreg: "Enregistrement…",
    noteSaison: "C'est noté : ta nouvelle formule commencera à la saison prochaine.", fait: "C'est fait : ton changement est enregistré.", soutPaye: "Ton Soutien est déjà payé pour cette saison.", offerte: "La différence est offerte, rien à payer.", baisse: "Appliqué tout de suite, rien à payer maintenant. Nouveau prix dès le prochain prélèvement : {p} par mois.",
    resil: "Résiliation…", resilFait: "C'est fait : ton contrat est résilié, plus aucun prélèvement. {d}Un mail de confirmation t'a été envoyé.",
    E: { PAIEMENT_FERME: "Le paiement n'est pas encore ouvert.", FONDATEUR_FERME: "L'offre Fondateur n'est pas disponible pour le moment.", DEJA_FONDATEUR: "Tu as déjà l'offre Fondateur.",
      AUCUN_ABONNEMENT: "Aucun abonnement au mois en cours.", RENONCIATION: "Coche la case « accès immédiat » pour continuer.", ACCES_IMMEDIAT: "Coche la case « accès immédiat » pour continuer.",
      PAIEMENT_REFUSE: "Un paiement par carte n'est pas passé : ta formule n'a pas changé. Mets ta carte à jour dans l'onglet Paiement, puis réessaie. Si une mensualité est en retard, elle doit d'abord être payée.", MEME_FORMULE: "C'est déjà ta formule.",
      PAS_DE_FORMULE: "Aucune formule payée en cours : choisis une formule.", AUCUN_PAIEMENT: "Aucun paiement trouvé pour ce compte.", MAJEUR: "Coche la case « J'ai 18 ans ou l'accord de mon représentant légal » pour continuer.", DELAI_DEPASSE: "Le délai de 14 jours pour te rétracter est dépassé. Tu peux toujours résilier ton contrat.", FORMULE: "Cette formule n'est pas disponible.",
      AUTH: "Ta session a expiré : reconnecte-toi.", MFA_REQUIRED: "Déconnecte-toi puis reconnecte-toi avec ton code de double authentification.", SOUTIEN_FERME: "Le Soutien n'est pas disponible pour le moment : décoche-le pour continuer.", DEJA_ABONNE: "Tu as déjà une formule en cours : utilise « Changer de formule ».",
      OFFRE_REFUSEE: "Ce code ne marche pas avec ce choix, ou il n'est plus valable.", OFFRE_EPUISEE: "Ce code a déjà servi autant de fois que prévu.",
      DEJA_EN_COURS: "Une demande est déjà en cours. Attends quelques instants, puis recharge la page.", PAIEMENT_EN_COURS: "Un prélèvement est en cours : réessaie dans quelques minutes." }
  };

  var $ = function (id) { return document.getElementById(id); };
  var fConn = $("cp-connexion"), fCode = $("cp-code"), bloc = $("cp-compte"), zone = $("cp-zone");
  function msg(el, t) { (el.classList.contains("cp-msg") ? el : el.querySelector(".cp-msg")).textContent = t || ""; }
  // Résultat d'une action : en haut de l'onglet, à l'écran. Attente ou erreur : sous le formulaire, près du bouton.
  function annoncer(t) { var m = $("cp-msg"); zone.before(m); msg(m, t); m.scrollIntoView({ block: "center" }); }
  function dire(t) { var m = $("cp-msg"); zone.after(m); msg(m, t); }
  // Rétractation : seul le serveur sait, après coup, si elle annule tout ou seulement une hausse (« effet »).
  function bilanRetr(j) {
    var p = Number(j.rembourse) || 0, m = Number(j.a_la_main) || 0;   // « a_la_main » : ce que Stripe n'a pas pu rendre, compris dans « rembourse »
    var rendu = (m <= 0 ? T.retrRendu : m < p ? T.retrPartie : T.retrARendre).replace("{p}", eur(p)).replace("{m}", eur(m));
    if (j.effet !== "hausse_annulee") return p > 0 ? T.retrFait + " " + rendu : T.retrRien;
    return T.retrHausse + " " + (j.formule ? T.retrAvant.replace("{f}", j.formule.replace("Soutien", T.rSoutien)) : T.retrMain) + " " + (p > 0 ? rendu + (j.complement ? " " + T.retrCompl : "") : j.complement ? T.retrCalcul : T.retrZero);
  }
  function eur(x) { var n = x.toFixed(2); return EN ? "€" + n : n.replace(".", ",") + " €"; }
  function eurR(x) { return eur(x).replace(/[.,]00/, ""); }   // montants ronds du Soutien : « 3 € », pas « 3,00 € »
  function date(s) { var d = s ? new Date(s).toLocaleDateString(EN ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }) : ""; return EN ? d : d.replace(/^1 /, "1er "); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function aal(jeton) { try { return JSON.parse(atob(jeton.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).aal; } catch (e) { return ""; } }

  // Session : sessionStorage seulement (fermée avec l'onglet), jamais dans l'adresse.
  var S = null;
  try { S = JSON.parse(sessionStorage.getItem(STOCK) || "null"); } catch (e) { S = null; }
  function garder(j) {
    S = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600), email: (j.user && j.user.email) || (S && S.email) || "" };
    try { sessionStorage.setItem(STOCK, JSON.stringify(S)); } catch (e) { /* navigation privée stricte : la session reste en mémoire */ }
  }
  function oublier() { S = null; try { sessionStorage.removeItem(STOCK); } catch (e) {} }

  function auth(chemin, corps, jeton, methode) {
    var h = { apikey: CLE, "Content-Type": "application/json" };
    if (jeton) h.Authorization = "Bearer " + jeton;
    return fetch(SB + "/auth/v1/" + chemin, { method: methode || "POST", headers: h, body: corps ? JSON.stringify(corps) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, statut: r.status, j: j }; }); });
  }
  // Jeton valide (rafraîchi s'il expire dans moins d'une minute).
  function jeton() {
    if (!S) return Promise.reject(new Error(T.E.AUTH));
    if (S.expires_at - 60 > Date.now() / 1000) return Promise.resolve(S.access_token);
    return auth("token?grant_type=refresh_token", { refresh_token: S.refresh_token }).then(function (r) {
      if (!r.ok || !r.j.access_token) { oublier(); throw new Error(T.E.AUTH); }
      garder(r.j); return S.access_token;
    });
  }

  function afficher(quoi) {
    fConn.hidden = quoi !== "connexion"; fCode.hidden = quoi !== "code"; bloc.hidden = quoi !== "compte";
    if ($("cp-entree")) $("cp-entree").hidden = quoi === "compte";
    var cible = quoi === "connexion" ? $("cp-email") : quoi === "code" ? $("cp-totp") : null;
    if (cible) cible.focus();
  }

  /* ---------- Connexion ---------- */
  var facteur = null;
  fConn.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = $("cp-email").value.trim(), mdp = $("cp-mdp").value;
    if (!email || !mdp) { msg(fConn, T.champs); return; }
    var b = fConn.querySelector("[type=submit]"); b.disabled = true; msg(fConn, T.connexion);
    auth("token?grant_type=password", { email: email, password: mdp }).then(function (r) {
      if (!r.ok || !r.j.access_token) throw new Error(r.statut === 400 || r.statut === 401 ? T.identifiants : T.erreur);
      garder(r.j); $("cp-mdp").value = "";
      return apresConnexion();
    }).catch(function (err) { msg(fConn, err instanceof TypeError ? T.reseau : err.message); }).then(function () { b.disabled = false; });
  });
  // Même règle que l'app : facteur TOTP vérifié (hors facteurs « admin ») → code demandé pour passer en aal2.
  function apresConnexion() {
    if (aal(S.access_token) === "aal2") return montrerCompte();
    return auth("user", null, S.access_token, "GET").then(function (r) {
      var f = ((r.j && r.j.factors) || []).filter(function (x) { return x.factor_type === "totp" && x.status === "verified" && !/^admin/i.test(x.friendly_name || ""); })[0];
      if (!f) return montrerCompte();
      facteur = f.id; $("cp-totp").value = ""; msg(fCode, ""); afficher("code");
    });
  }
  fCode.addEventListener("submit", function (e) {
    e.preventDefault();
    var code = $("cp-totp").value.replace(/\D/g, "");
    if (code.length !== 6) { msg(fCode, T.code); return; }
    var b = fCode.querySelector("[type=submit]"); b.disabled = true; msg(fCode, "");
    auth("factors/" + encodeURIComponent(facteur) + "/challenge", {}, S.access_token).then(function (r) {
      if (!r.ok || !r.j.id) throw new Error(T.erreur);
      return auth("factors/" + encodeURIComponent(facteur) + "/verify", { challenge_id: r.j.id, code: code }, S.access_token);
    }).then(function (r) {
      if (!r.ok || !r.j.access_token) throw new Error(T.codeFaux);
      garder(r.j); return montrerCompte();
    }).catch(function (err) { msg(fCode, err instanceof TypeError ? T.reseau : err.message); }).then(function () { b.disabled = false; });
  });
  $("cp-oubli").addEventListener("click", function () {
    var email = $("cp-email").value.trim();
    if (!email) { msg(fConn, T.oubliEmail); $("cp-email").focus(); return; }
    auth("recover", { email: email, gotrue_meta_security: {} }).then(function () { msg(fConn, T.oubliOk); }, function () { msg(fConn, T.reseau); });
  });
  document.querySelectorAll("[data-cp-sortir]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (S) auth("logout?scope=local", null, S.access_token).catch(function () {});
      oublier(); A = null; zone.textContent = ""; msg(bloc, ""); document.dispatchEvent(new CustomEvent("rt-compte:sortie")); afficher("connexion");
    });
  });

  /* ---------- État de l'abonnement ---------- */
  var A = null, pub = null;
  function rpc(nom, j) {
    var h = { apikey: CLE, "Content-Type": "application/json" };
    if (j) h.Authorization = "Bearer " + j;
    return fetch(SB + "/rest/v1/rpc/" + nom, { method: "POST", headers: h, body: "{}" }).then(function (r) {
      if (r.status === 401) throw new Error(T.E.AUTH);   // session refusée : on redemande la connexion
      return r.ok ? r.json() : null;   // 404 = fonction pas encore créée : vente fermée
    });
  }
  function montrerCompte() {
    afficher("compte");
    bloc.querySelectorAll(".cp-qui").forEach(function (x) { x.textContent = S.email || ""; });
    document.dispatchEvent(new CustomEvent("rt-compte:connecte"));   // rubriques de l'espace (compte-espace.js)
    return charger();
  }
  // Petit accès partagé avec compte-espace.js : jeton à jour, appels Auth, état de l'abonnement, déconnexion.
  window.RT_COMPTE = {
    EN: EN, SB: SB, CLE: CLE,
    jeton: function () { return jeton(); },
    auth: function (chemin, corps, j, methode) { return auth(chemin, corps, j, methode); },
    email: function () { return S && S.email || ""; },
    acces: function () { return A; },
    etat: function () { return etat(); },
    sortir: function () { var b = document.querySelector("[data-cp-sortir]"); if (b) b.click(); }
  };
  function charger() {
    return jeton().then(function (j) { return rpc("rt_mon_acces", j); })
      .then(function (r) { A = r && typeof r.pack === "string" ? r : null; }, function (e) { if (e.message === T.E.AUTH) throw e; A = null; })
      .then(function () {
        if (!A || !A.paiement_actif) return;
        return rpc("rt_paiement_public").then(function (p) { pub = p; }, function () { pub = null; });
      })
      .then(function () { dessiner(); document.dispatchEvent(new CustomEvent("rt-compte:acces")); })
      .catch(function (e) { oublier(); afficher("connexion"); msg(fConn, e.message); });
  }

  // État de la formule, structuré : nom, mode de paiement, état (pastille), prix, phrase, suite. Sert à l'onglet Abonnement
  // et à la vue d'ensemble (compte-espace.js).
  function etat() {
    var d = function (x) { return date(x); };
    if (!A || !A.paiement_actif || A.pack === "complet") return { nom: T.nomComplet, mode: "", etat: T.etatOffert, ton: "ok", prix: "", ligne: T.lComplet };
    // Essai sans carte (comptes d'avant le 02/01/2027) ou essai résilié : rien ne sera prélevé. L'essai avec carte est décrit plus bas, avec sa formule.
    var ec = essaiCarte();
    if (A.essai && !ec) return { nom: T.nomEssai, mode: "", etat: T.etatEssai, ton: "info", prix: "", ligne: (A.resilie_le ? T.lResilie : T.lEssai).replace("{d}", d(A.essai_fin)) };
    if (A.pack === "decouverte" && !clipsSeul()) return { nom: T.nomDec, mode: "", etat: T.etatDec, ton: "ok", prix: "", ligne: T.lDec + (A.essai_disponible ? " " + T.decEssai : A.essai_fin ? " " + T.decEssaiPris : "") };
    if (A.pack === "lecture_seule" && !clipsSeul()) return { nom: T.nomLecture, mode: "", etat: T.etatLecture, ton: "off", prix: "", ligne: T.lLecture };
    if (A.formule === "fondateur") return { nom: NOMS.fondateur, mode: "", etat: T.etatActif, ton: "ok", prix: T.prixUneT.replace("{p}", eur(PRIX.fondateur)), ligne: T.lFondateur.replace("{d}", d(A.payee_jusqu_au)) };
    var due = A.formule_due, ach = achetee(), f = PRIX[A.formule] ? A.formule : "pro", clips = A.option_clips && avecOption(f), mois = A.periode !== "saison", sout = Number(A.soutien) || 0;
    var prix = (PRIX[ach.f] ? prixDe(ach.f, ach.clips, mois ? 0 : 1) : PRIX[f][mois ? 0 : 1]) + sout * (mois ? 1 : 8);
    return {
      nom: NOMS[f] + (clips ? " + REF CLIPS" : "") + (sout ? " + " + T.rSoutien.toLowerCase() : ""), mode: mois ? T.modeMois : T.modeSaison,
      etat: ec ? T.etatEssai : A.resilie_le ? T.etatResilie : T.etatActif, ton: ec ? "info" : A.resilie_le ? "warn" : "ok",
      prix: prixInconnu() ? "" : (mois ? T.prixMoisT : T.prixSaisonT).replace("{p}", eur(prix)),
      ligne: ec ? T.lEssaiCarte.replace("{d}", d(A.essai_fin)).replace("{q}", +finEssai() === Date.parse(A.essai_fin) ? T.ceJour : T.leJour.replace("{d}", d(finEssai().toISOString()))).replace("{p}", eur(prix))
        : (A.resilie_le ? T.lResilie : mois ? T.lMois : T.lSaison).replace("{d}", d(A.payee_jusqu_au)),
      suite: due ? T.suiteLe.replace("{f}", nomDe(due.formule, due.clips)).replace("{d}", d(due.le)) : A.formule_suivante && !A.resilie_le ? T.suite.replace("{f}", nomDe(A.formule_suivante, A.clips_suivant)) : ""
    };
  }
  // « decouverte » : la formule gratuite, donnée par le serveur à la place de lecture_seule quand elle est ouverte.
  function sansFormule() { return A.pack === "lecture_seule" || A.pack === "decouverte"; }
  function nomDe(f, clips) { return NOMS[f] + (clips && avecOption(f) ? " + REF CLIPS" : ""); }
  // Achat à la saison pendant un mois déjà payé : « formule » est celle qui reste ouverte jusqu'au bout du mois, « formule_due » { le, formule, clips }
  // celle qui est achetée. Le serveur compte toute différence depuis la formule achetée.
  function achetee() { var x = A.formule_due; return x ? { f: x.formule, clips: !!x.clips } : { f: A.formule, clips: !!A.option_clips }; }
  // Base sans « formule_due » : à la saison, impossible de savoir si le changement prévu est une baisse choisie ou la formule achetée. Aucun montant alors.
  function prixInconnu() { return A.periode === "saison" && !!A.formule_suivante && A.formule_due === undefined; }
  // Fin réelle de ce qui est payé : au mois, le serveur ajoute 3 jours de marge à la date d'accès (MARGE_MOIS).
  function finPayee() { return (Date.parse(A.payee_jusqu_au) || 0) - (A.periode === "mois" ? 3 * 864e5 : 0); }
  // Résilié au mois mais encore payé : « creer » au mois remet l'abonnement en route, sans page Stripe.
  function repriseOk() { return !!A.resilie_le && A.periode === "mois" && !!PRIX[A.formule] && finPayee() > Date.now(); }
  // « REF CLIPS seul » payé : le serveur donne pack = lecture_seule (l'app n'est pas comprise) et clips = true.
  function clipsSeul() { return A.formule === "clips" && A.clips === true; }
  // Saison suivante payable dès le 1er juillet (même règle que « creer » côté serveur), une seule fois.
  function renouveler() { return A.formule !== "fondateur" && A.periode === "saison" && [6, 7].indexOf(new Date().getMonth()) >= 0 && Date.parse(A.payee_jusqu_au) > Date.now() && Date.parse(A.payee_jusqu_au) < Date.UTC(finSaison(), 7, 31); }
  // Essai avec carte : la carte est enregistrée, le premier prélèvement est prévu à la fin de l'essai.
  function essaiCarte() { return !!A.essai && !!A.au_mois_en_cours; }
  // Premier prélèvement d'un essai avec carte : le jour où il finit ; au mois, reporté au 1er septembre s'il tombe en juillet-août.
  function finEssai() { var x = new Date(A.essai_fin), m = x.getMonth(); return A.periode !== "saison" && (m === 6 || m === 7) ? new Date(x.getFullYear(), 8, 1) : x; }
  // Abonnement lancé mais rien encore payé (essai avec carte, ou premier prélèvement reporté au 1er septembre) : « changer » remplace la formule sans rien prélever.
  function avantPaiement() { return !!A.au_mois_en_cours && (!!A.essai || !(Date.parse(A.payee_jusqu_au) > Date.now())); }
  function abonneEnCours() {
    return !renouveler() && !A.resilie_le && Array.isArray(PRIX[A.formule]) && A.formule !== "option"
      && (avantPaiement() || (A.etat === "actif" && (clipsSeul() || (!sansFormule() && A.formule !== "clips"))));
  }
  // « Résilier votre contrat » : au mois et pendant l'essai (un prélèvement est prévu), mais aussi à la saison et pour Fondateur (le serveur note la demande et la confirme par mail).
  function resiliable() { return !!A.au_mois_en_cours || (!A.resilie_le && (A.periode === "saison" || A.formule === "fondateur") && Date.parse(A.payee_jusqu_au) > Date.now()); }
  // Option REF CLIPS : seulement avec Essentiel et Pro (liste officielle du 12/12) ; Élite (« elite » côté serveur) l'inclut.
  function avecOption(f) { return f === "essentiel" || f === "pro"; }
  // Prélèvements au mois (même règle que le serveur) : 1er au plus tard d'aujourd'hui, fin d'essai, fin de période payée ;
  // reporté au 1er septembre s'il tombe en juillet-août ; puis un par mois jusqu'en juin inclus.
  function debut() { return Math.max(Date.now(), A.essai_fin ? Date.parse(A.essai_fin) || 0 : 0, A.payee_jusqu_au ? finPayee() : 0); }
  // Un paiement à la saison fait en juillet-août couvre la saison suivante.
  function finSaison() { var d = new Date(); return d.getFullYear() + (d.getMonth() >= 6 ? 1 : 0); }
  // Date du premier prélèvement au mois, pour le récapitulatif.
  function premier() {
    var t = debut(), d = new Date(t), m = d.getMonth();
    if (m === 6 || m === 7) return T.leJour.replace("{d}", date(new Date(d.getFullYear(), 8, 1).toISOString()));
    // Stripe refuse une date à moins de 49 h : le serveur prélève alors tout de suite (sauf en juillet-août).
    var ete = [6, 7].indexOf(new Date().getMonth()) >= 0;
    return !ete && t - Date.now() < 49 * 36e5 ? T.aujourdhui : T.leJour.replace("{d}", date(d.toISOString()));
  }
  // Prélèvement qui suit une reprise : à la fin du mois payé, reporté au 1er septembre s'il tombe en juillet-août.
  function suivant() { var x = new Date(finPayee()), m = x.getMonth(); return T.leJour.replace("{d}", date((m === 6 || m === 7 ? new Date(x.getFullYear(), 8, 1) : x).toISOString())); }
  function prixDe(f, clips, i) { return PRIX[f][i] + (clips && avecOption(f) ? PRIX.option[i] : 0); }
  // Effet d'un changement, mêmes règles que l'action « changer » du serveur : formule plus chère tout de suite, moins chère à la saison
  // suivante ; Soutien appliqué tout de suite au mois, jamais baissé en cours de saison (déjà payé). av, ap : { f, clips, sout }.
  function effet(av, ap, saison) {
    var i = saison ? 1 : 0, meme = ap.f === av.f && ap.clips === av.clips;
    var aClips = function (c) { return c.clips || c.f === "clips" || c.f === "elite"; };   // REF CLIPS déjà payé n'est jamais retiré en cours de saison
    var montee = !meme && (aClips(ap) || !aClips(av)) && prixDe(ap.f, ap.clips, i) > prixDe(av.f, av.clips, i);
    var g = montee ? ap : av, sout = saison ? Math.max(av.sout, ap.sout) : ap.sout, k = saison ? 8 : 1;
    var prix = prixDe(g.f, g.clips, i) + sout * k, hausse = Math.round((prix - prixDe(av.f, av.clips, i) - av.sout * k) * 100) / 100;
    return { rien: meme && sout === av.sout, deja: meme && ap.sout < av.sout && saison, montee: montee, plusTard: !meme && !montee,
      // garder l'option REF CLIPS rendrait ce changement immédiat
      perdClips: !meme && aClips(av) && !aClips(ap) && avecOption(ap.f) && prixDe(ap.f, true, i) > prixDe(av.f, av.clips, i), soutien: sout !== av.sout, hausse: Math.max(0, hausse), prix: prix };
  }

  // Appel à la fonction de paiement. Redirection seulement vers Stripe.
  function appel(corps) {
    return jeton().then(function (j) {
      return fetch(SB + "/functions/v1/paiement", { method: "POST", headers: { apikey: CLE, Authorization: "Bearer " + j, "Content-Type": "application/json" }, body: JSON.stringify(corps) })
        .catch(function () { throw new Error(T.reseau); });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || !j.ok) {
          // Mensualité en retard : le serveur donne la page Stripe où la payer ; toute autre adresse est ignorée.
          var facture = j.error === "PAIEMENT_REFUSE" && typeof j.url === "string" && /^https:\/\/invoice\.stripe\.com\//.test(j.url), err = new Error(facture ? T.retard : T.E[j.error] || T.erreur);
          if (facture) err.facture = j.url;
          throw err;
        }
        return j;
      });
    });
  }
  function allerStripe(url) {
    if (typeof url === "string" && /^https:\/\/(checkout|billing)\.stripe\.com\//.test(url)) { location.href = url; return true; }
    return false;
  }

  // Téléphone : les cartes défilent, celle qui est choisie est amenée à l'écran.
  function centrer() {
    var x = zone.querySelector('.ch-c input:checked'), g = zone.querySelector(".ch-cartes"); if (!x || g.scrollWidth <= g.clientWidth) return;
    var c = x.parentNode.getBoundingClientRect(), r = g.getBoundingClientRect(); g.scrollLeft += c.left - r.left - (r.width - c.width) / 2;
  }
  window.addEventListener("hashchange", function () { setTimeout(centrer, 0); });   // onglet ouvert après coup
  function dessiner() {
    var e = etat();
    var carte = '<div class="ab-carte"><div class="ab-l1"><p class="ab-nom">' + esc(e.nom) + (e.mode ? " <span>" + esc(e.mode) + "</span>" : "") + "</p>" +
      '<span class="cx-pill t-' + e.ton + '">' + esc(e.etat) + "</span></div>" +
      (e.prix ? '<p class="ab-prix">' + esc(e.prix) + "</p>" : "") + '<p class="ab-ligne">' + esc(e.ligne) + "</p>" +
      (e.suite ? '<p class="ab-ligne ab-suite">' + esc(e.suite) + "</p>" : "") + "</div>";
    if (!A || !A.paiement_actif) { zone.innerHTML = carte + '<p class="cp-aide ab-aide">' + esc(T.fermeAide) + "</p>"; return; }
    var s = A.formule_souhaitee || {}, changer = abonneEnCours(), renouv = renouveler(), rep = repriseOk(), ach = achetee(), attente = changer && !A.formule_due && !!A.formule_suivante;
    // Gamme montrée : celle du lien (?gamme=otm), sinon celle du compte. Un bouton sous les cartes passe à l'autre.
    var gamme = gammeVue || (A.gamme === "otm" || A.gamme === "arbitre" ? A.gamme : gammeDe(A.formule)), otm = gamme === "otm", avP = changer && avantPaiement(), resil = resiliable();
    var choixF = (A.formule_due ? ach.f : A.formule_suivante) || A.formule || (s.formule === "ess" ? "essentiel" : s.formule) || "elite";
    if (!PRIX[choixF] || (changer && choixF === "clips") || gammeDe(choixF) !== gamme) choixF = HAUT[gamme];
    var fondateur = pub && pub.fondateur_ouvert && A.formule !== "fondateur" && !changer && !otm;
    var per = A.periode || s.periode;
    // Soutien (D25) : montré seulement quand la fonction paiement l'accepte (rt_paiement_public.soutien_ouvert, posé par PACKS).
    var soutienOk = !!(pub && pub.soutien_ouvert), soutien0 = Number(A.soutien) || 0;
    var mS = function (m, sa) { return '<span data-m>' + m + '</span><span data-s>' + sa + "</span>"; };
    // Page de choix, direction A retenue par Clément (19/12) : sobre, peu de texte, Élite au centre, caisse en une ligne.
    // Mois qui restent à payer jusqu'en juin : la saison ne fait gagner « près de 20 % » que sur dix mois.
    var mDeb = new Date(debut()).getMonth(), nMois = mDeb >= 6 ? 18 - Math.max(mDeb, 8) : 6 - mDeb;
    var cartes = GAMMES[gamme].map(function (k) {
      return '<label class="ch-c ch-' + (k === HAUT[gamme] ? "elite" : k) + '"><input type="radio" name="cp-f" value="' + k + '"' + (k === choixF ? " checked" : "") + ">" +
        (k === HAUT[gamme] ? '<span class="ch-badge">' + T.plusComplet + "</span>" : "") +
        ((changer || rep) && k === ach.f ? '<span class="ch-badge ch-act">' + T.tag + "</span>" : "") +
        '<span class="ch-nom">' + esc(NOMS[k]) + "</span>" +
        '<span class="ch-prix">' + mS("<b>" + eur(PRIX[k][0]) + "</b> " + T.parMoisCourt, "<b>" + eur(PRIX[k][1]) + "</b> " + T.laSaison) + "</span>" +
        '<span class="ch-sous">' + mS(nMois === 10 ? T.dixMois : T.moisRestants.replace("{n}", nMois).replace("{s}", nMois > 1 ? "s" : ""), (PRIX[k][0] * nMois > PRIX[k][1] ? T.auLieu : T.auMoisFerait).replace("{p}", eur(PRIX[k][0] * nMois))) + "</span>" +
        '<ul class="ch-liste">' + LISTES[k].map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" +
        '<span class="ch-choix" aria-hidden="true"><span>' + T.choisir + "</span><span>" + T.choisie + "</span></span></label>";
    }).join("");
    var seul = changer || otm ? "" : '<label class="ch-seul"><input type="radio" name="cp-f" value="clips"' + (choixF === "clips" ? " checked" : "") + ">" +
      T.seulT + " <b>" + esc(NOMS.clips) + ", " + mS(eur(PRIX.clips[0]) + " " + T.parMoisCourt, eur(PRIX.clips[1]) + " " + T.laSaison) + "</b></label>";
    var fond = fondateur ? '<label class="ch-fond"><input type="radio" name="cp-f" value="fondateur"' + (choixF === "fondateur" ? " checked" : "") + ">" +
      '<span class="ch-fond-t"><b>' + esc(T.fondTag) + "</b>" + esc(T.fondTitre) + "</span>" +
      '<span class="ch-fond-p">' + eur(PRIX.fondateur) + " <small>" + T.uneFoisC + "</small></span>" +
      '<span class="ch-fond-b" aria-hidden="true"><span>' + T.fondBtn + "</span><span>" + T.choisie + "</span></span></label>" : "";
    var tg = '<fieldset class="ch-tg" id="cp-per"' + (changer || renouv ? " hidden" : "") + '><legend class="sr">' + T.periodeL + "</legend>" +
      '<label><input type="radio" name="cp-per" value="mois"' + (per !== "saison" ? " checked" : "") + "><span>" + T.auMoisL + "</span></label>" +
      '<label><input type="radio" name="cp-per" value="saison"' + (per === "saison" ? " checked" : "") + "><span>" + T.saisonL + "" + (nMois === 10 ? " <em>" + T.moins20 + "</em>" : "") + "</span></label></fieldset>";
    var option = '<label class="ch-opt" id="cp-clips-l"><input type="checkbox" id="cp-clips"' + ((A.formule_due ? ach.clips : A.formule_suivante ? A.clips_suivant : A.option_clips || s.clips) ? " checked" : "") + "> " +
      T.ajout + ' <b id="cp-clips-p"></b></label>';
    // Soutien (D25) : montré seulement quand la fonction paiement l'accepte. Pastilles à cocher, une seule à la fois, aucune = pas de soutien.
    var sout = soutienOk ? '<fieldset class="ch-sout" id="cp-sout-l"><legend>' + T.soutienT + " <span>" + T.facultatif + "</span></legend>" + [1, 3, 5].map(function (v) {
        return '<label><input type="checkbox" name="cp-sout-n" value="' + v + '"' + (soutien0 === v ? " checked" : "") + "><span>" + mS("+" + eurR(v), "+" + eurR(v * 8)) + "</span></label>";
      }).join("") + '<span class="ch-unite">' + mS(T.parMoisCourt, T.laSaison) + "</span></fieldset>" : "";
    // Code de réduction : seulement pour un nouvel achat (le serveur n'en prend pas sur un changement de formule).
    var codeL = changer ? "" : '<div class="ch-code" id="cp-offre-l"><label>' + T.codeL + ' <input id="cp-offre" maxlength="24" autocapitalize="characters" autocomplete="off" spellcheck="false"></label>' +
      '<button type="button" class="btn btn-ghost" id="cp-offre-b">' + T.codeB + '</button><p id="cp-offre-m" role="status"></p></div>';
    var caisse = '<div class="ch-caisse">' + sout + codeL +
      '<div id="cp-renon-l" class="ch-legal"><label><input type="checkbox" id="cp-renon"> <span>' + T.renonceC + "</span></label>" +
      '<label><input type="checkbox" id="cp-majeur"> <span>' + T.majeurC + "</span></label></div>" +
      '<div class="ch-paie"><p class="ch-recap"><b id="cp-tot"></b><span id="cp-total"></span><span class="ch-apercu" id="cp-apercu" role="status"></span></p>' +
      '<button type="button" class="btn btn-gold ch-payer" id="cp-payer">' + (changer ? T.valider : T.payer) + "</button></div></div>";
    var formulaire = '<div class="ch-tete">' + (changer ? "" : "<h3>" + (renouv ? T.renouvT.replace("{a}", (finSaison() - 1) + "-" + finSaison()) : rep ? T.reprT : T.chTitre) + "</h3>") + tg + "</div>" +
      fond + '<fieldset class="ch-cartes"><legend class="sr">' + T.formule + "</legend>" + cartes + "</fieldset>" + seul + option +
      '<p class="ch-gamme"><button type="button" class="btn btn-ghost btn-sm" id="cp-gamme">' + (otm ? T.gammeArb : T.gammeOtm) + "</button></p>" + caisse;
    var bas = (resil ? '<button type="button" class="btn btn-ghost btn-sm" id="cp-resil">' + T.resilier + "</button>" : "") +
      (A.retractation_jusqu_au ? '<button type="button" class="btn btn-ghost btn-sm" id="cp-retr">' + T.retracter + "</button>" : "");
    zone.innerHTML = carte +
      '<div class="cp-actions ab-actions">' +
        (changer ? '<button type="button" class="btn btn-gold" id="cp-changer" aria-expanded="false" aria-controls="cp-form">' + T.changerT + "</button>" : "") +
        (A.client_stripe ? '<a class="btn btn-ghost" href="#paiement">' + T.voirFactures + "</a>" : "") + "</div>" +
      // Fondateur, ou saison résiliée qui va à son terme : le serveur refuse un achat par-dessus, pas de page de choix.
      ((A.formule === "fondateur" && !sansFormule()) || (!!A.resilie_le && A.periode === "saison" && !renouv && Date.parse(A.payee_jusqu_au) > Date.now()) ? ""
        : '<div class="ab-form ch' + (otm ? " ch-otm" : "") + '" id="cp-form"' + (changer ? " hidden" : "") + ">" + formulaire + "</div>") +
      (resil ? '<div class="cp-conf" id="cp-conf" hidden></div>' : "") +   // récapitulatif de résiliation, rempli par le serveur au clic
      (A.retractation_jusqu_au ? '<div class="cp-conf" id="cp-retr-conf" hidden><p><b>' + esc(T.retrT.replace("{d}", date(A.retractation_jusqu_au))) + "</b></p><ul><li>" + (A.decouverte_ouverte ? T.r1D : T.r1) + "</li><li>" + T.r2 + "</li></ul>" +
        '<div class="cp-actions"><button type="button" class="btn cp-danger" id="cp-retr-oui">' + T.retrOui + '</button><button type="button" class="btn btn-ghost" id="cp-retr-non">' + T.annuler + "</button></div></div>" : "") +
      (bas ? '<p class="ab-bas">' + bas + "</p>" : "");
    if ($("cp-changer")) $("cp-changer").addEventListener("click", function () {
      var ouvert = $("cp-form").hidden; $("cp-form").hidden = !ouvert; this.setAttribute("aria-expanded", String(ouvert));
      if (ouvert) { var x = zone.querySelector('input[name="cp-f"]:checked'); if (x) x.focus(); centrer(); }
    });

    centrer();
    var offre = null;
    // La réduction s'applique-t-elle à ce choix ? Le serveur reste seul juge au paiement.
    function offreVaut(f, saison) { return !!offre && f !== "fondateur" && (!offre.formule || offre.formule === f) && (!offre.periode || offre.periode === (saison ? "saison" : "mois")) && !(offre.type === "mois" && saison); }
    function direOffre(saison) {
      if (offre.type === "mois") return (offre.valeur > 1 ? T.offMois.replace("{n}", offre.valeur) : T.offMois1);
      return "−" + (offre.type === "pourcent" ? offre.valeur + (EN ? "%" : " %") : eur(offre.valeur / 100)) + (saison ? "" : offre.duree_mois > 1 ? " " + T.offN.replace("{n}", offre.duree_mois) : " " + T.off1);
    }
    function chercherOffre(code) {
      return appel({ action: "offre", code: code }).then(function (j) { if (!$("cp-offre-m")) return; if (j.offre) offre = j.offre; total(); if (code && !j.offre) $("cp-offre-m").textContent = T.codeNon; }, function (e) { if (code && $("cp-offre-m")) $("cp-offre-m").textContent = e.message; });
    }
    function total() {
      var fx = zone.querySelector('input[name="cp-f"]:checked'), f = fx ? fx.value : choixF, coche = zone.querySelector('input[name="cp-per"]:checked');
      var saison = changer || renouv ? A.periode === "saison" : !!coche && coche.value === "saison";
      var un = f === "fondateur", opt = avecOption(f), clips = opt && $("cp-clips").checked, i = saison ? 1 : 0;
      var sn = zone.querySelector('input[name="cp-sout-n"]:checked');
      var sv = un ? 0 : soutienOk ? (sn ? Number(sn.value) : 0) : changer ? soutien0 : 0;
      $("cp-form").classList.toggle("ch-saison", saison && !un);
      $("cp-per").hidden = changer || renouv || un;
      $("cp-clips-l").hidden = !opt;
      if (soutienOk) $("cp-sout-l").hidden = un;
      $("cp-clips-p").textContent = "+" + eur(PRIX.option[i]) + " " + (saison ? T.laSaison : T.parMoisCourt);
      var t = un ? PRIX.fondateur : PRIX[f][i] + (clips ? PRIX.option[i] : 0) + sv * (saison ? 8 : 1);
      var paye = true, rien = false, prevu = false, reprise = rep && !saison && !un;
      var essaiOk = !changer && !renouv && !un && !!A.essai_disponible;   // essai de 15 jours avec carte : le serveur reste seul juge au paiement
      var note = essaiOk ? T.essaiNote : un ? T.recapUn : saison ? T.recapSaison.replace("{a}", finSaison()) : T.recapMois.replace("{d}", premier());
      if (changer) {
        var e = effet({ f: ach.f, clips: ach.clips, sout: soutien0 }, { f: f, clips: clips, sout: sv }, saison);
        // Au mois, une formule moins chère commence au prochain prélèvement, Soutien compris : rien à payer maintenant.
        if (e.plusTard && !saison) { e.hausse = 0; e.soutien = false; }
        // Revenir à la formule payée l'annule, si le serveur l'accepte.
        prevu = attente && f === A.formule_suivante && clips === !!A.clips_suivant && sv === soutien0; var retour = attente && !saison && e.rien;
        paye = e.hausse > 0; rien = prevu || (e.rien && !retour);
        $("cp-payer").textContent = retour ? T.garder : e.plusTard && !paye ? (!saison ? T.enregistrer : T.validerTard) : T.valider;
        note = prevu ? T.prevue : retour ? T.gardee : [e.deja ? T.soutPaye : rien ? T.actuelle : "", e.plusTard && !saison ? T.tard : e.perdClips ? T.gardeClips : e.plusTard ? T.moins : "",
          paye ? (!saison ? T.nouveau.replace("{p}", eur(e.prix)) : e.hausse < 0.5 ? T.offerte : T.diff.replace("{p}", eur(e.hausse))) : e.montee || (e.soutien && !saison) ? T.baisse.replace("{p}", eur(e.prix)) : ""].filter(Boolean).join(" ");
      }
      // Rien n'est encore payé (essai avec carte, prélèvement reporté) : la nouvelle formule remplace l'ancienne, même date de premier prélèvement.
      if (avP) { paye = false; rien = f === ach.f && clips === ach.clips && sv === soutien0; $("cp-payer").textContent = T.valider;
        note = rien ? T.actuelle : T.avPaie.replace("{d}", A.essai ? T.leJour.replace("{d}", date(finEssai().toISOString())) : premier()).replace("{p}", eur(t)); }
      else if (changer && prixInconnu()) { paye = !prevu; rien = prevu; note = prevu ? T.prevue : T.montant; $("cp-payer").textContent = T.enregistrer; }
      // Récapitulatif en une ligne : « Élite + REF CLIPS + soutien · 6,99 € / mois », puis la date ou l'effet du changement.
      var nom = un ? NOMS.fondateur : NOMS[f] + (clips ? " + REF CLIPS" : "") + (sv ? " + " + T.rSoutien.toLowerCase() : "");
      $("cp-tot").textContent = nom + " · " + eur(t) + (un ? " " + T.uneFoisC : " " + (saison ? T.laSaison : T.parMoisCourt));
      $("cp-total").textContent = note;
      if (reprise) {   // mêmes règles que « creer » : une formule plus basse attend la prochaine mensualité, Soutien compris
        var v = effet({ f: A.formule, clips: !!A.option_clips, sout: soutien0 }, { f: f, clips: clips, sout: sv }, false);
        var plus = !v.plusTard && v.hausse > 0, p = eur(t);
        $("cp-total").textContent = (v.plusTard ? T.reprBas.replace("{a}", nomDe(A.formule, A.option_clips)).replace("{f}", nomDe(f, clips)) : plus ? T.reprHausse.replace("{h}", eur(v.hausse)) : T.reprRien)
          .replace("{d}", v.plusTard ? suivant().replace(/^./, function (x) { return x.toUpperCase(); }) : suivant()).replace("{p}", p);
        $("cp-payer").textContent = plus ? T.reprPaie : T.reprB.replace("{p}", p);
      } else if (!changer) $("cp-payer").textContent = essaiOk ? T.essaiB : un || saison ? T.payerP.replace("{p}", eur(t)) : T.abonnerC;
      if (un || f === "elite" || f === "clips" || clips) $("cp-total").textContent = [$("cp-total").textContent, T.macSeul].filter(Boolean).join(" · ");   // dit avant de payer
      if ($("cp-offre-l")) {
        $("cp-offre-l").hidden = un || reprise;
        if (!un && !reprise && !essaiOk && offreVaut(f, saison) && saison) $("cp-payer").textContent = T.payer;   // le montant réduit est celui de la page de paiement
        if (offre) $("cp-offre-m").textContent = offreVaut(f, saison) ? T.offOui.replace("{r}", direOffre(saison)).replace("{c}", offre.code) : T.offPas.replace("{c}", offre.code);
      }
      $("cp-renon-l").hidden = !paye;
      $("cp-payer").disabled = rien || (!$("cp-renon-l").hidden && !($("cp-renon").checked && $("cp-majeur").checked));
      var c = { formule: f, periode: saison ? "saison" : "mois", clips: clips, soutien: sv, paye: paye, reprise: reprise };
      if (changer || reprise) $("cp-apercu").textContent = ""; else apercu(c);
      return c;
    }
    // Obligation de payer écrite près du bouton : la phrase de la page de paiement (« 0,00 € aujourd'hui, puis X € le … »), demandée au serveur, rien n'est créé.
    var vu = "";
    function apercu(c) {
      var cle = [c.formule, c.periode, c.clips, c.soutien].join("|"), corps = { action: "creer", apercu: true, retour: EN ? "compte_en" : "compte", formule: c.formule, periode: c.periode, clips: c.clips, acces_immediat: true, majeur: true };
      if (cle === vu) return;
      vu = cle; $("cp-apercu").textContent = "";
      if (soutienOk) corps.soutien = c.soutien;
      appel(corps).then(function (j) { if (vu === cle && $("cp-apercu")) $("cp-apercu").textContent = (j.apercu && j.apercu.texte) || ""; }, function () {});
    }
    if (zone.querySelector('input[name="cp-f"]')) {
      zone.querySelectorAll("#cp-form input").forEach(function (x) { x.addEventListener("change", function () {
        if (x.name === "cp-sout-n" && x.checked) zone.querySelectorAll('input[name="cp-sout-n"]').forEach(function (y) { if (y !== x) y.checked = false; });
        total();
      }); });
      total();
      if ($("cp-offre-b")) {
        chercherOffre("");   // une offre faite à cette personne s'affiche toute seule
        $("cp-offre-b").addEventListener("click", function () { var v = $("cp-offre").value.trim().toUpperCase(); if (v) chercherOffre(v); });
        $("cp-offre").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("cp-offre-b").click(); } });
      }
      $("cp-payer").addEventListener("click", function () {
        var b = $("cp-payer"), c = total(); b.disabled = true;
        dire(c.reprise || (changer && !c.paye) ? T.enreg : T.ouverture);
        var corps = { action: changer ? "changer" : "creer", retour: EN ? "compte_en" : "compte", formule: c.formule, periode: c.periode, clips: c.clips, renonciation: $("cp-renon").checked, acces_immediat: $("cp-renon").checked, majeur: $("cp-majeur").checked };
        if (soutienOk) corps.soutien = c.soutien;
        if (offre && corps.action === "creer" && !c.reprise && offreVaut(c.formule, c.periode === "saison")) corps.code = offre.code;
        appel(corps)
          .then(function (j) {
            if (j.url) { if (!allerStripe(j.url)) throw new Error(T.erreur); return; }
            if (j.effet === "saison_suivante") { A.formule_suivante = c.formule; A.clips_suivant = c.clips; dessiner(); annoncer(T.noteSaison); }
            else return charger().then(function () {
              var plusTard = j.effet === "echeance" ? T.echFait.replace("{f}", nomDe(c.formule, c.clips)) : "";
              annoncer([j.reprise ? T.reprFait : "", plusTard].filter(Boolean).join(" ") || T.fait);
            });
          })
          .catch(function (e) {
            dire(e.message); b.disabled = false;
            if (e.facture) { var a = document.createElement("a"); a.className = "btn btn-gold cp-regler"; a.href = e.facture; a.textContent = T.regler; $("cp-msg").append(a); }
            $("cp-msg").scrollIntoView({ block: "center" });
          });
      });
      $("cp-gamme").addEventListener("click", function () {
        var ouvert = !$("cp-form").hidden; gammeVue = otm ? "arbitre" : "otm"; dessiner();
        if (ouvert && $("cp-form").hidden) $("cp-changer").click();
        $("cp-form").scrollIntoView({ block: "start" });
      });
      // Lien « Choisir ma formule » de l'app et du site (D26) : mon-compte.html#choisir mène droit ici.
      if (location.hash === "#choisir" && !$("cp-form").hidden) setTimeout(function () { $("cp-form").scrollIntoView({ block: "start" }); }, 0);
    }
    // Résiliation directe : un récapitulatif (ce qui s'arrête, quand, le prélèvement annulé), puis le bouton final. Rien d'autre entre les deux.
    if ($("cp-resil")) {
      var fermer = function () { $("cp-conf").hidden = true; $("cp-resil").hidden = false; };
      $("cp-resil").addEventListener("click", function () {
        dire(T.rsCharge);
        appel({ action: "resilier", apercu: true }).then(function (j) {
          dire("");
          if (j.deja) { annoncer(T.rsDeja); return; }
          var r = j.recap || {}, pa = r.prelevement_annule, bas = MOINS[ach.f], choix = changer && !prixInconnu() && bas ? zone.querySelector('input[name="cp-f"][value="' + bas + '"]') : null;
          // Le serveur donne le nom en français (« Pro + REF CLIPS + Soutien ») : seuls ces trois mots changent en anglais.
          var f = String(r.formule || NOMS[A.formule] || "").replace("REF CLIPS seul", NOMS.clips).replace("Fondateur", NOMS.fondateur).replace("Soutien", T.rSoutien);
          $("cp-conf").innerHTML = "<p><b>" + esc(T.rsT.replace("{f}", f)) + "</b></p><ul>" +
            "<li>" + esc((r.jusqu_au ? T.rsGarde.replace("{d}", date(r.jusqu_au)) : T.rsFin).replace("{f}", f)) + "</li>" +
            "<li>" + esc((r.essai ? T.rsRien : T.rsPlus) + (pa ? " " + T.rsAnnule.replace("{p}", eur(pa.montant / 100)).replace("{d}", date(pa.le)) : "")) + "</li>" +
            "<li>" + T.rsMail + "</li></ul>" +
            '<div class="cp-actions"><button type="button" class="btn cp-danger" id="cp-oui">' + T.rsOui + '</button><button type="button" class="btn btn-ghost" id="cp-non">' + T.garder + "</button></div>" +
            '<p class="cp-aide rs-suite">' + (A.decouverte_ouverte ? T.rsDec : T.rsLect) + "</p>" +
            (choix ? '<div class="cp-actions"><button type="button" class="btn btn-ghost" id="cp-moins">' + esc(T.rsMoins.replace("{f}", NOMS[bas]).replace("{p}", (A.periode === "saison" ? T.prixSaisonT : T.prixMoisT).replace("{p}", eur(PRIX[bas][A.periode === "saison" ? 1 : 0])))) + "</button></div>" : "");
          $("cp-conf").hidden = false; $("cp-resil").hidden = true; $("cp-oui").focus(); $("cp-conf").scrollIntoView({ block: "center" });
          $("cp-non").addEventListener("click", function () { fermer(); $("cp-resil").focus(); });
          if (choix) $("cp-moins").addEventListener("click", function () {   // la formule d'en dessous : ouvre le changement de formule, déjà cochée
            fermer(); if ($("cp-form").hidden) $("cp-changer").click();
            choix.checked = true; total(); centrer(); $("cp-form").scrollIntoView({ block: "start" });
          });
          $("cp-oui").addEventListener("click", function () {
            $("cp-oui").disabled = true; dire(T.resil);
            appel({ action: "resilier" }).then(function (k) {
              return charger().then(function () { annoncer(T.resilFait.replace("{d}", k.jusqu_au ? T.resilFin.replace("{d}", date(k.jusqu_au)) + " " : "")); });
            }).catch(function (e) { dire(e.message); $("cp-oui").disabled = false; });
          });
        }).catch(function (e) { dire(e.message); });
      });
      // Liens « Résilier » des mails (?action=resilier) et du pied de page (#resilier) : le récapitulatif s'ouvre tout seul, une fois.
      if (ouvrirResil) setTimeout(function () { $("cp-resil").click(); }, 0);
    }
    ouvrirResil = false;
    if ($("cp-retr")) {
      $("cp-retr").addEventListener("click", function () { $("cp-retr-conf").hidden = false; $("cp-retr").hidden = true; $("cp-retr-oui").focus(); });
      $("cp-retr-non").addEventListener("click", function () { $("cp-retr-conf").hidden = true; $("cp-retr").hidden = false; $("cp-retr").focus(); });
      $("cp-retr-oui").addEventListener("click", function () {
        $("cp-retr-oui").disabled = true; dire(T.retrEnCours);
        appel({ action: "retracter" }).then(function (j) {
          return charger().then(function () { annoncer(bilanRetr(j)); });
        }).catch(function (e) { dire(e.message); $("cp-retr-oui").disabled = false; });
      });
    }
  }

  /* ---------- Démarrage ---------- */
  var retour = /[?&]paiement=(merci|annule)\b/.exec(location.search);
  if (retour) { try { history.replaceState(null, "", location.pathname + "#abonnement"); } catch (e) {} }
  function noterRetour() {
    if (!retour) return;
    annoncer(retour[1] === "merci" ? T.merci : T.annule);
    // Après un paiement réussi : la boutique Third Team (bloc « Équipe-toi » écrit par le serveur du site, equipe.js).
    if (retour[1] === "merci") document.querySelectorAll(".equipe-merci").forEach(function (x) { x.hidden = false; });
    if (retour[1] === "merci") setTimeout(charger, 6000);   // la confirmation de Stripe arrive quelques secondes après
  }
  if (S) {
    afficher("compte");
    jeton().then(apresConnexion).then(noterRetour, function () { oublier(); afficher("connexion"); });
  } else {
    afficher("connexion");
    if (retour) msg(fConn, retour[1] === "merci" ? T.merci : T.annule);
  }
})();
