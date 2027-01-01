# Charte du site www.referee-tracker.fr

Un seul site, une seule direction artistique, pour tous les produits : Referee Tracker (l'app), REF CLIPS, OTM Tracker (plus tard) et la boutique Third Team. Décision de Clément du 05/12/2026 : « fais tout pareil ».

Le contrôle automatique (`outils/verifier-seo.mjs`, lancé à chaque PR) refuse une page qui sort de ces règles.

## 1. Menu du haut et pied de page : une seule source

- Le menu et le pied de page de toutes les pages sont fabriqués par `menu()` et `pied()` dans `outils/verifier-seo.mjs`. On ne les modifie jamais à la main dans une page.
- Menu : Outils ▾ (Referee Tracker, REF CLIPS, OTM Tracker) · Guides · Tarifs · Boutique · Mon compte (discret) · Ouvrir l'app (jaune). En minuscules depuis le 10/12 (Clément : « le menu est moche »).
  - Dans « Outils », chaque outil a son logo, son nom et une ligne qui dit à quoi il sert. Sa couleur apparaît au survol. OTM Tracker porte l'étiquette « Bientôt ».
  - Sur téléphone, l'ordre est : « Nos outils » avec les trois outils et leurs logos, un trait, Guides, Tarifs, Boutique, puis le bouton « Mon compte » et la langue ; « Ouvrir l'app » reste visible en haut.
- La rubrique en cours est soulignée en jaune (classe `on`), la page exacte porte `aria-current="page"`.
- Pied de page court (Clément, 05/12 : « trop long, trop de texte ») : logo + « M'inscrire » et « Ouvrir l'app », 3 colonnes (Outils, REF CLIPS, Guides : 3 liens + Tous les guides), liens légaux sur une ligne en bas. Sous la boutique (boutique/, en/shop/) : colonnes Third Team, Aide, Outils. Sur téléphone, les colonnes se replient (tous les liens restent dans la page pour Google).
- Pour changer le menu ou le pied : modifier `TEXTES` / `PIED` dans `outils/verifier-seo.mjs`, puis réécrire les pages avec `poserMenu()` (même fichier), puis relancer le contrôle.
- Ajouter la boutique : une entrée `["/boutique/", "Boutique"]` (EN `["/en/shop/", "Shop"]`) après Tarifs dans `menu()`, et la rubrique `boutique` dans `rubrique()` pour `boutique/` et `en/shop/`.
- OTM Tracker est dans le menu (produit `otm`, lien `/otm/`, EN `/en/otm/`). Branche `otm-page` (12/12) : page ouverte, mention « bientôt » retirée du menu, de l'accueil et des guides de la table, pages au plan du site. À publier seulement quand l'app gère les officiels de table (§ 9 bis).
- Exception voulue : les pages de formulaire (inscription.html, signup.html) gardent un en-tête allégé (logo + Ouvrir l'app) pour ne pas distraire.

## 2. Titres

- Titres droits, très gras (Montserrat 900 pour h1, 800 pour h2), en phrase normale. Jamais d'italique dans un titre.
- Les mots clés en couleur avec `<span class="grad">…</span>`.
- L'italique et les majuscules sont réservés aux **noms de marque** : logo REFEREE TRACKER, REF CLIPS, THIRD TEAM (en image ou en logo, pas en titre de page).
- Petites étiquettes en capitales : `.eyebrow` (au-dessus d'un titre) et `.pill` (badge « Nouveau »).

## 3. Couleurs

| Produit | Couleur | Variable |
|---|---|---|
| Referee Tracker | jaune `#F5B400` | `--gold` |
| REF CLIPS | rouge `#FF3355` (texte clair `#FF8095`) | `--clips`, `--clips2` (clips/clips.css) |
| OTM Tracker | turquoise `#22D3EE` | `--otm` (à créer avec la page) |
| Boutique Third Team | jaune de la maison | `--gold` |

- La couleur du produit sert seulement à : l'étiquette (`.eyebrow`, `.pill`), les mots en couleur du titre (`.grad`), le logo, les liens du texte.
- **Les boutons sont jaunes partout** : `btn btn-gold` (action principale), `btn btn-ghost` (action secondaire).
- Fond bleu nuit `--bg #060D1F`, cartes `--card`, texte `--text`, texte secondaire `--muted` (site.css).

## 4. Deux modèles de page, pas plus

- **Page produit** (/application/ pour l'app Referee Tracker, /clips/, /otm/, /boutique/) : `<div class="wrap hero-g">`, texte à gauche (pill, h1, lead, deux boutons, preuves), visuel à droite (téléphone, logiciel, photos).
- **Page de lecture** (guides, tarifs, aide, pages légales, 404) : étiquette + titre centré + chapeau, puis une colonne de texte centrée.

### Accueil carrefour (/, /en/)

Décision de Clément du 09/12/2026 : l'accueil présente tous les outils, la page de l'app est à `/application/` (EN `/en/app/`).

- Clément, 09/12 : « on a 3 outils », « ça doit donner envie », « il doit nous permettre de vendre ». Les trois outils ont le même poids ; rien de propre à l'arbitrage seul en haut de page (les 3 étapes et l'avant/après restent sur /application/).
- Principe des experts suivi (Nielsen Norman Group) : en un coup d'œil, qui on est, ce qu'on fait, et un point d'entrée pour chaque besoin principal ; entrée par le rôle du visiteur, comme les sites à plusieurs produits (Hudl).
- Clément, 09/12 : « encore trop faible et trop IA ». À éviter sur l'accueil : slogans creux, pastilles, listes à coches, mots en dégradé dans le grand titre, grilles de 4 promesses génériques. À préférer : du concret tiré d'un vrai match (heures, montants, rôles), des phrases simples qui disent ce que fait l'outil.
- Haut de page : petite ligne « Pour les arbitres et les officiels de table de basket », grand titre « Ton match, de la convocation au virement. », une phrase par outil, bouton « Je m'inscris gratuitement », une ligne d'infos (gratuit, sans carte bancaire, partout en France). Le visuel est une **feuille de match** (`.ac-feuille`) : un vrai match heure par heure (convocation reçue → table de marque → débrief vidéo → virement reçu), horaires en chiffres de tableau d'affichage, chaque ligne dans la couleur de l'outil qui sert à ce moment-là et menant à sa page. Un seul mouvement : les lignes arrivent l'une après l'autre au chargement (coupé en mode léger et si le visiteur réduit les animations).
- Clément, 09/12 : « l'objectif est de vendre, pas de noyer l'utilisateur ». Cours, diapo 112 : l'accueil aiguille, ce sont les pages produit qui font s'inscrire. Donc une accueil courte, quatre blocs seulement :
  1. la feuille de match ;
  2. « Quel outil pour toi ? » : trois fiches séparées (`.ac-comp`, une par outil : deux phrases (`.t`, pour qui et ce que ça fait), une ligne discrète (`.m`, sur quoi et disponibilité), puis l'action ; plus de lignes à étiquettes depuis le 13/12). OTM Tracker y a une vraie action, « Être prévenu de l'ouverture » (e-mail prérempli vers contact@), comme sur /otm/ ;
  3. FAQ de 6 questions : les hésitations avant de s'inscrire. Ce qui rassure est rangé là (boîte mail, données dans l'Union européenne, projet indépendant, « Ref Tracker ») plutôt que dans un bloc de texte. Clément, 10/12, à propos du bloc « Qui fait Referee Tracker ? » : « nul et moche », retiré ;
  4. inscription.

  Les guides ne sont plus sur l'accueil (menu, pied de page, bouton « Voir les guides »). Les visuels détaillés (téléphone, REF CLIPS) sont sur les pages produit.
- Avis : la place prévue est juste sous la fiche comparative (cours, diapo 92 : les avis rassurent au moment de choisir). Seulement de vrais avis, avec accord écrit (§ 10).
- Titre pour Google : « Referee Tracker : outils pour arbitres et OTM de basket » (les deux publics dès le résultat de recherche).
- Menu « Outils › Referee Tracker » et pied de page mènent à `/application/` ; le logo mène à l'accueil.
- Les anciens liens vers une partie de l'ancienne accueil (`/#calculateur`, `/#visite`…) sont renvoyés vers `/application/` par `garde.js`.
- Avis d'arbitres : un bloc s'ajoutera seulement avec de vrais avis et l'accord écrit de chaque personne (§ 10), en disant qu'elle a eu l'accès gratuit.
- Le jour où OTM Tracker ouvre : dans le bandeau OTM, retirer « Arrive bientôt », mettre « Je m'inscris » (bouton jaune) avant « Découvrir OTM Tracker », passer les verbes au présent (« lit ta convocation ») ; étiquette du terrain « La table de marque » ; l'annonce du haut devient « Nouveau : OTM Tracker ». La branche `otm-ouverture` date d'avant ce bandeau : refaire ces changements sur l'accueil actuelle au moment de l'ouverture.

## 5. Feuilles de style

- `site.css` : tout ce qui est commun (barre du haut, menu, pied de page, titres, boutons, cartes). Monter sa version (`site.css?v=bNNN`) sur toutes les pages à chaque changement.
- Feuille d'une rubrique (`clips/clips.css`, `boutique.css`…) : seulement ce qui est propre à son contenu. Interdit : toucher `.top`, `.nav`, `.menu-mob`, `.nav-outils`, ou mettre un titre (h1, h2, h3) en italique.
- `style.css` : ancienne feuille des pages de formulaire, à ne pas étendre.

## 6 bis. Écrire comme une personne (13/12/2026)

Retours de visiteurs : le site « fait trop IA ». Règles à garder sur toute nouvelle page :
- Pas de point à la fin des sous-titres (h2, h3). Le grand titre de l'accueil garde le sien, c'est un slogan.
- Peu de « : » dans les phrases. On écrit deux phrases ou une virgule (« Tu tapes le code et le clip part chez ton formateur »). Les « : » restent pour les listes, les réglages et les chemins de menu.
- Pas de formules toutes faites : « pensé pour toi », « dans ta poche », « fini les… », « zéro saisie », « tout se fait tout seul », « nulle part ailleurs », « parle ta langue », « en un coup d'œil », « sérieux sur la sécurité ».
- Pas de mot qui s'écrit tout seul dans le titre (animation `.typed` retirée), pas de coches vertes (`.proof` est une ligne de texte séparée par des points médians), pas d'emoji dans les liens de langue.
- Pas d'étiquette (`.eyebrow`) qui répète le titre en dessous (« FAQ », « M'inscrire », « Avant / Après »). Une étiquette doit apporter une information (catégorie d'un guide, « Nouveau »).
- Pas de verbe en gras au début de chaque ligne d'une liste.
- Des chiffres et des exemples tirés d'un vrai match plutôt que des promesses.

## 6. Mots

- On dit **« M'inscrire »** (bouton), **« Je m'inscris »** (appel principal), **« Valider mon inscription »** (fin du formulaire). En anglais : **Sign up**. Jamais « demander un accès ».

## 7. Fiche de référencement

- `seo-etat.json` (à la racine, publié à `/seo-etat.json`) donne l'état de chaque page à l'admin (rubrique Référencement). Il est fabriqué par `node outils/verifier-seo.mjs --etat seo-etat.json`.
- Après tout changement de page, refaire la fiche : le contrôle automatique bloque la PR si elle n'est plus à jour.
- Le Worker la sert sans indexation, sans cache, lisible seulement depuis app.referee-tracker.fr.

## 8. Vitesse

Le site doit rester fluide sur un ordinateur modeste. Le contrôle automatique refuse les deux premiers points.

- Pas de flou dans les feuilles de style : ni `filter: blur()`, ni `backdrop-filter`. Les halos se font avec des dégradés. Seule exception : le masque de la page Tarifs en préparation, écrit dans la page.
- Animer seulement `transform` et `opacity`. Jamais `left`, `width`, `box-shadow` ou une couleur en boucle.
- Le contenu est visible dès le premier affichage, sans attendre de script. Depuis le 10/12, plus aucune apparition en fondu au défilement : les blocs `.rv` restent visibles. Ce fondu coûtait sur les PC lents et faisait « site généré ».
- Animations en boucle : interdites sur l'accueil. Ailleurs (frise de REF CLIPS, bandeau qui défile), elles s'arrêtent hors de l'écran (classe `hors` posée par `site.js`). Le point qui clignote et le curseur du mot tapé s'arrêtent d'eux-mêmes après quelques secondes.
- Logos du menu et du pied de page en WebP à la taille d'affichage (`img/logo-icon-sm.webp` 4 Ko, `img/logo-wordmark-sm.webp` 7 Ko, idem `img/otm/`). Les anciens PNG restent pour les e-mails et les liens externes.
- Mode léger : `site.js` pose la classe `leger` sur `<html>` si l'appareil peine (peu de mémoire, 2 cœurs ou moins, moins de 25 images par seconde). Toute animation s'arrête. Toute nouvelle animation doit rester lisible quand elle est coupée.
- Carrousels et textes animés s'arrêtent quand ils sortent de l'écran.
- Dans `<head>`, `garde.js` vient après les feuilles de style : il se charge en même temps qu'elles au lieu de retarder l'affichage.
- Mémoire du navigateur (réglée dans `worker.js`) : polices un an, styles et scripts une heure, images un jour. Monter le `?v=` d'un style ou d'un script à chaque changement, sinon les visiteurs gardent l'ancien pendant une heure. Une image ou une police modifiée change de nom de fichier.

## 9. Boutique en préparation

Décision de Clément du 09/12 : la boutique est dans le site (entrée « Boutique » du menu), mais fermée, comme la page Tarifs.

- `boutique/index.html` et `en/shop/index.html` affichent « La boutique arrive bientôt ». Rien de la vraie boutique n'y est : ni prix, ni produits, ni script de vente.
- Le fond est une image déjà floutée de la collection (`img/boutique-apercu.webp`, `img/boutique-apercu-v.webp`), pas un flou CSS.
- Tant que `BOUTIQUE_OUVERTE` est faux dans `outils/verifier-seo.mjs`, ces pages gardent le pied de page commun.
- Le jour de l'ouverture : la branche `boutique` remplace ces deux pages par les siennes, `BOUTIQUE_OUVERTE` passe à `true`, on relance `poserMenu()` puis la fiche de référencement.

## 9 bis. OTM Tracker en préparation

Décision de Clément du 09/12 : OTM Tracker est entièrement codé, mais fermé comme la boutique ; l'accueil l'annonce « arrive bientôt » et le menu Outils le montre.

- `otm/index.html` et `en/otm/index.html` affichent « OTM Tracker arrive bientôt » sur une image déjà floutée (`img/otm-apercu.webp`, `img/otm-apercu-v.webp`), avec deux liens vers les guides de la table. `noindex`, hors du plan du site.
- La vraie page est prête dans la branche `otm-ouverture` (pages FR + EN, `otm/otm.css`). Le jour de l'ouverture : la fusionner, retirer `noindex`, ajouter les deux pages au plan du site, puis fiche de référencement et demande d'indexation.
- Les guides de la table (officiel de table de marque, feuille de marque, FR + EN) finissent par un mot sur OTM Tracker, pas sur l'app des arbitres.

## 10. Loi et promesses

Relecture du 09/12 avant mise en ligne. Ces règles évitent d'écrire sur le site autre chose que ce que disent les textes légaux.

- Pages fermées (Tarifs, Panier, Boutique) : aucun prix, aucune offre, aucune FAQ de vente dans la page, même cachés. Elles sont en `noindex` et hors du plan du site tant qu'elles sont fermées. Le vrai contenu de Tarifs et du Panier est dans l'historique (commit 8d6f221) et dans les branches `boutique` et `ouverture-publique`.
- Ouverture de la vente : la branche `lancement-v2` (12/12) contient Tarifs et Panier ouverts, les CGV (`cgv.html`, `en/terms-of-sale.html`), la page « Résilier mon abonnement » et le lien « Résilier votre contrat » du pied de page. Grille (liste officielle du 12/12, ETUDES-2026-12-12/liste-officielle-packs.json) : Essentiel, Pro, Élite (REF CLIPS inclus), option REF CLIPS (+2,49 € / +19,99 €) avec Essentiel ou Pro, REF CLIPS seul, rôle OTM inclus ; « près de -20 % » à la saison. On ne la fusionne que le jour de l'ouverture, une fois les trous des CGV remplis ([NOM ET PRÉNOM], [SIRET], [ADRESSE], [MÉDIATEUR]). Les boutons de paiement restent éteints tant que la base ne répond pas « vente ouverte » (`rt_paiement_public`).
- Depuis l'ouverture de la vente (branche `ouverture`, D35) : on écrit « 15 jours offerts, sans carte bancaire » (accueil, fiche outil, FAQ et données structurées, bloc d'inscription, llms.txt). Plus aucun « gratuit pendant l'accès anticipé », OTM Tracker compris. Les CGU doivent dire la même chose le même jour (JURIDIQUE).
- Essai et Découverte (Clément, 26/12) : deux choses différentes, ne jamais les mélanger. L'essai : 15 jours à partir de l'inscription, toutes les fonctions. Découverte : gratuit, sans limite de durée, une partie des fonctions. Phrase à garder : « Pendant 15 jours, tu as tout. Ensuite, tu choisis une formule ou tu restes en gratuit, avec moins de fonctions. » Ne jamais écrire que nous sommes les seuls à ajouter les matchs automatiquement. La liste de ce qui est inclus est dans `tarifs.html#decouverte`.
- Données : écrire « base de données hébergée dans l'Union européenne » (vérifié : région eu-central-1), jamais « tes données restent en Europe » (certains prestataires sont aux États-Unis, la politique de confidentialité le dit). Jamais « visibles uniquement par toi » : l'éditeur y accède pour le support.
- Nouveautés et offres : accord explicite, cases décochées, une par canal (e-mail, WhatsApp).
- Le site vitrine ne garde rien sur l'appareil du visiteur, en dehors de la session de la page Mon compte. Avant d'ajouter un stockage ou un outil de mesure : mettre à jour la politique de confidentialité d'abord.
- Une FAQ en données structurées dit mot pour mot ce que dit la FAQ visible.
- Aucun avis ni témoignage sans accord écrit de la personne. Les notes peuvent être publiées en moyenne, sans nom, avec le nombre de réponses, la période, et toutes les réponses comptées (Clément, 01/01/2027).

## 11. Moteurs de recherche

- Mots-clés : partir des recherches réelles (Search Console, suggestions de Google), pas d'une intuition. Relevé du 09/12 : « combien gagne un arbitre de basket » et « salaire arbitre basket », « formation / devenir arbitre basket », « gestes et signes », les règles (24 secondes, antisportive, retour en zone), « OTM », « feuille de marque ».
- Règlement 2026, selon le niveau (rappelé par Clément le 04/12) : en France, saison 2026-2027, les fautes disruptive et flagrante et les techniques en catégories ne valent qu'au haut niveau (Betclic Élite, Élite 2, Espoirs, LBWL, LF2, NM1). Ailleurs, la faute antisportive et les techniques sans catégorie restent en vigueur. Tout guide qui parle de ces fautes dit à quel niveau. À revoir à chaque saison.
- Le titre commence par les mots que les gens tapent ; 60 caractères au plus, description 155 au plus (contrôle automatique).
- Toute question déclarée en FAQ dans les données structurées est affichée telle quelle sur la page.
- Icônes : `favicon.ico` à la racine et `img/favicon-96.png` (carré, multiple de 48 px, exigé par Google) sur chaque page.
- IndexNow : à chaque mise en ligne, l'action « Prévenir les moteurs » envoie les adresses du plan du site à Bing, Yandex, Seznam et Naver (et aux moteurs qui s'appuient sur Bing). La clé est publique (`129d609d14a14bfa93ee628b2cfe1c56.txt` à la racine) : ne pas supprimer ce fichier.
- Nouveau guide : générateur `generer.ps1` (fichier de contenu FICHIER/TITRE/DESC/H1…), image de partage, plan du site, page Guides (bon thème, compteurs), un lien depuis un guide voisin, bouton « Partager ».
- Moteurs des IA (ChatGPT, Claude, Perplexity, Copilot) : le site leur est ouvert (vérifié le 10/12, `robots.txt` ouvert à tous, réponse 200 à GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot). Ne pas activer le blocage des robots d'IA dans Cloudflare. `llms.txt` à la racine présente le site, les trois outils et les guides principaux en texte simple : à tenir à jour quand un outil ouvre ou qu'un guide important arrive.
- Données structurées de l'organisation sur l'accueil : nom, autres noms (« Ref Tracker »), description, pays (France), sujets (`knowsAbout`), slogan. À compléter avec `sameAs` quand les pages Instagram et Facebook existeront.

## 12. Aide, état du service, installation (12/12)

- `/aide.html` (EN `/en/help.html`) : contacts, délai de réponse affiché (sous 2 jours ouvrés, choisi le 12/12), questions fréquentes du support.
- `/etat.html` (EN `/en/status.html`) lit `etat.json` à la racine : `etat` vaut `ok`, `perturbe` ou `maintenance`, avec `message_fr` et `message_en`. Si ce n'est pas `ok`, `site.js` affiche un bandeau jaune en bas de toutes les pages, qui mène à la page d'état. Pour annoncer une panne : modifier `etat.json`, puis le publier (« mets en ligne »).
- `/installer-app.html` (EN `/en/install-app.html`) : installation depuis le navigateur (décision D13). Ne jamais écrire « disponible sur l'App Store ou Google Play » tant que l'app n'y est pas.
- Pied de page : « Aide et contact » et « État du service » remplacent le lien « Contact ».


## 13. Flou piloté par l'admin, essai daté, boutique mise en avant (19/12/2026)
- **Flou** : le site en ligne porte la version définitive ; les pages choisies dans l'admin (`pub.site.preparation` = { pages, exclues, titre, message, bouton_texte, bouton_lien, titre_en, message_en, bouton_texte_en }, lu par `rt_site_public`, relu toutes les 60 s par `worker.js`) sont floutées, avec la carte « En préparation » par-dessus. `pages` : préfixes de chemin (« /boutique/ », « /tarifs ») ou « * ». Une page et son équivalent dans l'autre langue (hreflang) vont ensemble. Page floutée : `noindex` (balise et en-tête), `no-store`, retirée du plan du site servi en ligne et donc d'IndexNow ; flux Google de la boutique en 404.
- Le flou CSS est permis ici seulement (exception au § 8) ; sur appareil lent (classe `leger`), le contenu est presque effacé au lieu d'être flouté. Le texte réel reste lisible dans le code source de la page : ne rien y mettre de confidentiel.
- Jamais floutées : Mon compte, Supprimer mon compte, Aide, État, pages légales (mentions, confidentialité, CGU, CGV, résiliation), Inscription. Base injoignable : dernier état connu ; jamais rien lu ou clé `preparation` absente : Tarifs et Boutique (FR et EN).
- Aperçu : `?apercu=<clé>` (secret Cloudflare `APERCU_CLE`) retire le flou pour Clément ; `?apercu=fin` l'arrête.
- **Essai daté** : tout élément `data-essai` affiche « 15 jours offerts : inscris-toi aujourd'hui, essai jusqu'au 3 janvier » (`essai.js`, date du jour + 15 jours, heure de Paris) ; le texte écrit dans la page, sans date, sert de repli.
- **Équipe-toi** : `<div data-equipe></div>` reçoit le bloc boutique écrit par le serveur (`equipe.js`, liste des articles en tête du fichier). Boutique fermée : les cartes mènent à la collection avec « Ouvre bientôt ».
