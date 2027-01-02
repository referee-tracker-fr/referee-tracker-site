// Ligne d'essai datée (02/01/2027, remplace la ligne du 19/12/2026) : l'essai de 15 jours demande une carte bancaire et rien n'est
// prélevé avant le 16e jour. Chaque [data-essai] reçoit « 15 jours d'essai : 0 € aujourd'hui, rien avant le 17 janvier » (date du jour
// + 15 jours, heure de Paris, recalculée à chaque visite). Sans script (ou si le calcul échoue) : le texte écrit dans la page, sans date.
(function () {
  try {
    var en = document.documentElement.lang === "en";
    var j = new Date(Date.now() + 15 * 864e5).toLocaleDateString(en ? "en-GB" : "fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });
    if (!en) j = j.replace(/^1 /, "1er ");
    var t = en ? "15-day trial: €0 today, nothing charged before " + j : "15 jours d'essai : 0 € aujourd'hui, rien avant le " + j;
    document.querySelectorAll("[data-essai]").forEach(function (x) { x.textContent = t; });
  } catch (e) { /* on garde le texte sans date */ }
})();
