// Espace client « Mon compte » : pass d'arbitre en tête, onglets (vue d'ensemble, abonnement, commandes, factures, profil,
// sécurité). La connexion et l'abonnement restent dans compte.js, qui partage son accès via window.RT_COMPTE.
// Profil : lecture directe de sa propre ligne (droits de la base). Commandes : fonction « boutique ». Factures d'abonnement
// et carte : fonction « paiement ». Préférences, export, suppression : fonction « compte » (la même que l'app).
// Rien n'est décidé ici : le serveur contrôle tout ; si un service ne répond pas, la rubrique le dit et renvoie vers l'app.
(function () {
  "use strict";
  var page = document.querySelector(".cp"), racine = document.getElementById("cp-compte");
  if (!page || !racine) return;
  var EN = page.dataset.lang === "en";
  var APP = "https://app.referee-tracker.fr";
  var BOUTIQUE = EN ? "shop/" : "boutique/";   // la page anglaise est dans /en/
  var CONTACT = "contact@referee-tracker.fr";
  var ROUTES = ["accueil", "abonnement", "commandes", "factures", "profil", "securite"];
  var ALIAS = { resilier: "abonnement", informations: "profil", preferences: "profil", donnees: "securite" };
  var COUL = { navy: ["Marine", "Navy"], noir: ["Noir", "Black"], blanc: ["Blanc", "White"], gris: ["Gris chiné", "Heather grey"], ivoire: ["Ivoire", "Ivory"], inox: ["Inox", "Steel"], grisclair: ["Gris", "Grey"], bleu: ["Bleu", "Blue"], rose: ["Rose", "Pink"] };
  var NIV = { departemental: ["Départemental", "County"], regional: ["Régional", "Regional"], regional1: ["Régional 1", "Regional 1"], regional2: ["Régional 2", "Regional 2"], cf: ["Championnat de France", "National"], national: ["National", "National"], stagiaire: ["Stagiaire", "Trainee"] };
  var T = EN ? {
    monCompte: "My account", bonjour: "Hello {p}", membre: "Member since {m}",
    chargement: "Loading…", indispo: "This section isn't available right now. Try again in a moment.",
    oAbo: "Subscription", oGerer: "Manage my subscription", oCmd: "Latest order", oCmdVide: "No order yet.", oCmdAttente: "Your Third Team orders will show here.",
    oSuivre: "See tracking", oBoutique: "Visit the shop", oToutes: "All my orders", oFac: "Latest invoices", oFacTout: "All my invoices",
    oSec: "Account security", s2faOk: "Two-factor authentication is on", s2faNon: "Two-factor authentication is off", s2faAide: "Turn it on in the app, under My profile.",
    sMail: "Email confirmed", sDerniere: "Last login {d}", oSecGerer: "Manage security",
    cmdIntro: "Your Third Team orders and their tracking.", cmdVide: "No order yet. Your orders and their tracking will show here.",
    cmdAttente: "Your orders will show here as soon as the shop service is available. The tracking link is also in your confirmation email.",
    ref: "Order", nArt: ["{n} item", "{n} items"], voir: "Details", retour: "All my orders", passee: "Placed on {d}",
    livRelais: "Delivery to a pickup point", livDomicile: "Home delivery", etapes: ["Paid", "Being prepared", "Being printed", "Shipped", "Delivered"],
    livreeLe: "Delivered on {d}.", annuler2: "Cancel my order", SE: { en_transit: "Your parcel is on its way.", en_relais: "Your parcel is waiting for you at the pickup point.", livre: "Your parcel has been delivered.", incident: "A delivery problem has been reported: write to us and we will sort it out." },
    sousTotal: "Subtotal", remise: "Discount", port: "Delivery", offert: "Free", total: "Total",
    livMax: "Delivered by {d} at the latest.", suiviTxt: "{t}, tracking number {n}", suivreColis: "Track my parcel", facPdf: "Invoice (PDF)",
    retracter: "Withdraw from this order", question: "A question about this order?", ecrire: "Write to us",
    designL: "Design", couleurL: "Colour", coupeL: "Cut", tailleL: "Size", H: "men's", F: "women's",
    retrFaite: "Withdrawal recorded on {d}.", rembourse: "This order has been refunded.", litige: "This order is under dispute with the bank.",
    facIntro: "Your subscription and shop invoices, ready to download as PDF.", fTout: "All", fAbo: "Subscription", fBoutique: "Shop",
    colDate: "Date", colNum: "Number", colObjet: "For", colMontant: "Amount", colEtat: "Status", pdf: "PDF", pdfAria: "Download invoice {n} as PDF",
    demander: "Request it", demanderAria: "Request the invoice for {n} by email", objCmd: "Order {r}", objAbo: "Subscription",
    stPayee: "Paid", stOuverte: "Due", stRemb: "Refunded", facVide: "No invoice yet. After each payment, its PDF invoice appears here.",
    facAttente: "Your PDF invoices will show here after each payment, as soon as subscriptions and the shop open.",
    carteT: "Payment method", carteL: "{m} ending in {f}, expires {e}", carteSans: "Your card and all your Stripe receipts.", carteBtn: "Change my card",
    pInfos: "Referee details", pInfosAide: "Used to recognise your game appointments. You change them in the app, under My profile.",
    prenom: "First name", nom: "Name on your appointments", emailC: "Login email", tel: "Phone", niveau: "Level", zones: "Areas", depuis: "Member since",
    pModifier: "Edit in the app", emailChange: "To change your login email, write to us: it is also used for your appointments.",
    pCom: "Emails and messages", prefIntro: "Choose what we may send you. Emails about your account (appointments, payments, security) are always sent.",
    prefOffres: "News and offers by email", prefWa: "News and offers by WhatsApp", prefTel: "Mobile number for WhatsApp", prefSave: "Save my choices",
    prefOk: "Your choices are saved.", prefMaj: "Last changed on {d}.", prefTelFaux: "This number doesn't look right: use a French mobile number.", prefApp: "For now, you change these choices in the app, under My profile.",
    secMdp: "Password", secMdpAide: "Get a link by email to choose a new one.", secMdpBtn: "Change my password", mdpOk: "A link to choose a new password has just been sent to {e}.",
    sec2fa: "Two-factor authentication", sec2faOui: "On: a code from your phone is asked at each login.", sec2faNon: "Off. Turn it on in the app, under My profile.", sec2faBtn: "Open the app",
    secPartout: "Devices", secPartoutAide: "Log out of the app and this site on all your devices.", secPartoutBtn: "Log out everywhere", partoutOk: "Done: you are logged out on all your devices.",
    secExport: "My data", secExportAide: "A file with everything stored about your account (JSON).", exportBtn: "Download my data", exportOk: "Your file has been downloaded.",
    secSuppr: "Delete my account", secSupprAide: "Erases your account and all your refereeing data for good.", supprOuvrir: "Delete my account…",
    s1: "your account and all your refereeing data are erased;", s2: "a monthly subscription in progress is stopped first;", s3: "you can no longer log in to the app.",
    supprAvant: "Before you confirm:", supprConf: "Type DELETE to confirm", supprBtn: "Delete my account for good", supprOk: "Your account has been deleted. Goodbye, and thank you.", supprMot: "DELETE", annuler: "Cancel",
    donApp: "For now, this is done in the app, under My profile.", lastLogin: "Last login",
    E: { MFA_REQUIRED: "Log in again with your two-factor code to do this.", AUTH_REQUIRED: "Your session has expired: log in again.", CONFIRMATION: "Type DELETE to confirm.", TELEPHONE: "This number doesn't look right: use a French mobile number." }
  } : {
    monCompte: "Mon compte", bonjour: "Bonjour {p}", membre: "Membre depuis {m}",
    chargement: "Chargement…", indispo: "Cette rubrique n'est pas disponible pour le moment. Réessaie dans un instant.",
    oAbo: "Abonnement", oGerer: "Gérer mon abonnement", oCmd: "Dernière commande", oCmdVide: "Aucune commande pour l'instant.", oCmdAttente: "Tes commandes Third Team s'afficheront ici.",
    oSuivre: "Voir le suivi", oBoutique: "Découvrir la boutique", oToutes: "Toutes mes commandes", oFac: "Dernières factures", oFacTout: "Toutes mes factures",
    oSec: "Sécurité du compte", s2faOk: "Double authentification activée", s2faNon: "Double authentification désactivée", s2faAide: "Active-la dans l'app, rubrique Mon profil.",
    sMail: "E-mail confirmé", sDerniere: "Dernière connexion le {d}", oSecGerer: "Gérer la sécurité",
    cmdIntro: "Tes commandes Third Team et leur suivi.", cmdVide: "Aucune commande pour l'instant. Tes commandes et leur suivi s'afficheront ici.",
    cmdAttente: "Tes commandes s'afficheront ici dès que le service de la boutique sera disponible. Le lien de suivi est aussi dans ton e-mail de confirmation.",
    ref: "Commande", nArt: ["{n} article", "{n} articles"], voir: "Détails", retour: "Toutes mes commandes", passee: "Passée le {d}",
    livRelais: "Livraison en point relais", livDomicile: "Livraison à domicile", etapes: ["Payée", "En préparation", "Marquage", "Expédiée", "Livrée"],
    livreeLe: "Livrée le {d}.", annuler2: "Annuler ma commande", SE: { en_transit: "Ton colis est en route.", en_relais: "Ton colis t'attend au point relais.", livre: "Ton colis a été livré.", incident: "Un incident de livraison est signalé : écris-nous, on s'en occupe." },
    sousTotal: "Sous-total", remise: "Remise", port: "Livraison", offert: "Offerte", total: "Total",
    livMax: "Livrée au plus tard le {d}.", suiviTxt: "{t}, numéro de suivi {n}", suivreColis: "Suivre mon colis", facPdf: "Facture (PDF)",
    retracter: "Me rétracter de cette commande", question: "Une question sur cette commande ?", ecrire: "Écris-nous",
    designL: "Design", couleurL: "Coloris", coupeL: "Coupe", tailleL: "Taille", H: "homme", F: "femme",
    retrFaite: "Rétractation enregistrée le {d}.", rembourse: "Cette commande a été remboursée.", litige: "Cette commande fait l'objet d'une contestation bancaire.",
    facIntro: "Tes factures d'abonnement et de la boutique, à télécharger en PDF.", fTout: "Toutes", fAbo: "Abonnement", fBoutique: "Boutique",
    colDate: "Date", colNum: "Numéro", colObjet: "Objet", colMontant: "Montant", colEtat: "État", pdf: "PDF", pdfAria: "Télécharger la facture {n} en PDF",
    demander: "La demander", demanderAria: "Demander par e-mail la facture de la {n}", objCmd: "Commande {r}", objAbo: "Abonnement",
    stPayee: "Payée", stOuverte: "À régler", stRemb: "Remboursée", facVide: "Aucune facture pour l'instant. Après chaque paiement, sa facture PDF apparaît ici.",
    facAttente: "Tes factures PDF s'afficheront ici après chaque paiement, dès l'ouverture des abonnements et de la boutique.",
    carteT: "Moyen de paiement", carteL: "{m} se terminant par {f}, expire en {e}", carteSans: "Ta carte et tous tes reçus Stripe.", carteBtn: "Changer de carte",
    pInfos: "Informations d'arbitre", pInfosAide: "Elles servent à reconnaître tes convocations. Tu les modifies dans l'app, rubrique Mon profil.",
    prenom: "Prénom", nom: "Nom sur tes convocations", emailC: "E-mail de connexion", tel: "Téléphone", niveau: "Niveau", zones: "Zones", depuis: "Membre depuis",
    pModifier: "Modifier dans l'app", emailChange: "Pour changer d'e-mail de connexion, écris-nous : il sert aussi à recevoir tes convocations.",
    pCom: "E-mails et messages", prefIntro: "Choisis ce que nous pouvons t'envoyer. Les e-mails liés à ton compte (convocations, paiements, sécurité) partent toujours.",
    prefOffres: "Nouveautés et offres par e-mail", prefWa: "Nouveautés et offres par WhatsApp", prefTel: "Numéro de mobile pour WhatsApp", prefSave: "Enregistrer mes choix",
    prefOk: "Tes choix sont enregistrés.", prefMaj: "Dernière modification le {d}.", prefTelFaux: "Ce numéro ne semble pas correct : indique un mobile français.", prefApp: "Pour l'instant, ces choix se modifient dans l'app, rubrique Mon profil.",
    secMdp: "Mot de passe", secMdpAide: "Reçois un lien par e-mail pour en choisir un nouveau.", secMdpBtn: "Changer mon mot de passe", mdpOk: "Un lien pour choisir un nouveau mot de passe vient de partir à {e}.",
    sec2fa: "Double authentification", sec2faOui: "Activée : un code de ton téléphone est demandé à chaque connexion.", sec2faNon: "Désactivée. Active-la dans l'app, rubrique Mon profil.", sec2faBtn: "Ouvrir l'app",
    secPartout: "Appareils", secPartoutAide: "Te déconnecte de l'app et de ce site sur tous tes appareils.", secPartoutBtn: "Me déconnecter partout", partoutOk: "C'est fait : tu es déconnecté sur tous tes appareils.",
    secExport: "Mes données", secExportAide: "Un fichier avec tout ce qui est enregistré sur ton compte (format JSON).", exportBtn: "Télécharger mes données", exportOk: "Ton fichier est téléchargé.",
    secSuppr: "Supprimer mon compte", secSupprAide: "Efface ton compte et toutes tes données d'arbitrage, définitivement.", supprOuvrir: "Supprimer mon compte…",
    s1: "ton compte et toutes tes données d'arbitrage sont effacés ;", s2: "un abonnement au mois en cours est d'abord arrêté ;", s3: "tu ne pourras plus te connecter à l'app.",
    supprAvant: "Avant de confirmer :", supprConf: "Tape SUPPRIMER pour confirmer", supprBtn: "Supprimer définitivement mon compte", supprOk: "Ton compte est supprimé. Merci et à bientôt.", supprMot: "SUPPRIMER", annuler: "Annuler",
    donApp: "Pour l'instant, ça se fait dans l'app, rubrique Mon profil.", lastLogin: "Dernière connexion",
    E: { MFA_REQUIRED: "Reconnecte-toi avec ton code de double authentification pour faire ça.", AUTH_REQUIRED: "Ta session a expiré : reconnecte-toi.", CONFIRMATION: "Tape SUPPRIMER pour confirmer.", TELEPHONE: "Ce numéro ne semble pas correct : indique un mobile français." }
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
  function date(s, heure) { var d = jour(s); return !d || isNaN(d) ? "" : d.toLocaleDateString(EN ? "en-GB" : "fr-FR", heure ? { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" } : { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }); }
  function dateCourte(s) { var d = jour(s); return !d || isNaN(d) ? "" : d.toLocaleDateString(EN ? "en-GB" : "fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Paris" }); }
  function mois(s) { var d = jour(s); return !d || isNaN(d) ? "" : d.toLocaleDateString(EN ? "en-GB" : "fr-FR", { month: "short", year: "numeric", timeZone: "Europe/Paris" }); }
  function ref(s) { return "TT-" + String(s || "").slice(-6).toUpperCase(); }
  function lib(dico, k) { return dico[k] ? dico[k][EN ? 1 : 0] : String(k || "").replace(/_/g, " "); }
  function plur(t, n) { return t[n > 1 ? 1 : 0].replace("{n}", n); }
  function msg(el, t, ok) { if (!el) return; el.textContent = t || ""; el.classList.toggle("ok", !!ok); }
  function pill(texte, ton) { return '<span class="cx-pill t-' + (ton || "info") + '">' + esc(texte) + "</span>"; }
  function okPdf(u) { return typeof u === "string" && /^https:\/\/(pay|invoice|files)\.stripe\.com\//.test(u) ? u : ""; }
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
  function lireProfil() {
    return R().jeton().then(function (j) {
      return fetch(R().SB + "/rest/v1/profils?select=prenom,nom_ffbb,email_connexion,telephone,niveau,zones,statut,cree_le", { headers: { apikey: R().CLE, Authorization: "Bearer " + j } });
    }).then(function (r) { return r.ok ? r.json() : []; }).then(function (l) { return Array.isArray(l) && l[0] ? l[0] : null; }).catch(function () { return null; });
  }
  function erreur(j) { return T.E[j && j.error] || (typeof (j && j.error) === "string" && j.error.length > 20 ? j.error : T.indispo); }

  /* ---------- Onglets ---------- */
  var ouvrirCmd = null;   // commande à ouvrir en arrivant sur l'onglet Commandes (depuis la vue d'ensemble)
  function route(clic) {
    var h = location.hash.replace("#", ""), resil = h === "resilier";
    if (ALIAS[h]) h = ALIAS[h];
    if (ROUTES.indexOf(h) < 0) h = "accueil";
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
  function vider() { D = { profil: undefined, user: undefined, cmd: undefined, fac: undefined }; detailOuvert = null; filtre = "tout"; prefs = null; prefsEchec = false; ouvrirCmd = null; }
  function charger() {
    vider();
    route(false); tout();
    lireProfil().then(function (p) { D.profil = p; pass(); accueil(); profil(); });
    R().jeton().then(function (j) { return R().auth("user", null, j, "GET"); })
      .then(function (r) { D.user = r && r.ok ? r.j : null; }, function () { D.user = null; })
      .then(function () { pass(); accueil(); profil(); securite(); });
    fonction("boutique", { action: "mes_commandes" })
      .then(function (j) { D.cmd = j.ok && Array.isArray(j.commandes) ? j.commandes : null; }, function () { D.cmd = null; })
      .then(function () { accueil(); commandes(); factures(); });
  }
  // Factures d'abonnement et carte : seulement pour un client Stripe, une fois l'état de l'abonnement connu.
  function chargerFactures() {
    var A = R().acces();
    if (!A || !A.client_stripe) { D.fac = { factures: [], carte: null, client: false }; accueil(); factures(); return; }
    fonction("paiement", { action: "factures", langue: EN ? "en" : "fr" }).then(function (j) {
      D.fac = j.ok ? { factures: Array.isArray(j.factures) ? j.factures : [], carte: j.carte || null, client: true } : { factures: null, carte: null, client: true };
    }, function () { D.fac = { factures: null, carte: null, client: true }; }).then(function () { accueil(); factures(); });
  }
  function tout() { pass(); accueil(); commandes(); factures(); profil(); securite(); }
  document.addEventListener("rt-compte:connecte", charger);
  document.addEventListener("rt-compte:acces", function () { accueil(); chargerFactures(); });
  document.addEventListener("rt-compte:sortie", function () { vider(); racine.querySelectorAll("[data-z]").forEach(function (z) { z.textContent = ""; }); });

  /* ---------- Pass d'arbitre (en-tête) ---------- */
  function pass() {
    var p = D.profil || {}, u = D.user || {};
    var prenom = p.prenom || "", h = $("cx-nom"), av = racine.querySelector(".cx-avatar"), b = racine.querySelector(".cx-badges");
    if (h) h.textContent = prenom ? T.bonjour.replace("{p}", prenom) : T.monCompte;
    if (av) av.textContent = prenom ? prenom.charAt(0).toUpperCase() : (R().email() || "R").charAt(0).toUpperCase();
    if (b) {
      var depuis = p.cree_le || u.created_at;
      b.innerHTML = (p.niveau ? "<span>" + esc(lib(NIV, p.niveau)) + "</span>" : "") +
        (depuis ? "<span>" + esc(T.membre.replace("{m}", mois(depuis))) + "</span>" : "");
    }
  }

  /* ---------- Vue d'ensemble ---------- */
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
  function accueil() {
    var z = racine.querySelector('[data-z="accueil"]'); if (!z) return;
    var e = R().etat(), cmd = D.cmd, u = D.user;
    // Abonnement
    var abo = '<section class="cx-bloc cx-b-abo"><h3>' + esc(T.oAbo) + '</h3><div class="cx-b-l1"><p class="cx-plan">' + esc(e.nom) + (e.mode ? " <span>" + esc(e.mode) + "</span>" : "") + "</p>" + pill(e.etat, e.ton) + "</div>" +
      (e.prix ? '<p class="cx-prix">' + esc(e.prix) + "</p>" : "") + '<p class="cx-txt">' + esc(e.ligne) + '</p><a class="btn btn-ghost" href="#abonnement">' + esc(T.oGerer) + "</a></section>";
    // Dernière commande
    var c = cmd && cmd[0], blocCmd;
    if (cmd === undefined) blocCmd = '<p class="cx-txt">' + esc(T.chargement) + "</p>";
    else if (!c) blocCmd = '<p class="cx-txt">' + esc(cmd === null ? T.oCmdAttente : T.oCmdVide) + '</p><a class="btn btn-ghost" href="' + BOUTIQUE + '">' + esc(T.oBoutique) + "</a>";
    else blocCmd = '<div class="cx-b-l1"><p class="cx-plan cx-mono">' + esc(ref(c.session)) + "</p>" + pill(ST[c.statut] || c.statut, TON[c.statut]) + "</div>" +
      '<p class="cx-txt">' + esc(T.passee.replace("{d}", date(c.cree_le))) + ", " + esc(plur(T.nArt, Number(c.articles) || 0)) + ", " + esc(eur(c.total)) + "</p>" + tracker(c.statut, true) +
      '<div class="cx-b-act"><button type="button" class="btn btn-ghost" data-ouvrir="0">' + esc(T.oSuivre) + "</button>" + (cmd.length > 1 ? '<a class="cp-lien" href="#commandes">' + esc(T.oToutes) + " (" + cmd.length + ")</a>" : "") + "</div>";
    var cmdHtml = '<section class="cx-bloc"><h3>' + esc(T.oCmd) + "</h3>" + blocCmd + "</section>";
    // Dernières factures
    var lf = lignesFactures().slice(0, 3), attente = D.fac === undefined || D.cmd === undefined;
    var facHtml = '<section class="cx-bloc"><h3>' + esc(T.oFac) + "</h3>" + (attente && !lf.length ? '<p class="cx-txt">' + esc(T.chargement) + "</p>"
      : !lf.length ? '<p class="cx-txt">' + esc(T.facAttente) + "</p>"
      : '<ul class="cx-mini">' + lf.map(function (f) { return "<li><div><b>" + esc(f.objet) + "</b><span>" + esc(date(f.date)) + "</span></div><span class=\"cx-num\">" + esc(eur(f.montant)) + "</span>" + boutonPdf(f) + "</li>"; }).join("") + "</ul>" +
        '<a class="cp-lien" href="#factures">' + esc(T.oFacTout) + "</a>") + "</section>";
    // Sécurité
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

  /* ---------- Commandes ---------- */
  var detailOuvert = null;
  function commandes() {
    var z = racine.querySelector('[data-z="commandes"]'); if (!z || detailOuvert) return;
    if (D.cmd === undefined) { z.innerHTML = '<p class="cx-txt">' + esc(T.chargement) + "</p>"; return; }
    if (!D.cmd || !D.cmd.length) { z.innerHTML = '<div class="cx-vide"><p>' + esc(D.cmd === null ? T.cmdAttente : T.cmdVide) + '</p><a class="btn btn-ghost" href="' + BOUTIQUE + '">' + esc(T.oBoutique) + "</a></div>"; return; }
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

  /* ---------- Factures ---------- */
  var filtre = "tout";
  function factures() {
    var z = racine.querySelector('[data-z="factures"]'); if (!z) return;
    var toutes = lignesFactures(), l = toutes.filter(function (f) { return filtre === "tout" || f.type === filtre; });
    var attente = (D.fac === undefined || D.cmd === undefined) && !toutes.length;
    var types = { abo: toutes.some(function (f) { return f.type === "abo"; }), boutique: toutes.some(function (f) { return f.type === "boutique"; }) };
    var filtres = types.abo && types.boutique ? '<div class="cx-filtres" role="group" aria-label="' + esc(T.colObjet) + '">' + [["tout", T.fTout], ["abo", T.fAbo], ["boutique", T.fBoutique]].map(function (f) {
      return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (filtre === f[0]) + '">' + esc(f[1]) + "</button>";
    }).join("") + "</div>" : "";
    var table = attente ? '<p class="cx-txt">' + esc(T.chargement) + "</p>"
      : !toutes.length ? '<div class="cx-vide"><p>' + esc(D.fac && D.fac.factures === null || D.cmd === null ? T.facAttente : T.facVide) + "</p></div>"
      : '<table class="cx-table"><thead><tr><th scope="col">' + esc(T.colDate) + '</th><th scope="col">' + esc(T.colObjet) + '</th><th scope="col">' + esc(T.colNum) + '</th><th scope="col" class="d">' + esc(T.colMontant) + '</th><th scope="col">' + esc(T.colEtat) + '</th><th scope="col"><span class="sr">' + esc(T.pdf) + "</span></th></tr></thead><tbody>" +
        l.map(function (f) {
          return '<tr><td class="c-date">' + esc(dateCourte(f.date)) + '</td><td class="c-obj"><b>' + esc(f.objet) + '</b></td><td class="c-num cx-mono">' + esc(f.numero || "—") + '</td><td class="d c-mt cx-num">' + esc(eur(f.montant)) + '</td><td class="c-et">' + statutFac(f.statut) + '</td><td class="d c-pdf">' + boutonPdf(f) + "</td></tr>";
        }).join("") + "</tbody></table>";
    var fac = D.fac || {}, carte = fac.carte;
    var moyen = fac.client ? '<section class="cx-moyen"><div><h3>' + esc(T.carteT) + "</h3><p>" + esc(carte && carte.fin ? T.carteL.replace("{m}", String(carte.marque || "").replace(/^\w/, function (x) { return x.toUpperCase(); })).replace("{f}", carte.fin).replace("{e}", carte.expire || "") : T.carteSans) + "</p></div>" +
      '<button type="button" class="btn btn-ghost" id="cx-portail">' + esc(T.carteBtn) + '</button><p class="cp-msg" id="cx-portail-msg" role="status" aria-live="polite"></p></section>' : "";
    z.innerHTML = '<p class="cx-intro">' + esc(T.facIntro) + "</p>" + filtres + table + moyen;
    z.querySelectorAll(".cx-filtres button").forEach(function (b) { b.addEventListener("click", function () { filtre = b.dataset.f; factures(); var x = z.querySelector('.cx-filtres [data-f="' + filtre + '"]'); if (x) x.focus(); }); });
    var p = $("cx-portail"); if (p) p.addEventListener("click", function () {
      p.disabled = true;
      fonction("paiement", { action: "portail", retour: EN ? "compte_en" : "compte" }).then(function (j) {
        if (j.ok && typeof j.url === "string" && /^https:\/\/billing\.stripe\.com\//.test(j.url)) { location.href = j.url; return; }
        throw new Error(erreur(j));
      }).catch(function (err) { msg($("cx-portail-msg"), err.message); p.disabled = false; });
    });
  }

  /* ---------- Profil : informations d'arbitre + e-mails et messages ---------- */
  var prefs = null, prefsEchec = false;   // dernier état lu des préférences (fonction « compte »), ou échec de lecture
  function profil() {
    var z = racine.querySelector('[data-z="profil"]'); if (!z) return;
    var p = D.profil, u = D.user || {};
    var infos;
    if (p === undefined) infos = '<p class="cx-txt">' + esc(T.chargement) + "</p>";
    else {
      p = p || {};
      var zones = Array.isArray(p.zones) ? p.zones.map(function (x) { return typeof x === "string" ? x : x && (x.nom || x.code) || ""; }).filter(Boolean).join(", ") : "";
      var rangs = [[T.prenom, p.prenom], [T.nom, p.nom_ffbb], [T.emailC, p.email_connexion || u.email || R().email()], [T.tel, p.telephone], [T.niveau, p.niveau ? lib(NIV, p.niveau) : ""], [T.zones, zones], [T.depuis, date(p.cree_le || u.created_at)]]
        .filter(function (r) { return r[1]; });
      infos = '<dl class="cx-dl">' + rangs.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>";
    }
    z.innerHTML =
      '<section class="cx-part"><div class="cx-part-t"><h3>' + esc(T.pInfos) + "</h3><p>" + esc(T.pInfosAide) + '</p><a class="btn btn-ghost" href="' + APP + '">' + esc(T.pModifier) + "</a></div>" +
        '<div class="cx-part-c">' + infos + '<p class="cx-txt">' + esc(T.emailChange) + ' <a class="cp-lien" href="mailto:' + CONTACT + '">' + CONTACT + "</a></p></div></section>" +
      '<section class="cx-part"><div class="cx-part-t"><h3>' + esc(T.pCom) + "</h3><p>" + esc(T.prefIntro) + '</p></div><div class="cx-part-c" id="cx-prefs"><p class="cx-txt">' + esc(T.chargement) + "</p></div></section>";
    if (prefs) dessinerPrefs(); else if (prefsEchec) prefsApp(); else if (D.profil !== undefined) lirePrefs();
  }
  var lecturePrefs = null;
  function lirePrefs() {
    if (lecturePrefs) return;
    lecturePrefs = fonction("compte", { action: "communications.lire" }).then(function (j) {
      if (!j.ok) throw new Error(erreur(j));
      prefs = { offres: !!(j.communications && j.communications.offres), whatsapp: !!(j.communications && j.communications.whatsapp), telephone: j.telephone || "", date: j.communications && j.communications.date };
      dessinerPrefs();
    }).catch(function () {
      prefs = null; prefsEchec = true; prefsApp();
    }).then(function () { lecturePrefs = null; });
  }
  function prefsApp() { var c = $("cx-prefs"); if (c) c.innerHTML = '<p class="cx-txt">' + esc(T.prefApp) + '</p><a class="btn btn-ghost" href="' + APP + '">' + esc(T.pModifier) + "</a>"; }
  function dessinerPrefs() {
    var c = $("cx-prefs"); if (!c || !prefs) return;
    c.innerHTML =
      '<label class="cx-switch"><span>' + esc(T.prefOffres) + '</span><input type="checkbox" role="switch" id="cx-offres"' + (prefs.offres ? " checked" : "") + "><i></i></label>" +
      '<label class="cx-switch"><span>' + esc(T.prefWa) + '</span><input type="checkbox" role="switch" id="cx-wa"' + (prefs.whatsapp ? " checked" : "") + "><i></i></label>" +
      '<label class="cp-champ" id="cx-tel-l">' + esc(T.prefTel) + '<input id="cx-tel" type="tel" inputmode="tel" autocomplete="tel" value="' + esc(prefs.telephone) + '"></label>' +
      '<div class="cp-actions"><button type="button" class="btn btn-gold" id="cx-pref-ok">' + esc(T.prefSave) + "</button></div>" +
      '<p class="cp-msg" id="cx-pref-msg" role="status" aria-live="polite"></p>' +
      (prefs.date ? '<p class="cx-txt">' + esc(T.prefMaj.replace("{d}", date(prefs.date))) + "</p>" : "");
    function telVisible() { $("cx-tel-l").hidden = !$("cx-wa").checked; }
    $("cx-wa").addEventListener("change", telVisible); telVisible();
    $("cx-pref-ok").addEventListener("click", function () {
      var b = this, wa = $("cx-wa").checked, tel = $("cx-tel").value.replace(/[\s.\-]/g, "");
      if (wa && !/^(\+33|0)[67][0-9]{8}$/.test(tel)) { msg($("cx-pref-msg"), T.prefTelFaux); $("cx-tel").focus(); return; }
      b.disabled = true;
      fonction("compte", { action: "communications", offres: $("cx-offres").checked, whatsapp: wa, telephone: wa ? tel : undefined }).then(function (r) {
        if (!r.ok) throw new Error(erreur(r));
        prefs.offres = $("cx-offres").checked; prefs.whatsapp = wa; if (wa) prefs.telephone = tel;
        msg($("cx-pref-msg"), T.prefOk, true);
      }).catch(function (err) { msg($("cx-pref-msg"), err instanceof TypeError ? T.prefApp : err.message); }).then(function () { b.disabled = false; });
    });
  }

  /* ---------- Sécurité et données ---------- */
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
      rang(T.secPartout, esc(T.secPartoutAide) + (u && u.last_sign_in_at ? "<br>" + esc(T.lastLogin) + DP + esc(date(u.last_sign_in_at, true)) : ""),
        '<div class="cx-act"><button type="button" class="btn btn-ghost" id="cx-partout">' + esc(T.secPartoutBtn) + '</button><p class="cp-msg" id="cx-partout-msg" role="status" aria-live="polite"></p></div>') +
      rang(T.secExport, esc(T.secExportAide), '<div class="cx-act"><button type="button" class="btn btn-ghost" id="cx-export">' + esc(T.exportBtn) + '</button><p class="cp-msg" id="cx-export-msg" role="status" aria-live="polite"></p></div>', "donnees") +
      rang(T.secSuppr, esc(T.secSupprAide), '<div class="cx-act"><button type="button" class="btn cx-danger-l" id="cx-suppr-ouvrir" aria-expanded="false" aria-controls="cx-suppr-zone">' + esc(T.supprOuvrir) + "</button></div>") +
      '<div class="cx-suppr" id="cx-suppr-zone" hidden><p><b>' + esc(T.supprAvant) + "</b></p><ul><li>" + esc(T.s1) + "</li><li>" + esc(T.s2) + "</li><li>" + esc(T.s3) + "</li></ul>" +
        '<label class="cp-champ">' + esc(T.supprConf) + '<input id="cx-suppr-mot" type="text" autocomplete="off" spellcheck="false" autocapitalize="characters"></label>' +
        '<div class="cp-actions"><button type="button" class="btn cp-danger" id="cx-suppr" disabled>' + esc(T.supprBtn) + '</button><button type="button" class="btn btn-ghost" id="cx-suppr-non">' + esc(T.annuler) + "</button></div>" +
        '<p class="cp-msg" id="cx-suppr-msg" role="status" aria-live="polite"></p></div>' +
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
    var ouvrir = $("cx-suppr-ouvrir"), zoneS = $("cx-suppr-zone");
    ouvrir.addEventListener("click", function () { zoneS.hidden = false; ouvrir.setAttribute("aria-expanded", "true"); $("cx-suppr-mot").focus(); });
    $("cx-suppr-non").addEventListener("click", function () { zoneS.hidden = true; ouvrir.setAttribute("aria-expanded", "false"); $("cx-suppr-mot").value = ""; $("cx-suppr").disabled = true; ouvrir.focus(); });
    $("cx-suppr-mot").addEventListener("input", function () { $("cx-suppr").disabled = this.value.trim().toUpperCase() !== T.supprMot; });
    $("cx-suppr").addEventListener("click", function () {
      var b = this; b.disabled = true;
      fonction("compte", { action: "supprimer", confirmation: "SUPPRIMER" }).then(function (j) {
        if (!j.ok) throw new Error(erreur(j));
        msg($("cx-suppr-msg"), T.supprOk, true);
        setTimeout(function () { R().sortir(); }, 2500);
      }).catch(function (err) { msg($("cx-suppr-msg"), err instanceof TypeError ? T.donApp : err.message); b.disabled = false; });
    });
  }

  // Session déjà ouverte au chargement de la page : compte.js a montré l'espace avant que ce fichier n'écoute.
  vider();
  if (!racine.hidden && window.RT_COMPTE) { charger(); if (R().acces()) chargerFactures(); }
})();
