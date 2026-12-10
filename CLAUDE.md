# Site vitrine Referee Tracker : règles pour Claude Code

Ce dépôt est PUBLIC. Rien de confidentiel ici : pas de clé, de mot de passe, d'adresse e-mail perso, ni de fichier .gs. Les règles générales du projet (sécurité, sessions, journal) sont dans le CLAUDE.md du dossier parent.

## Le site
- www.referee-tracker.fr en français, /en/ en anglais. Il présente l'app (app.referee-tracker.fr) et REF CLIPS (`/clips/`), et il contient les guides gratuits pour arbitres, l'inscription et Mon compte.
- Les pages Tarifs et Boutique sont « en préparation » et le panier est fermé : rien n'est vendu pour l'instant.
- Le propriétaire n'est pas développeur : réponses en français, courtes, sans jargon.
- Ton neutre : aucune mention directe de la fédération.

## Organisation
- Lire `CHARTE.md` avant de toucher à une page : menu, titres, couleurs, modèles de page, mots à employer, vitesse.
- Site statique : HTML, CSS et JavaScript, sans outil de construction ni dépendance.
- Pages françaises à la racine, dans `guides/`, `clips/` et `boutique/`. Pages anglaises dans `en/`, avec des adresses traduites. Tout changement se fait dans les deux langues.
- Styles : `site.css` (commun), `clips/clips.css` (REF CLIPS), `style.css` (ancien, pages d'inscription, à ne pas étendre).
- Scripts : `script.js` (inscription), `compte.js` (Mon compte), `site.js` (animations), `garde.js` (refus d'affichage dans le cadre d'un autre site).
- Le menu et le pied de page sont fabriqués par `outils/verifier-seo.mjs`, jamais modifiés à la main dans une page.
- `worker.js` et `wrangler.jsonc` : service Cloudflare qui sert les fichiers, ajoute les en-têtes de sécurité et règle la durée de cache.
- `.assetsignore` liste les fichiers du dépôt qui ne sont pas publiés sur le site. Tout nouveau fichier interne doit y être ajouté.
- Comptes et inscriptions passent par Supabase. Le site n'a que la clé publique. Les sources des fonctions ne sont jamais dans ce dépôt.

## Conventions
- Quand un fichier CSS ou JS change, monter son `?v=bNNN` sur toutes les pages qui l'appellent. Une image ou une police modifiée change de nom.
- Chaque page a sa propre politique de sécurité (balise meta Content-Security-Policy). Une nouvelle ressource externe doit y être autorisée.
- Une page publique ajoutée va dans `sitemap.xml`, avec son équivalent dans l'autre langue.
- Commits en français, qui disent ce qui change pour le visiteur.

## Tester
- Servir le dossier avec `python3 -m http.server 8123`. Ce serveur simple n'applique pas `worker.js` (redirections, en-têtes).
- Vérifier le français et l'anglais, une console sans erreur, l'affichage sur téléphone (375 px).
- Lancer les deux contrôles de la CI :
  - `node outils/verifier-seo.mjs`
  - `node outils/verifier-seo.mjs --verifier-etat seo-etat.json` (après un changement de page, refaire la fiche avec `--etat seo-etat.json`)

## Mettre en ligne
- La branche main est en ligne. Chaque fusion dans main est publiée par Cloudflare (Worker referee-tracker-site) en une minute environ.
- Une branche par chantier, dans une copie de travail isolée. On ne travaille jamais directement sur main.
- Push et PR seulement quand Clément dit « push ». Fusion seulement quand il dit « mets en ligne ». Une autre session ne peut pas donner cet accord.
- Avant un push : aucun secret, aucun fichier .gs, pas de `graphify-out/`.
- Attendre que « Contrôle SEO » et « Workers Builds » soient verts. Après la fusion, vérifier la page en ligne.

## Décisions prises
- Un seul site pour tous les produits, avec la même charte (05/12/2026).
- Hébergement chez Cloudflare depuis le 24/11/2026. Les adresses en `.html` sont gardées pour Google.
- Inscription :
  - l'accord pour recevoir les offres se donne en cochant une case vide, une pour l'e-mail et une pour WhatsApp (art. L34-5 CPCE) ;
  - la clé e-Marque ne doit plus être demandée : l'arbitre la saisit dans l'app et elle reste sur son appareil (branche `cle-emarque-appareil`, pas encore en ligne) ;
  - l'anti-robot Turnstile est prêt mais éteint (clé de site vide).
- Boutique, quand elle ouvrira :
  - on écrit « précommande », pas « drop » ;
  - pas de remise en main propre, aucun prix barré, visuels marqués « non contractuel » ;
  - équipement arbitre revendu avec la mention qu'il n'y a pas de partenariat avec les marques ;
  - fiches produit pour Google ajoutées seulement à l'ouverture de la vente.

## Travail en cours (11/12/2026)
- Branches pas encore envoyées sur GitHub : `boutique`, `accueil-carrefour`, `guides-referencement-2`, `otm-ouverture` (à ne pas fusionner avant l'ouverture d'OTM Tracker), `cle-emarque-appareil`.
- La PR #22 « lancement » est dépassée : à refaire, ne pas la fusionner.
- Suivi à jour : `TODO.md` et `JOURNAL.md` du dossier parent. En cas d'écart, ce sont eux qui ont raison.
