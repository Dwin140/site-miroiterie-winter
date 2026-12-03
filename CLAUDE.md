# Site de la Miroiterie Winter

Site vitrine pour la Miroiterie Winter, vitrier, miroitier et serrurier à Rosny-sous-Bois (93), qui intervient dans toute l'Île-de-France.
Le site est publié automatiquement par Netlify à chaque mise à jour de la branche `main`.

## Qui demande les changements
Dwinter Morisseau, le gérant. Il écrit en français, souvent en dictée depuis son iPhone (la transcription peut être approximative : deviner le sens le plus probable et le dire).
Il n'est pas développeur : réponses courtes, simples, sans jargon. Toujours finir par le lien pour voir le résultat.

## Façon de travailler
1. Faire le changement demandé sur une nouvelle branche et ouvrir une pull request.
2. Donner le lien de l'aperçu Netlify (« Deploy Preview ») pour qu'il regarde sur son téléphone.
3. Il valide → fusionner la pull request dans `main` (le site en ligne se met à jour en 1 minute).
   S'il dit « publie directement », on peut pousser sur `main` sans pull request.
4. Toujours vérifier le rendu sur téléphone (390 px de large) et sur ordinateur avant de proposer.

## Coordonnées à afficher (et rien d'autre)
- Téléphone : 07 83 38 68 24 (lien `tel:+33783386824`)
- E-mail : miroiterie.winter@gmail.com
- Adresse : 141 rue du Général Leclerc, 93110 Rosny-sous-Bois (jamais l'étage, l'escalier ni l'appartement)
- Note Google : 4,9 ★, 62 avis (au 30/11/2026). Dwinter a choisi une mise à jour chaque semaine : lire la fiche Google (Windsor.ai), proposer le changement en pull request et lui donner le lien d aperçu.

## Interdits
- Ne JAMAIS mettre d'IBAN, de coordonnées bancaires, de SIRET privé ou de prix de chantier sur le site.
- Ne jamais mettre le nom complet d'un client ni le prix d'un chantier sur une photo ou un avis (prénom seulement).
- Ne jamais dire que la fourniture vient d'un magasin.
- Accroche validée : « Devis immédiat » (jamais « devis gratuit »).
- Ne pas promettre ce qu'il n'a pas confirmé (ex. délais, garanties) : demander avant.

## Design system
- Couleurs : bleu marine `#16325f` (bandeau, titres), orange `#e8601c` (boutons d'appel, petites étiquettes, étoiles, bloc urgence), fond crème `#faf8f4`, blanc `#ffffff` pour les cartes, texte `#1d232c`, texte secondaire `#5b6472`, traits `#e3ded5`. Mode sombre déjà prévu dans les variables CSS de `index.html`.
- Style « Verre & miroir » (choisi le 03/12/2026) : bandeau en dégradé marine → gris acier avec reflets de miroir, en-tête et cartes en verre dépoli (fond translucide + flou), photos dans un cadre blanc avec ombre, pied de page marine. Bloc en fin de `style.css`.
- Polices : Archivo (titres, gras 700-800, souvent en MAJUSCULES) et Public Sans (texte). Sur les flyers imprimés, l'équivalent est Anton + Barlow.
- Logo : `images/logo-entete.png` (en-tête), `images/icone-512.png` et favicons (trois fenêtres avec triangles orange, « MIROITERIE WINTER / VITRIER SERRURIER »).
- Structure de la page : en-tête blanc (logo + téléphone) → bandeau bleu (accroche « Vitre cassée ? On intervient 24h/24. », bouton orange « Appeler maintenant », chiffres clés) → grille des services (la case « Urgence vitre cassée » en orange) → avant / après → avis Google + zone d'intervention → bandeau orange de contact → pied de page.
- Le numéro de téléphone doit toujours être visible et cliquable : le but n°1 du site est de faire appeler.
- Visuels avant / après : format 1080 x 1350, logo en haut, bande bleue « AVANT / APRÈS », photo avant à gauche (bordure bleue), photo après à droite (bordure orange), légende, pied orange avec le téléphone.
- Style d'écriture : phrases courtes, concrètes, vouvoiement, pas de superlatifs creux.

## Technique
- Site statique sans framework. Une page d accueil (Rosny-sous-Bois) + 16 pages villes, une par ville de sa zone, + 20 pages arrondissements de Paris (liste ARRONDISSEMENTS, demande « tout Paris » du 23/11/2026, reliées depuis /vitrier-paris/ ; pas dans le pied de page pour ne pas l'allonger) (demande de Dwinter le 23/11/2026 : être visible partout ; chaque ville a son texte, son détail et sa question propres pour éviter le contenu dupliqué ; liste VILLES dans le script, toutes actives ; pas de pages services ni réalisations) + 7 pages départements (93, 94, 92, 91, 77, 95, 78) et 42 pages pour leurs villes principales (données dans `outils/departements.py`, demande du 23/11/2026 ; volontairement PAS une page par commune : des centaines de pages quasi identiques = pages satellites pénalisées par Google ; les autres communes sont citées en texte sur la page du département) + 3 pages services « Pose de fenêtres », « Pose de volets roulants » et « Miroir sur mesure » (miroiterie, ajoutée le 24/11/2026, textes villes dans TEXTES_MIROIR) et « Pose de chatière » (ajoutée le 27/11/2026, textes villes dans TEXTES_CHATIERE, photos du chantier chatière en galerie, encart aussi sur l'accueil) et leurs pages ville × service pour Rosny, les 15 villes proches, Bobigny et Paris seulement (données dans `outils/services_pose.py`, demande du 23/11/2026 ; les autres villes et départements ont un encart avec liens) + mentions légales + 404. Ces pages HTML, `sitemap.xml` et `robots.txt` sont GÉNÉRÉES par `outils/generer_site.py` (textes, 8 services, villes, FAQ, avis, zone, liens réseaux sont dans ce script ; la liste SERVICES et ses pages ne sont plus utilisées).
- Pour modifier un texte, une ville, un service, les avis ou la note : changer `outils/generer_site.py`, puis lancer `python3 outils/generer_site.py .` à la racine. Ne pas modifier les .html à la main (ils seraient écrasés).
- Réservation en ligne (03/12/2026) : page /reservation-vitre/ pour verres SIMPLES seulement (pas de double vitrage ni miroir), grille de prix par tranches du plus grand côté dans RESA (`generer_site.py`, calcul dans `reservation.js`), photos du verre et de l'accès obligatoires, envoi par Netlify Forms (formulaire « reservation-vitre », e-mail à configurer dans Netlify). Lien SumUp dans SUMUP_LIEN (acompte fixe 170 €). Haut de page : 2 choix (devis en ligne / photo par SMS), pas de grille de prix détaillée (refusée : trop d'infos). Sauvegarde : réponses gardées dans le téléphone (localStorage) + formulaire « demande-incomplete » envoyé si le client quitte sans finir (téléphone demandé en 1re étape). Bandeau de chaque page : 2e bouton (hero(cta=…)) « Vitre cassée : devis en ligne » vers /reservation-vitre/ sur accueil, vitrerie, urgences, villes et départements ; « Demander un devis : photo + mesures » (SMS, sans prix) sur fenêtres, volets, miroirs, douche, verrière, serrurerie, chatière. La grille de prix auto = urgences casse / verre simple seulement. Déplacement selon la VILLE (distance depuis Rosny, `villes-idf.json`). Fonctions Netlify (`netlify/functions`) : e-mail récap au client via Brevo (variable BREVO_API_KEY) ; créneaux en Netlify Blobs, page privée `/.netlify/functions/admin-creneaux?cle=` (variable ADMIN_CLE) (mot de passe) ; paiement de l'acompte par l'API SumUp (`netlify/functions/payer.js`, variable SUMUP_API_KEY ; sans clé = lien fixe SUMUP_LIEN) : quand le client paie, `sumup-webhook.js` marque la réservation payée, grise le créneau pour les autres clients et envoie « Rendez-vous confirmé » au client + « Acompte reçu » à Dwinter. Bouton « Payé ✓ » de la page privée en secours (paiement hors ligne). Mode test à 1 € : bouton sur la page privée, cookie secret 24 h sur le téléphone de Dwinter seulement (`modeTest` dans `netlify/lib/sumup.js`), réservation marquée TEST. Agenda iPhone : calendrier abonné `netlify/functions/agenda.js` (jeton tiré de ADMIN_CLE, bouton sur la page privée, rendez-vous payés avec rappels la veille et 1 h avant) + .ics joint à l'e-mail « Acompte reçu » ; réservations gardées 90 jours. Relance e-mail au client ~20 min après (demande du 03/12/2026, une seule fois) : demande avec prix non payée → « créneau pas encore réservé » + bouton payer ; formulaire commencé non envoyé (avec e-mail) → « demande pas terminée » ; fonction planifiée `netlify/functions/relances.mjs` (toutes les 5 min), logique dans `netlify/lib/relances.js`. Le rendez-vous est réservé seulement après l'acompte ; ne jamais écrire « nous vous appelons pour fixer l'heure ».
- Style commun : `style.css`. Animations : `site.js`. Images : `images/` (JPG/WebP < 300 Ko, texte `alt` en français).
- Vidéos de chantier : `videos/` (MP4 H.264 720p sans son, ~2 Mo, + image d aperçu .jpg du même nom ; vidéos iPhone HDR à convertir en SDR avec ffmpeg zscale/tonemap). Liste VIDEOS dans `generer_site.py` : chaque vidéo choisit ses pages (« accueil », « fenetres », « volets », « miroirs » ; la clé service affiche aussi la vidéo sur les pages ville × service). Montage avant / après : bandeau bleu « AVANT » puis orange « APRÈS », pied orange avec le téléphone.
- Domaine officiel : https://miroiterie-winter.fr (balises canonical, sitemap, données structurées). Réseaux : Instagram https://www.instagram.com/miroiterie_winter/ et fiche Google Maps.
- Référencement local : titre ≤ 60 caractères et description ≤ 160 caractères sur chaque page, données schema.org (entreprise, FAQ), sitemap, note Google à jour. Ordre de la page : bandeau, 8 services, avant/après, « Pourquoi nous appeler », note + avis + zone (pas de boutons Maps/Instagram sous les avis, refusés par Dwinter ; les liens restent dans le pied de page), FAQ, contact.
- Le site miroiteriewinter.fr (sans tiret, fait par Local.fr) n'est PAS le nôtre : ne jamais le copier mot pour mot.
- Vérifier chaque page sur téléphone (390 px) et ordinateur avant de proposer.
