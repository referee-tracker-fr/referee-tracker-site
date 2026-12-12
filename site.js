/* Referee Tracker — site vitrine b158 : animations et démonstrations (vanilla JS, aucune dépendance, aucun traceur). */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var doc = document.documentElement;
  var reduit = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);   // réglage du visiteur
  var calme = reduit;                                                                                    // … ou appareil qui peine

  /* Mode léger : si l'appareil n'arrive pas à suivre (peu de mémoire, 2 cœurs ou moins, ou moins de 25 images par seconde),
     on coupe toutes les animations (classe « leger » sur <html>, voir site.css). Rien n'est gardé sur l'appareil :
     la mesure est refaite à chaque page (la politique de confidentialité dit que le site vitrine ne dépose rien). */
  function leger() { calme = true; doc.classList.add("leger"); }
  if (!calme && (navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2)) leger();
  else if (!calme && window.requestAnimationFrame) {
    var mesurer = function () {
      setTimeout(function () {
        if (document.visibilityState !== "visible") return;   // onglet caché : la mesure ne vaudrait rien
        var ecarts = [], debut = 0, avant = 0;
        requestAnimationFrame(function image(t) {
          if (debut) { if (t - avant > 1000) return; ecarts.push(t - avant); } else debut = t;   // trou d'une seconde = onglet quitté : on abandonne
          avant = t;
          if (t - debut < 1500) { requestAnimationFrame(image); return; }
          ecarts.sort(function (a, b) { return a - b; });
          if (ecarts[ecarts.length >> 1] > 40) leger();        // image médiane à plus de 40 ms = moins de 25 images par seconde
        });
      }, 800);
    };
    if (document.readyState === "complete") mesurer(); else window.addEventListener("load", mesurer);
  }

  /* Barre du haut opaque après le héros */
  var top = $(".top");
  function majTop() { if (top) top.classList.toggle("solid", window.scrollY > 30); }
  window.addEventListener("scroll", majTop, { passive: true }); majTop();
  /* Téléphone : bouton d'inscription fixe, visible après le héros et caché sur le bloc final */
  var fixe = $(".cta-fixe"), hero = $(".hero"), fin = $(".final");
  if (fixe && hero && "IntersectionObserver" in window) {
    var vuHero = true, vuFin = false, maj = function () { fixe.classList.toggle("on", !vuHero && !vuFin); };
    new IntersectionObserver(function (e) { vuHero = e[0].isIntersecting; maj(); }).observe(hero);
    if (fin) new IntersectionObserver(function (e) { vuFin = e[0].isIntersecting; maj(); }).observe(fin);
  }
  /* Menu téléphone : se referme après un choix */
  $$(".menu-mob a").forEach(function (l) { l.addEventListener("click", function () { var d = l.closest("details"); if (d) d.open = false; }); });
  /* Pied de page : colonnes repliées sur téléphone, ouvertes sur ordinateur (les liens restent dans la page) */
  if (window.matchMedia) {
    var tel = window.matchMedia("(max-width:760px)");
    var majPied = function () { $$(".pied-col").forEach(function (d) { d.open = !tel.matches; }); };
    majPied();
    if (tel.addEventListener) tel.addEventListener("change", majPied);
  }
  /* Menu « Outils » : se referme au clic ailleurs, avec Échap, ou quand on ouvre le menu téléphone */
  $$(".nav-outils, .menu-mob").forEach(function (d) {
    document.addEventListener("click", function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && d.open) { d.open = false; var s = d.querySelector("summary"); if (s) s.focus(); } });
  });

  /* Apparition au défilement + compteurs */
  function compter(el) {
    var fin = parseFloat(el.dataset.to), dec = (el.dataset.dec | 0), suf = el.dataset.suf || "", t0 = null, d = 1600;
    function fmt(v) { return v.toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
    if (calme) { el.firstChild.nodeValue = fmt(fin) + suf; return; }
    function pas(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.firstChild.nodeValue = fmt(fin * e) + suf; if (p < 1) requestAnimationFrame(pas); }
    requestAnimationFrame(pas);
  }
  if ("IntersectionObserver" in window) {
    /* Le contenu est visible dès le premier affichage, sans attendre ce script. Ici on marque « vu » ce qui est déjà à l'écran,
       puis « anime » masque seulement les blocs encore plus bas, révélés à leur arrivée. */
    if (!calme) {
      var hFen = window.innerHeight || doc.clientHeight;
      $$(".rv").forEach(function (el) { if (el.getBoundingClientRect().top < hFen) el.classList.add("vu"); });
      doc.classList.add("anime");
    }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("vu");
        $$("[data-to]", e.target).forEach(compter);
        if (e.target.matches("[data-to]")) compter(e.target);
        io.unobserve(e.target);
      });
    }, { threshold: 0.18 });
    $$(".rv, .compte").forEach(function (el) { io.observe(el); });
  } else { $$(".rv").forEach(function (el) { el.classList.add("vu"); }); }

  /* Mot qui s'écrit dans le titre */
  var typed = $(".typed");
  if (typed && !calme) {
    var mots = JSON.parse(typed.dataset.mots), i = 0, j = 0, efface = false, enVue = true, enPause = false;
    var tape = function () {
      if (calme) { typed.textContent = mots[0]; return; }   // mode léger déclenché en cours de visite : le mot reste entier
      if (!enVue) { enPause = true; return; }                // titre hors de l'écran : on arrête d'écrire
      var m = mots[i];
      typed.textContent = m.slice(0, j);
      if (!efface && j < m.length) { j++; setTimeout(tape, 65); }
      else if (!efface) { efface = true; setTimeout(tape, 2100); }
      else if (j > 0) { j--; setTimeout(tape, 30); }
      else { efface = false; i = (i + 1) % mots.length; setTimeout(tape, 250); }
    };
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) {
      enVue = e[e.length - 1].isIntersecting;
      if (enVue && enPause) { enPause = false; tape(); }
    }).observe(typed);
    tape();
  }

  /* Carrousel d'écrans dans un téléphone : il ne tourne (et ne charge ses images) que lorsqu'il est à l'écran */
  function carrousel(racine, duree, auChangement) {
    var imgs = $$("img", racine), n = imgs.length, k = 0, minuteur = null, aLEcran = !("IntersectionObserver" in window);
    if (!n) return null;
    function va(x) {
      imgs[k].classList.remove("on"); k = (x + n) % n; imgs[k].classList.add("on");
      if (imgs[k].dataset.src) { imgs[k].src = imgs[k].dataset.src; imgs[k].removeAttribute("data-src"); }
      if (auChangement) auChangement(k);
      relance();
    }
    function relance() { clearTimeout(minuteur); if (!reduit && aLEcran) minuteur = setTimeout(function () { va(k + 1); }, duree); }
    if (aLEcran) relance();
    else new IntersectionObserver(function (e) {
      var vu = e[e.length - 1].isIntersecting;
      if (vu && !aLEcran && auChangement) auChangement(k);   // retour à l'écran : l'onglet actif repart de zéro
      aLEcran = vu; relance();
    }).observe(racine);
    return { va: va, pos: function () { return k; } };
  }

  /* Héros : écrans + points + notifications */
  var heroEcran = $("#heroEcran"), pts = $$(".points button");
  if (heroEcran) {
    var c1 = carrousel(heroEcran, 3600, function (k) { pts.forEach(function (b, x) { b.classList.toggle("on", x === k); }); });
    pts.forEach(function (b, x) { b.addEventListener("click", function () { c1.va(x); }); });
  }
  var toasts = $$(".hero .toast"), tk = 0;
  if (toasts.length) {
    var tousLesToasts = function () { toasts.forEach(function (t) { t.classList.add("on"); }); };
    if (calme) tousLesToasts();
    else {
      var tic = setInterval(function () {
        if (calme) { clearInterval(tic); tousLesToasts(); return; }   // mode léger déclenché en cours de visite
        toasts.forEach(function (t, x) { t.classList.toggle("on", x === tk || x === (tk + 1) % toasts.length); }); tk = (tk + 1) % toasts.length;
      }, 2600);
      setTimeout(function () { toasts[0].classList.add("on"); }, 900);
    }
  }

  /* Visite guidée : onglets synchronisés avec le téléphone */
  var visEcran = $("#visiteEcran"), onglets = $$(".onglet");
  if (visEcran && onglets.length) {
    onglets.forEach(function (o) { o.style.setProperty("--duree", "6s"); });
    var c2 = carrousel(visEcran, 6000, function (k) {
      onglets.forEach(function (o, x) { o.classList.toggle("on", x === k); o.setAttribute("aria-selected", x === k ? "true" : "false"); var b = $(".barre", o); if (b) { b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; } });
    });
    onglets.forEach(function (o, x) { o.addEventListener("click", function () { c2.va(x); }); });
  }

  /* Ordinateur */
  [["#pcCadre", ".pc-tabs:not(.rc-tabs) button"], ["#rcCadre", ".rc-tabs button"]].forEach(function (o) {
    var cadre = $(o[0]), tabs = $$(o[1]);
    if (!cadre) return;
    var c3 = carrousel(cadre, 5000, function (k) { tabs.forEach(function (b, x) { b.classList.toggle("on", x === k); }); });
    tabs.forEach(function (b, x) { b.addEventListener("click", function () { c3.va(x); }); });
  });

  /* Halo qui suit la souris sur les cartes */
  $$(".carte").forEach(function (c) {
    c.addEventListener("pointermove", function (e) { if (calme) return; var r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) + "px"); c.style.setProperty("--y", (e.clientY - r.top) + "px"); });
  });

  /* Calculateur d'indemnité */
  var form = $("#calc");
  if (form) {
    var EN = document.documentElement.lang === "en";
    var eur = function (v) { return v.toLocaleString(EN ? "en-GB" : "fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €"; };
    var affiche = {};
    function anime(el, v) {
      var de = affiche[el.id] || 0; affiche[el.id] = v;
      if (calme) { el.textContent = eur(v); return; }
      var t0 = null; (function pas(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 380); el.textContent = eur(de + (v - de) * p); if (p < 1) requestAnimationFrame(pas); })(performance.now());
    }
    function calc() {
      var fixe = +form.fixe.value, km = +form.km.value, taux = +form.taux.value / 100, conso = +form.conso.value / 10, prix = +form.prix.value / 100;
      $("#oFixe").value = eur(fixe); $("#oKm").value = km + " km"; $("#oTaux").value = taux.toFixed(2).replace(".", EN ? "." : ",") + " €/km";
      $("#oConso").value = conso.toFixed(1).replace(".", EN ? "." : ",") + " L/100"; $("#oPrix").value = prix.toFixed(2).replace(".", EN ? "." : ",") + " €/L";
      var ar = km * 2, ind = fixe + ar * taux, carb = ar * conso / 100 * prix;
      anime($("#rInd"), ind); anime($("#rKm"), ar * taux); anime($("#rCarb"), carb); anime($("#rNet"), ind - carb);
      $("#rAr").textContent = ar + (EN ? " km round trip" : " km aller-retour");
    }
    form.addEventListener("input", calc); calc();
    form.addEventListener("submit", function (e) { e.preventDefault(); });   // remplace onsubmit, bloqué par la CSP
  }

  /* Partager un guide : « Copier le lien » (le bouton n'apparaît que si le navigateur sait copier) */
  $$(".partage button[data-lien]").forEach(function (b) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    var texte = b.textContent; b.hidden = false;
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(b.dataset.lien).then(function () {
        b.textContent = b.dataset.ok; setTimeout(function () { b.textContent = texte; }, 2200);
      }, function () {});
    });
  });

  /* Animations en boucle (frise de REF CLIPS, bandeau qui défile) : arrêtées dès qu'elles sortent de l'écran (classe « hors », site.css) */
  if ("IntersectionObserver" in window) $$(".fenetre, .defile").forEach(function (el) {
    new IntersectionObserver(function (e) { el.classList.toggle("hors", !e[e.length - 1].isIntersecting); }).observe(el);
  });


  /* État du service (etat.json : ok | perturbe | maintenance). Bandeau en haut des pages si ce n'est pas « ok » ; texte complet sur /etat.html */
  fetch("/etat.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (e) {
    if (!e) return;
    var en = document.documentElement.lang === "en", msg = (en ? e.message_en : e.message_fr) || "";
    var nom = { ok: en ? "All services are running normally." : "Tout fonctionne normalement.", perturbe: en ? "Service disrupted." : "Service perturbé.", maintenance: en ? "Maintenance in progress." : "Maintenance en cours." }[e.etat] || "";
    var zone = $("#etat-service [data-etat]"); if (zone) { zone.textContent = nom + (msg ? " " + msg : ""); $("#etat-service").dataset.etat = e.etat; }
    if (e.etat === "ok" || zone) return;
    var b = document.createElement("a"); b.className = "bandeau-etat"; b.href = en ? "/en/status.html" : "/etat.html";
    b.textContent = nom + (msg ? " " + msg : ""); document.body.insertBefore(b, document.body.firstChild);
  }).catch(function () {});

  /* Année du pied de page */
  var an = $("#annee"); if (an) an.textContent = new Date().getFullYear();
})();
