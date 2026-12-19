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
  var PRIX = { essentiel: [2.49, 19.99], pro: [4.99, 39.99], elite: [6.99, 55.99], clips: [3.99, 31.99], option: [2.49, 19.99], fondateur: 34.99 };
  var NOMS = { essentiel: "Essentiel", pro: "Pro", elite: "Élite", clips: EN ? "REF CLIPS only" : "REF CLIPS seul", fondateur: EN ? "Founder" : "Fondateur" };
  // Contenu des cartes de la page de choix : 5 lignes reprises de Tarifs (liste officielle du 12/12).
  var LISTES = EN ? {
    essentiel: ["Appointments read automatically, 5x5 and 3x3", "Fees to the cent, mileage included", "Who owes you what: payments and delays", "Synced calendar", "Alerts: new game, cancellation, delay"],
    pro: ["Everything in Essentiel", "Yearly PDF export for your tax return", "Season statistics and venue map", "Rules: 30 AI questions a month", "Pre-filled game reports"],
    elite: ["Everything in Pro", "REF CLIPS on Mac and Windows", "Rules: 300 AI questions a month", "Quizzes adapted to your mistakes", "Progress: observations and goals"]
  } : {
    essentiel: ["Convocations 5x5 et 3x3 lues automatiquement", "Indemnités au centime, kilomètres compris", "Qui te doit quoi : paiements et retards", "Agenda synchronisé", "Notifications : nouveau match, annulation, retard"],
    pro: ["Tout Essentiel", "Export PDF de l'année pour ta déclaration", "Statistiques de saison et carte des salles", "Règlement : 30 questions par mois à l'IA", "Rapports de match pré-remplis"],
    elite: ["Tout Pro", "REF CLIPS sur Mac et Windows", "Règlement : 300 questions par mois à l'IA", "QCM adaptés à tes erreurs", "Progression : observations et axes de travail"]
  };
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
    suite: "Next season: {f}.", modeMois: "monthly", modeSaison: "per season",
    prixMoisT: "{p} a month", prixSaisonT: "{p} for the season", prixUneT: "{p} once",
    fermeAide: "Your plan, its payments and your invoices will show here as soon as subscriptions open.",
    voirFactures: "Payment and card", tag: "Your plan", parMoisCourt: "/ month",
    resilier: "Cancel my contract",
    avant: "Before you confirm the cancellation:", c1: "no new payment will be taken;", c2: "you keep your plan until {d}, the end of the period already paid;",
    c3: "then your account becomes read-only: your games, payments and exports stay visible;", c4: "you get a confirmation email.",
    confirmer: "Notify cancellation", annuler: "Back",
    chTitre: "Choose your plan", chEssai: "Your free trial runs until {d}. Nothing is charged before then.", periodeL: "Payment", moins20: "almost -20%",
    plusComplet: "Most complete", laSaison: "per season", dixMois: "September to June, nothing in summer", auLieu: "instead of {p} paid monthly",
    choisir: "Choose", choisie: "Selected", seulT: "Only REF CLIPS?", seulTxt: "Video analysis on Mac and Windows, without the app.",
    ajoutTxt: "Video analysis of your games on Mac and Windows.", inclus: "REF CLIPS is included in Élite.",
    soutienT: "I support the project", soutienTxt: "A small extra each month for an independent project. You get the Supporter badge in the app.",
    fondTag: "Founder offer · {n} places left out of 50", fondTitre: "Élite until 31 August 2028, for {p} once", fondTexte: "REF CLIPS included, nothing renews. On sale until 31 March 2027.", fondBtn: "Choose the Founder offer", fondNom: "Founder (Élite until 31 Aug 2028)",
    recapT: "Summary", rFormule: "Plan", rPaiement: "Payment", rSoutien: "Support", rDebut: "First payment", rTotal: "Total", clipsInclus: ", REF CLIPS included",
    perMois: "Monthly, September to June", perSaison: "Per season, until 31 August", perUne: "Once", aujourdhui: "Today",
    payerP: "Pay {p}", abonnerP: "Subscribe for {p} a month", sur: "Secure payment by Stripe. Monthly plans have no commitment: cancel any time from this page.",
    changerT: "Change plan", choisirT: "Choose a plan", formule: "Plan", auMoisL: "Monthly", saisonL: "Per season",
    aide: "Monthly: September to June, no commitment, restarts each September (we remind you in August). Per season: one payment, until 31 August, no renewal.",
    fond: "Founder: {p} once, all features until 31 August 2028. {n} places left.", ajout: "Add REF CLIPS",
    renonce: "I request immediate access. If I withdraw within 14 days, I only pay for the part already used.", majeur: "I am 18 or have my legal guardian's consent",
    cgv: "By paying, you accept the <a href=\"terms-of-sale.html\" target=\"_blank\" rel=\"noopener\">terms of sale</a>. 14 days to withdraw: you only pay for the part already used.",
    retracter: "Withdraw", retrT: "Withdraw before {d}:", r1: "your access stops straight away;", r2: "you are refunded for the part not used, on your card;", r3: "your account becomes read-only: your games, payments and exports stay visible.",
    retrOui: "Confirm the withdrawal", retrEnCours: "Recording your withdrawal…", retrFait: "Done: your withdrawal is recorded. Refund: {p}, on your card within 5 to 10 days.", retrRien: "Done: your withdrawal is recorded. The whole period paid has been used: nothing to refund.",
    payer: "Pay", abonner: "Subscribe", valider: "Switch to this plan",
    total: "Total: {p}", uneFois: " once", pourSaison: " for the season", parMois: " a month",
    actuelle: "This is your current plan.", diff: "You only pay the difference: {p}, right away.",
    nouveau: "New price: {p} a month. The difference for the current month is charged now, pro rata of the days left.",
    moins: "Cheaper plan: it starts next season. You keep your current plan until then.",
    ouverture: "Opening the secure payment page…", enreg: "Saving…",
    noteSaison: "Noted: your new plan starts next season.", fait: "Done: your new plan is active.",
    resil: "Cancelling…", resilFait: "Done: your contract is cancelled, no more payments. A confirmation email has been sent.",
    E: { PAIEMENT_FERME: "Payment is not open yet.", FONDATEUR_FERME: "The Founder offer isn't available (full or closed).", DEJA_FONDATEUR: "You already have the Founder offer.",
      AUCUN_ABONNEMENT: "No monthly subscription in progress.", RENONCIATION: "Tick the « immediate access » box to continue.", ACCES_IMMEDIAT: "Tick the « immediate access » box to continue.",
      PAIEMENT_REFUSE: "Your card was declined: nothing changed. Update it under Payment.", MEME_FORMULE: "This is already your plan.",
      PAS_DE_FORMULE: "No paid plan in progress: choose a plan.", AUCUN_PAIEMENT: "No payment found for this account.", MAJEUR: "Tick the box « I am 18 or have my legal guardian's consent » to continue.", DELAI_DEPASSE: "The 14-day withdrawal period is over. You can still cancel your contract.", FORMULE: "This plan isn't available.",
      AUTH: "Your session has expired: log in again.", DEJA_ABONNE: "You already have an active plan: use “Change plan”." }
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
    suite: "À la saison prochaine : {f}.", modeMois: "au mois", modeSaison: "à la saison",
    prixMoisT: "{p} par mois", prixSaisonT: "{p} pour la saison", prixUneT: "{p} en une fois",
    fermeAide: "Ta formule, ses prélèvements et tes factures s'afficheront ici dès l'ouverture des abonnements.",
    voirFactures: "Paiement et carte", tag: "Ta formule", parMoisCourt: "/ mois",
    resilier: "Résilier votre contrat",
    avant: "Avant de confirmer la résiliation :", c1: "aucun nouveau prélèvement ne sera fait ;", c2: "tu gardes ta formule jusqu'au {d}, la fin de la période déjà payée ;",
    c3: "ensuite ton compte passe en lecture seule : tes matchs, tes paiements et tes exports restent visibles ;", c4: "tu reçois un mail de confirmation.",
    confirmer: "Notifier la résiliation", annuler: "Annuler",
    chTitre: "Choisis ta formule", chEssai: "Ton essai gratuit court jusqu'au {d}. Rien n'est prélevé avant.", periodeL: "Paiement", moins20: "près de -20 %",
    plusComplet: "Le plus complet", laSaison: "la saison", dixMois: "De septembre à juin, rien l'été", auLieu: "au lieu de {p} au mois",
    choisir: "Choisir", choisie: "Choisie", seulT: "Seulement REF CLIPS ?", seulTxt: "L'analyse vidéo sur Mac et Windows, sans l'app.",
    ajoutTxt: "L'analyse vidéo de tes matchs sur Mac et Windows.", inclus: "REF CLIPS est inclus dans Élite.",
    soutienT: "Je soutiens le projet", soutienTxt: "Un petit supplément chaque mois pour un projet indépendant. Tu as le badge Soutien dans l'app.",
    fondTag: "Offre Fondateur · encore {n} places sur 50", fondTitre: "Élite jusqu'au 31 août 2028, pour {p} en une fois", fondTexte: "REF CLIPS inclus, rien ne se renouvelle. En vente jusqu'au 31 mars 2027.", fondBtn: "Choisir l'offre Fondateur", fondNom: "Fondateur (Élite jusqu'au 31 août 2028)",
    recapT: "Récapitulatif", rFormule: "Formule", rPaiement: "Paiement", rSoutien: "Soutien", rDebut: "Premier prélèvement", rTotal: "Total", clipsInclus: ", REF CLIPS inclus",
    perMois: "Au mois, de septembre à juin", perSaison: "À la saison, jusqu'au 31 août", perUne: "En une fois", aujourdhui: "Aujourd'hui",
    payerP: "Payer {p}", abonnerP: "M'abonner pour {p} par mois", sur: "Paiement sécurisé par Stripe. Au mois, sans engagement, tu résilies quand tu veux depuis cette page.",
    changerT: "Changer de formule", choisirT: "Choisir une formule", formule: "Formule", auMoisL: "Au mois", saisonL: "À la saison",
    aide: "Au mois : de septembre à juin, sans engagement, reprise chaque septembre (tu es prévenu en août). À la saison : en une fois, jusqu'au 31 août, sans renouvellement.",
    fond: "Fondateur : {p} en une fois, toutes les fonctions jusqu'au 31 août 2028. Encore {n} places.", ajout: "Ajouter REF CLIPS",
    renonce: "Je demande l'accès immédiat. Si je me rétracte dans les 14 jours, je paie seulement la part déjà utilisée.", majeur: "J'ai 18 ans ou l'accord de mon représentant légal",
    cgv: "En payant, tu acceptes les <a href=\"cgv.html\" target=\"_blank\" rel=\"noopener\">conditions générales de vente</a>. 14 jours pour te rétracter : tu paies seulement la part déjà utilisée.",
    retracter: "Se rétracter", retrT: "Te rétracter avant le {d} :", r1: "ton accès s'arrête tout de suite ;", r2: "tu es remboursé de la part non utilisée, sur ta carte ;", r3: "ton compte passe en lecture seule : tes matchs, tes paiements et tes exports restent visibles.",
    retrOui: "Confirmer la rétractation", retrEnCours: "Enregistrement de ta rétractation…", retrFait: "C'est fait : ta rétractation est enregistrée. Remboursement : {p}, sur ta carte sous 5 à 10 jours.", retrRien: "C'est fait : ta rétractation est enregistrée. Toute la période payée a été utilisée : rien à rembourser.",
    payer: "Payer", abonner: "S'abonner", valider: "Passer à cette formule",
    total: "Total : {p}", uneFois: " en une fois", pourSaison: " pour la saison", parMois: " par mois",
    actuelle: "C'est ta formule actuelle.", diff: "Tu paies seulement la différence : {p}, tout de suite.",
    nouveau: "Nouveau prix : {p} par mois. La différence pour le mois en cours est prélevée tout de suite, au prorata des jours restants.",
    moins: "Formule moins chère : elle prendra effet à la saison prochaine. Tu gardes ta formule actuelle jusque-là.",
    ouverture: "Ouverture de la page de paiement sécurisée…", enreg: "Enregistrement…",
    noteSaison: "C'est noté : ta nouvelle formule commencera à la saison prochaine.", fait: "C'est fait : ta nouvelle formule est active.",
    resil: "Résiliation…", resilFait: "C'est fait : ton contrat est résilié, plus aucun prélèvement. Un mail de confirmation t'a été envoyé.",
    E: { PAIEMENT_FERME: "Le paiement n'est pas encore ouvert.", FONDATEUR_FERME: "L'offre Fondateur n'est pas disponible (complète ou fermée).", DEJA_FONDATEUR: "Tu as déjà l'offre Fondateur.",
      AUCUN_ABONNEMENT: "Aucun abonnement au mois en cours.", RENONCIATION: "Coche la case « accès immédiat » pour continuer.", ACCES_IMMEDIAT: "Coche la case « accès immédiat » pour continuer.",
      PAIEMENT_REFUSE: "Ta carte a été refusée : rien n'a changé. Mets-la à jour dans l'onglet Paiement.", MEME_FORMULE: "C'est déjà ta formule.",
      PAS_DE_FORMULE: "Aucune formule payée en cours : choisis une formule.", AUCUN_PAIEMENT: "Aucun paiement trouvé pour ce compte.", MAJEUR: "Coche la case « J'ai 18 ans ou l'accord de mon représentant légal » pour continuer.", DELAI_DEPASSE: "Le délai de 14 jours pour te rétracter est dépassé. Tu peux toujours résilier ton contrat.", FORMULE: "Cette formule n'est pas disponible.",
      AUTH: "Ta session a expiré : reconnecte-toi.", DEJA_ABONNE: "Tu as déjà une formule en cours : utilise « Changer de formule »." }
  };

  var $ = function (id) { return document.getElementById(id); };
  var fConn = $("cp-connexion"), fCode = $("cp-code"), bloc = $("cp-compte"), zone = $("cp-zone");
  function msg(el, t) { (el.classList.contains("cp-msg") ? el : el.querySelector(".cp-msg")).textContent = t || ""; }
  function eur(x) { var n = x.toFixed(2); return EN ? "€" + n : n.replace(".", ",") + " €"; }
  function eurR(x) { return eur(x).replace(/[.,]00/, ""); }   // montants ronds du Soutien : « 3 € », pas « 3,00 € »
  function date(s) { return s ? new Date(s).toLocaleDateString(EN ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }) : ""; }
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
    if (A.essai) return { nom: T.nomEssai, mode: "", etat: T.etatEssai, ton: "info", prix: "", ligne: T.lEssai.replace("{d}", d(A.essai_fin)) };
    if (A.pack === "lecture_seule") return { nom: T.nomLecture, mode: "", etat: T.etatLecture, ton: "off", prix: "", ligne: T.lLecture };
    if (A.formule === "fondateur") return { nom: NOMS.fondateur, mode: "", etat: T.etatActif, ton: "ok", prix: T.prixUneT.replace("{p}", eur(PRIX.fondateur)), ligne: T.lFondateur.replace("{d}", d(A.payee_jusqu_au)) };
    var f = PRIX[A.formule] ? A.formule : "pro", clips = A.option_clips && avecOption(f), mois = A.periode !== "saison";
    var prix = PRIX[f][mois ? 0 : 1] + (clips ? PRIX.option[mois ? 0 : 1] : 0);
    return {
      nom: NOMS[f] + (clips ? " + REF CLIPS" : ""), mode: mois ? T.modeMois : T.modeSaison,
      etat: A.resilie_le ? T.etatResilie : T.etatActif, ton: A.resilie_le ? "warn" : "ok",
      prix: (mois ? T.prixMoisT : T.prixSaisonT).replace("{p}", eur(prix)),
      ligne: (A.resilie_le ? T.lResilie : mois ? T.lMois : T.lSaison).replace("{d}", d(A.payee_jusqu_au)),
      suite: A.formule_suivante && !A.resilie_le ? T.suite.replace("{f}", NOMS[A.formule_suivante] + (A.clips_suivant ? " + REF CLIPS" : "")) : ""
    };
  }
  function abonneEnCours() { return A.etat === "actif" && A.pack !== "lecture_seule" && !A.resilie_le && ["essentiel", "pro", "elite"].indexOf(A.formule) >= 0; }
  // Option REF CLIPS : seulement avec Essentiel et Pro (liste officielle du 12/12) ; Élite (« elite » côté serveur) l'inclut.
  function avecOption(f) { return f === "essentiel" || f === "pro"; }
  // Prélèvements au mois (même règle que le serveur) : 1er au plus tard d'aujourd'hui, fin d'essai, fin de période payée ;
  // reporté au 1er septembre s'il tombe en juillet-août ; puis un par mois jusqu'en juin inclus.
  function debut() { return Math.max(Date.now(), A.essai_fin ? Date.parse(A.essai_fin) || 0 : 0, A.payee_jusqu_au ? Date.parse(A.payee_jusqu_au) || 0 : 0); }
  // Date du premier prélèvement au mois, pour le récapitulatif.
  function premier() {
    var t = debut(), d = new Date(t), m = d.getMonth();
    if (m === 6 || m === 7) return date(new Date(d.getFullYear(), 8, 1).toISOString());
    return t - Date.now() < 60000 ? T.aujourdhui : date(d.toISOString());
  }
  function prelevements() {
    var t = debut();
    var m = new Date(t).getMonth(); if (m === 6 || m === 7) m = 8;
    var n = m >= 8 ? 18 - m : 6 - m, mois = new Date(2026, m, 1).toLocaleDateString(EN ? "en-GB" : "fr-FR", { month: "long" });
    return n === 1 ? (EN ? " 1 payment, in June." : " 1 prélèvement, en juin.") : (EN ? " " + n + " payments, " + mois + " to June." : " " + n + " prélèvements, de " + mois + " à juin.");
  }
  function prixMois(f, clips) { return PRIX[f][0] + (clips && avecOption(f) ? PRIX.option[0] : 0); }

  // Appel à la fonction de paiement. Redirection seulement vers Stripe.
  function appel(corps) {
    return jeton().then(function (j) {
      return fetch(SB + "/functions/v1/paiement", { method: "POST", headers: { apikey: CLE, Authorization: "Bearer " + j, "Content-Type": "application/json" }, body: JSON.stringify(corps) })
        .catch(function () { throw new Error(T.reseau); });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || !j.ok) throw new Error(T.E[j.error] || T.erreur);
        return j;
      });
    });
  }
  function allerStripe(url) {
    if (typeof url === "string" && /^https:\/\/(checkout|billing)\.stripe\.com\//.test(url)) { location.href = url; return true; }
    return false;
  }

  function dessiner() {
    var e = etat();
    var carte = '<div class="ab-carte"><div class="ab-l1"><p class="ab-nom">' + esc(e.nom) + (e.mode ? " <span>" + esc(e.mode) + "</span>" : "") + "</p>" +
      '<span class="cx-pill t-' + e.ton + '">' + esc(e.etat) + "</span></div>" +
      (e.prix ? '<p class="ab-prix">' + esc(e.prix) + "</p>" : "") + '<p class="ab-ligne">' + esc(e.ligne) + "</p>" +
      (e.suite ? '<p class="ab-ligne ab-suite">' + esc(e.suite) + "</p>" : "") + "</div>";
    if (!A || !A.paiement_actif) { zone.innerHTML = carte + '<p class="cp-aide ab-aide">' + esc(T.fermeAide) + "</p>"; return; }
    var s = A.formule_souhaitee || {}, changer = abonneEnCours();
    var choixF = A.formule_suivante || A.formule || (s.formule === "ess" ? "essentiel" : s.formule) || "elite";
    if (!PRIX[choixF] || (changer && choixF === "clips")) choixF = "elite";
    var fondateur = pub && pub.fondateur_ouvert && A.formule !== "fondateur" && !changer;
    var per = A.periode || s.periode;
    // Soutien (D25) : montré seulement quand la fonction paiement l'accepte (rt_paiement_public.soutien_ouvert, posé par PACKS).
    var soutienOk = !!(pub && pub.soutien_ouvert), soutien0 = Number(A.soutien) || 0;
    var mS = function (m, sa) { return '<span data-m>' + m + '</span><span data-s>' + sa + "</span>"; };
    // Page de choix (D25, D26) : 3 cartes côte à côte comme sur Tarifs, Fondateur en tête, REF CLIPS seul à part, options, récapitulatif.
    var cartes = ["essentiel", "pro", "elite"].map(function (k) {
      return '<label class="ch-c ch-' + k + '"><input type="radio" name="cp-f" value="' + k + '"' + (k === choixF ? " checked" : "") + ">" +
        '<span class="ch-tags">' + (k === "elite" ? '<span class="ch-badge">' + T.plusComplet + "</span>" : "") +
          (changer && k === A.formule ? '<span class="ch-badge ch-act">' + T.tag + "</span>" : "") + "</span>" +
        '<span class="ch-nom">' + esc(NOMS[k]) + "</span>" +
        '<span class="ch-prix">' + mS("<b>" + eur(PRIX[k][0]) + "</b> " + T.parMoisCourt, "<b>" + eur(PRIX[k][1]) + "</b> " + T.laSaison) + "</span>" +
        '<span class="ch-sous">' + mS(T.dixMois, T.auLieu.replace("{p}", eur(PRIX[k][0] * 10))) + "</span>" +
        '<ul class="ch-liste">' + LISTES[k].map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" +
        '<span class="ch-choix" aria-hidden="true"><span>' + T.choisir + "</span><span>" + T.choisie + "</span></span></label>";
    }).join("");
    var seul = changer ? "" : '<label class="ch-seul"><input type="radio" name="cp-f" value="clips"' + (choixF === "clips" ? " checked" : "") + ">" +
      '<span class="ch-seul-t"><b>' + T.seulT + "</b><span>" + T.seulTxt + "</span></span>" +
      '<span class="ch-seul-p">' + mS("<b>" + eur(PRIX.clips[0]) + "</b> " + T.parMoisCourt, "<b>" + eur(PRIX.clips[1]) + "</b> " + T.laSaison) + "</span></label>";
    var fond = fondateur ? '<label class="ch-fond"><input type="radio" name="cp-f" value="fondateur"' + (choixF === "fondateur" ? " checked" : "") + ">" +
      '<span class="ch-fond-tag">' + esc(T.fondTag.replace("{n}", pub.fondateur_restantes)) + "</span>" +
      '<span class="ch-fond-t">' + esc(T.fondTitre.replace("{p}", eur(PRIX.fondateur))) + "</span>" +
      '<span class="ch-fond-x">' + T.fondTexte + "</span>" +
      '<span class="ch-fond-b" aria-hidden="true"><span>' + T.fondBtn + "</span><span>" + T.choisie + "</span></span></label>" : "";
    var tg = '<fieldset class="ch-tg" id="cp-per"' + (changer ? " hidden" : "") + '><legend class="sr">' + T.periodeL + "</legend>" +
      '<label><input type="radio" name="cp-per" value="mois"' + (per !== "saison" ? " checked" : "") + "><span>" + T.auMoisL + "</span></label>" +
      '<label><input type="radio" name="cp-per" value="saison"' + (per === "saison" ? " checked" : "") + "><span>" + T.saisonL + " <em>" + T.moins20 + "</em></span></label></fieldset>" +
      '<p class="ch-aide" id="cp-per-aide"' + (changer ? " hidden" : "") + ">" + T.aide + "</p>";
    var opts = '<div class="ch-opts">' +
      '<label class="ch-opt" id="cp-clips-l"><input type="checkbox" id="cp-clips"' + ((A.formule_suivante ? A.clips_suivant : A.option_clips || s.clips) ? " checked" : "") + ">" +
        '<span class="ch-opt-t"><b>' + T.ajout + "</b><span>" + T.ajoutTxt + '</span></span><span class="ch-opt-p" id="cp-clips-p"></span></label>' +
      '<p class="ch-inclus" id="cp-clips-inc">' + T.inclus + "</p>" +
      (soutienOk ? '<div class="ch-opt ch-sout" id="cp-sout-l"><label class="ch-sout-l"><input type="checkbox" id="cp-sout"' + (soutien0 ? " checked" : "") + ">" +
        '<span class="ch-opt-t"><b>' + T.soutienT + '</b><span>' + T.soutienTxt + "</span></span></label>" +
        '<fieldset class="ch-paliers" id="cp-paliers"><legend class="sr">' + T.soutienT + "</legend>" + [1, 3, 5].map(function (n) {
          return '<label><input type="radio" name="cp-sout-n" value="' + n + '"' + ((soutien0 || 3) === n ? " checked" : "") + "><span>" + mS("+" + eurR(n), "+" + eurR(n * 8)) + "</span></label>";
        }).join("") + '<span class="ch-unite">' + mS(T.parMoisCourt, T.laSaison) + "</span></fieldset></div>" : "") + "</div>";
    var recap = '<div class="ch-recap"><h4>' + T.recapT + '</h4><dl class="ch-dl" id="cp-dl"></dl>' +
      '<p class="ch-total"><span>' + T.rTotal + '</span><b id="cp-tot"></b></p><p class="cp-total ch-note" id="cp-total"></p>' +
      '<div id="cp-renon-l" class="ch-legal"><label class="cp-radio cp-renonce"><input type="checkbox" id="cp-renon"> <span>' + T.renonce + "</span></label>" +
      '<label class="cp-radio cp-renonce"><input type="checkbox" id="cp-majeur"> <span>' + T.majeur + "</span></label>" +
      '<p class="cp-aide">' + T.cgv + "</p></div>" +
      '<button type="button" class="btn btn-gold ch-payer" id="cp-payer">' + (changer ? T.valider : T.payer) + '</button><p class="ch-sur">' + T.sur + "</p></div>";
    var formulaire = (changer ? "" : '<div class="ch-tete"><h3>' + T.chTitre + "</h3>" + (A.essai && A.essai_fin ? "<p>" + esc(T.chEssai.replace("{d}", date(A.essai_fin))) + "</p>" : "") + "</div>") +
      fond + tg + '<fieldset class="ch-cartes"><legend class="sr">' + T.formule + "</legend>" + cartes + "</fieldset>" + seul + opts + recap;
    var bas = (A.au_mois_en_cours ? '<button type="button" class="cp-lien ab-discret" id="cp-resil">' + T.resilier + "</button>" : "") +
      (A.retractation_jusqu_au ? '<button type="button" class="cp-lien ab-discret" id="cp-retr">' + T.retracter + "</button>" : "");
    zone.innerHTML = carte +
      '<div class="cp-actions ab-actions">' +
        (changer ? '<button type="button" class="btn btn-gold" id="cp-changer" aria-expanded="false" aria-controls="cp-form">' + T.changerT + "</button>" : "") +
        (A.client_stripe ? '<a class="btn btn-ghost" href="#paiement">' + T.voirFactures + "</a>" : "") + "</div>" +
      (A.formule === "fondateur" && A.pack !== "lecture_seule" ? ""
        : '<div class="ab-form ch" id="cp-form"' + (changer ? " hidden" : "") + ">" + formulaire + "</div>") +
      (A.au_mois_en_cours ? '<div class="cp-conf" id="cp-conf" hidden><p><b>' + T.avant + "</b></p><ul><li>" + T.c1 + "</li><li>" + esc(T.c2.replace("{d}", date(A.payee_jusqu_au))) + "</li><li>" + T.c3 + "</li><li>" + T.c4 + "</li></ul>" +
        '<div class="cp-actions"><button type="button" class="btn cp-danger" id="cp-oui">' + T.confirmer + '</button><button type="button" class="btn btn-ghost" id="cp-non">' + T.annuler + "</button></div></div>" : "") +
      (A.retractation_jusqu_au ? '<div class="cp-conf" id="cp-retr-conf" hidden><p><b>' + esc(T.retrT.replace("{d}", date(A.retractation_jusqu_au))) + "</b></p><ul><li>" + T.r1 + "</li><li>" + T.r2 + "</li><li>" + T.r3 + "</li></ul>" +
        '<div class="cp-actions"><button type="button" class="btn cp-danger" id="cp-retr-oui">' + T.retrOui + '</button><button type="button" class="btn btn-ghost" id="cp-retr-non">' + T.annuler + "</button></div></div>" : "") +
      (bas ? '<p class="ab-bas">' + bas + "</p>" : "");
    if ($("cp-changer")) $("cp-changer").addEventListener("click", function () {
      var ouvert = $("cp-form").hidden; $("cp-form").hidden = !ouvert; this.setAttribute("aria-expanded", String(ouvert));
      if (ouvert) { var x = zone.querySelector('input[name="cp-f"]:checked'); if (x) x.focus(); }
    });

    function total() {
      var fx = zone.querySelector('input[name="cp-f"]:checked'), f = fx ? fx.value : choixF, coche = zone.querySelector('input[name="cp-per"]:checked');
      var saison = changer ? A.periode === "saison" : !!coche && coche.value === "saison";
      var un = f === "fondateur", opt = avecOption(f), clips = opt && $("cp-clips").checked, i = saison ? 1 : 0;
      var sn = zone.querySelector('input[name="cp-sout-n"]:checked');
      var sv = soutienOk && !un && $("cp-sout").checked && sn ? Number(sn.value) : 0;
      $("cp-form").classList.toggle("ch-saison", saison && !un);
      $("cp-per").hidden = $("cp-per-aide").hidden = changer || un;
      $("cp-clips-l").hidden = !opt; $("cp-clips-inc").hidden = f !== "elite";
      if (soutienOk) { $("cp-sout-l").hidden = un; $("cp-paliers").hidden = !$("cp-sout").checked; }
      $("cp-clips-p").textContent = "+" + eur(PRIX.option[i]) + " " + (saison ? T.laSaison : T.parMoisCourt);
      var t = un ? PRIX.fondateur : PRIX[f][i] + (clips ? PRIX.option[i] : 0) + sv * (saison ? 8 : 1);
      var suffixe = un ? T.uneFois : saison ? T.pourSaison : T.parMois, note = un || saison ? "" : prelevements().trim(), montee = true;
      var meme = changer && f === A.formule && clips === !!A.option_clips && sv === soutien0;
      if (changer) {
        var avant = PRIX[A.formule][i] + (A.option_clips && avecOption(A.formule) ? PRIX.option[i] : 0) + soutien0 * (saison ? 8 : 1);
        montee = prixMois(f, clips) + sv > prixMois(A.formule, !!A.option_clips) + soutien0;
        note = meme ? T.actuelle : montee ? (saison ? T.diff.replace("{p}", eur(t - avant)) : T.nouveau.replace("{p}", eur(t))) : T.moins;
      }
      var lignes = [[T.rFormule, un ? T.fondNom : NOMS[f] + (clips ? " + REF CLIPS" : f === "elite" ? T.clipsInclus : "")],
        [T.rPaiement, un ? T.perUne : saison ? T.perSaison : T.perMois]];
      if (sv) lignes.push([T.rSoutien, "+" + eurR(sv * (saison ? 8 : 1)) + " " + (saison ? T.laSaison : T.parMoisCourt)]);
      if (!changer) lignes.push([T.rDebut, un || saison ? T.aujourdhui : premier()]);
      $("cp-dl").innerHTML = lignes.map(function (l) { return "<div><dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + "</dd></div>"; }).join("");
      $("cp-tot").textContent = eur(t) + suffixe;
      $("cp-total").textContent = note;
      if (!changer) $("cp-payer").textContent = (un || saison ? T.payerP : T.abonnerP).replace("{p}", eur(t));
      $("cp-renon-l").hidden = changer && !montee;
      $("cp-payer").disabled = meme || (!$("cp-renon-l").hidden && !($("cp-renon").checked && $("cp-majeur").checked));
      return { formule: f, periode: saison ? "saison" : "mois", clips: clips, soutien: sv, montee: montee };
    }
    if (zone.querySelector('input[name="cp-f"]')) {
      zone.querySelectorAll("#cp-form input").forEach(function (x) { x.addEventListener("change", total); });
      total();
      $("cp-payer").addEventListener("click", function () {
        var b = $("cp-payer"), c = total(); b.disabled = true;
        msg($("cp-msg"), changer && !c.montee ? T.enreg : T.ouverture);
        var corps = { action: changer ? "changer" : "creer", retour: EN ? "compte_en" : "compte", formule: c.formule, periode: c.periode, clips: c.clips, renonciation: $("cp-renon").checked, acces_immediat: $("cp-renon").checked, majeur: $("cp-majeur").checked };
        if (soutienOk) corps.soutien = c.soutien;
        appel(corps)
          .then(function (j) {
            if (j.url) { if (!allerStripe(j.url)) throw new Error(T.erreur); return; }
            if (j.effet === "saison_suivante") { A.formule_suivante = c.formule; A.clips_suivant = c.clips; dessiner(); msg($("cp-msg"), T.noteSaison); }
            else return charger().then(function () { msg($("cp-msg"), T.fait); });
          })
          .catch(function (e) { msg($("cp-msg"), e.message); b.disabled = false; });
      });
      // Lien « Choisir ma formule » de l'app et du site (D26) : mon-compte.html#choisir mène droit ici.
      if (location.hash === "#choisir" && !$("cp-form").hidden) setTimeout(function () { $("cp-form").scrollIntoView({ block: "start" }); }, 0);
    }
    if ($("cp-resil") && location.hash === "#resilier") setTimeout(function () { $("cp-resil").click(); $("cp-conf").scrollIntoView({ block: "center" }); }, 0);
    if ($("cp-resil")) {
      $("cp-resil").addEventListener("click", function () { $("cp-conf").hidden = false; $("cp-resil").hidden = true; $("cp-oui").focus(); });
      $("cp-non").addEventListener("click", function () { $("cp-conf").hidden = true; $("cp-resil").hidden = false; $("cp-resil").focus(); });
      $("cp-oui").addEventListener("click", function () {
        $("cp-oui").disabled = true; msg($("cp-msg"), T.resil);
        appel({ action: "resilier" }).then(function (j) {
          A.resilie_le = new Date().toISOString(); A.au_mois_en_cours = false; if (j.jusqu_au) A.payee_jusqu_au = j.jusqu_au;
          dessiner(); msg($("cp-msg"), T.resilFait);
        }).catch(function (e) { msg($("cp-msg"), e.message); $("cp-oui").disabled = false; });
      });
    }
    if ($("cp-retr")) {
      $("cp-retr").addEventListener("click", function () { $("cp-retr-conf").hidden = false; $("cp-retr").hidden = true; $("cp-retr-oui").focus(); });
      $("cp-retr-non").addEventListener("click", function () { $("cp-retr-conf").hidden = true; $("cp-retr").hidden = false; $("cp-retr").focus(); });
      $("cp-retr-oui").addEventListener("click", function () {
        $("cp-retr-oui").disabled = true; msg($("cp-msg"), T.retrEnCours);
        appel({ action: "retracter" }).then(function (j) {
          var rembourse = Number(j.rembourse) || 0;
          return charger().then(function () { msg($("cp-msg"), rembourse > 0 ? T.retrFait.replace("{p}", eur(rembourse)) : T.retrRien); });
        }).catch(function (e) { msg($("cp-msg"), e.message); $("cp-retr-oui").disabled = false; });
      });
    }
  }

  /* ---------- Démarrage ---------- */
  var retour = /[?&]paiement=(merci|annule)\b/.exec(location.search);
  if (retour) { try { history.replaceState(null, "", location.pathname); } catch (e) {} }
  function noterRetour() {
    if (!retour) return;
    msg($("cp-msg"), retour[1] === "merci" ? T.merci : T.annule);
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
