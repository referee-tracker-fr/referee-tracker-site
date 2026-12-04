// Espace client « Mon compte » : rubriques (tableau de bord, abonnement, commandes, factures, informations, sécurité,
// préférences, données). La connexion et l'abonnement restent dans compte.js ; ce fichier lit l'accès qu'il partage
// (window.RT_COMPTE). Profil : lecture directe autorisée par la base (sa propre ligne). Commandes : fonction « boutique ».
// Préférences, export et suppression : fonction « compte » (la même que l'app). Rien n'est décidé ici : le serveur contrôle tout.
(function () {
  "use strict";
  var page = document.querySelector(".cp"), racine = document.getElementById("cp-compte");
  if (!page || !racine) return;
  var EN = page.dataset.lang === "en";
  var APP = "https://app.referee-tracker.fr";
  var BOUTIQUE = EN ? "shop/" : "boutique/";   // la page anglaise est dans /en/
  var ROUTES = ["accueil", "abonnement", "commandes", "factures", "informations", "securite", "preferences", "donnees"];
  var COUL = { navy: ["Marine", "Navy"], noir: ["Noir", "Black"], blanc: ["Blanc", "White"], gris: ["Gris chiné", "Heather grey"], ivoire: ["Ivoire", "Ivory"], inox: ["Inox", "Steel"], grisclair: ["Gris", "Grey"], bleu: ["Bleu", "Blue"], rose: ["Rose", "Pink"] };
  var NIV = { departemental: ["Départemental", "County"], regional: ["Régional", "Regional"], regional1: ["Régional 1", "Regional 1"], regional2: ["Régional 2", "Regional 2"], cf: ["Championnat de France", "National"], national: ["National", "National"], stagiaire: ["Stagiaire", "Trainee"] };
  var T = EN ? {
    bonjour: "Hello {p}", bonjourSeul: "Hello", sous: "Your Referee Tracker customer area: your subscription, your orders and your account.",
    tAbo: "My subscription", tCmd: "My orders", tArb: "My referee profile", gerer: "Manage", voirTout: "See all", modifierApp: "Edit in the app",
    aucuneCmd: "No order yet", nCmd: ["{n} order", "{n} orders"], derniere: "Latest: {s}",
    rac: "Shortcuts", racApp: "Open the app", racBoutique: "The shop", racFactures: "My invoices", racResil: "Cancel your contract",
    chargement: "Loading…", indispo: "This section isn't available right now. Try again in a moment.",
    cmdIntro: "Your Third Team orders, their tracking and their details.", cmdVide: "No order yet.", cmdAttente: "Your orders will show here as soon as the shop service is available. The tracking link is also in your confirmation email.",
    voirBoutique: "Visit the shop", ref: "Order", date: "Date", articles: "Items", total: "Total", etat: "Status", details: "Details", nArt: ["{n} item", "{n} items"],
    retour: "All my orders", passee: "Placed on {d}", livRelais: "to a pickup point", livDomicile: "to your home", livraison: "Delivery",
    etapes: ["Paid", "Being prepared", "Being printed", "Shipped"], sousTotal: "Subtotal", remise: "Discount", port: "Delivery", offert: "free",
    livMax: "Delivered by {d} at the latest.", suiviTxt: "Tracking: {t} n° {n}.", suivreColis: "Track my parcel", retracter: "Withdraw from this order",
    question: "A question about this order?", ecrire: "Write to us", designL: "Design", couleurL: "Colour", coupeL: "Cut", tailleL: "Size", H: "men's", F: "women's",
    retrFaite: "Withdrawal recorded on {d}.", rembourse: "This order has been refunded.", litige: "This order is under dispute with the bank.",
    facIntro: "All your invoices in one place.", facAbo: "Subscription", facAboBtn: "See my subscription invoices", facAboVide: "No subscription invoice yet.",
    facBoutique: "Third Team shop", facVoir: "Invoice", facDemande: "On request", facVide: "No shop invoice yet.",
    infIntro: "These details are used to recognise your game appointments. You edit them in the app, under My profile.",
    prenom: "First name", nom: "Name (as on your appointments)", emailC: "Login email", tel: "Phone", niveau: "Level", zones: "Areas", depuis: "Member since",
    emailChange: "To change your login email, write to us: it is also used to receive your appointments.", ouvrirProfil: "Open My profile in the app",
    secIntro: "Protect access to your account.", a2f: "Two-factor authentication", a2fOui: "On", a2fNon: "Off: turn it on in the app, under My profile.",
    derniereCo: "Last login", mdp: "Password", mdpBtn: "Change my password", mdpOk: "A link to choose a new password has just been sent to {e}.",
    partout: "Log out everywhere", partoutAide: "Logs you out of the app and this site on all your devices.", partoutOk: "Done: you are logged out on all your devices.",
    prefIntro: "Choose what we may send you. Emails about your account (appointments, payments, security) are always sent.",
    prefOffres: "News and offers by email", prefWa: "News and offers by WhatsApp", prefTel: "Mobile number (for WhatsApp)", prefSave: "Save my choices",
    prefOk: "Saved.", prefMaj: "Last change: {d}.", prefTelFaux: "This number doesn't look right: use a French mobile number.", prefApp: "For now, your preferences are changed in the app, under My profile.",
    donIntro: "Your data belongs to you.", export: "Download my data", exportAide: "A file with everything stored about your account (JSON format).", exportOk: "Your file has been downloaded.",
    supprT: "Delete my account", supprAide: "Deletion is final:", s1: "your account and all your refereeing data are erased;", s2: "a monthly subscription in progress is stopped first;", s3: "you can no longer log in to the app.",
    supprConf: "Type DELETE to confirm", supprBtn: "Delete my account for good", supprOk: "Your account has been deleted. Goodbye, and thank you.", supprMot: "DELETE",
    donApp: "For now, this is done in the app, under My profile.",
    E: { MFA_REQUIRED: "Log in again with your two-factor code to do this.", AUTH_REQUIRED: "Your session has expired: log in again.", CONFIRMATION: "Type DELETE to confirm.", TELEPHONE: "This number doesn't look right: use a French mobile number." }
  } : {
    bonjour: "Bonjour {p}", bonjourSeul: "Bonjour", sous: "Ton espace client Referee Tracker : ton abonnement, tes commandes et ton compte.",
    tAbo: "Mon abonnement", tCmd: "Mes commandes", tArb: "Mon profil d'arbitre", gerer: "Gérer", voirTout: "Tout voir", modifierApp: "Modifier dans l'app",
    aucuneCmd: "Aucune commande", nCmd: ["{n} commande", "{n} commandes"], derniere: "Dernière : {s}",
    rac: "Raccourcis", racApp: "Ouvrir l'app", racBoutique: "La boutique", racFactures: "Mes factures", racResil: "Résilier votre contrat",
    chargement: "Chargement…", indispo: "Cette rubrique n'est pas disponible pour le moment. Réessaie dans un instant.",
    cmdIntro: "Tes commandes Third Team, leur suivi et leur détail.", cmdVide: "Aucune commande pour l'instant.", cmdAttente: "Tes commandes s'afficheront ici dès que le service de la boutique sera disponible. Le lien de suivi est aussi dans ton e-mail de confirmation.",
    voirBoutique: "Voir la boutique", ref: "Commande", date: "Date", articles: "Articles", total: "Total", etat: "État", details: "Détails", nArt: ["{n} article", "{n} articles"],
    retour: "Toutes mes commandes", passee: "Passée le {d}", livRelais: "en point relais", livDomicile: "à domicile", livraison: "Livraison",
    etapes: ["Payée", "En préparation", "Marquage", "Expédiée"], sousTotal: "Sous-total", remise: "Remise", port: "Livraison", offert: "offerte",
    livMax: "Livrée au plus tard le {d}.", suiviTxt: "Suivi : {t} n° {n}.", suivreColis: "Suivre mon colis", retracter: "Me rétracter de cette commande",
    question: "Une question sur cette commande ?", ecrire: "Écris-nous", designL: "Design", couleurL: "Coloris", coupeL: "Coupe", tailleL: "Taille", H: "homme", F: "femme",
    retrFaite: "Rétractation enregistrée le {d}.", rembourse: "Cette commande a été remboursée.", litige: "Cette commande fait l'objet d'une contestation bancaire.",
    facIntro: "Toutes tes factures au même endroit.", facAbo: "Abonnement", facAboBtn: "Voir mes factures d'abonnement", facAboVide: "Aucune facture d'abonnement pour l'instant.",
    facBoutique: "Boutique Third Team", facVoir: "Facture", facDemande: "Sur demande", facVide: "Aucune facture de la boutique pour l'instant.",
    infIntro: "Ces informations servent à reconnaître tes convocations. Elles se modifient dans l'app, rubrique Mon profil.",
    prenom: "Prénom", nom: "Nom (comme sur tes convocations)", emailC: "E-mail de connexion", tel: "Téléphone", niveau: "Niveau", zones: "Zones", depuis: "Membre depuis",
    emailChange: "Pour changer d'e-mail de connexion, écris-nous : il sert aussi à recevoir tes convocations.", ouvrirProfil: "Ouvrir Mon profil dans l'app",
    secIntro: "Protège l'accès à ton compte.", a2f: "Double authentification", a2fOui: "Activée", a2fNon: "Non activée : active-la dans l'app, rubrique Mon profil.",
    derniereCo: "Dernière connexion", mdp: "Mot de passe", mdpBtn: "Changer mon mot de passe", mdpOk: "Un lien pour choisir un nouveau mot de passe vient de partir à {e}.",
    partout: "Me déconnecter partout", partoutAide: "Te déconnecte de l'app et de ce site sur tous tes appareils.", partoutOk: "C'est fait : tu es déconnecté sur tous tes appareils.",
    prefIntro: "Choisis ce que nous pouvons t'envoyer. Les e-mails liés à ton compte (convocations, paiements, sécurité) partent toujours.",
    prefOffres: "Nouveautés et offres par e-mail", prefWa: "Nouveautés et offres par WhatsApp", prefTel: "Numéro de mobile (pour WhatsApp)", prefSave: "Enregistrer mes choix",
    prefOk: "C'est enregistré.", prefMaj: "Dernière modification : {d}.", prefTelFaux: "Ce numéro ne semble pas correct : indique un mobile français.", prefApp: "Pour l'instant, tes préférences se modifient dans l'app, rubrique Mon profil.",
    donIntro: "Tes données t'appartiennent.", export: "Télécharger mes données", exportAide: "Un fichier avec tout ce qui est enregistré sur ton compte (format JSON).", exportOk: "Ton fichier est téléchargé.",
    supprT: "Supprimer mon compte", supprAide: "La suppression est définitive :", s1: "ton compte et toutes tes données d'arbitrage sont effacés ;", s2: "un abonnement au mois en cours est d'abord arrêté ;", s3: "tu ne pourras plus te connecter à l'app.",
    supprConf: "Tape SUPPRIMER pour confirmer", supprBtn: "Supprimer définitivement mon compte", supprOk: "Ton compte est supprimé. Merci et à bientôt.", supprMot: "SUPPRIMER",
    donApp: "Pour l'instant, ça se fait dans l'app, rubrique Mon profil.",
    E: { MFA_REQUIRED: "Reconnecte-toi avec ton code de double authentification pour faire ça.", AUTH_REQUIRED: "Ta session a expiré : reconnecte-toi.", CONFIRMATION: "Tape SUPPRIMER pour confirmer.", TELEPHONE: "Ce numéro ne semble pas correct : indique un mobile français." }
  };
  var ST = EN
    ? { payee: "Paid", fournisseur: "Being prepared", marquage: "Being printed", expediee: "Shipped", remise: "Handed over", remboursee: "Refunded", remboursee_partiel: "Partly refunded", contestee: "Disputed" }
    : { payee: "Payée", fournisseur: "En préparation", marquage: "Marquage en cours", expediee: "Expédiée", remise: "Remise en main propre", remboursee: "Remboursée", remboursee_partiel: "Remboursée en partie", contestee: "En litige" };
  var ETAPE = { payee: 0, fournisseur: 1, marquage: 2, expediee: 3, remise: 3 };
  var DP = EN ? ": " : " : ";   // deux-points : espace avant en français, pas en anglais

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function eur(c) { var n = ((Number(c) || 0) / 100).toFixed(2); return EN ? "€" + n : n.replace(".", ",") + " €"; }
  function date(s, h) { if (!s) return ""; var d = new Date(String(s).length === 10 ? s + "T12:00:00Z" : s); return isNaN(d) ? "" : d.toLocaleDateString(EN ? "en-GB" : "fr-FR", h ? { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" } : { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }); }
  function ref(s) { return "TT-" + String(s || "").slice(-6).toUpperCase(); }
  function lib(dico, k) { return dico[k] ? dico[k][EN ? 1 : 0] : String(k || "").replace(/_/g, " "); }
  function msg(el, t, ok) { if (!el) return; el.textContent = t || ""; el.classList.toggle("ok", !!ok); }
  function R() { return window.RT_COMPTE; }

  /* ---------- Appels au serveur ---------- */
  function fonction(nom, corps) {
    return R().jeton().then(function (j) {
      return fetch(R().SB + "/functions/v1/" + nom, { method: "POST", headers: { apikey: R().CLE, Authorization: "Bearer " + j, "Content-Type": "application/json" }, body: JSON.stringify(corps) });
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__statut = r.status; return j; }); });
  }
  function lireProfil() {
    return R().jeton().then(function (j) {
      return fetch(R().SB + "/rest/v1/profils?select=prenom,nom_ffbb,email_connexion,telephone,niveau,zones,statut,cree_le", { headers: { apikey: R().CLE, Authorization: "Bearer " + j } });
    }).then(function (r) { return r.ok ? r.json() : []; }).then(function (l) { return Array.isArray(l) && l[0] ? l[0] : null; }).catch(function () { return null; });
  }
  function erreur(j) { return (T.E[j && j.error] || (typeof (j && j.error) === "string" && j.error.length > 20 ? j.error : T.indispo)); }

  /* ---------- Navigation entre rubriques ---------- */
  function route(clic) {
    var h = location.hash.replace("#", ""), resil = h === "resilier";
    if (resil) h = "abonnement";
    if (resil && clic) { var b = document.getElementById("cp-resil"); if (b && !b.hidden) b.click(); }   // lien « Résilier votre contrat » depuis le tableau de bord
    if (ROUTES.indexOf(h) < 0) h = "accueil";
    racine.querySelectorAll(".cpx-r").forEach(function (s) { s.hidden = s.dataset.r !== h; });
    racine.querySelectorAll(".cpx-nav a").forEach(function (a) { if (a.dataset.r === h) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    var nav = racine.querySelector(".cpx-nav"), actif = racine.querySelector('.cpx-nav a[aria-current]');   // mobile : l'onglet choisi reste visible dans la barre
    if (nav && actif && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = actif.offsetLeft - nav.offsetLeft - (nav.clientWidth - actif.offsetWidth) / 2;
    if (clic) { var m = racine.querySelector(".cpx-main"); if (m && m.getBoundingClientRect().top < 0) m.scrollIntoView({ block: "start" }); }
    var titre = racine.querySelector('.cpx-r[data-r="' + h + '"] h2'); if (clic && titre) { titre.setAttribute("tabindex", "-1"); titre.focus({ preventScroll: true }); }
  }
  window.addEventListener("hashchange", function () { route(true); });
  // Liens internes (#commandes…) : on reste sur la page, même si une balise <base> change l'adresse de référence.
  racine.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault();
    var h = a.getAttribute("href");
    if (location.hash === h) route(true); else location.hash = h;
  });

  /* ---------- État partagé ---------- */
  var D = { profil: undefined, user: null, cmd: undefined };

  function charger() {
    D = { profil: undefined, user: null, cmd: undefined };
    route(false); accueil(); commandes(); factures(); informations(); securite(); preferences(); donnees();
    lireProfil().then(function (p) { D.profil = p; accueil(); informations(); });
    R().jeton().then(function (j) { return R().auth("user", null, j, "GET"); }).then(function (r) { D.user = r && r.ok ? r.j : null; informations(); securite(); }).catch(function () { securite(); });
    fonction("boutique", { action: "mes_commandes" }).then(function (j) { D.cmd = j.ok && Array.isArray(j.commandes) ? j.commandes : null; }, function () { D.cmd = null; })
      .then(function () { accueil(); commandes(); factures(); });
  }
  document.addEventListener("rt-compte:connecte", charger);
  document.addEventListener("rt-compte:acces", function () { accueil(); factures(); });
  document.addEventListener("rt-compte:sortie", function () { D = { profil: undefined, user: null, cmd: undefined }; detailOuvert = null; racine.querySelectorAll("[data-z]").forEach(function (z) { z.textContent = ""; }); });

  /* ---------- Tableau de bord ---------- */
  function accueil() {
    var z = racine.querySelector('[data-z="accueil"]'); if (!z) return;
    var p = D.profil || {}, prenom = p.prenom || "", abo = R().court();
    var h = racine.querySelector('.cpx-r[data-r="accueil"] h2'); if (h) h.textContent = prenom ? T.bonjour.replace("{p}", prenom) : T.bonjourSeul;
    var n = racine.querySelector(".cpx-moi b"); if (n) n.textContent = prenom ? prenom + (p.nom_ffbb ? "" : "") : (EN ? "My account" : "Mon compte");
    var av = racine.querySelector(".cpx-avatar"); if (av) av.textContent = prenom ? prenom.charAt(0).toUpperCase() : "RT";
    var cmd = D.cmd, cmdTxt = cmd === undefined ? T.chargement : !cmd || !cmd.length ? T.aucuneCmd : T.nCmd[cmd.length > 1 ? 1 : 0].replace("{n}", cmd.length);
    var cmdSous = cmd && cmd.length ? T.derniere.replace("{s}", ST[cmd[0].statut] || "") : "";
    z.innerHTML = '<p class="cpx-sous">' + esc(T.sous) + "</p>" +
      '<div class="cpx-tuiles">' +
        '<a class="cpx-tuile" href="#abonnement"><span class="cpx-tl">' + esc(T.tAbo) + "</span><b>" + esc(abo[0]) + "</b>" + (abo[1] ? "<span>" + esc(abo[1]) + "</span>" : "") + '<span class="cpx-ta">' + esc(T.gerer) + "</span></a>" +
        '<a class="cpx-tuile" href="#commandes"><span class="cpx-tl">' + esc(T.tCmd) + "</span><b>" + esc(cmdTxt) + "</b>" + (cmdSous ? "<span>" + esc(cmdSous) + "</span>" : "") + '<span class="cpx-ta">' + esc(T.voirTout) + "</span></a>" +
        '<a class="cpx-tuile" href="' + APP + '"><span class="cpx-tl">' + esc(T.tArb) + "</span><b>" + esc(p.nom_ffbb || prenom || "—") + "</b>" + (p.niveau ? "<span>" + esc(lib(NIV, p.niveau)) + "</span>" : "") + '<span class="cpx-ta">' + esc(T.modifierApp) + "</span></a>" +
      "</div>" +
      '<h3 class="cpx-h3">' + esc(T.rac) + '</h3><div class="cpx-rac">' +
        '<a href="' + APP + '">' + esc(T.racApp) + "</a>" +
        '<a href="' + BOUTIQUE + '">' + esc(T.racBoutique) + "</a>" +
        '<a href="#factures">' + esc(T.racFactures) + "</a>" +
        '<a href="#resilier">' + esc(T.racResil) + "</a>" +
      "</div>";
  }

  /* ---------- Commandes ---------- */
  var detailOuvert = null;
  function commandes() {
    var z = racine.querySelector('[data-z="commandes"]'); if (!z) return;
    if (detailOuvert) return;
    if (D.cmd === undefined) { z.innerHTML = '<p class="cp-aide">' + esc(T.chargement) + "</p>"; return; }
    if (D.cmd === null) { z.innerHTML = '<p class="cpx-vide">' + esc(T.cmdAttente) + '</p><a class="btn btn-ghost" href="' + BOUTIQUE + '">' + esc(T.voirBoutique) + "</a>"; return; }
    if (!D.cmd.length) { z.innerHTML = '<p class="cpx-vide">' + esc(T.cmdVide) + '</p><a class="btn btn-ghost" href="' + BOUTIQUE + '">' + esc(T.voirBoutique) + "</a>"; return; }
    z.innerHTML = '<p class="cpx-sous">' + esc(T.cmdIntro) + '</p><div class="cpx-liste" role="list">' + D.cmd.slice(0, 20).map(function (c, i) {
      return '<div class="cpx-ligne" role="listitem"><div><b>' + esc(ref(c.session)) + "</b><span>" + esc(date(c.cree_le)) + " · " + esc(T.nArt[(Number(c.articles) || 0) > 1 ? 1 : 0].replace("{n}", Number(c.articles) || 0)) + "</span></div>" +
        '<span class="cpx-badge s-' + esc(c.statut) + '">' + esc(ST[c.statut] || c.statut || "") + '</span><b class="cpx-prix">' + esc(eur(c.total)) + "</b>" +
        '<button type="button" class="btn btn-ghost cpx-voir" data-i="' + i + '">' + esc(T.details) + "</button></div>";
    }).join("") + "</div>";
    z.querySelectorAll(".cpx-voir").forEach(function (b) { b.addEventListener("click", function () { detail(D.cmd[Number(b.dataset.i)]); }); });
  }
  function detail(c) {
    var z = racine.querySelector('[data-z="commandes"]'); if (!z || !c) return;
    detailOuvert = c.session;
    z.innerHTML = '<button type="button" class="cp-lien cpx-retour">← ' + esc(T.retour) + '</button><p class="cp-aide">' + esc(T.chargement) + "</p>";
    z.querySelector(".cpx-retour").addEventListener("click", fermerDetail);
    fonction("boutique", { action: "suivi", session: c.session }).then(function (j) {
      if (detailOuvert !== c.session) return;
      if (!j.ok || !j.commande) throw new Error(erreur(j));
      var k = j.commande, etape = ETAPE[k.statut], lignes = Array.isArray(k.lignes) ? k.lignes : [];
      var sousTotal = lignes.reduce(function (s, l) { return s + (Number(l.prix) || 0) * (Number(l.qte) || 0); }, 0);
      var special = k.statut === "remboursee" || k.statut === "remboursee_partiel" ? T.rembourse : k.statut === "contestee" ? T.litige : "";
      z.innerHTML = '<button type="button" class="cp-lien cpx-retour">← ' + esc(T.retour) + "</button>" +
        '<div class="cpx-dt"><div><h3>' + esc(T.ref) + " " + esc(k.reference || ref(c.session)) + "</h3><p>" + esc(T.passee.replace("{d}", date(k.cree_le))) + " · " + esc(T.livraison) + " " + esc(k.livraison === "domicile" ? T.livDomicile : T.livRelais) + "</p></div>" +
        '<span class="cpx-badge s-' + esc(k.statut) + '">' + esc(ST[k.statut] || k.statut) + "</span></div>" +
        (etape !== undefined ? '<ol class="cpx-etapes">' + T.etapes.map(function (e, i) { return '<li class="' + (i < etape ? "fait" : i === etape ? "en-cours" : "") + '"' + (i === etape ? ' aria-current="step"' : "") + "><span></span>" + esc(e) + "</li>"; }).join("") + "</ol>" : "") +
        (special ? '<p class="cpx-note">' + esc(special) + "</p>" : "") +
        (k.retractation_le ? '<p class="cpx-note">' + esc(T.retrFaite.replace("{d}", date(k.retractation_le))) + "</p>" : "") +
        '<ul class="cpx-art">' + lignes.map(function (l) {
          var det = [l.design ? T.designL + DP + l.design : "", l.couleur ? T.couleurL + DP + lib(COUL, l.couleur) : "", l.coupe ? T.coupeL + DP + T[l.coupe] : "", l.taille ? T.tailleL + DP + l.taille : ""].filter(Boolean).join(" · ");
          return "<li><div><b>" + esc(l.nom) + "</b><span>" + esc(det) + '</span></div><span class="cpx-q">× ' + esc(l.qte) + "</span><b>" + esc(eur((Number(l.prix) || 0) * (Number(l.qte) || 0))) + "</b></li>";
        }).join("") + "</ul>" +
        '<dl class="cpx-tot"><div><dt>' + esc(T.sousTotal) + "</dt><dd>" + esc(eur(sousTotal)) + "</dd></div>" +
          (k.remise ? "<div><dt>" + esc(T.remise) + "</dt><dd>− " + esc(eur(k.remise)) + "</dd></div>" : "") +
          "<div><dt>" + esc(T.port) + "</dt><dd>" + (k.port ? esc(eur(k.port)) : esc(T.offert)) + '</dd></div><div class="cpx-tt"><dt>' + esc(T.total) + "</dt><dd>" + esc(eur(k.total)) + "</dd></div></dl>" +
        (k.livraison_max && etape !== undefined && etape < 3 ? '<p class="cp-aide">' + esc(T.livMax.replace("{d}", date(k.livraison_max))) + "</p>" : "") +
        (k.suivi ? '<p class="cp-aide">' + esc(T.suiviTxt.replace("{t}", k.transporteur === "colissimo" ? "Colissimo" : "Mondial Relay").replace("{n}", k.suivi)) + "</p>" : "") +
        '<div class="cp-actions">' +
          (k.lien_suivi && /^https:\/\//.test(k.lien_suivi) ? '<a class="btn btn-gold" href="' + esc(k.lien_suivi) + '" target="_blank" rel="noopener">' + esc(T.suivreColis) + "</a>" : "") +
          (!k.retractation_le && !special ? '<a class="btn btn-ghost" href="' + BOUTIQUE + "?suivi=" + encodeURIComponent(c.session) + '&amp;retractation=1">' + esc(T.retracter) + "</a>" : "") +
        "</div>" +
        '<p class="cp-aide">' + esc(T.question) + ' <a href="mailto:contact@referee-tracker.fr?subject=' + encodeURIComponent((EN ? "Order " : "Commande ") + (k.reference || ref(c.session))) + '">' + esc(T.ecrire) + "</a></p>";
      z.querySelector(".cpx-retour").addEventListener("click", fermerDetail);
    }).catch(function (e) {
      if (detailOuvert !== c.session) return;
      z.innerHTML = '<button type="button" class="cp-lien cpx-retour">← ' + esc(T.retour) + '</button><p class="cpx-vide">' + esc(e.message || T.indispo) + "</p>";
      z.querySelector(".cpx-retour").addEventListener("click", fermerDetail);
    });
  }
  function fermerDetail() { detailOuvert = null; commandes(); }

  /* ---------- Factures ---------- */
  function factures() {
    var z = racine.querySelector('[data-z="factures"]'); if (!z) return;
    var A = R().acces(), abo = A && A.paiement_actif && A.client_stripe;
    var cmd = D.cmd;
    var lignes = cmd && cmd.length ? '<div class="cpx-liste">' + cmd.slice(0, 20).map(function (c) {
      var lien = typeof c.facture_url === "string" && /^https:\/\/(invoice|pay)\.stripe\.com\//.test(c.facture_url)
        ? '<a class="cp-lien" href="' + esc(c.facture_url) + '" target="_blank" rel="noopener">' + esc(T.facVoir) + "</a>"
        : '<a class="cp-lien" href="mailto:contact@referee-tracker.fr?subject=' + encodeURIComponent((EN ? "Invoice " : "Facture ") + ref(c.session)) + '">' + esc(T.facDemande) + "</a>";
      return '<div class="cpx-ligne"><div><b>' + esc(ref(c.session)) + "</b><span>" + esc(date(c.cree_le)) + '</span></div><b class="cpx-prix">' + esc(eur(c.total)) + "</b>" + lien + "</div>";
    }).join("") + "</div>" : '<p class="cpx-vide">' + esc(cmd === undefined ? T.chargement : T.facVide) + "</p>";
    z.innerHTML = '<p class="cpx-sous">' + esc(T.facIntro) + "</p>" +
      '<h3 class="cpx-h3">' + esc(T.facAbo) + "</h3>" + (abo ? '<button type="button" class="btn btn-ghost" id="cpx-portail">' + esc(T.facAboBtn) + '</button><p class="cp-msg" id="cpx-fac-msg" role="status"></p>' : '<p class="cpx-vide">' + esc(T.facAboVide) + "</p>") +
      '<h3 class="cpx-h3">' + esc(T.facBoutique) + "</h3>" + lignes;
    var b = $("cpx-portail"); if (b) b.addEventListener("click", function () {
      b.disabled = true;
      fonction("paiement", { action: "portail", retour: EN ? "compte_en" : "compte" }).then(function (j) {
        if (j.ok && typeof j.url === "string" && /^https:\/\/billing\.stripe\.com\//.test(j.url)) { location.href = j.url; return; }
        throw new Error(erreur(j));
      }).catch(function (e) { msg($("cpx-fac-msg"), e.message); b.disabled = false; });
    });
  }

  /* ---------- Mes informations ---------- */
  function informations() {
    var z = racine.querySelector('[data-z="informations"]'); if (!z) return;
    if (D.profil === undefined) { z.innerHTML = '<p class="cp-aide">' + esc(T.chargement) + "</p>"; return; }
    var p = D.profil || {}, u = D.user || {};
    var zones = Array.isArray(p.zones) ? p.zones.map(function (x) { return typeof x === "string" ? x : x && (x.nom || x.code) || ""; }).filter(Boolean).join(", ") : "";
    var rangs = [[T.prenom, p.prenom], [T.nom, p.nom_ffbb], [T.emailC, p.email_connexion || u.email || R().email()], [T.tel, p.telephone], [T.niveau, p.niveau ? lib(NIV, p.niveau) : ""], [T.zones, zones], [T.depuis, date(p.cree_le || u.created_at)]]
      .filter(function (r) { return r[1]; });
    z.innerHTML = '<p class="cpx-sous">' + esc(T.infIntro) + '</p><dl class="cp-infos">' + rangs.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>" +
      '<div class="cp-actions"><a class="btn btn-ghost" href="' + APP + '">' + esc(T.ouvrirProfil) + "</a></div>" +
      '<p class="cp-aide">' + esc(T.emailChange) + ' <a href="mailto:contact@referee-tracker.fr">contact@referee-tracker.fr</a></p>';
  }

  /* ---------- Sécurité ---------- */
  function securite() {
    var z = racine.querySelector('[data-z="securite"]'); if (!z) return;
    var u = D.user, email = (u && u.email) || R().email();
    var actif = u ? (u.factors || []).some(function (x) { return x.factor_type === "totp" && x.status === "verified" && !/^admin/i.test(x.friendly_name || ""); }) : null;
    z.innerHTML = '<p class="cpx-sous">' + esc(T.secIntro) + '</p><dl class="cp-infos"><div><dt>' + esc(T.emailC) + "</dt><dd>" + esc(email) + "</dd></div>" +
      "<div><dt>" + esc(T.a2f) + "</dt><dd>" + esc(actif === null ? "…" : actif ? T.a2fOui : T.a2fNon) + "</dd></div>" +
      (u && u.last_sign_in_at ? "<div><dt>" + esc(T.derniereCo) + "</dt><dd>" + esc(date(u.last_sign_in_at, true)) + "</dd></div>" : "") + "</dl>" +
      '<div class="cpx-bloc"><h3 class="cpx-h3">' + esc(T.mdp) + '</h3><button type="button" class="btn btn-ghost" id="cpx-mdp">' + esc(T.mdpBtn) + '</button><p class="cp-msg" id="cpx-mdp-msg" role="status" aria-live="polite"></p></div>' +
      '<div class="cpx-bloc"><h3 class="cpx-h3">' + esc(T.partout) + '</h3><p class="cp-aide">' + esc(T.partoutAide) + '</p><button type="button" class="btn btn-ghost" id="cpx-partout">' + esc(T.partout) + '</button><p class="cp-msg" id="cpx-partout-msg" role="status" aria-live="polite"></p></div>';
    $("cpx-mdp").addEventListener("click", function () {
      var b = this; if (!email) return; b.disabled = true;
      R().auth("recover", { email: email, gotrue_meta_security: {} })
        .then(function (r) { msg($("cpx-mdp-msg"), r && r.ok ? T.mdpOk.replace("{e}", email) : T.indispo, r && r.ok); }, function () { msg($("cpx-mdp-msg"), T.indispo); })
        .then(function () { setTimeout(function () { b.disabled = false; }, 30000); });
    });
    $("cpx-partout").addEventListener("click", function () {
      var b = this; b.disabled = true;
      R().jeton().then(function (j) { return R().auth("logout?scope=global", null, j); }).then(function () {
        msg($("cpx-partout-msg"), T.partoutOk, true);
        setTimeout(function () { R().sortir(); }, 1500);
      }).catch(function () { msg($("cpx-partout-msg"), T.indispo); b.disabled = false; });
    });
  }

  /* ---------- Préférences de communication (fonction « compte ») ---------- */
  function preferences() {
    var z = racine.querySelector('[data-z="preferences"]'); if (!z) return;
    z.innerHTML = '<p class="cpx-sous">' + esc(T.prefIntro) + '</p><p class="cp-aide">' + esc(T.chargement) + "</p>";
    fonction("compte", { action: "communications.lire" }).then(function (j) {
      if (!j.ok) throw new Error(erreur(j));
      var c = j.communications || {};
      z.innerHTML = '<p class="cpx-sous">' + esc(T.prefIntro) + "</p>" +
        '<label class="cp-radio"><input type="checkbox" id="cpx-offres"' + (c.offres === true ? " checked" : "") + "> " + esc(T.prefOffres) + "</label>" +
        '<label class="cp-radio"><input type="checkbox" id="cpx-wa"' + (c.whatsapp === true ? " checked" : "") + "> " + esc(T.prefWa) + "</label>" +
        '<label class="cp-champ" id="cpx-tel-l">' + esc(T.prefTel) + '<input id="cpx-tel" type="tel" inputmode="tel" autocomplete="tel" value="' + esc(j.telephone || "") + '"></label>' +
        '<button type="button" class="btn btn-gold" id="cpx-pref-ok">' + esc(T.prefSave) + "</button>" +
        '<p class="cp-msg" id="cpx-pref-msg" role="status" aria-live="polite"></p>' +
        (c.date ? '<p class="cp-aide">' + esc(T.prefMaj.replace("{d}", date(c.date))) + "</p>" : "");
      function telVisible() { $("cpx-tel-l").hidden = !$("cpx-wa").checked; }
      $("cpx-wa").addEventListener("change", telVisible); telVisible();
      $("cpx-pref-ok").addEventListener("click", function () {
        var b = this, wa = $("cpx-wa").checked, tel = $("cpx-tel").value.replace(/[\s.\-]/g, "");
        if (wa && !/^(\+33|0)[67][0-9]{8}$/.test(tel)) { msg($("cpx-pref-msg"), T.prefTelFaux); return; }
        b.disabled = true;
        fonction("compte", { action: "communications", offres: $("cpx-offres").checked, whatsapp: wa, telephone: wa ? tel : undefined }).then(function (r) {
          if (!r.ok) throw new Error(erreur(r));
          msg($("cpx-pref-msg"), T.prefOk, true);
        }).catch(function (e) { msg($("cpx-pref-msg"), e.message); }).then(function () { b.disabled = false; });
      });
    }).catch(function () {
      z.innerHTML = '<p class="cpx-sous">' + esc(T.prefIntro) + '</p><p class="cpx-vide">' + esc(T.prefApp) + '</p><a class="btn btn-ghost" href="' + APP + '">' + esc(T.ouvrirProfil) + "</a>";
    });
  }

  /* ---------- Mes données : export et suppression (fonction « compte ») ---------- */
  function donnees() {
    var z = racine.querySelector('[data-z="donnees"]'); if (!z) return;
    z.innerHTML = '<p class="cpx-sous">' + esc(T.donIntro) + "</p>" +
      '<div class="cpx-bloc"><h3 class="cpx-h3">' + esc(T.export) + '</h3><p class="cp-aide">' + esc(T.exportAide) + '</p><button type="button" class="btn btn-ghost" id="cpx-export">' + esc(T.export) + '</button><p class="cp-msg" id="cpx-export-msg" role="status" aria-live="polite"></p></div>' +
      '<div class="cpx-bloc cpx-danger"><h3 class="cpx-h3">' + esc(T.supprT) + "</h3><p><b>" + esc(T.supprAide) + "</b></p><ul><li>" + esc(T.s1) + "</li><li>" + esc(T.s2) + "</li><li>" + esc(T.s3) + "</li></ul>" +
        '<label class="cp-champ">' + esc(T.supprConf) + '<input id="cpx-suppr-mot" type="text" autocomplete="off" spellcheck="false"></label>' +
        '<button type="button" class="btn cp-danger" id="cpx-suppr" disabled>' + esc(T.supprBtn) + '</button><p class="cp-msg" id="cpx-suppr-msg" role="status" aria-live="polite"></p></div>';
    $("cpx-export").addEventListener("click", function () {
      var b = this; b.disabled = true; msg($("cpx-export-msg"), T.chargement);
      fonction("compte", { action: "exporter" }).then(function (j) {
        if (!j.ok) throw new Error(j.__statut === 0 ? T.donApp : erreur(j));
        delete j.__statut;
        var url = URL.createObjectURL(new Blob([JSON.stringify(j, null, 2)], { type: "application/json" })), a = document.createElement("a");
        a.href = url; a.download = "referee-tracker-" + (EN ? "my-data-" : "mes-donnees-") + new Date().toISOString().slice(0, 10) + ".json";
        document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        msg($("cpx-export-msg"), T.exportOk, true);
      }).catch(function (e) { msg($("cpx-export-msg"), e instanceof TypeError ? T.donApp : e.message); }).then(function () { b.disabled = false; });
    });
    $("cpx-suppr-mot").addEventListener("input", function () { $("cpx-suppr").disabled = this.value.trim().toUpperCase() !== T.supprMot; });
    $("cpx-suppr").addEventListener("click", function () {
      var b = this; b.disabled = true;
      fonction("compte", { action: "supprimer", confirmation: "SUPPRIMER" }).then(function (j) {
        if (!j.ok) throw new Error(erreur(j));
        msg($("cpx-suppr-msg"), T.supprOk, true);
        setTimeout(function () { R().sortir(); }, 2500);
      }).catch(function (e) { msg($("cpx-suppr-msg"), e instanceof TypeError ? T.donApp : e.message); b.disabled = false; });
    });
  }

  // Session déjà ouverte au chargement de la page : compte.js a montré l'espace avant que ce fichier n'écoute.
  if (!racine.hidden && window.RT_COMPTE) charger();
})();
