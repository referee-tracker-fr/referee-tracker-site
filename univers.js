/* Referee Tracker — accueil selon l'univers du visiteur (chargé seulement sur / et /en/).
   Un visiteur arrivé par OTM Tracker revient sur l'accueil : il est renvoyé vers OTM Tracker.
   Le choix est gardé sur son appareil seulement (stockage local, ni cookie ni traceur), et change dès qu'il clique sur Referee Tracker.
   Google et les nouveaux visiteurs n'ont rien en mémoire : ils voient toujours l'accueil normal, sans effet sur le référencement. */
(function () {
  try {
    if (localStorage.getItem("rt-univers") !== "otm") return;
    if (/[?&]rt(=|&|$)/.test(location.search)) { localStorage.setItem("rt-univers", "rt"); return; }
    location.replace(location.pathname.indexOf("/en/") === 0 ? "/en/otm/" : "/otm/");
  } catch (e) { /* stockage indisponible : accueil normal */ }
})();
