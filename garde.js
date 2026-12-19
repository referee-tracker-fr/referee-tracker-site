// Anti-clickjacking : GitHub Pages ne permet pas X-Frame-Options, donc on refuse d'être affiché dans un cadre d'un autre site.
(function () { "use strict"; if (window.top === window.self) return; document.documentElement.style.display = "none"; try { window.top.location = window.self.location.href; } catch (e) {} })();
// Accueil devenue un carrefour le 09/12/2026 : les anciennes ancres de la page de l'app (/#visite, /#calculateur…) mènent à /application/ (EN /en/app/).
(function () { "use strict"; var p = location.pathname, h = location.hash; if ((p === "/" || p === "/en/") && /^#(comment|visite|atouts|refclips|calculateur|calcul|fonctions|avant-apres|niveaux|securite)$/.test(h)) location.replace((p === "/" ? "/application/" : "/en/app/") + h); })();
