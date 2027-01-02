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

### Accueil (/, /en/)

La page d'accueil est la vitrine : elle doit donner envie de s'inscrire (décision du 01/01/2027, revue le 02/01).

- Ordre, chaque bloc finit sur un bouton : promesse et vrais écrans, **Nos avis** (bande jaune, tout de suite sous la promesse), le problème réglé (un virement de 291,60 €, six matchs derrière), l'app écran par écran, OTM Tracker et REF CLIPS à égalité, les offres, la boutique, les questions, l'inscription, nos réseaux.
- Peu de texte : une phrase par bloc, deux au plus. Ce qui se montre (un écran de l'app, un produit) ne s'écrit pas.
- On dit « Nos avis », jamais « retours de la bêta ». Notes : toutes les réponses, leur nombre et la date. Chiffres d'usage : table des matchs, nombre de comptes et date écrits dessous. Le commentaire dans la page dit comment les refaire.
- Les offres ont les mêmes couleurs que sur la page Tarifs : vert Découverte, gris-bleu Essentiel, bleu Pro, jaune Élite.
- Arbitre ou OTM, les prix sont les mêmes : à dire sur l'accueil, les Tarifs et la page OTM.
- Ref Analytics : toujours « en préparation », dans REF CLIPS, comme assistant de clip. Aucun chiffre de précision, aucune date.
- Pas d'animation en boucle, pas d'apparition au défilement. Titre pour Google inchangé.
- Espace entre deux blocs : 76 px sur ordinateur (96 auparavant), 52 px sur téléphone.

### Typographie et boutons (02/01/2027)

- Montserrat partout. Titres en graisse 800 (plus de 900), serrés (-0,03 em), interligne 1,03 à 1,08. Pas de nom en capitales espacées : les noms de formules s'écrivent normalement.
- Une action est toujours un bouton, jamais un texte souligné. Sur fond bleu nuit : `.btn-gold` (principal), `.btn-ghost`. Sur fond de couleur ou fond clair : `.btn-nuit`, `.btn-blanc`, `.btn-trait`.
- Le logo en haut à gauche a la même taille sur toutes les pages, inscription comprise (38 px, 30 px sur téléphone).
- Nos réseaux sont dans le pied de page de toutes les pages (`pied()` dans outils/verifier-seo.mjs) et en bas de l'accueil.

### Boutiques (/boutique/, /boutique/table-crew/)

- Fond bleu nuit du site, comme partout. Seul le haut de page est un panneau clair : les photos de produits sont sur fond blanc, elles s'y fondent. Une page entièrement blanche a été essayée et refusée le 02/01/2027.
- Les deux collections ont exactement la même page : bandeau des avantages (jaune ou turquoise), choix de la collection, titre et trois pièces posées à plat, deux mises en avant de hauteur fixe, rayons, aide. Ce qu'on ajoute à l'une, on l'ajoute à l'autre.
- Pas de personnage généré en vitrine : les pièces à plat d'abord, leur dos au survol. Les photos portées restent dans la fiche.
- Une mise en avant `data-bq-si="id"` ne s'affiche que si l'article est en vente ; son prix vient de la base.
- Réductions (Black Friday, soldes) : la fiche d'un article porte `barre = { ref, nom, fin }` et son prix est déjà le prix réduit. La boutique montre alors le bandeau rouge, la pastille « −20 % », l'ancien prix barré et, dans la fiche, la date de fin. `ref` est le plus bas prix des 30 jours précédents (art. L112-1-1 du code de la consommation) : sans historique, pas de prix barré. Un code de réduction reste possible à tout moment.
- En avant sur chaque page : le don (1 € reversé par sifflet rose ou bleu, bande rose et bleue, Third Team) et la gourde gravée (bande bleue, les deux collections).
- Pas de sous-titre sous les noms de rayons. La note sur les marques des sifflets reste, en petit sous les articles.

### Page des guides (/guides/, /en/guides/)

- Chaque guide est montré par sa couverture (`img/og/<adresse>.jpg`), trois par ligne, rangées par thème, avec trois guides « Par où commencer » en tête. Sur téléphone : deux par ligne, le titre écrit dessous.
- Un nouveau guide a donc besoin de sa couverture avant d'entrer dans la page (`gi.py` refuse sinon).

### Guide ouvert (/guides/<adresse>.html)

- En-tête en affiche bleue, comme les couvertures : « Guide · thème », le titre, l'accroche et un écran de l'app à droite. Dessous, le texte à gauche et, à droite sur ordinateur, le sommaire qui reste à l'écran avec un rappel de l'app. En bas, « À lire ensuite » en couvertures. Réglé par `guide.py`, rejouable sur les 44 guides.

### Téléphone : peu de défilement

- Objectif : dix écrans au plus pour une page (mesure : `haut.mjs`). Sur téléphone, les cartes des Tarifs n'ont pas d'écran de l'app, le comparatif est replié, les avantages répétés sont cachés ; l'accueil montre des blocs plus bas.
- Photos : les cartes et les vignettes utilisent les copies réduites (`img/boutique/m/`, `img/og/m/`, faites par `mini.sh`). Une nouvelle photo a besoin de sa copie réduite ; sans elle, la grande s'affiche en secours.

### Tarifs : l'économie de la saison

- La pastille de la saison montre l'économie réelle du moment par rapport aux mois restants (« près de −20 % » en septembre, « près de −11 % » en octobre). S'il n'y a pas d'économie, rien ne s'affiche et la carte dit que le mois revient moins cher.

### Menu du haut : inscription (02/01/2027)

- Le bouton jaune du menu est « M'inscrire » (vers la page d'inscription). « Ouvrir l'app » passe en bouton secondaire à côté, et dans le menu du téléphone. « Mon compte » ne change pas.
- Parcours : Tarifs, « Choisir une formule », panier en trois étapes, puis « Commencer mes 15 jours gratuits » (inscription, la formule choisie suit) ou « J'ai déjà un compte » (Mon compte).
- Dernier bloc d'une page (`.final`) : une affiche bleue, comme l'en-tête des guides. Liens du bas du pied de page en pastilles.
- Pastille de la saison : l'économie du moment si elle existe, sinon « −20 % sur 10 mois » ; la ligne « en ce moment, le mois revient moins cher » reste affichée dessous, on ne la retire pas.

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
