// Espace client « Mon compte » (décision D11) : 7 onglets. Aperçu, Abonnement et accès, Factures (par année), Commandes et suivi,
// Paiement (portail Stripe), Sécurité, Données. La connexion et l'abonnement restent dans compte.js (accès partagé : window.RT_COMPTE).
// Mêmes identifiants que l'app (Supabase Auth). Rien n'est décidé ici : le serveur contrôle tout.
// Ce qui dépend d'un service pas encore ouvert (boutique, factures, liste des appareils) s'affiche « bientôt disponible », sans appel.
(function () {
  "use strict";
  var page = document.querySelector(".cp"), racine = document.getElementById("cp-compte");
  if (!page || !racine) return;
  var EN = page.dataset.lang === "en";
  var APP = "https://app.referee-tracker.fr";
  var BOUTIQUE = EN ? "/en/shop/" : "/boutique/";
  var SUPPR = EN ? "/en/delete-account.html" : "/supprimer-mon-compte.html";
  var CONTACT = "contact@referee-tracker.fr";
  // Boutique fermée (CHARTE § 9) : la fonction « boutique » n'est pas encore en ligne, on ne l'appelle pas. Passer à true à l'ouverture.
  var BOUTIQUE_OUVERTE = false;
  var ROUTES = ["apercu", "abonnement", "factures", "commandes", "paiement", "securite", "donnees"];
  var ALIAS = { accueil: "apercu", resilier: "abonnement", choisir: "abonnement", acces: "abonnement", carte: "paiement" };
  var COUL = { navy: ["Marine", "Navy"], noir: ["Noir", "Black"], blanc: ["Blanc", "White"], gris: ["Gris chiné", "Heather grey"], ivoire: ["Ivoire", "Ivory"], inox: ["Inox", "Steel"], grisclair: ["Gris", "Grey"], bleu: ["Bleu", "Blue"], rose: ["Rose", "Pink"] };
  var T = EN ? {
    monCompte: "My account", membre: "Member since {m}", bientot: "Coming soon",
    chargement: "Loading…", indispo: "This section isn't available right now. Try again in a moment.",
    oAbo: "Subscription", oGerer: "Manage my subscription", oChoisir: "Choose my plan", oCmd: "Latest order", oCmdVide: "No order yet.", oCmdAttente: "Your Third Team orders and their tracking will show here when the shop opens.",
    oSuivre: "See tracking", oBoutique: "Visit the shop", oToutes: "All my orders", oFac: "Latest invoices", oFacTout: "All my invoices",
    oSec: "Account security", s2faOk: "Two-factor authentication is on", s2faNon: "Two-factor authentication is off", s2faAide: "Turn it on in the app, under My profile.",
    sMail: "Email confirmed", sDerniere: "Last login {d}", oSecGerer: "Manage security",
    accesT: "Your access", accesIntro: "One account for every tool. Your plan opens these rights each time you log in.",
    rArbitre: "Referee", rArbitreA: "The Referee Tracker app: appointments, fees, payments.", rOtm: "Table official (OTM)", rOtmA: "Same plan, no extra charge. OTM Tracker opens soon.",
    rClips: "REF CLIPS", rClipsA: "Video analysis on Mac and Windows.", inclus: "Included", nonInclus: "Not included", lectureSeule: "Read-only", decouverte: "Découverte",
    rClipsPlus: "Included in Élite, or as an add-on with Essentiel and Pro.", ouvrirApp: "Open the app", telecharger: "Download REF CLIPS",
    cmdIntro: "Your Third Team orders and their tracking.", cmdVide: "No order yet. Your orders and their tracking will show here.",
    cmdAttente: "The shop opens soon. Your orders and parcel tracking will show here.",
    ref: "Order", nArt: ["{n} item", "{n} items"], voir: "Details", retour: "All my orders", passee: "Placed on {d}",
    livRelais: "Delivery to a pickup point", livDomicile: "Home delivery", etapes: ["Paid", "Being prepared", "Being printed", "Shipped", "Delivered"],
    livreeLe: "Delivered on {d}.", annuler2: "Cancel my order", SE: { en_transit: "Your parcel is on its way.", en_relais: "Your parcel is waiting for you at the pickup point.", livre: "Your parcel has been delivered.", incident: "A delivery problem has been reported: write to us and we will sort it out." },
    sousTotal: "Subtotal", remise: "Discount", port: "Delivery", offert: "Free", total: "Total",
    livMax: "Delivered by {d} at the latest.", suiviTxt: "{t}, tracking number {n}", suivreColis: "Track my parcel", facPdf: "Invoice (PDF)",
    retracter: "Withdraw from this order", question: "A question about this order?", ecrire: "Write to us",
    designL: "Design", couleurL: "Colour", coupeL: "Cut", tailleL: "Size", H: "men's", F: "women's",
    retrFaite: "Withdrawal recorded on {d}.", rembourse: "This order has been refunded.", litige: "This order is under dispute with the bank.",
    facIntro: "Your subscription and shop invoices, by year, ready to download as PDF.",
    colDate: "Date", colNum: "Number", colObjet: "For", colMontant: "Amount", colEtat: "Status", pdf: "PDF", pdfAria: "Download invoice {n} as PDF",
    demander: "Request it", demanderAria: "Request the invoice for {n} by email", objCmd: "Order {r}", objAbo: "Subscription",
    stPayee: "Paid", stOuverte: "Due", stRemb: "Refunded", facVide: "No invoice yet. After each payment, its PDF invoice appears here.",
    facAttente: "Coming soon: your PDF invoices will show here after each payment, once subscriptions and the shop open.",
    payIntro: "Your card and your receipts are managed on Stripe's secure page.",
    carteT: "Payment method", carteL: "{m} ending in {f}, expires {e}", carteSans: "Your card and all your Stripe receipts.", carteBtn: "Change my card",
    payAttente: "Coming soon: once you have paid for a plan, you will change your card here.",
    secMdp: "Password", secMdpAide: "Get a link by email to choose a new one.", secMdpBtn: "Change my password", mdpOk: "A link to choose a new password has just been sent to {e}.",
    sec2fa: "Two-factor authentication", sec2faOui: "On: a code from your phone is asked at each login.", sec2faNon: "Off. Turn it on in the app, under My profile.", sec2faBtn: "Open the app",
    secApp: "Connected devices", secAppAide: "The list of your connected devices is coming soon.",
    secPartout: "Log out everywhere", secPartoutAide: "Log out of the app and this site on all your devices.", secPartoutBtn: "Log out everywhere", partoutOk: "Done: you are logged out on all your devices.",
    donIntro: "What is stored about your account, and how to erase it.",
    secExport: "Export my data", secExportAide: "A file with everything stored about your account (JSON).", exportBtn: "Download my data", exportOk: "Your file has been downloaded.",
    secSuppr: "Delete my account", secSupprAide: "Erases your account and all your refereeing data for good. A monthly subscription in progress is stopped first.", supprBtn: "Delete my account",
    donApp: "For now, this is done in the app, under My profile.", lastLogin: "Last login", protege: "How your data is protected",
    E: { MFA_REQUIRED: "Log in again with your two-factor code to do this.", AUTH_REQUIRED: "Your session has expired: log in again." }
  } : {
    monCompte: "Mon compte", membre: "Membre depuis {m}", bientot: "Bientôt disponible",
    chargement: "Chargement…", indispo: "Cette rubrique n'est pas disponible pour le moment. Réessaie dans un instant.",
    oAbo: "Abonnement", oGerer: "Gérer mon abonnement", oChoisir: "Choisir ma formule", oCmd: "Dernière commande", oCmdVide: "Aucune commande pour l'instant.", oCmdAttente: "Tes commandes Third Team et leur suivi s'afficheront ici à l'ouverture de la boutique.",
    oSuivre: "Voir le suivi", oBoutique: "Découvrir la boutique", oToutes: "Toutes mes commandes", oFac: "Dernières factures", oFacTout: "Toutes mes factures",
    oSec: "Sécurité du compte", s2faOk: "Double authentification activée", s2faNon: "Double authentification désactivée", s2faAide: "Active-la dans l'app, rubrique Mon profil.",
    sMail: "E-mail confirmé", sDerniere: "Dernière connexion le {d}", oSecGerer: "Gérer la sécurité",
    accesT: "Tes accès", accesIntro: "Un seul compte pour tous les outils. Ta formule ouvre ces droits à chaque connexion.",
    rArbitre: "Arbitre", rArbitreA: "L'app Referee Tracker : convocations, indemnités, paiements.", rOtm: "Officiel de table de marque (OTM)", rOtmA: "Même formule, sans supplément. OTM Tracker ouvre bientôt.",
    rClips: "REF CLIPS", rClipsA: "L'analyse vidéo sur Mac et Windows.", inclus: "Inclus", nonInclus: "Non inclus", lectureSeule: "Lecture seule", decouverte: "Découverte",
    rClipsPlus: "Inclus dans Élite, ou en option avec Essentiel et Pro.", ouvrirApp: "Ouvrir l'app", telecharger: "Télécharger REF CLIPS",
    cmdIntro: "Tes commandes Third Team et leur suivi.", cmdVide: "Aucune commande pour l'instant. Tes commandes et leur suivi s'afficheront ici.",
    cmdAttente: "La boutique ouvre bientôt. Tes commandes et le suivi de tes colis s'afficheront ici.",
    ref: "Commande", nArt: ["{n} article", "{n} articles"], voir: "Détails", retour: "Toutes mes commandes", passee: "Passée le {d}",
    livRelais: "Livraison en point relais", livDomicile: "Livraison à domicile", etapes: ["Payée", "En préparation", "Marquage", "Expédiée", "Livrée"],
    livreeLe: "Livrée le {d}.", annuler2: "Annuler ma commande", SE: { en_transit: "Ton colis est en route.", en_relais: "Ton colis t'attend au point relais.", livre: "Ton colis a été livré.", incident: "Un incident de livraison est signalé : écris-nous, on s'en occupe." },
    sousTotal: "Sous-total", remise: "Remise", port: "Livraison", offert: "Offerte", total: "Total",
    livMax: "Livrée au plus tard le {d}.", suiviTxt: "{t}, numéro de suivi {n}", suivreColis: "Suivre mon colis", facPdf: "Facture (PDF)",
    retracter: "Me rétracter de cette commande", question: "Une question sur cette commande ?", ecrire: "Écris-nous",
    designL: "Design", couleurL: "Coloris", coupeL: "Coupe", tailleL: "Taille", H: "homme", F: "femme",
    retrFaite: "Rétractation enregistrée le {d}.", rembourse: "Cette commande a été remboursée.", litige: "Cette commande fait l'objet d'une contestation bancaire.",
    facIntro: "Tes factures d'abonnement et de la boutique, classées par année, à télécharger en PDF.",
    colDate: "Date", colNum: "Numéro", colObjet: "Objet", colMontant: "Montant", colEtat: "État", pdf: "PDF", pdfAria: "Télécharger la facture {n} en PDF",
    demander: "La demander", demanderAria: "Demander par e-mail la facture de la {n}", objCmd: "Commande {r}", objAbo: "Abonnement",
    stPayee: "Payée", stOuverte: "À régler", stRemb: "Remboursée", facVide: "Aucune facture pour l'instant. Après chaque paiement, sa facture PDF apparaît ici.",
    facAttente: "Bientôt disponible : tes factures PDF s'afficheront ici après chaque paiement, dès l'ouverture des abonnements et de la boutique.",
    payIntro: "Ta carte et tes reçus sont gérés sur la page sécurisée de Stripe.",
    carteT: "Moyen de paiement", carteL: "{m} se terminant par {f}, expire en {e}", carteSans: "Ta carte et tous tes reçus Stripe.", carteBtn: "Changer de carte",
    payAttente: "Bientôt disponible : après le paiement d'une formule, tu changeras ta carte ici.",
    secMdp: "Mot de passe", secMdpAide: "Reçois un lien par e-mail pour en choisir un nouveau.", secMdpBtn: "Changer mon mot de passe", mdpOk: "Un lien pour choisir un nouveau mot de passe vient de partir à {e}.",
    sec2fa: "Double authentification", sec2faOui: "Activée : un code de ton téléphone est demandé à chaque connexion.", sec2faNon: "Désactivée. Active-la dans l'app, rubrique Mon profil.", sec2faBtn: "Ouvrir l'app",
    secApp: "Appareils connectés", secAppAide: "La liste de tes appareils connectés arrive bientôt.",
    secPartout: "Déconnexion partout", secPartoutAide: "Te déconnecte de l'app et de ce site sur tous tes appareils.", secPartoutBtn: "Me déconnecter partout", partoutOk: "C'est fait : tu es déconnecté sur tous tes appareils.",
    donIntro: "Ce qui est enregistré sur ton compte, et comment l'effacer.",
    secExport: "Exporter mes données", secExportAide: "Un fichier avec tout ce qui est enregistré sur ton compte (format JSON).", exportBtn: "Télécharger mes données", exportOk: "Ton fichier est téléchargé.",
    secSuppr: "Supprimer mon compte", secSupprAide: "Efface ton compte et toutes tes données d'arbitrage, définitivement. Un abonnement au mois en cours est d'abord arrêté.", supprBtn: "Supprimer mon compte",
    donApp: "Pour l'instant, ça se fait dans l'app, rubrique Mon profil.", lastLogin: "Dernière connexion", protege: "Comment tes données sont protégées",
    E: { MFA_REQUIRED: "Reconnecte-toi avec ton code de double authentification pour faire ça.", AUTH_REQUIRED: "Ta session a expiré : reconnecte-toi." }
  };
  var ST = EN
    ? { payee: "Paid", fournisseur: "Being prepared", marquage: "Being printed", expediee: "Shipped", livree: "Delivered", remise: "Handed over", remboursee: "Refunded", remboursee_partiel: "Partly refunded", contestee: "Disputed" }
    : { payee: "Payée", fournisseur: "En préparation", marquage: "Marquage en cours", expediee: "Expédiée", livree: "Livrée", remise: "Remise en main propre", remboursee: "Remboursée", remboursee_partiel: "Remboursée en partie", contestee: "En litige" };
  var TON = { payee: "info", fournisseur: "info", marquage: "info", expediee: "ok", livree: "ok", remise: "ok", remboursee: "off", remboursee_partiel: "off", contestee: "warn" };
  var ETAPE = { payee: 0, fournisseur: 1, marquage: 2, expediee: 3, livree: 4, remise: 4 };
  var DP = EN ? ": " : " : ";   // deux-points : espace avant en français, pas en anglais

  /* ---------- Outils ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function eur(c) { var n = ((Number(c) || 0) / 100).toFixed(2); return EN ? "€" + n : n.replace(".", ",") + " €"; }
  function jour(s) { return !s ? null : new Date(String(s).length === 10 ? s + "T12:00:00Z" : s); }
  function un1er(t) { return EN ? t : t.replace(/^1 /, "1er "); }
  function date(s, heure) { var d = jour(s); return !d || isNaN(d) ? "" : un1er(d.toLocaleDateString(EN ? "en-GB" : "fr-FR", heure ? { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" } : { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })); }
  function dateCourte(s) { var d = jour(s); return !d || isNaN(d) ? "" : d.toLocaleDateString(EN ? "en-GB" : "fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Paris" }); }
  function mois(s) { var d = jour(s); return !d || isNaN(d) ? "" : d.toLocaleDateString(EN ? "en-GB" : "fr-FR", { month: "short", year: "numeric", timeZone: "Europe/Paris" }); }
  function annee(s) { var d = jour(s); return !d || isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { year: "numeric", timeZone: "Europe/Paris" }); }
  function ref(s) { return "TT-" + String(s || "").slice(-6).toUpperCase(); }
  function lib(dico, k) { return dico[k] ? dico[k][EN ? 1 : 0] : String(k || "").replace(/_/g, " "); }
  function plur(t, n) { return t[n > 1 ? 1 : 0].replace("{n}", n); }
  function msg(el, t, ok) { if (!el) return; el.textContent = t || ""; el.classList.toggle("ok", !!ok); }
  function pill(texte, ton) { return '<span class="cx-pill t-' + (ton || "info") + '">' + esc(texte) + "</span>"; }
  function okPdf(u) { return typeof u === "string" && /^https:\/\/(pay|invoice|files)\.stripe\.com\//.test(u) ? u : ""; }
  function vide(t) { return '<div class="cx-vide">' + pill(T.bientot, "off") + "<p>" + esc(t) + "</p></div>"; }
  function R() { return window.RT_COMPTE; }
  var ICO = {
    pdf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 20h14"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    alerte: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5"/><path d="M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>',
    fleche: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };

  /* ---------- Appels au serveur ---------- */
  function fonction(nom, corps) {
    return R().jeton().then(function (j) {
      return fetch(R().SB + "/functions/v1/" + nom, { method: "POST", headers: { apikey: R().CLE, Authorization: "Bearer " + j, "Content-Type": "application/json" }, body: JSON.stringify(corps) });
    }).then(function (r) { return r.json().catch(function () { return {}; }); });
  }
  function erreur(j) { return T.E[j && j.error] || (typeof (j && j.error) === "string" && j.error.length > 20 ? j.error : T.indispo); }

  /* ---------- Onglets ---------- */
  var ouvrirCmd = null;   // commande à ouvrir en arrivant sur l'onglet Commandes (depuis l'aperçu)
  function route(clic) {
    var h = location.hash.replace("#", ""), resil = h === "resilier", choix = h === "choisir";
    if (ALIAS[h]) h = ALIAS[h];
    if (ROUTES.indexOf(h) < 0) h = "apercu";
    racine.querySelectorAll(".cx-r").forEach(function (s) { s.hidden = s.dataset.r !== h; });
    racine.querySelectorAll(".cx-onglets a").forEach(function (a) { if (a.dataset.r === h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var nav = racine.querySelector(".cx-onglets"), actif = racine.querySelector(".cx-onglets a[aria-current]");   // mobile : l'onglet choisi reste visible
    if (nav && actif && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = actif.offsetLeft - nav.offsetLeft - (nav.clientWidth - actif.offsetWidth) / 2;
    if (h === "commandes" && ouvrirCmd) { var c = ouvrirCmd; ouvrirCmd = null; detail(c); }
    else if (h === "commandes" && clic && detailOuvert) fermerDetail();
    if (resil && clic) { var b = $("cp-resil"); if (b && !b.hidden) b.click(); }
    if (clic && nav) {
      var haut = nav.getBoundingClientRect().top;
      if (haut < 0 || haut > innerHeight * 0.6) nav.scrollIntoView({ block: "start" });
      var t = racine.querySelector('.cx-r[data-r="' + h + '"] h2'); if (t) { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    }
    if (choix && clic) { var f = $("cp-form"); if (f && !f.hidden) f.scrollIntoView({ block: "start" }); }
  }
  window.addEventListener("hashchange", function () { route(true); });
  // Liens internes (#commandes…) : on reste sur la page, même si une balise <base> change l'adresse de référence.
  racine.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault();
    var h = a.getAttribute("href");
    if (location.hash === h) route(true); else location.hash = h;
  });

  /* ---------- Données ---------- */
  var D = {};
  function vider() { D = { user: undefined, cmd: undefined, fac: undefined }; detailOuvert = null; ouvrirCmd = null; }
  function charger() {
    vider();
    route(false); tout();
    R().jeton().then(function (j) { return R().auth("user", null, j, "GET"); })
      .then(function (r) { D.user = r && r.ok ? r.j : null; }, function () { D.user = null; })
      .then(function () { pass(); apercu(); securite(); });
    if (!BOUTIQUE_OUVERTE) { D.cmd = null; apercu(); commandes(); factures(); return; }
    fonction("boutique", { action: "mes_commandes" })
      .then(function (j) { D.cmd = j.ok && Array.isArray(j.commandes) ? j.commandes : null; }, function () { D.cmd = null; })
      .then(function () { apercu(); commandes(); factures(); });
  }
  // Factures d'abonnement et carte : seulement pour un client Stripe, une fois l'état de l'abonnement connu.
  function chargerFactures() {
    var A = R().acces();
    droits();
    if (!A || !A.client_stripe) { D.fac = { factures: [], carte: null, client: false }; apercu(); factures(); paiement(); return; }
    fonction("paiement", { action: "factures", langue: EN ? "en" : "fr" }).then(function (j) {
      D.fac = j.ok ? { factures: Array.isArray(j.factures) ? j.factures : [], carte: j.carte || null, client: true } : { factures: null, carte: null, client: true };
    }, function () { D.fac = { factures: null, carte: null, client: true }; }).then(function () { apercu(); factures(); paiement(); });
  }
  function tout() { pass(); apercu(); droits(); commandes(); factures(); paiement(); securite(); donnees(); }
  document.addEventListener("rt-compte:connecte", charger);
  document.addEventListener("rt-compte:acces", function () { apercu(); chargerFactures(); });
  document.addEventListener("rt-compte:sortie", function () { vider(); racine.querySelectorAll("[data-z]").forEach(function (z) { z.textContent = ""; }); });

  /* ---------- En-tête ---------- */
  function pass() {
    var u = D.user || {}, av = racine.querySelector(".cx-avatar"), b = racine.querySelector(".cx-badges");
    if (av) av.textContent = (R().email() || "R").charAt(0).toUpperCase();
    if (b) b.innerHTML = u.created_at ? "<span>" + esc(T.membre.replace("{m}", mois(u.created_at))) + "</span>" : "";
  }

  /* ---------- Aperçu ---------- */
  function lignesFactures() {
    var out = [];
    if (D.fac && Array.isArray(D.fac.factures)) D.fac.factures.forEach(function (f) {
      out.push({ type: "abo", date: f.date, numero: f.numero || "", objet: f.objet || T.objAbo, montant: f.montant, statut: f.statut || "payee", pdf: okPdf(f.pdf) });
    });
    if (Array.isArray(D.cmd)) D.cmd.forEach(function (c) {
      out.push({ type: "boutique", date: c.cree_le, numero: c.facture_numero || "", objet: T.objCmd.replace("{r}", ref(c.session)), ref: ref(c.session), montant: c.total,
        statut: c.statut === "remboursee" ? "remboursee" : "payee", pdf: okPdf(c.facture_pdf) });
    });
    return out.sort(function (a, b) { return (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0); });
  }
  function boutonPdf(f) {
    if (f.pdf) return '<a class="cx-pdf" href="' + esc(f.pdf) + '" target="_blank" rel="noopener" aria-label="' + esc(T.pdfAria.replace("{n}", f.numero || f.objet)) + '">' + ICO.pdf + "<span>" + T.pdf + "</span></a>";
    if (f.type === "boutique") return '<a class="cx-demande" href="mailto:' + CONTACT + "?subject=" + encodeURIComponent((EN ? "Invoice for order " : "Facture de la commande ") + f.ref) + '" aria-label="' + esc(T.demanderAria.replace("{n}", f.objet.toLowerCase())) + '">' + esc(T.demander) + "</a>";
    return "";
  }
  function statutFac(s) { return s === "remboursee" ? pill(T.stRemb, "off") : s === "ouverte" ? pill(T.stOuverte, "warn") : pill(T.stPayee, "ok"); }
  function tracker(statut, compact) {
    var e = ETAPE[statut]; if (e === undefined) return "";
    return '<ol class="cx-etapes' + (compact ? " compact" : "") + '" aria-label="' + esc(ST[statut]) + '">' + T.etapes.map(function (x, i) {
      return '<li class="' + (i < e ? "fait" : i === e ? "ici" : "") + '"' + (i === e ? ' aria-current="step"' : "") + "><span></span><b>" + esc(x) + "</b></li>";
    }).join("") + "</ol>";
  }
  function apercu() {
    var z = racine.querySelector('[data-z="apercu"]'); if (!z) return;
    var e = R().etat(), cmd = D.cmd, u = D.user;
    var A = R().acces(), choisir = !!(A && A.paiement_actif && (A.essai || ((A.pack === "lecture_seule" || A.pack === "decouverte") && !A.clips)));   // D26 : pendant l'essai, mène à la page de choix
    var abo = '<section class="cx-bloc cx-b-abo"><h3>' + esc(T.oAbo) + '</h3><div class="cx-b-l1"><p class="cx-plan">' + esc(e.nom) + (e.mode ? " <span>" + esc(e.mode) + "</span>" : "") + "</p>" + pill(e.etat, e.ton) + "</div>" +
      (e.prix ? '<p class="cx-prix">' + esc(e.prix) + "</p>" : "") + '<p class="cx-txt">' + esc(e.ligne) + '</p>' + (choisir ? '<a class="btn btn-gold" href="#choisir">' + esc(T.oChoisir) + "</a>" : '<a class="btn btn-ghost" href="#abonnement">' + esc(T.oGerer) + "</a>") + "</section>";
    var c = cmd && cmd[0], blocCmd;
    if (cmd === undefined) blocCmd = '<p class="cx-txt">' + esc(T.chargement) + "</p>";
    else if (!c) blocCmd = '<p class="cx-txt">' + esc(cmd === null ? T.oCmdAttente : T.oCmdVide) + "</p>" + (BOUTIQUE_OUVERTE ? '<a class="btn btn-ghost" href="' + BOUTIQUE + '">' + esc(T.oBoutique) + "</a>" : "");
    else blocCmd = '<div class="cx-b-l1"><p class="cx-plan cx-mono">' + esc(ref(c.session)) + "</p>" + pill(ST[c.statut] || c.statut, TON[c.statut]) + "</div>" +
      '<p class="cx-txt">' + esc(T.passee.replace("{d}", date(c.cree_le))) + ", " + esc(plur(T.nArt, Number(c.articles) || 0)) + ", " + esc(eur(c.total)) + "</p>" + tracker(c.statut, true) +
      '<div class="cx-b-act"><button type="button" class="btn btn-ghost" data-ouvrir="0">' + esc(T.oSuivre) + "</button>" + (cmd.length > 1 ? '<a class="cp-lien" href="#commandes">' + esc(T.oToutes) + " (" + cmd.length + ")</a>" : "") + "</div>";
    var cmdHtml = '<section class="cx-bloc"><h3>' + esc(T.oCmd) + "</h3>" + blocCmd + "</section>";
    var lf = lignesFactures().slice(0, 3), attente = D.fac === undefined || D.cmd === undefined;
    var facHtml = '<section class="cx-bloc"><h3>' + esc(T.oFac) + "</h3>" + (attente && !lf.length ? '<p class="cx-txt">' + esc(T.chargement) + "</p>"
      : !lf.length ? '<p class="cx-txt">' + esc(T.facAttente) + "</p>"
      : '<ul class="cx-mini">' + lf.map(function (f) { return "<li><div><b>" + esc(f.objet) + "</b><span>" + esc(date(f.date)) + "</span></div><span class=\"cx-num\">" + esc(eur(f.montant)) + "</span>" + boutonPdf(f) + "</li>"; }).join("") + "</ul>" +
        '<a class="cp-lien" href="#factures">' + esc(T.oFacTout) + "</a>") + "</section>";
    var deux = u ? a2f(u) : null;
    var secHtml = '<section class="cx-bloc"><h3>' + esc(T.oSec) + '</h3><ul class="cx-check">' +
      (u === undefined ? "<li>" + esc(T.chargement) + "</li>" :
        '<li class="' + (deux ? "ok" : "non") + '">' + (deux ? ICO.ok : ICO.alerte) + "<span><b>" + esc(deux ? T.s2faOk : T.s2faNon) + "</b>" + (deux ? "" : esc(T.s2faAide)) + "</span></li>" +
        (u && u.email_confirmed_at ? '<li class="ok">' + ICO.ok + "<span><b>" + esc(T.sMail) + "</b>" + esc(u.email || "") + "</span></li>" : "") +
        (u && u.last_sign_in_at ? '<li class="ok">' + ICO.ok + "<span><b>" + esc(T.sDerniere.replace("{d}", date(u.last_sign_in_at, true))) + "</b></span></li>" : "")) +
      '</ul><a class="cp-lien" href="#securite">' + esc(T.oSecGerer) + "</a></section>";
    z.innerHTML = '<div class="cx-grille">' + abo + cmdHtml + facHtml + secHtml + "</div>";
    var o = z.querySelector("[data-ouvrir]"); if (o) o.addEventListener("click", function () { ouvrirCmd = D.cmd[0]; if (location.hash === "#commandes") route(true); else location.hash = "#commandes"; });
  }
  function a2f(u) { return (u.factors || []).some(function (x) { return x.factor_type === "totp" && x.status === "verified" && !/^admin/i.test(x.friendly_name || ""); }); }

  /* ---------- Abonnement et accès : droits ouverts par la formule (D10) ---------- */
  // Lus tels quels dans rt_mon_acces (calcul du serveur, rt_acces_calc) : « pack » pour l'app (arbitre et OTM), « clips » pour REF CLIPS.
  // Ne rien recalculer ici (audit du compte unique, trou 4 : « REF CLIPS seul » payé s'affichait « non inclus »).
  function droitsDe(A) {
    if (!A) return { arbitre: 1, otm: 1, clips: 1 };   // vente fermée (pas d'état d'abonnement) : tout est ouvert
    var app = A.pack === "lecture_seule" ? 2 : A.pack === "decouverte" ? 3 : 1;
    return { arbitre: app, otm: app, clips: A.clips === true ? 1 : 0 };
  }
  function droits() {
    var z = racine.querySelector('[data-z="droits"]'); if (!z) return;
    var d = droitsDe(R().acces()), etat = function (n) { return n === 1 ? pill(T.inclus, "ok") : n === 2 ? pill(T.lectureSeule, "off") : n === 3 ? pill(T.decouverte, "ok") : pill(T.nonInclus, "off"); };
    var l = [[T.rArbitre, T.rArbitreA, d.arbitre, '<a class="cp-lien" href="' + APP + '">' + esc(T.ouvrirApp) + "</a>"],
      [T.rOtm, T.rOtmA, d.otm, ""],
      [T.rClips, T.rClipsA + (d.clips ? "" : " " + T.rClipsPlus), d.clips, d.clips ? '<a class="cp-lien" href="' + (EN ? "/en/clips/download.html" : "/clips/telecharger.html") + '">' + esc(T.telecharger) + "</a>" : ""]];
    z.innerHTML = '<h3 class="cx-sous">' + esc(T.accesT) + '</h3><p class="cx-intro">' + esc(T.accesIntro) + '</p><div class="cx-rangs">' + l.map(function (r) {
      return '<div class="cx-rang"><div><h3>' + esc(r[0]) + "</h3><p>" + esc(r[1]) + "</p>" + (r[3] ? "<p>" + r[3] + "</p>" : "") + "</div>" + etat(r[2]) + "</div>";
    }).join("") + "</div>";
  }

  /* ---------- Commandes ---------- */
  var detailOuvert = null;
  function commandes() {
    var z = racine.querySelector('[data-z="commandes"]'); if (!z || detailOuvert) return;
    if (D.cmd === undefined) { z.innerHTML = '<p class="cx-txt">' + esc(T.chargement) + "</p>"; return; }
    if (D.cmd === null) { z.innerHTML = vide(T.cmdAttente); return; }
    if (!D.cmd.length) { z.innerHTML = '<div class="cx-vide"><p>' + esc(T.cmdVide) + '</p><a class="btn btn-ghost" href="' + BOUTIQUE + '">' + esc(T.oBoutique) + "</a></div>"; return; }
    z.innerHTML = '<p class="cx-intro">' + esc(T.cmdIntro) + '</p><ul class="cx-liste">' + D.cmd.slice(0, 20).map(function (c, i) {
      return '<li><button type="button" class="cx-ligne" data-i="' + i + '"><span class="cx-l-ref"><b class="cx-mono">' + esc(ref(c.session)) + "</b><span>" + esc(date(c.cree_le)) + ", " + esc(plur(T.nArt, Number(c.articles) || 0)) + "</span></span>" +
        pill(ST[c.statut] || c.statut || "", TON[c.statut]) + '<b class="cx-num">' + esc(eur(c.total)) + "</b>" + ICO.fleche + '<span class="sr">' + esc(T.voir) + "</span></button></li>";
    }).join("") + "</ul>";
    z.querySelectorAll(".cx-ligne").forEach(function (b) { b.addEventListener("click", function () { detail(D.cmd[Number(b.dataset.i)]); }); });
  }
  function retourBtn() { return '<button type="button" class="cp-lien cx-retour">' + esc(T.retour) + "</button>"; }
  function detail(c) {
    var z = racine.querySelector('[data-z="commandes"]'); if (!z || !c) return;
    detailOuvert = c.session;
    z.innerHTML = retourBtn() + '<p class="cx-txt">' + esc(T.chargement) + "</p>";
    z.querySelector(".cx-retour").addEventListener("click", fermerDetail);
    fonction("boutique", { action: "suivi", session: c.session }).then(function (j) {
      if (detailOuvert !== c.session) return;
      if (!j.ok || !j.commande) throw new Error(erreur(j));
      var k = j.commande, lignes = Array.isArray(k.lignes) ? k.lignes : [], numero = k.reference || ref(c.session);
      var sousTotal = lignes.reduce(function (s, l) { return s + (Number(l.prix) || 0) * (Number(l.qte) || 0); }, 0);
      var special = k.statut === "remboursee" || k.statut === "remboursee_partiel" ? T.rembourse : k.statut === "contestee" ? T.litige : "";
      var pdf = okPdf(k.facture_pdf || c.facture_pdf), e = ETAPE[k.statut];
      z.innerHTML = retourBtn() +
        '<div class="cx-dt"><div><h3 class="cx-mono">' + esc(numero) + "</h3><p>" + esc(T.passee.replace("{d}", date(k.cree_le))) + ". " + esc(k.livraison === "domicile" ? T.livDomicile : T.livRelais) + ".</p></div>" + pill(ST[k.statut] || k.statut, TON[k.statut]) + "</div>" +
        tracker(k.statut, false) +
        (special ? '<p class="cx-note">' + esc(special) + "</p>" : "") +
        (k.retractation_le ? '<p class="cx-note">' + esc(T.retrFaite.replace("{d}", date(k.retractation_le))) + "</p>" : "") +
        '<ul class="cx-art">' + lignes.map(function (l) {
          var det = [l.design ? T.designL + DP + l.design : "", l.couleur ? T.couleurL + DP + lib(COUL, l.couleur) : "", l.coupe ? T.coupeL + DP + T[l.coupe] : "", l.taille ? T.tailleL + DP + l.taille : ""].filter(Boolean).join(", ");
          return "<li><div><b>" + esc(l.nom) + "</b><span>" + esc(det) + '</span></div><span class="cx-q">× ' + esc(l.qte) + '</span><b class="cx-num">' + esc(eur((Number(l.prix) || 0) * (Number(l.qte) || 0))) + "</b></li>";
        }).join("") + "</ul>" +
        '<div class="cx-dt-bas"><div class="cx-liv">' +
          (k.suivi ? "<p><b>" + esc(T.suiviTxt.replace("{t}", k.transporteur === "colissimo" ? "Colissimo" : "Mondial Relay").replace("{n}", k.suivi)) + "</b></p>" : "") +
          (k.livree_le ? "<p>" + esc(T.livreeLe.replace("{d}", date(k.livree_le))) + "</p>"
            : T.SE[k.suivi_etat] ? '<p class="' + (k.suivi_etat === "incident" ? "cx-alerte" : "") + '">' + esc(T.SE[k.suivi_etat]) + "</p>" : "") +
          (k.livraison_max && e !== undefined && e < 3 ? "<p>" + esc(T.livMax.replace("{d}", date(k.livraison_max))) + "</p>" : "") +
          '<div class="cp-actions">' +
            (k.lien_suivi && /^https:\/\//.test(k.lien_suivi) ? '<a class="btn btn-gold" href="' + esc(k.lien_suivi) + '" target="_blank" rel="noopener">' + esc(T.suivreColis) + "</a>" : "") +
            (pdf ? '<a class="btn btn-ghost" href="' + esc(pdf) + '" target="_blank" rel="noopener">' + esc(T.facPdf) + "</a>" : "") +
          "</div>" +
          // Annulation (avant expédition, décidée par le serveur) puis rétractation : les deux formulaires sont sur la page de suivi de la boutique.
          (k.annulable === true && !special ? '<a class="cp-lien" href="' + BOUTIQUE + "?suivi=" + encodeURIComponent(c.session) + '">' + esc(T.annuler2) + "</a>"
            : !k.retractation_le && !special ? '<a class="cp-lien" href="' + BOUTIQUE + "?suivi=" + encodeURIComponent(c.session) + '&amp;retractation=1">' + esc(T.retracter) + "</a>" : "") +
          '<p class="cx-txt">' + esc(T.question) + ' <a class="cp-lien" href="mailto:' + CONTACT + "?subject=" + encodeURIComponent((EN ? "Order " : "Commande ") + numero) + '">' + esc(T.ecrire) + "</a></p>" +
        "</div>" +
        '<dl class="cx-tot"><div><dt>' + esc(T.sousTotal) + "</dt><dd>" + esc(eur(sousTotal)) + "</dd></div>" +
          (k.remise ? "<div><dt>" + esc(T.remise) + "</dt><dd>−" + esc(eur(k.remise)) + "</dd></div>" : "") +
          "<div><dt>" + esc(T.port) + "</dt><dd>" + esc(k.port ? eur(k.port) : T.offert) + '</dd></div><div class="cx-tt"><dt>' + esc(T.total) + "</dt><dd>" + esc(eur(k.total)) + "</dd></div></dl></div>";
      z.querySelector(".cx-retour").addEventListener("click", fermerDetail);
    }).catch(function (err) {
      if (detailOuvert !== c.session) return;
      z.innerHTML = retourBtn() + '<p class="cx-note">' + esc(err.message || T.indispo) + "</p>";
      z.querySelector(".cx-retour").addEventListener("click", fermerDetail);
    });
  }
  function fermerDetail() { detailOuvert = null; commandes(); var b = racine.querySelector('[data-z="commandes"] .cx-ligne'); if (b) b.focus(); }

  /* ---------- Factures, classées par année ---------- */
  function factures() {
    var z = racine.querySelector('[data-z="factures"]'); if (!z) return;
    var toutes = lignesFactures();
    if ((D.fac === undefined || D.cmd === undefined) && !toutes.length) { z.innerHTML = '<p class="cx-txt">' + esc(T.chargement) + "</p>"; return; }
    if (!toutes.length) { z.innerHTML = D.fac && D.fac.client ? '<div class="cx-vide"><p>' + esc(T.facVide) + "</p></div>" : vide(T.facAttente); return; }
    var ans = [];
    toutes.forEach(function (f) { var a = annee(f.date) || "—"; if (ans.indexOf(a) < 0) ans.push(a); });
    var tete = '<thead><tr><th scope="col">' + esc(T.colDate) + '</th><th scope="col">' + esc(T.colObjet) + '</th><th scope="col">' + esc(T.colNum) + '</th><th scope="col" class="d">' + esc(T.colMontant) + '</th><th scope="col">' + esc(T.colEtat) + '</th><th scope="col"><span class="sr">' + esc(T.pdf) + "</span></th></tr></thead>";
    z.innerHTML = '<p class="cx-intro">' + esc(T.facIntro) + "</p>" + ans.map(function (a) {
      return '<h3 class="cx-sous">' + esc(a) + '</h3><table class="cx-table">' + tete + "<tbody>" + toutes.filter(function (f) { return (annee(f.date) || "—") === a; }).map(function (f) {
        return '<tr><td class="c-date">' + esc(dateCourte(f.date)) + '</td><td class="c-obj"><b>' + esc(f.objet) + '</b></td><td class="c-num cx-mono">' + esc(f.numero || "—") + '</td><td class="d c-mt cx-num">' + esc(eur(f.montant)) + '</td><td class="c-et">' + statutFac(f.statut) + '</td><td class="d c-pdf">' + boutonPdf(f) + "</td></tr>";
      }).join("") + "</tbody></table>";
    }).join("");
  }

  /* ---------- Paiement : carte et portail Stripe ---------- */
  function paiement() {
    var z = racine.querySelector('[data-z="paiement"]'); if (!z) return;
    var fac = D.fac;
    if (fac === undefined) { z.innerHTML = '<p class="cx-txt">' + esc(T.chargement) + "</p>"; return; }
    if (!fac.client) { z.innerHTML = vide(T.payAttente); return; }
    var carte = fac.carte;
    z.innerHTML = '<p class="cx-intro">' + esc(T.payIntro) + '</p><section class="cx-moyen"><div><h3>' + esc(T.carteT) + "</h3><p>" + esc(carte && carte.fin ? T.carteL.replace("{m}", String(carte.marque || "").replace(/^\w/, function (x) { return x.toUpperCase(); })).replace("{f}", carte.fin).replace("{e}", carte.expire || "") : T.carteSans) + "</p></div>" +
      '<button type="button" class="btn btn-ghost" id="cx-portail">' + esc(T.carteBtn) + '</button><p class="cp-msg" id="cx-portail-msg" role="status" aria-live="polite"></p></section>';
    var p = $("cx-portail");
    p.addEventListener("click", function () {
      p.disabled = true;
      fonction("paiement", { action: "portail", retour: EN ? "compte_en" : "compte" }).then(function (j) {
        if (j.ok && typeof j.url === "string" && /^https:\/\/billing\.stripe\.com\//.test(j.url)) { location.href = j.url; return; }
        throw new Error(erreur(j));
      }).catch(function (err) { msg($("cx-portail-msg"), err.message); p.disabled = false; });
    });
  }

  /* ---------- Sécurité ---------- */
  function rang(titre, texte, action, id) {
    return '<div class="cx-rang"' + (id ? ' id="' + id + '"' : "") + '><div><h3>' + esc(titre) + "</h3><p>" + texte + "</p></div>" + action + "</div>";
  }
  function securite() {
    var z = racine.querySelector('[data-z="securite"]'); if (!z) return;
    var u = D.user, email = (u && u.email) || R().email(), deux = u ? a2f(u) : null;
    z.innerHTML = '<div class="cx-rangs">' +
      rang(T.secMdp, esc(T.secMdpAide), '<div class="cx-act"><button type="button" class="btn btn-ghost" id="cx-mdp">' + esc(T.secMdpBtn) + '</button><p class="cp-msg" id="cx-mdp-msg" role="status" aria-live="polite"></p></div>') +
      rang(T.sec2fa, (deux === null ? esc(T.chargement) : (deux ? '<span class="cx-etat ok">' + ICO.ok + "</span>" : '<span class="cx-etat non">' + ICO.alerte + "</span>") + esc(deux ? T.sec2faOui : T.sec2faNon)),
        deux === false ? '<div class="cx-act"><a class="btn btn-ghost" href="' + APP + '">' + esc(T.sec2faBtn) + "</a></div>" : "") +
      rang(T.secApp, esc(T.secAppAide) + (u && u.last_sign_in_at ? "<br>" + esc(T.lastLogin) + DP + esc(date(u.last_sign_in_at, true)) : ""), pill(T.bientot, "off")) +
      rang(T.secPartout, esc(T.secPartoutAide),
        '<div class="cx-act"><button type="button" class="btn btn-ghost" id="cx-partout">' + esc(T.secPartoutBtn) + '</button><p class="cp-msg" id="cx-partout-msg" role="status" aria-live="polite"></p></div>') +
    "</div>";
    $("cx-mdp").addEventListener("click", function () {
      var b = this; if (!email) return; b.disabled = true;
      R().auth("recover", { email: email, gotrue_meta_security: {} })
        .then(function (r) { msg($("cx-mdp-msg"), r && r.ok ? T.mdpOk.replace("{e}", email) : T.indispo, r && r.ok); }, function () { msg($("cx-mdp-msg"), T.indispo); })
        .then(function () { setTimeout(function () { b.disabled = false; }, 30000); });
    });
    $("cx-partout").addEventListener("click", function () {
      var b = this; b.disabled = true;
      R().jeton().then(function (j) { return R().auth("logout?scope=global", null, j); }).then(function () {
        msg($("cx-partout-msg"), T.partoutOk, true);
        setTimeout(function () { R().sortir(); }, 1500);
      }).catch(function () { msg($("cx-partout-msg"), T.indispo); b.disabled = false; });
    });
  }

  /* ---------- Données : export, suppression (page dédiée) ---------- */
  function donnees() {
    var z = racine.querySelector('[data-z="donnees"]'); if (!z) return;
    z.innerHTML = '<p class="cx-intro">' + esc(T.donIntro) + '</p><div class="cx-rangs">' +
      rang(T.secExport, esc(T.secExportAide), '<div class="cx-act"><button type="button" class="btn btn-ghost" id="cx-export">' + esc(T.exportBtn) + '</button><p class="cp-msg" id="cx-export-msg" role="status" aria-live="polite"></p></div>') +
      rang(T.secSuppr, esc(T.secSupprAide), '<div class="cx-act"><a class="btn cx-danger-l" href="' + SUPPR + '">' + esc(T.supprBtn) + "</a></div>") +
      "</div>";
    $("cx-export").addEventListener("click", function () {
      var b = this; b.disabled = true; msg($("cx-export-msg"), T.chargement);
      fonction("compte", { action: "exporter" }).then(function (j) {
        if (!j.ok) throw new Error(erreur(j));
        var url = URL.createObjectURL(new Blob([JSON.stringify(j, null, 2)], { type: "application/json" })), a = document.createElement("a");
        a.href = url; a.download = "referee-tracker-" + (EN ? "my-data-" : "mes-donnees-") + new Date().toISOString().slice(0, 10) + ".json";
        document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        msg($("cx-export-msg"), T.exportOk, true);
      }).catch(function (err) { msg($("cx-export-msg"), err instanceof TypeError ? T.donApp : err.message); }).then(function () { b.disabled = false; });
    });
  }

  // Session déjà ouverte au chargement de la page : compte.js a montré l'espace avant que ce fichier n'écoute.
  vider();
  if (!racine.hidden && window.RT_COMPTE) { charger(); if (R().acces()) chargerFactures(); }
})();
