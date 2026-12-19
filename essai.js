// Ligne d'essai datée (D28, 19/12/2026) : chaque [data-essai] reçoit « 15 jours offerts : inscris-toi aujourd'hui, essai jusqu'au 3 janvier »,
// date du jour + 15 jours, heure de Paris, recalculée à chaque visite. Sans script (ou si le calcul échoue) : le texte écrit dans la page, sans date.
(function () {
  try {
    var en = document.documentElement.lang === "en";
    var j = new Date(Date.now() + 15 * 864e5).toLocaleDateString(en ? "en-GB" : "fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
    if (!en) j = j.replace(/^1 /, "1er ");
    var t = en ? "15 days free: sign up today, trial until " + j : "15 jours offerts : inscris-toi aujourd'hui, essai jusqu'au " + j;
    document.querySelectorAll("[data-essai]").forEach(function (x) { x.textContent = t; });
  } catch (e) { /* on garde le texte sans date */ }
})();
