# Charte du site www.referee-tracker.fr

Un seul site, une seule direction artistique, pour tous les produits : Referee Tracker (l'app), REF CLIPS, OTM Tracker (plus tard) et la boutique Third Team. Décision de Clément du 05/12/2026 : « fais tout pareil ».

Le contrôle automatique (`outils/verifier-seo.mjs`, lancé à chaque PR) refuse une page qui sort de ces règles.

## 1. Menu du haut et pied de page : une seule source

- Le menu et le pied de page de toutes les pages sont fabriqués par `menu()` et `pied()` dans `outils/verifier-seo.mjs`. On ne les modifie jamais à la main dans une page.
- Menu : **OUTILS ▾** (Referee Tracker, REF CLIPS, puis OTM Tracker) · **GUIDES** · **TARIFS** · **BOUTIQUE** (ajoutée quand la boutique passe en ligne) · Se connecter · Mon compte.
- La rubrique en cours est soulignée en jaune (classe `on`), la page exacte porte `aria-current="page"`.
- Pied de page court (Clément, 05/12 : « trop long, trop de texte ») : logo + « M'inscrire » et « Se connecter », 3 colonnes (Outils, REF CLIPS, Guides : 3 liens + Tous les guides), liens légaux sur une ligne en bas. Sous la boutique (boutique/, en/shop/) : colonnes Third Team, Aide, Outils. Sur téléphone, les colonnes se replient (tous les liens restent dans la page pour Google).
- Pour changer le menu ou le pied : modifier `TEXTES` / `PIED` dans `outils/verifier-seo.mjs`, puis réécrire les pages avec `poserMenu()` (même fichier), puis relancer le contrôle.
- Ajouter la boutique : une entrée `["/boutique/", "Boutique"]` (EN `["/en/shop/", "Shop"]`) après Tarifs dans `menu()`, et la rubrique `boutique` dans `rubrique()` pour `boutique/` et `en/shop/`.
- Ajouter OTM Tracker : un produit `otm` dans `produits` (lien `/otm/`, EN `/en/otm/`) quand la page existe.
- Exception voulue : les pages de formulaire (inscription.html, signup.html) gardent un en-tête allégé (logo + Se connecter) pour ne pas distraire.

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

- **Page produit** (accueil Referee Tracker, /clips/, /otm/, /boutique/) : `<div class="wrap hero-g">`, texte à gauche (pill, h1, lead, deux boutons, preuves), visuel à droite (téléphone, logiciel, photos).
- **Page de lecture** (guides, tarifs, aide, pages légales, 404) : étiquette + titre centré + chapeau, puis une colonne de texte centrée.

## 5. Feuilles de style

- `site.css` : tout ce qui est commun (barre du haut, menu, pied de page, titres, boutons, cartes). Monter sa version (`site.css?v=bNNN`) sur toutes les pages à chaque changement.
- Feuille d'une rubrique (`clips/clips.css`, `boutique.css`…) : seulement ce qui est propre à son contenu. Interdit : toucher `.top`, `.nav`, `.menu-mob`, `.nav-outils`, ou mettre un titre (h1, h2, h3) en italique.
- `style.css` : ancienne feuille des pages de formulaire, à ne pas étendre.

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
- Le contenu est visible dès le premier affichage, sans attendre de script. `site.js` pose la classe `anime` sur `<html>` et masque seulement les blocs `.rv` encore hors écran.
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
