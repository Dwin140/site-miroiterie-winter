# -*- coding: utf-8 -*-
"""Génère le site multi-pages de la Miroiterie Winter (HTML statique + style.css).
Usage : python3 generer_site.py <dossier_du_depot>
"""
import json, os, sys, html
from departements import DEPARTEMENTS, DEP_EXISTANTES, THEMES, NOUVELLES_VILLES
from services_pose import SERVICES_POSE, VILLES_POSE, TEXTES_MIROIR, TEXTES_CHATIERE, TEXTES_URGENCE, TEXTES_DOUCHE, TEXTES_VERRIERE, TEXTES_SERRURERIE, CARTES_SERVICES

OUT = sys.argv[1]
DOMAINE = "https://miroiterie-winter.fr"
TEL = "07 83 38 68 24"
TEL_LIEN = "tel:+33783386824"
SMS_LIEN = "sms:+33783386824"
MAIL = "miroiterie.winter@gmail.com"
ADRESSE = "141 rue du Général Leclerc, 93110 Rosny-sous-Bois"
NOTE, NB_AVIS = "4,9", 62
INSTAGRAM = "https://www.instagram.com/miroiterie_winter/"
MAPS = "https://maps.google.com/maps?cid=10857902701694603854"
AVIS = "https://search.google.com/local/writereview?placeid=ChIJ51-lGxwT5kcRTtJCxPoEr5Y"
DATE = "2026-12-02"

e = html.escape

# ---------------------------------------------------------------- contenus
SERVICES = [
  dict(slug="vitrier-urgence-vitre-cassee", court="Urgence vitre cassée", urgent=True,
    titre="Vitrier d'urgence à Rosny-sous-Bois, vitre cassée 24h/24",
    h1="Vitre cassée ? Vitrier d'urgence 24h/24",
    desc="Vitre ou double vitrage cassé à Rosny-sous-Bois et en Île-de-France : mise en sécurité 24h/24, remplacement du verre, devis immédiat. Appelez le 07 83 38 68 24.",
    carte="Mise en sécurité et remplacement de vitre, vitrine ou double vitrage, de jour comme de nuit.",
    intro="Une vitre brisée après une effraction, un choc ou une tempête ne peut pas attendre. Nous intervenons 24h/24 et 7j/7 pour sécuriser votre logement ou votre commerce, puis remplacer le verre aux bonnes dimensions.",
    blocs=[("Ce que nous faisons", ["Mise en sécurité immédiate de l'ouverture","Remplacement de simple vitrage, double vitrage et verre feuilleté de sécurité","Remplacement de vitrine de commerce","Évacuation des débris et nettoyage après intervention"]),
           ("Comment ça se passe", ["Vous appelez ou envoyez une photo par SMS au 07 83 38 68 24","Nous vous donnons un devis immédiat","Nous sécurisons sur place, puis posons le verre neuf, souvent le jour même quand c'est possible"])],
    faq=[("Intervenez-vous la nuit et le week-end ?","Oui. Nous répondons 24h/24 et 7j/7, y compris les dimanches et jours fériés."),
         ("Pouvez-vous remplacer seulement le verre sans changer la fenêtre ?","Oui, dans la grande majorité des cas. Nous gardons le cadre et posons un verre neuf aux mesures exactes."),
         ("Faites-vous un devis pour mon assurance ?","Oui. Nous établissons un devis détaillé que vous pouvez transmettre à votre assureur pour un sinistre bris de glace.")],
    image="avant-apres-vitre-cassee-nuit"),
  dict(slug="miroir-sur-mesure", court="Miroirs et crédences",
    titre="Miroir sur mesure et crédence en verre à Rosny-sous-Bois",
    h1="Miroirs sur mesure et crédences en verre",
    desc="Miroirs sur mesure ronds, ovales ou rectangulaires, miroirs muraux et crédences en verre laqué, découpés et posés chez vous en Île-de-France. Devis immédiat.",
    carte="Ronds, ovales ou rectangulaires, découpés à vos mesures et posés chez vous. Crédences en verre laqué.",
    intro="Un miroir bien posé agrandit une pièce et apporte de la lumière. Nous découpons et façonnons vos miroirs à la forme et aux dimensions voulues, puis nous les posons solidement, de la salle de bain au mur entier.",
    blocs=[("Nos réalisations en miroiterie", ["Miroirs de salle de bain, d'entrée ou de dressing","Miroirs muraux grande taille et murs de miroirs","Miroirs ronds, ovales ou de forme sur mesure, bords façonnés","Remplacement d'un miroir cassé ou piqué","Crédences de cuisine en verre laqué, faciles à nettoyer"]),
           ("Pour les professionnels", ["Salles de sport, salons de coiffure, studios de danse","Commerces et agences, chantiers d'architectes"])],
    faq=[("Pouvez-vous poser un miroir sur un mur entier ?","Oui. Nous prenons les mesures sur place et posons un ou plusieurs miroirs jointifs, collés et fixés selon le support."),
         ("Quelle couleur pour une crédence en verre ?","Le verre laqué existe dans de nombreuses teintes. Nous vous conseillons selon votre cuisine lors du devis.")],
    image="avant-apres-miroir-ovale"),
  dict(slug="paroi-de-douche-sur-mesure", court="Parois de douche",
    titre="Paroi de douche sur mesure en verre à Rosny-sous-Bois",
    h1="Parois de douche et pare-baignoire sur mesure",
    desc="Pose de parois de douche fixes, battantes ou coulissantes et de pare-baignoire en verre trempé, sur mesure, en Île-de-France. Devis immédiat au 07 83 38 68 24.",
    carte="Parois fixes, battantes ou coulissantes, pare-baignoire, en verre trempé.",
    intro="Une niche de douche hors standard, une salle de bain à rénover ou une paroi cassée à remplacer : nous posons des parois de douche adaptées à vos mesures, avec une quincaillerie solide et des joints étanches.",
    blocs=[("Les solutions", ["Paroi fixe type « walk-in » avec barre de stabilisation","Porte battante sur charnières murales","Porte coulissante pour les petites salles de bain","Pare-baignoire fixe ou pivotant","Verre trempé de sécurité, transparent ou dépoli"]),
           ("Nos conseils", ["Nous mesurons la niche au millimètre, car les murs sont rarement droits","Nous vous indiquons le sens d'ouverture le plus pratique avant la commande"])],
    faq=[("Ma niche de douche n'a pas une taille standard, est-ce possible ?","Oui. Nous adaptons la paroi à vos mesures, avec des profilés de réglage ou du verre sur mesure."),
         ("Remplacez-vous une paroi de douche cassée ?","Oui. Nous remplaçons le verre ou la paroi complète, et nous pouvons faire le devis pour votre assurance.")],
    image=None),
  dict(slug="fenetres-double-vitrage-volets", court="Fenêtres et volets",
    titre="Fenêtres, double vitrage et volets roulants à Rosny-sous-Bois",
    h1="Fenêtres, double vitrage et volets roulants",
    desc="Fourniture et pose de fenêtres PVC et alu, portes-fenêtres, baies vitrées, remplacement de double vitrage, volets roulants et portes Clarit en Île-de-France.",
    carte="Fourniture et pose, remplacement de double vitrage, volets roulants, portes Clarit.",
    intro="Des fenêtres qui ferment mal ou un simple vitrage qui laisse passer le froid : nous remplaçons vos menuiseries ou seulement le vitrage, pour gagner en confort et en isolation.",
    blocs=[("Fenêtres et portes", ["Fenêtres et portes-fenêtres PVC ou aluminium, en rénovation ou à neuf","Baies vitrées coulissantes","Passage du simple au double vitrage","Portes Clarit sur mesure"]),
           ("Volets roulants", ["Volets roulants manuels, électriques ou solaires","Remplacement de treuil, de sangle ou de moteur"]),
           ("Petits plus", ["Pose d'une chatière dans une vitre, en simple ou double vitrage, sans changer la fenêtre"])],
    faq=[("Peut-on passer au double vitrage sans changer la fenêtre ?","Souvent oui, si le cadre est en bon état et assez profond. Sinon, nous vous proposons une fenêtre de rénovation posée sur l'ancien dormant."),
         ("Pouvez-vous installer une chatière dans un double vitrage ?","Oui. Nous fabriquons un double vitrage percé au diamètre de la chatière, l'isolation est conservée.")],
    image="avant-apres-baie-vitree-nuit"),
  dict(slug="verriere-marquise-vitrage", court="Verrières et marquises",
    titre="Remplacement de verre de verrière et marquise à Rosny-sous-Bois",
    h1="Verrières et marquises : remplacement des verres",
    desc="Remplacement des verres cassés ou abîmés de verrière, marquise et véranda, en gardant votre armature existante. Rosny-sous-Bois et Île-de-France.",
    carte="Remplacement des verres en gardant votre armature existante.",
    intro="Votre verrière ou votre marquise a un verre fêlé, cassé ou opaque ? Nous remplaçons les vitrages en conservant la structure existante, ce qui coûte bien moins cher qu'un remplacement complet.",
    blocs=[("Ce que nous remplaçons", ["Verres de verrière d'atelier intérieure","Verres de marquise au-dessus d'une porte d'entrée","Vitrages de véranda","Verre feuilleté ou armé pour les toitures vitrées"])],
    faq=[("Fournissez-vous l'armature de la verrière ?","Non. Nous remplaçons les verres et gardons votre structure existante.")],
    image=None),
  dict(slug="serrurerie-reglage-cremone", court="Serrurerie et réglages",
    titre="Réglage de fenêtre et remplacement de crémone à Rosny-sous-Bois",
    h1="Serrurerie : réglage de fenêtres et crémones",
    desc="Fenêtre ou porte-fenêtre qui ferme mal, crémone cassée, porte bloquée : réglage et remplacement de crémones et de quincaillerie à Rosny-sous-Bois et en Île-de-France.",
    carte="Réglage et remplacement de crémones, portes et fenêtres qui ferment mal.",
    intro="Une poignée qui force, une fenêtre oscillo-battante qui se décroche ou une porte-fenêtre bloquée ouverte : souvent, un réglage ou le remplacement de la crémone suffit, sans changer la fenêtre.",
    blocs=[("Nos interventions", ["Réglage de fenêtres et portes-fenêtres PVC, alu et bois","Remplacement de crémone, de poignée et de gâches","Transformation d'une fenêtre à la française en oscillo-battante","Dépannage de porte-fenêtre bloquée, même la nuit"])],
    faq=[("Ma fenêtre ne ferme plus, faut-il la changer ?","Rarement. Dans la plupart des cas, un réglage ou une crémone neuve règle le problème pour bien moins cher.")],
    image="avant-apres-porte-fenetre-nuit"),
]

VILLES = [
  dict(slug="vitrier-montreuil", nom="Montreuil", cp="93100", voisines=["Bagnolet","Fontenay-sous-Bois","Romainville","Rosny-sous-Bois"],
       texte="Montreuil est juste à côté de Rosny-sous-Bois. Entre ses immeubles, ses maisons de ville et ses anciens ateliers, on y trouve beaucoup de verrières et de grandes surfaces vitrées : nous remplaçons les verres en gardant la structure.",
       detail="Du Bas-Montreuil aux quartiers du haut, nous posons aussi des miroirs sur mesure, des crédences et des parois de douche dans les appartements rénovés.",
       q=("Remplacez-vous les verres d'une verrière d'atelier à Montreuil ?","Oui. Nous mesurons chaque carreau, coupons les verres à la bonne taille et les posons dans l'armature existante, sans la changer.")),
  dict(slug="vitrier-noisy-le-sec", nom="Noisy-le-Sec", cp="93130", voisines=["Bondy","Romainville","Rosny-sous-Bois"],
       texte="Noisy-le-Sec est limitrophe de Rosny-sous-Bois. Pour une vitre cassée, une fenêtre qui ferme mal ou un miroir sur mesure, nous sommes à quelques minutes.",
       detail="Pavillons, immeubles et commerces : nous remplaçons les doubles vitrages fendus et réglons les fenêtres et portes-fenêtres qui frottent ou ferment mal.",
       q=("Pouvez-vous régler une fenêtre qui ferme mal à Noisy-le-Sec ?","Oui. Souvent un réglage ou le remplacement de la crémone suffit, sans changer la fenêtre.")),
  dict(slug="vitrier-villemomble", nom="Villemomble", cp="93250", voisines=["Le Raincy","Gagny","Rosny-sous-Bois"],
       texte="Villemomble touche Rosny-sous-Bois. Maisons individuelles et pavillons y sont nombreux : nous y posons fenêtres, volets roulants et portes-fenêtres, et remplaçons les verres de verrières et marquises.",
       detail="Pour les maisons, nous proposons aussi les volets roulants solaires, sans câble à tirer jusqu'au tableau électrique.",
       q=("Posez-vous des volets roulants à Villemomble ?","Oui : manuels, électriques ou solaires, fournis et posés sur vos fenêtres existantes ou neuves.")),
  dict(slug="vitrier-bondy", nom="Bondy", cp="93140", voisines=["Noisy-le-Sec","Les Pavillons-sous-Bois","Rosny-sous-Bois"],
       texte="Bondy est à quelques minutes de notre base de Rosny-sous-Bois. Particuliers, commerces et bailleurs nous appellent pour sécuriser une vitre cassée ou remplacer un vitrage.",
       detail="Après un bris de glace ou une effraction, nous mettons d'abord les lieux en sécurité, puis nous posons le verre neuf aux bonnes mesures.",
       q=("Remplacez-vous les vitrines de commerce à Bondy ?","Oui. Nous sécurisons la vitrine cassée puis posons un verre neuf adapté, feuilleté si besoin.")),
  dict(slug="vitrier-bagnolet", nom="Bagnolet", cp="93170", voisines=["Montreuil","Romainville","Paris 20e"],
       texte="Bagnolet est proche de Rosny-sous-Bois et des portes de Paris. Nous y remplaçons vitres, vitrines et doubles vitrages, et nous posons parois de douche et miroirs sur mesure.",
       detail="Dans les immeubles comme dans les maisons, nous remplaçons un seul vitrage sans toucher au cadre quand la menuiserie est en bon état.",
       q=("Peut-on changer seulement le double vitrage à Bagnolet ?","Oui. Si le cadre est en bon état, nous remplaçons uniquement le vitrage, ce qui coûte moins cher qu'une fenêtre neuve.")),
  dict(slug="vitrier-fontenay-sous-bois", nom="Fontenay-sous-Bois", cp="94120", voisines=["Vincennes","Montreuil","Rosny-sous-Bois"],
       texte="Fontenay-sous-Bois, dans le Val-de-Marne, est voisine de Rosny-sous-Bois. Nous y intervenons pour les urgences comme pour les projets de miroirs, de parois de douche et de fenêtres.",
       detail="Pour une salle de bain, nous prenons les mesures sur place et posons une paroi de douche ou un pare-baignoire adapté à votre espace.",
       q=("Posez-vous des parois de douche sur mesure à Fontenay-sous-Bois ?","Oui : parois fixes ou coulissantes et pare-baignoire, mesurés chez vous puis posés.")),
  dict(slug="vitrier-vincennes", nom="Vincennes", cp="94300", voisines=["Fontenay-sous-Bois","Saint-Mandé","Montreuil","Paris 12e et 20e"],
       texte="À Vincennes, beaucoup d'appartements anciens ont de grandes fenêtres, des miroirs muraux et des salles de bain à rénover. Nous posons miroirs sur mesure, parois de douche et remplaçons les vitrages.",
       detail="Un miroir au-dessus d'une cheminée ou sur tout un mur : nous le découpons à vos mesures et le posons proprement.",
       q=("Faites-vous des miroirs sur mesure à Vincennes ?","Oui : ronds, ovales ou rectangulaires, à vos mesures, fournis et posés chez vous.")),
  dict(slug="vitrier-romainville", nom="Romainville", cp="93230", voisines=["Noisy-le-Sec","Bagnolet","Les Lilas","Montreuil"],
       texte="Romainville, entre Noisy-le-Sec et Bagnolet, mêle pavillons et immeubles récents. Nous y intervenons pour les vitres cassées, les doubles vitrages et les fenêtres qui ferment mal.",
       detail="Dans les logements neufs comme anciens, nous posons aussi crédences en verre et miroirs sur mesure.",
       q=("Posez-vous des crédences en verre à Romainville ?","Oui. Nous posons des crédences en verre laqué, découpées aux mesures de votre cuisine.")),
  dict(slug="vitrier-gagny", nom="Gagny", cp="93220", voisines=["Villemomble","Le Raincy","Neuilly-sur-Marne","Montfermeil"],
       texte="Gagny est une ville surtout résidentielle, avec beaucoup de maisons. Nous y remplaçons fenêtres, portes-fenêtres et volets roulants, et réparons les vitres cassées.",
       detail="Pour une maison, nous pouvons changer une seule fenêtre ou toutes les menuiseries, avec un devis immédiat.",
       q=("Remplacez-vous toutes les fenêtres d'une maison à Gagny ?","Oui. Nous fournissons et posons fenêtres et portes-fenêtres, une seule ou toute la maison.")),
  dict(slug="vitrier-le-raincy", nom="Le Raincy", a="au Raincy", cp="93340", voisines=["Villemomble","Gagny","Livry-Gargan","Clichy-sous-Bois"],
       texte="Au Raincy, beaucoup de maisons anciennes ont des marquises, des verrières et des portes vitrées. Nous remplaçons les verres en gardant les ferronneries d'origine.",
       detail="Verre cathédrale, verre feuilleté ou verre armé : nous choisissons avec vous le verre qui respecte le style de la maison.",
       q=("Remplacez-vous les verres d'une marquise ancienne au Raincy ?","Oui. Nous déposons les anciens verres et posons des verres neufs à l'identique dans l'armature existante.")),
  dict(slug="vitrier-neuilly-plaisance", nom="Neuilly-Plaisance", cp="93360", voisines=["Rosny-sous-Bois","Neuilly-sur-Marne","Le Perreux-sur-Marne","Villemomble"],
       texte="Neuilly-Plaisance partage le plateau d'Avron avec Rosny-sous-Bois : nous sommes tout près. Nous y intervenons pour les vitres cassées, les fenêtres et les volets roulants.",
       detail="Des bords de Marne au plateau, nous réglons et remplaçons aussi les crémones des fenêtres qui ne ferment plus.",
       q=("Intervenez-vous vite à Neuilly-Plaisance ?","Neuilly-Plaisance est voisine de Rosny-sous-Bois, notre base. Appelez-nous, nous vous disons tout de suite quand nous pouvons passer.")),
  dict(slug="vitrier-neuilly-sur-marne", nom="Neuilly-sur-Marne", cp="93330", voisines=["Neuilly-Plaisance","Gagny","Noisy-le-Grand"],
       texte="À Neuilly-sur-Marne, nous intervenons dans les pavillons comme dans les résidences pour remplacer vitres et doubles vitrages, et poser fenêtres et volets roulants.",
       detail="Pour les copropriétés et les bailleurs, nous remplaçons aussi les vitrages des parties communes.",
       q=("Travaillez-vous pour les copropriétés à Neuilly-sur-Marne ?","Oui. Nous intervenons pour les syndics, les agences et les bailleurs, sur les logements comme sur les parties communes.")),
  dict(slug="vitrier-le-perreux-sur-marne", nom="Le Perreux-sur-Marne", a="au Perreux-sur-Marne", cp="94170", voisines=["Nogent-sur-Marne","Neuilly-Plaisance","Bry-sur-Marne","Fontenay-sous-Bois"],
       texte="Le Perreux-sur-Marne compte beaucoup de maisons et de villas. Nous y posons miroirs sur mesure, parois de douche, fenêtres et volets roulants.",
       detail="Pour une maison ancienne, nous pouvons aussi remplacer les verres d'une véranda ou d'une verrière.",
       q=("Remplacez-vous un verre de véranda au Perreux-sur-Marne ?","Oui. Nous mesurons le verre abîmé et posons un verre neuf adapté dans la structure existante.")),
  dict(slug="vitrier-nogent-sur-marne", nom="Nogent-sur-Marne", cp="94130", voisines=["Le Perreux-sur-Marne","Fontenay-sous-Bois","Vincennes","Joinville-le-Pont"],
       texte="À Nogent-sur-Marne, entre appartements anciens et maisons des bords de Marne, nous remplaçons les vitrages et posons miroirs, crédences et parois de douche.",
       detail="Pour une salle de bain ou une cuisine à rénover, nous venons prendre les mesures et vous donnons un devis immédiat.",
       q=("Venez-vous prendre les mesures à Nogent-sur-Marne ?","Oui. Pour un miroir, une crédence ou une paroi de douche, nous mesurons chez vous avant de fabriquer.")),
  dict(slug="vitrier-noisy-le-grand", nom="Noisy-le-Grand", cp="93160", voisines=["Neuilly-sur-Marne","Bry-sur-Marne","Champs-sur-Marne"],
       texte="À Noisy-le-Grand, nous intervenons pour les particuliers, les commerces et les bureaux : vitre cassée, vitrine, double vitrage, miroirs et parois de douche.",
       detail="Après une casse dans un commerce ou un bureau, nous mettons les lieux en sécurité puis posons le verre neuf.",
       q=("Intervenez-vous pour les bureaux et commerces à Noisy-le-Grand ?","Oui. Nous remplaçons vitrines, portes vitrées et vitrages de bureaux, et mettons les lieux en sécurité après une casse.")),
  dict(slug="vitrier-paris", nom="Paris", cp="75", voisines=["Paris 11e","Paris 12e","Paris 19e","Paris 20e"],
       texte="Depuis Rosny-sous-Bois, nous intervenons dans tout Paris, et surtout dans l'est : 11e, 12e, 19e et 20e arrondissements. Vitres cassées, doubles vitrages, miroirs et crédences.",
       detail="Dans les appartements anciens, nous posons miroirs sur mesure et parois de douche, et remplaçons les verres de verrières d'atelier.",
       q=("Intervenez-vous dans tout Paris ?","Oui, dans tous les arrondissements, et surtout dans l'est parisien, proche de notre base de Rosny-sous-Bois.")),
]

# Arrondissements de Paris (demande de Dwinter le 23/11/2026 : « tout Paris »), reliés depuis la page Paris
ARRONDISSEMENTS = [
  dict(slug="vitrier-paris-1er", nom="Paris 1er", cp="75001", parent="vitrier-paris", voisines=['Paris 2e', 'Paris 4e', 'Paris 8e'],
       texte='Nous intervenons dans le 1er arrondissement, au cœur de Paris, autour du Louvre, de Châtelet, des Halles et du Palais-Royal. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Beaucoup de commerces et de vitrines : après une casse, nous mettons la vitrine en sécurité puis posons le verre neuf.',
       q=('Remplacez-vous une vitrine cassée dans le 1er arrondissement ?', 'Oui. Nous sécurisons la vitrine, puis nous posons un verre neuf adapté, feuilleté si besoin.')),
  dict(slug="vitrier-paris-2e", nom="Paris 2e", cp="75002", parent="vitrier-paris", voisines=['Paris 1er', 'Paris 3e', 'Paris 9e'],
       texte='Nous intervenons dans le 2e arrondissement, du Sentier à la Bourse, avec ses passages couverts et ses immeubles de bureaux. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Bureaux, ateliers et appartements anciens : nous remplaçons vitrages et portes vitrées, et posons des miroirs sur mesure.',
       q=('Intervenez-vous dans les bureaux du 2e arrondissement ?', 'Oui. Nous remplaçons les vitrages, les portes vitrées et les cloisons en verre des bureaux et des commerces.')),
  dict(slug="vitrier-paris-3e", nom="Paris 3e", cp="75003", parent="vitrier-paris", voisines=['Paris 2e', 'Paris 4e', 'Paris 10e', 'Paris 11e'],
       texte="Nous intervenons dans le 3e arrondissement, dans le Haut-Marais et autour des Arts-et-Métiers, entre anciens ateliers et immeubles d'époque. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail="Les anciens ateliers ont souvent des verrières : nous changeons les verres en gardant la structure d'origine.",
       q=("Changez-vous les verres d'une verrière dans le 3e arrondissement ?", "Oui. Nous mesurons chaque carreau et posons les verres neufs dans l'armature existante.")),
  dict(slug="vitrier-paris-4e", nom="Paris 4e", cp="75004", parent="vitrier-paris", voisines=['Paris 1er', 'Paris 3e', 'Paris 5e', 'Paris 11e', 'Paris 12e'],
       texte="Nous intervenons dans le 4e arrondissement, dans le Marais, sur l'île Saint-Louis et l'île de la Cité, autour de l'Hôtel de Ville. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail='Les immeubles anciens ont des fenêtres à petits carreaux : nous remplaçons un carreau cassé sans changer la fenêtre.',
       q=('Peut-on remplacer un seul petit carreau dans le 4e arrondissement ?', "Oui. Nous coupons le verre à la mesure du carreau et le posons dans la fenêtre d'origine.")),
  dict(slug="vitrier-paris-5e", nom="Paris 5e", cp="75005", parent="vitrier-paris", voisines=['Paris 4e', 'Paris 6e', 'Paris 13e', 'Paris 14e'],
       texte='Nous intervenons dans le 5e arrondissement, dans le Quartier latin, autour du Panthéon, de la rue Mouffetard et du Jardin des Plantes. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Appartements anciens et logements étudiants : vitre cassée, fenêtre qui ferme mal ou miroir de salle de bain, nous intervenons.',
       q=('Réglez-vous les fenêtres anciennes dans le 5e arrondissement ?', "Oui. Un réglage ou une crémone neuve suffit souvent pour qu'une fenêtre ferme bien à nouveau.")),
  dict(slug="vitrier-paris-6e", nom="Paris 6e", cp="75006", parent="vitrier-paris", voisines=['Paris 5e', 'Paris 7e', 'Paris 14e', 'Paris 15e'],
       texte="Nous intervenons dans le 6e arrondissement, à Saint-Germain-des-Prés, à l'Odéon et autour du jardin du Luxembourg. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail='Galeries, boutiques et appartements : nous posons miroirs sur mesure, crédences en verre et remplaçons les vitrines.',
       q=('Posez-vous des miroirs sur mesure dans le 6e arrondissement ?', "Oui : miroirs muraux, au-dessus d'une cheminée ou de salle de bain, découpés à vos mesures et posés chez vous.")),
  dict(slug="vitrier-paris-7e", nom="Paris 7e", cp="75007", parent="vitrier-paris", voisines=['Paris 6e', 'Paris 15e', 'Paris 8e'],
       texte='Nous intervenons dans le 7e arrondissement, autour des Invalides, du Champ-de-Mars et du Gros-Caillou. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Les grands appartements ont souvent de hautes fenêtres et des miroirs muraux : nous remplaçons les vitrages et posons des miroirs à vos mesures.',
       q=('Remplacez-vous les vitrages de grandes fenêtres dans le 7e arrondissement ?', 'Oui. Nous mesurons sur place et posons des vitrages neufs, simples ou doubles, dans vos fenêtres existantes.')),
  dict(slug="vitrier-paris-8e", nom="Paris 8e", cp="75008", parent="vitrier-paris", voisines=['Paris 1er', 'Paris 9e', 'Paris 16e', 'Paris 17e'],
       texte='Nous intervenons dans le 8e arrondissement, des Champs-Élysées à la Madeleine et au parc Monceau, entre bureaux, boutiques et appartements. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Pour les bureaux et les boutiques, nous remplaçons portes vitrées, vitrines et cloisons en verre.',
       q=('Intervenez-vous pour les boutiques du 8e arrondissement ?', 'Oui. Nous remplaçons vitrines et portes vitrées, et mettons les lieux en sécurité après une casse.')),
  dict(slug="vitrier-paris-9e", nom="Paris 9e", cp="75009", parent="vitrier-paris", voisines=['Paris 2e', 'Paris 8e', 'Paris 10e', 'Paris 18e'],
       texte="Nous intervenons dans le 9e arrondissement, autour de l'Opéra, de la Nouvelle Athènes et de la rue des Martyrs. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail='Immeubles anciens et appartements rénovés : miroirs, crédences, parois de douche et doubles vitrages.',
       q=('Posez-vous des parois de douche dans le 9e arrondissement ?', 'Oui : parois fixes ou coulissantes et pare-baignoire, mesurés chez vous puis posés.')),
  dict(slug="vitrier-paris-10e", nom="Paris 10e", cp="75010", parent="vitrier-paris", voisines=['Paris 3e', 'Paris 9e', 'Paris 11e', 'Paris 19e'],
       texte="Nous intervenons dans le 10e arrondissement, le long du canal Saint-Martin et autour des gares du Nord et de l'Est. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail='Commerces, ateliers et appartements : nous intervenons vite pour une vitre cassée et remplaçons les doubles vitrages.',
       q=('Intervenez-vous la nuit dans le 10e arrondissement ?', 'Oui. Nous répondons 24h/24 et 7j/7 pour sécuriser une vitre ou une vitrine cassée.')),
  dict(slug="vitrier-paris-11e", nom="Paris 11e", cp="75011", parent="vitrier-paris", voisines=['Paris 12e', 'Paris 20e', 'Paris 3e', 'Paris 10e'],
       texte="Nous intervenons dans le 11e arrondissement, de la Bastille à République, d'Oberkampf à la rue de la Roquette. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail="Les cours d'artisans du 11e ont beaucoup d'ateliers vitrés et de verrières : nous remplaçons les verres en gardant la structure.",
       q=('Venez-vous vite dans le 11e arrondissement ?', "Le 11e est dans l'est parisien, proche de notre base de Rosny-sous-Bois. Appelez-nous, nous vous disons tout de suite quand nous pouvons passer.")),
  dict(slug="vitrier-paris-12e", nom="Paris 12e", cp="75012", parent="vitrier-paris", voisines=['Paris 11e', 'Paris 20e', 'Vincennes', 'Saint-Mandé'],
       texte='Nous intervenons dans le 12e arrondissement, de Bercy à Nation, de la Bastille au bois de Vincennes. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Le 12e touche Vincennes et Saint-Mandé, sur notre route depuis Rosny-sous-Bois : vitres cassées, fenêtres, miroirs et volets roulants.',
       q=('Posez-vous des volets roulants dans le 12e arrondissement ?', 'Oui : manuels, électriques ou solaires, fournis et posés sur vos fenêtres.')),
  dict(slug="vitrier-paris-13e", nom="Paris 13e", cp="75013", parent="vitrier-paris", voisines=['Paris 5e', 'Paris 12e', 'Paris 14e'],
       texte='Nous intervenons dans le 13e arrondissement, de la Butte-aux-Cailles au quartier des Olympiades et à Paris Rive Gauche. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Tours, résidences et immeubles récents : nous remplaçons doubles vitrages et réglons les fenêtres et portes-fenêtres.',
       q=('Remplacez-vous les doubles vitrages en immeuble dans le 13e arrondissement ?', 'Oui. Nous remplaçons le vitrage sans changer la fenêtre quand le cadre est en bon état.')),
  dict(slug="vitrier-paris-14e", nom="Paris 14e", cp="75014", parent="vitrier-paris", voisines=['Paris 6e', 'Paris 13e', 'Paris 15e'],
       texte="Nous intervenons dans le 14e arrondissement, de Montparnasse à Alésia et Denfert-Rochereau, avec ses ateliers d'artistes. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail="Les ateliers d'artistes ont de grandes surfaces vitrées : nous remplaçons les verres abîmés à la bonne mesure.",
       q=("Remplacez-vous les grandes vitres d'atelier dans le 14e arrondissement ?", 'Oui. Nous mesurons sur place et posons les verres neufs dans la structure existante.')),
  dict(slug="vitrier-paris-15e", nom="Paris 15e", cp="75015", parent="vitrier-paris", voisines=['Paris 7e', 'Paris 14e', 'Paris 16e'],
       texte='Nous intervenons dans le 15e arrondissement, de Vaugirard à Grenelle, de Convention à Beaugrenelle. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Le 15e est très résidentiel : nous y posons miroirs, crédences et parois de douche, et remplaçons les vitrages.',
       q=('Posez-vous des crédences en verre dans le 15e arrondissement ?', 'Oui. Nous posons des crédences en verre laqué, découpées aux mesures de votre cuisine.')),
  dict(slug="vitrier-paris-16e", nom="Paris 16e", cp="75016", parent="vitrier-paris", voisines=['Paris 8e', 'Paris 15e', 'Paris 17e'],
       texte='Nous intervenons dans le 16e arrondissement, à Passy, Auteuil et autour du Trocadéro. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail='Grands appartements et hôtels particuliers : miroirs sur mesure, grandes fenêtres, portes vitrées et verrières.',
       q=('Faites-vous les grands miroirs muraux dans le 16e arrondissement ?', 'Oui. Nous découpons le miroir à vos mesures et le posons, même sur tout un mur.')),
  dict(slug="vitrier-paris-17e", nom="Paris 17e", cp="75017", parent="vitrier-paris", voisines=['Paris 8e', 'Paris 16e', 'Paris 18e'],
       texte="Nous intervenons dans le 17e arrondissement, des Batignolles aux Ternes, jusqu'au quartier Clichy-Batignolles. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail='Immeubles anciens et logements neufs : vitres cassées, doubles vitrages, miroirs et parois de douche.',
       q=('Intervenez-vous dans les immeubles neufs du 17e arrondissement ?', "Oui. Nous intervenons sur les vitrages, fenêtres et parois de douche, dans le neuf comme dans l'ancien.")),
  dict(slug="vitrier-paris-18e", nom="Paris 18e", cp="75018", parent="vitrier-paris", voisines=['Paris 9e', 'Paris 17e', 'Paris 19e'],
       texte="Nous intervenons dans le 18e arrondissement, de Montmartre à la Goutte d'Or et à Lamarck. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.",
       detail="Sur la butte, beaucoup d'immeubles anciens ont des fenêtres et des portes vitrées d'origine : nous remplaçons les verres sans changer la menuiserie.",
       q=('Remplacez-vous les verres de porte vitrée dans le 18e arrondissement ?', 'Oui : verre clair, dépoli ou cathédrale, coupé à la mesure et posé dans votre porte.')),
  dict(slug="vitrier-paris-19e", nom="Paris 19e", cp="75019", parent="vitrier-paris", voisines=['Paris 10e', 'Paris 20e', 'Paris 18e'],
       texte='Nous intervenons dans le 19e arrondissement, des Buttes-Chaumont à La Villette et au bassin de la Villette. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail="Le 19e est dans l'est parisien, proche de notre secteur : vitres cassées, doubles vitrages, volets roulants et réglages de fenêtres.",
       q=('Réglez-vous les portes-fenêtres qui ferment mal dans le 19e arrondissement ?', "Oui. Nous réglons la porte-fenêtre ou changeons la crémone pour qu'elle ferme bien.")),
  dict(slug="vitrier-paris-20e", nom="Paris 20e", cp="75020", parent="vitrier-paris", voisines=['Paris 11e', 'Paris 12e', 'Paris 19e', 'Bagnolet', 'Montreuil'],
       texte='Nous intervenons dans le 20e arrondissement, de Belleville à Ménilmontant, du Père-Lachaise à Gambetta. Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal : nous venons depuis Rosny-sous-Bois.',
       detail="Le 20e touche Bagnolet et Montreuil : c'est l'arrondissement le plus proche de notre base de Rosny-sous-Bois.",
       q=('Êtes-vous proches du 20e arrondissement ?', 'Oui. Le 20e touche Bagnolet et Montreuil, tout près de Rosny-sous-Bois : appelez-nous pour une intervention rapide.')),
]

SERVICES_ACCUEIL = [
  ("Urgence vitre cassée","Mise en sécurité et remplacement de vitre, vitrine ou double vitrage, de jour comme de nuit.",True),
  ("Miroirs sur mesure","Ronds, ovales ou rectangulaires, découpés à vos mesures et posés chez vous.",False),
  ("Crédences en verre","Verre laqué pour la cuisine, facile à nettoyer, posé proprement.",False),
  ("Parois de douche","Parois fixes ou coulissantes, pare-baignoire, sur mesure.",False),
  ("Marquises et verrières","Remplacement des verres en gardant votre armature existante.",False),
  ("Fenêtres et portes-fenêtres","Fourniture et pose, remplacement de double vitrage, portes Clarit.",False),
  ("Volets roulants","Manuels, électriques ou solaires, fournis et posés.",False),
  ("Serrurerie et réglages","Réglage et remplacement de crémones, portes, fenêtres et portes blindées qui ferment mal.",False),
]

# Pages villes en ligne (22/11/2026 : 4 villes ; 23/11/2026 : Dwinter demande toutes les villes de sa zone)
VILLES_PIED = [v["slug"] for v in VILLES]  # villes listées dans le pied de page (les 16 proches)
for v in VILLES: v["dep"] = DEP_EXISTANTES.get(v["slug"])
VILLES += NOUVELLES_VILLES  # villes principales des départements (23/11/2026)
VILLES_ACTIVES = [v["slug"] for v in VILLES]
DEP = {d["num"]: d for d in DEPARTEMENTS}

REALISATIONS = [
  ("avant-apres-vitre-cassee-nuit","Vitre cassée remplacée","La vitre était fendue et tenue par du ruban adhésif. Verre neuf coupé aux mesures et posé dans le cadre d'origine."),
  ("avant-apres-baie-vitree-nuit","Baie vitrée 4 vantaux","Remplacement d'une ancienne baie par une baie PVC blanc neuve."),
  ("avant-apres-porte-fenetre-nuit","Porte-fenêtre","Pose d'une porte-fenêtre PVC blanc neuve, finitions propres."),
  ("avant-apres-fenetre-pvc","Fenêtre 2 vantaux","Fenêtre remplacée par une fenêtre PVC blanc double vitrage."),
  ("avant-apres-miroir-ovale","Miroir ovale sur mesure","Miroir ovale façonné, fourni et posé dans une salle de bain."),
]

AVIS_CLIENTS = [  # (texte, prénom, mois) : avis Google 5 étoiles, prénom seulement
  ("Remplacement d'une vitre de porte-fenêtre pour y ajouter une chatière. Prestation nickel et intervention très rapide. Je recommande la Miroiterie Winter sans hésitation !","Victor","novembre 2026"),
  ("J'ai fait appel à la Miroiterie Winter pour la réparation d'un volet roulant. Je suis très satisfaite. Professionnel sérieux et réactif, je recommande !","Audrey","novembre 2026"),
  ("L'installation de ma fenêtre s'est très bien passée. Intervention rapide, efficace et soignée, avec un vrai professionnalisme. Le résultat est nickel !","Melinda","novembre 2026"),
  ("Dépannage d'urgence sur une porte-fenêtre bloquée en position ouverte : il est venu de nuit ! Hyper réactif et très professionnel.","Sarah","octobre 2026"),
]

FAQ_ACCUEIL = [
  ("Intervenez-vous 24h/24 ?","Oui. Pour une vitre cassée ou une fenêtre bloquée, nous répondons 24h/24 et 7j/7, y compris le week-end."),
  ("Dans quelles villes intervenez-vous ?","Nous sommes basés à Rosny-sous-Bois (93) et intervenons dans toute l'Île-de-France : Montreuil, Noisy-le-Sec, Villemomble, Bondy, Bagnolet, Fontenay-sous-Bois, Vincennes, Paris et bien d'autres."),
  ("Combien coûte un remplacement de vitre ?","Le prix dépend des dimensions, du type de verre et de l'accès. Envoyez-nous une photo par SMS : nous vous donnons un devis immédiat."),
  ("Travaillez-vous avec les assurances ?","Oui. Nous établissons un devis détaillé que vous transmettez à votre assureur en cas de bris de glace."),
  ("Pouvez-vous poser une chatière dans une vitre ?","Oui. Nous posons des chatières dans les fenêtres, portes-fenêtres et baies, en simple ou double vitrage, sans changer la fenêtre : le vitrage est refait au diamètre de la chatière."),
  ("Travaillez-vous pour les professionnels ?","Oui : commerces, syndics, agences immobilières et architectes. Vitrines, miroirs et vitrages de locaux professionnels."),
]

ZONE = ["Rosny-sous-Bois","Montreuil","Noisy-le-Sec","Villemomble","Bondy","Bagnolet","Fontenay-sous-Bois","Vincennes","Romainville","Gagny","Le Raincy","Neuilly-Plaisance","Neuilly-sur-Marne","Le Perreux-sur-Marne","Nogent-sur-Marne","Noisy-le-Grand","Paris"]

# ---------------------------------------------------------------- briques
def jsonld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False) + '</script>'

ENTREPRISE = {
  "@context":"https://schema.org","@type":"HomeAndConstructionBusiness","@id":DOMAINE+"/#entreprise",
  "name":"Miroiterie Winter","description":"Vitrier, miroitier et serrurier à Rosny-sous-Bois, intervention 24h/24 en Île-de-France.",
  "url":DOMAINE+"/","telephone":"+33783386824","email":MAIL,
  "image":DOMAINE+"/images/avant-apres-vitre-cassee-nuit.jpg","logo":DOMAINE+"/images/icone-512.png",
  "address":{"@type":"PostalAddress","streetAddress":"141 rue du Général Leclerc","postalCode":"93110","addressLocality":"Rosny-sous-Bois","addressRegion":"Île-de-France","addressCountry":"FR"},
  "openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"opens":"00:00","closes":"23:59"}],
  "areaServed":[{"@type":"City","name":v} for v in ZONE] + [{"@type":"AdministrativeArea","name":"Île-de-France"}],
  "aggregateRating":{"@type":"AggregateRating","ratingValue":"4.9","reviewCount":str(NB_AVIS),"bestRating":"5"},
  "hasMap":MAPS,"sameAs":[INSTAGRAM, MAPS],
}

def faq_ld(faq):
    return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":r}} for q,r in faq]}

def fil_ld(items):
    return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":DOMAINE+u} for i,(n,u) in enumerate(items)]}

ICON_TEL = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>'
ICON_SMS = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 1-2zm3 6v2h2V9H7zm4 0v2h2V9h-2zm4 0v2h2V9h-2z"/></svg>'
ICON_IG = '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.9 8c0-1.6-.4-3-1.6-4.2S17.6 2.1 16 2.1C14.4 2 9.6 2 8 2.1c-1.6 0-3 .4-4.2 1.6S2.1 6.4 2.1 8C2 9.6 2 14.4 2.1 16c0 1.6.4 3 1.6 4.2s2.6 1.6 4.2 1.6c1.6.1 6.4.1 8 0 1.6 0 3-.4 4.2-1.6s1.6-2.6 1.6-4.2c.1-1.6.1-6.4 0-8zM19.8 18a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.3.4s-4.1.1-5.3-.4A3 3 0 0 1 5.8 18c-.5-1.2-.4-4-.4-5.3s-.1-4.1.4-5.3A3 3 0 0 1 7.5 5.7c1.2-.5 4-.4 5.3-.4s4.1-.1 5.3.4A3 3 0 0 1 19.8 7.4c.5 1.2.4 4 .4 5.3s.1 4.1-.4 5.3z"/></svg>'
ICON_MAP = '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>'

def tete(titre, desc, chemin, ld=(), robots="index,follow", og_image="/images/avant-apres-vitre-cassee-nuit.jpg"):
    url = DOMAINE + chemin
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(titre)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="{robots}">
<meta name="google-site-verification" content="3eZOdhtBjB0FbxQvSEV5quoKze304A2814nCYsD8Kec">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Miroiterie Winter">
<meta property="og:title" content="{e(titre)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{DOMAINE}{og_image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#16325f">
<link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Public+Sans:wght@400;600&display=swap">
<link rel="stylesheet" href="/style.css">
{"".join(jsonld(x) for x in ld)}
</head>
<body>
<a class="sauter" href="#contenu">Aller au contenu</a>
<header class="top"><div class="wrap">
  <a href="/" class="logo"><img src="/images/logo-entete.png" alt="Miroiterie Winter, vitrier serrurier" width="271" height="177"></a>
  <nav aria-label="Menu principal"><a href="/#services">Services</a><a href="/#avis">Avis</a><a href="/#zone">Zone</a><a href="/#faq">FAQ</a><a href="/#contact">Contact</a></nav>
  <a class="tel" href="{TEL_LIEN}">{ICON_TEL}<span>{TEL}</span></a>
</div></header>
<main id="contenu">
'''

def contact():
    return f'''<div class="contact" id="contact"><div class="wrap">
  <p class="eyebrow">Devis immédiat · 24h/24 · 7j/7</p>
  <a class="num" href="{TEL_LIEN}">{TEL}</a>
  <p><a class="mail" href="mailto:{MAIL}?subject=Demande%20de%20devis">{MAIL}</a> · {ADRESSE}</p>
  <p class="astuce">Astuce : envoyez une photo par SMS au {TEL} pour un devis encore plus rapide.</p>
  <a class="btn" href="{TEL_LIEN}">{ICON_TEL} Appeler Miroiterie Winter</a>
</div></div>
'''

def pied():
    return f'''</main>
{contact()}
<footer><div class="wrap">
  <div class="cols">
    <div><p class="ftitre">Miroiterie Winter</p><p>Vitrier, miroitier et serrurier à Rosny-sous-Bois (93), intervention 24h/24 dans toute l'Île-de-France.</p>
      <p class="reseaux"><a href="{INSTAGRAM}" rel="noopener" target="_blank" aria-label="Instagram Miroiterie Winter">{ICON_IG}<span>Instagram</span></a><a href="{MAPS}" rel="noopener" target="_blank" aria-label="Miroiterie Winter sur Google Maps">{ICON_MAP}<span>Google Maps</span></a></p>
      <p><a class="lien-avis" href="{AVIS}" rel="noopener" target="_blank">★ Laisser un avis Google</a></p></div>
    <div><p class="ftitre">Sur le site</p><ul><li><a href="/#services">Nos services</a></li><li><a href="/vitrier-urgence/">Vitrier d'urgence 24h/24</a></li><li><a href="/reservation-vitre/">Réserver en ligne, dès 170 €</a></li><li><a href="/pose-de-fenetres/">Pose de fenêtres</a></li><li><a href="/pose-de-volets-roulants/">Pose de volets roulants</a></li><li><a href="/miroir-sur-mesure/">Miroir sur mesure</a></li><li><a href="/paroi-de-douche/">Paroi de douche</a></li><li><a href="/verriere-marquise/">Verrière et marquise</a></li><li><a href="/serrurerie-cremone/">Serrurerie et crémones</a></li><li><a href="/pose-de-chatiere/">Pose de chatière</a></li><li><a href="/#avis">Avis clients</a></li><li><a href="/#zone">Zone d'intervention</a></li><li><a href="/#faq">Questions fréquentes</a></li><li><a href="/#contact">Contact et devis</a></li></ul></div>
    <div><p class="ftitre">Villes</p><ul class="villes-pied"><li><a href="/">Vitrier Rosny-sous-Bois</a></li>{"".join(f'<li><a href="/{v["slug"]}/">Vitrier {e(v["nom"])}</a></li>' for v in VILLES if v["slug"] in VILLES_PIED)}</ul></div>
    <div><p class="ftitre">Départements</p><ul><li><a href="/vitrier-paris/">Vitrier Paris (75)</a></li>{"".join(f'<li><a href="/{d["slug"]}/">Vitrier {e(d["nom"])} ({d["num"]})</a></li>' for d in DEPARTEMENTS)}</ul></div>
  </div>
  <p class="legal">© 2026 Miroiterie Winter · Dwinter Morisseau, entrepreneur individuel · <a href="/mentions-legales/">Mentions légales</a></p>
</div></footer>
<a class="appel-fixe" href="{TEL_LIEN}">{ICON_TEL} Appeler · {TEL}</a>
<script src="/site.js" defer></script>
</body>
</html>
'''

def fil(items):
    li = "".join((f'<li><a href="{u}">{e(n)}</a></li>' if i < len(items)-1 else f'<li aria-current="page">{e(n)}</li>') for i,(n,u) in enumerate(items))
    return f'<nav class="fil" aria-label="Fil d\'Ariane"><ol>{li}</ol></nav>'

def bloc_faq(faq, titre="Questions fréquentes"):
    q = "".join(f'<details><summary>{e(a)}</summary><p>{e(b)}</p></details>' for a,b in faq)
    return f'<section class="faq" id="faq"><div class="wrap"><div><p class="eyebrow">FAQ</p><h2>{e(titre)}</h2></div><div class="faq-liste">{q}</div></div></section>'

def cartes_services():
    out = []
    for t, d, urgent in SERVICES_ACCUEIL:
        cls = ' class="urgent"' if urgent else ""
        lien = {"Urgence vitre cassée": "/vitrier-urgence/", "Parois de douche": "/paroi-de-douche/", "Marquises et verrières": "/verriere-marquise/", "Serrurerie et réglages": "/serrurerie-cremone/", "Fenêtres et portes-fenêtres": "/pose-de-fenetres/", "Volets roulants": "/pose-de-volets-roulants/", "Miroirs sur mesure": "/miroir-sur-mesure/", "Crédences en verre": "/miroir-sur-mesure/"}.get(t)
        plus = f'<a class="plus" href="{lien}">En savoir plus →</a>' if lien else ""
        out.append(f'<div{cls}><h3>{e(t)}</h3><p>{e(d)}</p>{plus}</div>')
    return '<div class="services">' + "".join(out) + '</div>'

def zone_liens():
    liens = {v["nom"]: v["slug"] for v in VILLES if v["slug"] in VILLES_ACTIVES}
    return ", ".join(f'<a href="/{liens[z]}/">{e(z)}</a>' if z in liens else e(z) for z in ZONE)

def bloc_avis():
    fig = "".join(f'<figure><blockquote>«\u00a0{e(t)}\u00a0»</blockquote><figcaption><span class="stars" aria-label="5 étoiles">★★★★★</span> <span class="qui">{e(n)} · {m}</span></figcaption></figure>' for t,n,m in AVIS_CLIENTS)
    return f'''<section id="avis"><div class="wrap">
  <div class="score"><strong>{NOTE}</strong><span class="stars" aria-label="5 étoiles">★★★★★</span><span>{NB_AVIS} avis sur Google</span></div>
  <div class="reviews">{fig}</div>
  <p class="zone" id="zone"><b>Zone d'intervention :</b> {zone_liens()} et toute l'Île-de-France : {", ".join(f'<a href="/{d["slug"]}/">{e(d["nom"])} ({d["num"]})</a>' for d in DEPARTEMENTS)}.</p>
</div></section>'''

def mail_devis(classe="btn-cta"):
    """Bouton e-mail pour demander un devis (demande de Dwinter 03/12/2026, même usage que le SMS)."""
    from urllib.parse import quote
    corps = "Bonjour,\n\nJe voudrais un devis.\nMa ville :\nCe qu'il faut faire :\nMesures approximatives :\n\nJe joins les photos (le verre ou l'élément, et l'accès).\n\nMon téléphone :\n"
    return f'<a class="{classe}" href="mailto:{MAIL}?subject={quote("Demande de devis")}&body={quote(corps)}"><span aria-hidden="true">✉️</span> Devis par e-mail</a>'

def bouton_cta(cta):
    """Deuxième bouton du bandeau (demande de Dwinter 03/12/2026) : devis en ligne avec prix pour la vitrerie / casse,
    demande de devis sur mesure par SMS (photo + mesures, sans prix) pour les autres services."""
    from urllib.parse import quote
    if cta == "resa":
        return '<a class="btn-cta" href="/reservation-vitre/"><span aria-hidden="true">🧮</span> Vitre cassée : devis en ligne, dès 170\u00a0€</a>'
    if cta == "marquise":  # demande de Dwinter du 04/12/2026 : devis en ligne aussi pour les marquises et verrières (verre simple)
        return '<a class="btn-cta" href="/reservation-vitre/?verre=marquise"><span aria-hidden="true">🧮</span> Marquise, verrière : devis en ligne</a>' + bouton_cta("devis")
    if cta == "volets":  # demande de Dwinter du 04/12/2026 : devis en ligne des volets roulants
        return '<a class="btn-cta" href="/devis-volet-roulant/"><span aria-hidden="true">🧮</span> Volet roulant : devis en ligne</a>' + bouton_cta("devis")
    if cta == "devis":
        return (f'<a class="btn-cta" href="{SMS_LIEN}?&body={quote("Bonjour, je voudrais un devis sur mesure. Voici la photo et les mesures :")}"><span aria-hidden="true">📷</span> Devis par SMS : photo + mesures</a>'
                + mail_devis())
    return ""

def hero(eyebrow, h1, lead, facts=True, sms=False, portrait=False, cta="resa"):
    f = f'''<div class="facts"><span><b>{NOTE} ★</b> {NB_AVIS} avis Google</span><span><b>24h/24</b> 7 jours sur 7</span><span><b>Devis</b> immédiat</span></div>''' if facts else ""
    por = ""
    fond = '<div class="hero-portrait" aria-hidden="true"></div>' if portrait else ""
    return f'''<div class="hero{' avec-portrait' if portrait else ''}">{fond}<div class="wrap">
  <p class="eyebrow">{e(eyebrow)}</p>
  <h1>{e(h1)}</h1>
  <p class="lead">{e(lead)}</p>
  <div class="row"><a class="btn" href="{TEL_LIEN}">{ICON_TEL} Appeler maintenant</a>{bouton_cta(cta)}<a class="num" href="{TEL_LIEN}">{TEL}</a></div>
  {f'<p class="sms-ligne"><a class="btn-sms" href="{SMS_LIEN}">{ICON_SMS} Envoyer une photo de la casse par SMS</a></p>' if sms else ""}
  {f}{por}
</div></div>
'''

# Vidéos de chantier (fichiers dans /videos/ : .mp4 H.264 720p sans son + image .jpg du même nom)
# pages : "accueil" et/ou les clés de SERVICES_POSE ("fenetres", "volets", "miroirs")
VIDEOS = [
  ("avant-apres-volets-roulants", "Avant / après : volets roulants électriques",
   "Avant : deux volets roulants à projection à l'italienne, en panne depuis longtemps. Le client a choisi de les remplacer. Après : deux volets roulants électriques neufs, qui montent et descendent d'un simple bouton.",
   ("accueil","volets")),
]

def bloc_videos(page, fond=False):
    vids = [v for v in VIDEOS if page in v[3]]
    if not vids: return ""
    cartes = "".join(f'''<figure class="video"><video src="/videos/{f}.mp4" poster="/videos/{f}.jpg" width="720" height="1280" controls muted playsinline preload="none" aria-label="{e(t)}"></video><figcaption><b>{e(t)}</b><span>{e(d)}</span></figcaption></figure>''' for f,t,d,_ in vids)
    return f'''<section{' class="fond"' if fond else ''}><div class="wrap">
  <div><p class="eyebrow">En vidéo</p><h2>Nos chantiers en vidéo</h2></div>
  <div class="videos">{cartes}</div>
</div></section>
'''

def img(nom, alt, lazy=True):
    return f'<img src="/images/{nom}.jpg" alt="{e(alt)}" width="800" height="1000"{" loading=\"lazy\"" if lazy else ""} decoding="async">'

def ecrire(chemin, contenu):
    contenu = contenu.replace(" ?", "\u00a0?").replace(" !", "\u00a0!")
    p = os.path.join(OUT, chemin.strip("/"), "index.html") if chemin != "/" else os.path.join(OUT, "index.html")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8").write(contenu)

# Petit jeu « Montrez-nous la casse » (accueil, demande de Dwinter 03/12/2026) : chaque case ouvre un SMS prérempli
CASSE = [
  ("💥", "Vitre cassée", "Bonjour, j'ai une vitre cassée. Voici la photo :"),
  ("🪞", "Miroir", "Bonjour, je voudrais un miroir sur mesure. Voici la photo et les mesures :"),
  ("🪟", "Fenêtre ou volet", "Bonjour, j'ai un problème de fenêtre ou de volet. Voici la photo :"),
  ("🔑", "Serrure", "Bonjour, j'ai un problème de serrure ou de crémone. Voici la photo :"),
]

def bloc_casse():
    from urllib.parse import quote
    cases = "".join(f'<a class="casse-case" href="{"/reservation-vitre/" if t == "Vitre cassée" else SMS_LIEN + "?&body=" + quote(m)}"><span class="casse-ico" aria-hidden="true">{i}</span><b>{e(t)}</b>{"<small>Devis en ligne</small>" if t == "Vitre cassée" else ""}</a>' for i,t,m in CASSE)
    return f'''<section class="casse"><div class="wrap">
  <div><p class="eyebrow">Montrez-nous la casse</p><h2>Une photo, et on vous dit le prix.</h2></div>
  <ol class="casse-etapes"><li><span>1</span>Touchez votre problème</li><li><span>2</span>Envoyez la photo par SMS</li><li><span>3</span>Devis immédiat</li></ol>
  <div class="casse-grille">{cases}</div>
</div></section>
'''

PAGES = []

# ---------------------------------------------------------------- accueil
def page_accueil():
    ld = [ENTREPRISE, faq_ld(FAQ_ACCUEIL), {"@context":"https://schema.org","@type":"WebSite","name":"Miroiterie Winter","alternateName":["Miroiterie Winter Rosny-sous-Bois","miroiterie-winter.fr"],"url":DOMAINE+"/","publisher":{"@id":DOMAINE+"/#entreprise"}}]
    h = tete("Miroiterie Winter | Vitrier à Rosny-sous-Bois 24h/24", "Miroiterie Winter, vitrier à Rosny-sous-Bois (93) 24h/24 : vitre cassée, double vitrage, miroirs, parois de douche, fenêtres. Devis immédiat au 07 83 38 68 24.", "/", ld)
    h += hero("Vitrier · Miroitier · Serrurier à Rosny-sous-Bois", "Vitre cassée ? On intervient 24h/24.",
              "Vitrier à Rosny-sous-Bois : urgence casse, miroirs sur mesure, crédences, parois de douche, fenêtres et volets. Devis immédiat et remplacement le jour même dès que possible, partout en Île-de-France.")
    h += bloc_casse()
    h += bloc_resa()
    h += f'''<section id="services"><div class="wrap">
  <div><p class="eyebrow">Nos services</p><h2>Verre, miroir, fenêtres et serrurerie</h2></div>
  {cartes_services()}
</div></section>
<section class="fond"><div class="wrap">
  <div class="proof">
    {img("avant-apres-vitre-cassee-nuit","Avant et après le remplacement d'une vitre cassée par Miroiterie Winter")}
    <div class="txt">
      <p class="eyebrow">Avant / après</p>
      <h2>Une vitre cassée remplacée</h2>
      <p>La vitre était fendue et tenue par du ruban adhésif. Nous avons coupé un verre neuf aux mesures et l'avons posé dans la fenêtre d'origine, sans toucher au cadre. Le chantier est laissé propre après notre passage.</p>
      <p><a class="lien-fort" href="/vitrier-urgence/">Vitre cassée : notre intervention d'urgence →</a></p>
    </div>
  </div>
</div></section>
<section><div class="wrap">
  <div class="proof">
    <div class="txt">
      <p class="eyebrow">Pose de chatière</p>
      <h2>Une chatière dans votre vitre, sans changer la fenêtre</h2>
      <p>Votre chat entre et sort seul. Nous refaisons le vitrage, simple ou double, percé au diamètre de la chatière, puis nous posons la chatière dans votre fenêtre, porte-fenêtre ou baie. En double vitrage, l'isolation est conservée.</p>
      <p><a class="lien-fort" href="/pose-de-chatiere/">Pose de chatière : voir le chantier en photos →</a></p>
    </div>
    {img("avant-apres-chatiere-nuit","Avant et après la pose d'une chatière dans le double vitrage d'une porte-fenêtre par Miroiterie Winter")}
  </div>
</div></section>
{bloc_videos("accueil")}<section><div class="wrap atouts">
  <div><p class="eyebrow">Pourquoi nous appeler</p><h2>Un artisan local, joignable à toute heure</h2></div>
  <ul class="liste-atouts">
    <li><b>Basés à Rosny-sous-Bois</b> : nous connaissons le secteur et arrivons vite dans l'est parisien.</li>
    <li><b>24h/24 et 7j/7</b> : une vitre cassée la nuit ou le dimanche, nous répondons.</li>
    <li><b>Devis immédiat</b> : une photo par SMS suffit souvent pour vous donner un prix.</li>
    <li><b>Travail propre</b> : protection des lieux, évacuation des débris, nettoyage en fin de chantier.</li>
    <li><b>Particuliers et professionnels</b> : logements, commerces, syndics, agences et architectes.</li>
  </ul>
</div></section>
{bloc_avis()}
{bloc_faq(FAQ_ACCUEIL)}
'''
    h += pied()
    ecrire("/", h); PAGES.append(("/", "1.0"))

# ---------------------------------------------------------------- services
def page_service(s):
    chemin = f'/{s["slug"]}/'
    svc = {"@context":"https://schema.org","@type":"Service","name":s["h1"],"description":s["desc"],"provider":{"@id":DOMAINE+"/#entreprise"},"areaServed":"Île-de-France","url":DOMAINE+chemin}
    ld = [ENTREPRISE, svc, fil_ld([("Accueil","/"),(s["court"],chemin)])] + ([faq_ld(s["faq"])] if s.get("faq") else [])
    h = tete(s["titre"] + " | Miroiterie Winter" if len(s["titre"]) < 50 else s["titre"], s["desc"], chemin, ld,
             og_image=f'/images/{s["image"]}.jpg' if s.get("image") else "/images/avant-apres-vitre-cassee-nuit.jpg")
    h += '<div class="wrap">' + fil([("Accueil","/"),(s["court"],chemin)]) + '</div>'
    h += hero("Miroiterie Winter · Rosny-sous-Bois et Île-de-France", s["h1"], s["intro"], cta="devis")
    blocs = "".join(f'<div class="bloc"><h2>{e(t)}</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in l)}</ul></div>' for t,l in s["blocs"])
    visuel = f'<figure class="visuel">{img(s["image"], "Exemple de réalisation Miroiterie Winter : " + s["court"].lower())}</figure>' if s.get("image") else ""
    h += f'<section><div class="wrap"><div class="deux{" avec-image" if visuel else ""}"><div class="blocs">{blocs}</div>{visuel}</div></div></section>'
    if s.get("faq"): h += bloc_faq(s["faq"])
    autres = "".join(f'<a href="/{o["slug"]}/">{e(o["court"])}</a>' for o in SERVICES if o is not s)
    h += f'<section class="fond"><div class="wrap"><div><p class="eyebrow">Nos autres services</p><h2>Besoin d\'autre chose ?</h2></div><div class="villes">{autres}</div></div></section>'
    h += pied()
    ecrire(chemin, h); PAGES.append((chemin, "0.9"))

# ---------------------------------------------------------------- villes
POSE_PAR_VITRIER = {lien: slug for slug, _n, _c, _a, _f, _v, lien in VILLES_POSE}

def bloc_pose(slug_vitrier, an):
    vs = POSE_PAR_VITRIER.get("/" + slug_vitrier + "/") if slug_vitrier else None
    lien = lambda k: f'/{SERVICES_POSE[k]["slug"]}/{vs}/' if vs else f'/{SERVICES_POSE[k]["slug"]}/'
    blocs = "".join(f'''  <div class="bloc"><h2>{e(S["court"])} {e(an)}</h2><p>{e(CARTES_SERVICES[k])}</p><p><a class="lien-fort" href="{lien(k)}">{e(S["court"])} {e(an)} →</a></p></div>
''' for k, S in SERVICES_POSE.items())
    return f'''<section><div class="wrap"><div class="deux">
{blocs}</div></div></section>'''

def liens_autres_services(key, vs=None, an=None):
    return "".join(f'<p><a class="lien-fort" href="/{o["slug"]}/{vs + "/" if vs else ""}">{"Voir aussi : " if not vs else ""}{e(o["court"])}{" " + e(an) if an else ""} →</a></p>' for k2, o in SERVICES_POSE.items() if k2 != key)

def bloc_galerie(S, fond=False):
    if not S.get("galerie"): return ""
    fig = lambda f, t, d: img(f, t + " : " + d).replace('width="800" height="1000"', 'width="640" height="800"')
    cartes = "".join(f'<figure class="real">{fig(f, t, d)}<figcaption><b>{e(t)}</b><span>{e(d)}</span></figcaption></figure>' for f,t,d in S["galerie"])
    return f'''<section{' class="fond"' if fond else ''}><div class="wrap">
  <div><p class="eyebrow">Chantier réel</p><h2>{e(S.get("galerie_titre", "Une chatière posée dans un double vitrage"))}</h2></div>
  <div class="galerie">{cartes}</div>
</div></section>
'''

def bloc_attente(S):
    t, l = S["blocs"][2]
    return f'''<section class="fond"><div class="wrap"><div class="deux avec-image">
  <div class="bloc"><h2>{e(t)}</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in l)}</ul>
  <p><a class="lien-fort" href="{SMS_LIEN}">Envoyez-nous une photo de la casse par SMS au {TEL} →</a></p></div>
  <figure class="visuel">{img(S["image"][0], S["image"][1])}</figure>
</div></div></section>
'''

def page_pose(key):
    S = SERVICES_POSE[key]
    chemin = f'/{S["slug"]}/'
    ariane = [("Accueil","/"),(S["court"],chemin)]
    svc = {"@context":"https://schema.org","@type":"Service","name":S["h1"],"serviceType":S["court"],"description":S["desc"],"provider":{"@id":DOMAINE+"/#entreprise"},"areaServed":[{"@type":"AdministrativeArea","name":"Île-de-France"}],"url":DOMAINE+chemin}
    if key == "urgences": svc["hoursAvailable"] = ENTREPRISE["openingHoursSpecification"]
    ld = [ENTREPRISE, svc, fil_ld(ariane), faq_ld(S["faq"])]
    h = tete(S["titre"], S["desc"], chemin, ld, og_image=f'/images/{S["image"][0]}.jpg' if S["image"] else "/images/avant-apres-vitre-cassee-nuit.jpg")
    h += '<div class="wrap">' + fil(ariane) + '</div>'
    h += hero("Urgence · Miroiterie Winter · Île-de-France" if key == "urgences" else "Miroiterie Winter · Île-de-France", S["h1"], S["lead"], sms=key == "urgences", cta="resa" if key == "urgences" else "marquise" if key == "verrieres" else "volets" if key == "volets" else "devis")
    blocs = "".join(f'<div class="bloc"><h2>{e(t)}</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in l)}</ul></div>' for t,l in S["blocs"])
    image = f'<div class="bloc">{img(S["image"][0], S["image"][1])}</div>' if S["image"] else ""
    galerie = bloc_galerie(S)
    villes = "".join(f'<a href="/{S["slug"]}/{vs}/">{e(S["court"])} {e(n)}</a>' for vs,n,_c,_a,_f,_v,_l in VILLES_POSE)
    deps = "".join(f'<a href="/{d["slug"]}/">{e(d["nom"])} ({d["num"]})</a>' for d in DEPARTEMENTS)
    h += f'''<section><div class="wrap"><div class="blocs deux">{image + blocs if key == "chatieres" else blocs + image}</div></div></section>
{galerie}{bloc_resa() if key == "urgences" else ""}{bloc_videos(key)}<section class="fond"><div class="wrap"><div><p class="eyebrow">Près de chez vous</p><h2>{e(S["court"])} dans votre ville</h2></div><div class="villes">{villes}</div>
<p>Nous intervenons aussi dans toute l'Île-de-France :</p><div class="villes">{deps}</div>
{liens_autres_services(key)}</div></section>
{bloc_avis()}
{bloc_faq(S["faq"], S["court"] + " : vos questions")}
'''
    h += pied()
    ecrire(chemin, h); PAGES.append((chemin, "0.9"))

def page_pose_ville(key, vv):
    S = SERVICES_POSE[key]
    vs, n, cp, an, tf, tv, lien_vitrier = vv
    texte = {"urgences": TEXTES_URGENCE[vs], "fenetres": tf, "volets": tv, "miroirs": TEXTES_MIROIR[vs], "chatieres": TEXTES_CHATIERE[vs],
             "douches": TEXTES_DOUCHE[vs], "verrieres": TEXTES_VERRIERE[vs], "serrurerie": TEXTES_SERRURERIE[vs]}[key]
    chemin = f'/{S["slug"]}/{vs}/'
    ariane = [("Accueil","/"),(S["court"],f'/{S["slug"]}/'),(f'{S["court"]} {n}',chemin)]
    faq = [(f"Comment obtenir un devis pour la {S['nom']} {an} ?", f"Appelez le {TEL} ou envoyez une photo par SMS : nous vous donnons un devis immédiat, puis nous venons prendre les mesures."),
           S["faq"][0], S["faq"][2]]
    if key == "urgences":
        faq = [(f"Intervenez-vous la nuit et le week-end {an} ?", f"Oui. Nous répondons 24h/24 et 7j/7 {an} ({cp}) pour sécuriser une vitre ou une vitrine cassée, puis remplacer le verre. Appelez le {TEL} : nous vous disons tout de suite quand nous pouvons passer."),
               S["faq"][1], S["faq"][3]]
    loc = {**ENTREPRISE, "areaServed":[{"@type":"City","name":n}] + [a for a in ENTREPRISE["areaServed"] if a["name"] != n]}
    svc = {"@context":"https://schema.org","@type":"Service","name":f'{S["court"]} {an}',"serviceType":S["court"],"provider":{"@id":DOMAINE+"/#entreprise"},"areaServed":{"@type":"City","name":n},"url":DOMAINE+chemin}
    ld = [loc, svc, fil_ld(ariane), faq_ld(faq)]
    titre = f'{S["court"]} {an} ({cp}) | Miroiterie Winter'
    if len(titre) > 60: titre = f'{S["court"]} {n} | Miroiterie Winter'
    if len(titre) > 60: titre = f'{S["court"]} {n} | M. Winter'
    quoi = {"fenetres": "fenêtres et portes-fenêtres PVC ou alu, double vitrage, sur mesure", "volets": "volets roulants manuels, électriques ou solaires, sur mesure", "miroirs": "miroirs ronds, ovales ou rectangulaires et crédences, posés", "chatieres": "chatière dans une vitre, simple ou double vitrage, sans changer la fenêtre", "urgences": "vitre ou vitrine cassée, mise en sécurité 24h/24 et verre remplacé",
            "douches": "parois fixes, battantes ou coulissantes et pare-baignoire sur mesure",
            "verrieres": "verres de verrière, marquise ou véranda remplacés, armature gardée",
            "serrurerie": "fenêtre qui ferme mal, crémone cassée, porte-fenêtre bloquée"}[key]
    desc = f'{S["court"]} {an} ({cp}) : {quoi}. Devis immédiat au {TEL}.'
    h = tete(titre, desc, chemin, ld, og_image=f'/images/{S["image"][0]}.jpg' if key == "chatieres" else "/images/avant-apres-vitre-cassee-nuit.jpg")
    h += '<div class="wrap">' + fil(ariane) + '</div>'
    h += hero(f"Miroiterie Winter · {n}", f'{S["court"]} {an}', S["lead"], sms=key == "urgences", cta="resa" if key == "urgences" else "marquise" if key == "verrieres" else "volets" if key == "volets" else "devis")
    liste = "".join(f"<li>{e(x)}</li>" for x in S["blocs"][0][1])
    etapes = "".join(f"<li>{e(x)}</li>" for x in S["blocs"][1][1])
    autres = "".join(f'<a href="/{S["slug"]}/{o[0]}/">{e(S["court"])} {e(o[1])}</a>' for o in VILLES_POSE if o[0] != vs)
    h += f'''<section><div class="wrap"><div class="deux">
  <div class="bloc"><h2>{e(S["court"])} {e(an)}</h2><p>{e(texte)}</p><ul>{liste}</ul></div>
  <div class="bloc"><h2>Comment ça se passe</h2><ol>{etapes}</ol>
  {liens_autres_services(key, vs, an)}
  <p><a class="lien-fort" href="{lien_vitrier}">Vitrier {e(an)} : vitre cassée, miroirs, parois de douche →</a></p></div>
</div></div></section>
{bloc_attente(S) + bloc_resa() if key == "urgences" else ""}{bloc_galerie(S, fond=True) if key in ("chatieres", "fenetres") else ""}{bloc_videos(key, fond=True)}{bloc_avis()}
{bloc_faq(faq, f'{S["court"]} {an} : vos questions')}
<section class="fond"><div class="wrap"><div><p class="eyebrow">Autres villes</p><h2>{e(S["court"])} près de chez vous</h2></div><div class="villes"><a href="/{S["slug"]}/">{e(S["court"])} en Île-de-France</a>{autres}</div></div></section>
'''
    h += pied()
    ecrire(chemin, h); PAGES.append((chemin, "0.7"))

def bloc_autres_villes(v, dep):
    if dep:
        proches = [o for o in VILLES if o.get("dep") == dep["num"] and o["slug"] != v["slug"]]
        tete = f'<a href="/{dep["slug"]}/">Vitrier {e(dep["nom"])} ({dep["num"]})</a>' + ('<a href="/">Vitrier Rosny-sous-Bois</a>' if dep["num"] == "93" else '')
        titre = f"Nous intervenons aussi {dep['de']}"
    else:
        proches = [o for o in VILLES if o["slug"] in VILLES_PIED and o["slug"] != v["slug"]]
        tete = '<a href="/">Vitrier Rosny-sous-Bois</a>'
        titre = "Nous intervenons aussi à"
    liens = "".join(f'<a href="/{o["slug"]}/">Vitrier {e(o["nom"])}</a>' for o in proches)
    return f'''<section class="fond"><div class="wrap"><div><p class="eyebrow">Autres villes</p><h2>{e(titre)}</h2></div><div class="villes">{tete}{liens}</div></div></section>'''

def page_departement(d):
    chemin = f'/{d["slug"]}/'
    villes = [o for o in VILLES if o.get("dep") == d["num"]]
    faq = [(f"Intervenez-vous partout {d['de']} ?", f"Oui. Nous intervenons dans toutes les communes {d['de']} ({d['num']}), pour les urgences comme pour les projets. Appelez-nous pour savoir quand nous pouvons passer."),
           (f"Comment obtenir un devis {d['de']} ?", f"Appelez le {TEL} ou envoyez une photo par SMS : nous vous donnons un devis immédiat.")]
    loc = {**ENTREPRISE, "areaServed":[{"@type":"AdministrativeArea","name":f"{d['nom']} ({d['num']})"}] + [{"@type":"City","name":o["nom"]} for o in villes]}
    ariane = [("Accueil","/"),(f"Vitrier {d['nom']}",chemin)]
    ld = [loc, fil_ld(ariane), faq_ld(faq)]
    titre = f"Vitrier {d['nom']} ({d['num']}) 24h/24 | Miroiterie Winter"
    if len(titre) > 60: titre = f"Vitrier {d['nom']} ({d['num']}) | Miroiterie Winter"
    desc = f"Vitrier {d['de']} ({d['num']}) 24h/24 : vitre cassée, double vitrage, miroirs, parois de douche, fenêtres. Devis immédiat au {TEL}."
    h = tete(titre, desc, chemin, ld)
    h += '<div class="wrap">' + fil(ariane) + '</div>'
    h += hero(f"Vitrier · Miroitier · Serrurier · {d['nom']} ({d['num']})", f"Vitrier {d['de']} ({d['num']}), 24h/24",
              f"Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal {d['de']} ? Miroiterie Winter, artisan basé à Rosny-sous-Bois, intervient avec un devis immédiat.")
    liens = ('<a href="/">Vitrier Rosny-sous-Bois</a>' if d["num"] == "93" else '') + "".join(f'<a href="/{o["slug"]}/">Vitrier {e(o["nom"])}</a>' for o in villes)
    h += f'''<section><div class="wrap">
  <div class="deux"><div class="bloc"><h2>Votre vitrier {e(d["de"])}</h2><p>{e(d["texte"])}</p>
  <p>Urgence vitre cassée 24h/24, remplacement de vitrage, miroirs sur mesure, crédences, parois de douche, verrières, fenêtres, volets roulants et réglage de crémones.</p></div>
  <div class="bloc"><h2>Nos villes {e(d["de"])}</h2><div class="villes">{liens}</div>
  <p>Et aussi : {e(", ".join(d["autres"]))}, et toutes les autres communes du {d["num"]}.</p></div></div>
</div></section>
{bloc_pose(None, d["de"])}
{bloc_avis()}
{bloc_faq(faq, f"Vitrier {d['de']} : vos questions")}
<section class="fond"><div class="wrap"><div><p class="eyebrow">Île-de-France</p><h2>Nos autres départements</h2></div><div class="villes"><a href="/vitrier-paris/">Vitrier Paris (75)</a>{"".join(f'<a href="/{o["slug"]}/">Vitrier {e(o["nom"])} ({o["num"]})</a>' for o in DEPARTEMENTS if o is not d)}</div></div></section>
'''
    h += pied()
    ecrire(chemin, h); PAGES.append((chemin, "0.8"))

def bloc_arrondissements(v):
    liens = "".join(f'<a href="/{o["slug"]}/">Vitrier {e(o["nom"])}</a>' for o in ARRONDISSEMENTS if o is not v)
    retour = '' if v["slug"] == "vitrier-paris" else '<a href="/vitrier-paris/">Vitrier Paris</a><a href="/">Vitrier Rosny-sous-Bois</a>'
    return f'''<section class="fond"><div class="wrap"><div><p class="eyebrow">Paris</p><h2>Nous intervenons dans tous les arrondissements</h2></div><div class="villes">{retour}{liens}</div></div></section>'''

INTERVENTIONS = [("urgences","Urgence vitre cassée 24h/24 et mise en sécurité"),("urgences","Remplacement de vitre, de vitrine et de double vitrage"),
  ("miroirs","Miroirs sur mesure et crédences en verre"),("douches","Parois de douche et pare-baignoire"),("verrieres","Verres de verrière et de marquise"),
  ("fenetres","Fenêtres et portes-fenêtres"),("volets","Volets roulants"),("serrurerie","Réglage de fenêtres et remplacement de crémones"),("chatieres","Pose de chatière dans une vitre")]

def interventions(slug_vitrier):
    vs = POSE_PAR_VITRIER.get("/" + slug_vitrier + "/")
    return "".join(f'<li><a href="/{SERVICES_POSE[k]["slug"]}/{vs + "/" if vs else ""}">{e(t)}</a></li>' for k, t in INTERVENTIONS)

def page_ville(v):
    chemin = f'/{v["slug"]}/'
    n = v["nom"]
    an = v.get("a", "à " + n)  # « au Raincy », « au Perreux-sur-Marne »
    if "theme" in v:
        det, (qq, qr) = THEMES[v["theme"]]
        v = {**v, "detail": det, "q": (qq.format(an=an), qr)}
    dep = DEP.get(v.get("dep"))
    faq = [(f"Intervenez-vous en urgence {an} ?", f"Oui. Nous intervenons 24h/24 et 7j/7 {an} ({v['cp']}) pour sécuriser une vitre cassée et remplacer le vitrage, souvent le jour même quand c'est possible."),
           v["q"],
           (f"Comment obtenir un devis {an} ?", f"Appelez le {TEL} ou envoyez une photo par SMS : nous vous donnons un devis immédiat.")]
    loc = dict(ENTREPRISE); loc = {**ENTREPRISE, "areaServed":[{"@type":"City","name":n}] + [a for a in ENTREPRISE["areaServed"] if a["name"] != n]}
    ariane = [("Accueil","/")] + ([("Vitrier Paris","/vitrier-paris/")] if v.get("parent") else []) + ([(f"Vitrier {dep['nom']}", f"/{dep['slug']}/")] if dep else []) + [(f"Vitrier {n}",chemin)]
    ld = [loc, fil_ld(ariane), faq_ld(faq)]
    titre = f"Vitrier {n} ({v['cp']}) 24h/24 | Miroiterie Winter"
    if len(titre) > 60: titre = f"Vitrier {n} ({v['cp']}) | Miroiterie Winter"
    desc = f"Vitrier {an} ({v['cp']}) 24h/24 : vitre cassée, double vitrage, miroirs, parois de douche, fenêtres. Devis immédiat au {TEL}."
    h = tete(titre, desc, chemin, ld)
    h += '<div class="wrap">' + fil(ariane) + '</div>'
    h += hero(f"Vitrier · Miroitier · Serrurier {an}", f"Vitrier {an} ({v['cp']}), 24h/24",
              f"Vitre cassée, double vitrage, miroir ou fenêtre qui ferme mal {an} ? Miroiterie Winter, artisan basé à Rosny-sous-Bois, intervient rapidement avec un devis immédiat.")
    h += f'''<section><div class="wrap">
  <div class="deux"><div class="bloc"><h2>Votre vitrier de proximité {e(an)}</h2><p>{e(v["texte"])}</p><p>{e(v["detail"])}</p>
  <p>Nous intervenons aussi {"près d'ici" if v.get("parent") else "dans les villes voisines"} : {e(", ".join(v["voisines"]))}.</p></div>
  <div class="bloc"><h2>Nos interventions {e(an)}</h2><ul>
    {interventions(v["slug"])}
  </ul><p><a href="/#services">Voir le détail de nos services →</a></p></div></div>
</div></section>
{bloc_pose(v["slug"], an)}
{bloc_avis()}
{bloc_faq(faq, f"Vitrier {an} : vos questions")}
{bloc_arrondissements(v) if v["slug"] == "vitrier-paris" or v.get("parent") else ""}
{"" if v.get("parent") else bloc_autres_villes(v, dep)}
'''
    h += pied()
    ecrire(chemin, h); PAGES.append((chemin, "0.8"))

# ---------------------------------------------------------------- réalisations
def page_realisations():
    chemin = "/realisations/"
    ld = [ENTREPRISE, fil_ld([("Accueil","/"),("Réalisations",chemin)])]
    h = tete("Réalisations avant / après | Miroiterie Winter, vitrier Rosny", "Photos avant / après de nos chantiers : vitre cassée, baie vitrée, porte-fenêtre, fenêtre PVC, miroir sur mesure. Miroiterie Winter, vitrier à Rosny-sous-Bois.", chemin, ld)
    h += '<div class="wrap">' + fil([("Accueil","/"),("Réalisations",chemin)]) + '</div>'
    h += hero("Nos chantiers", "Réalisations avant / après", "Quelques chantiers récents en Île-de-France. Suivez-nous sur Instagram pour voir les nouveaux.", facts=False, cta=None)
    cartes = "".join(f'<figure class="real">{img(f, "Avant / après : " + t)}<figcaption><b>{e(t)}</b><span>{e(d)}</span></figcaption></figure>' for f,t,d in REALISATIONS)
    h += f'<section><div class="wrap"><div class="galerie">{cartes}</div><p><a class="lien-fort" href="{INSTAGRAM}" rel="noopener" target="_blank">Plus de réalisations sur Instagram →</a></p></div></section>'
    h += pied()
    ecrire(chemin, h); PAGES.append((chemin, "0.7"))

# ---------------------------------------------------------------- réservation en ligne (verres simples)
# Demande de Dwinter du 03/12/2026 : réserver en ligne le remplacement d'un verre SIMPLE (clair, imprimé,
# cathédrale, dépoli, armé) coupé sur place. Pas de double vitrage, pas de miroir. Photos du verre et de l'accès obligatoires.
# Prix = verre au m² + pose selon le temps + forfait + déplacement (formule dans RESA, calcul repris dans /reservation.js).
# À partir de 2 m : 2 compagnons obligatoires (déjà compris dans le prix de la tranche).
RESA = dict(
  # Formule (demande de Dwinter 03/12/2026) : prix = verre (m² x prix au m²) + pose (temps x taux x compagnons)
  # + forfait intervention + déplacement par zone, arrondi aux 5 € au-dessus, jamais moins que « minimum ».
  # Temps de pose = 30 min de préparation + par verre (15 min + 30 min par m²), arrondi à la demi-heure, 1 h minimum.
  # 2 compagnons dès qu'un côté fait 2 m ou plus. Au-delà de 2,50 m de côté : sur devis.
  # (clé, nom, description, prix du verre au m² fourni et coupé, ou None = sur devis)
  verres=[("clair","Verre clair","Transparent, le plus courant",70),
          ("imprime","Imprimé, cathédrale, G200","À motifs : laisse passer la lumière sans voir à travers",85),
          ("depoli","Dépoli / opale","Blanc laiteux ou sablé (salle de bain, porte)",95),
          ("arme","Verre armé","Avec un grillage dans le verre (cave, marquise, porte de service)",120),
          ("inconnu","Je ne sais pas","On le verra sur votre photo",85),
          ("double","Double vitrage","Sur devis : nous vous répondons avec un prix d'après vos photos",None),
          ("miroir","Miroir","Sur devis : nous vous répondons avec un prix d'après vos photos",None)],
  m2_min=0.25,     # surface minimum comptée par verre
  taux=70,         # € de l'heure par compagnon
  forfait=70,      # préparation, mastic ou joints, nettoyage, évacuation du verre cassé
  minimum=170,
  deux_a=200,      # cm : 2 compagnons dès ce côté
  max_cote=250,
  hauteur=40,      # € par verre dès que le travail est en hauteur (marquise, verrière, échelle) : risque + accès (demande de Dwinter du 03/12/2026)
  arrondi=10,      # € par verre de marquise/verrière dont le bout est arrondi (en arc) : découpe courbe (montant de Dwinter, 03/12/2026)
  trou={"chatiere":70,"clim":70},  # € pour percer le verre simple (1 trou) : chatière / clim ou tuyau (montants de Dwinter, 03/12/2026)
  journee=8,       # h de pose comptées au minimum à partir de 10 verres : la journée entière est bloquée (demande du 03/12/2026)
  demi_journee=4,  # h de pose comptées au minimum quand le chantier bloque une demi-journée (marquise/verrière, 4 verres et plus), demande de Dwinter du 03/12/2026
  marge_marquise=0.10,  # +10 % (30 % avant le 04/12/2026) sur tout le prix pour les marquises et verrières, invisible pour le client (demande du 03/12/2026)
  acompte=170,     # acompte si le prix est inconnu ; sinon TOUJOURS la moitié du prix (demande de Dwinter du 04/12/2026)
  acompte_seuil=0,  # plus de seuil depuis le 04/12/2026 : acompte = la moitié du prix, arrondie aux 5 €. Même règle dans netlify/lib/sumup.js et reservation.js
  # Déplacement selon la VILLE (demande de Dwinter du 03/12/2026 : Massy est plus près que Saint-Germain-lès-Arpajon,
  # même département). Distance à vol d'oiseau depuis Rosny, dans /villes-idf.json (outils/construire_villes_idf.py).
  # (jusqu'à X km, prix en €) : environ +10 € tous les 6 à 10 km.
  deplacement_km=[(1,20),(6,30),(12,40),(18,50),(24,60),(30,70),(40,80),(50,90),(60,100),(999,115)],
  creneaux=["Dès que possible (urgence)","8h – 10h","10h – 12h","14h – 16h","16h – 18h","18h – 20h"])

def resa_prix(l, h, cle, km, n=1, haut=False, marquise=False, arcs=0, trou=None):
    """Même calcul que reservation.js (km = distance depuis Rosny). Renvoie (total, détail) ou (None, raison)."""
    import math
    pm = {k: p for k,_n,_d,p in RESA["verres"]}[cle]
    if pm is None or max(l,h) > RESA["max_cote"]: return None, "sur devis"
    dep = next(p for d,p in RESA["deplacement_km"] if km <= d)
    s = max(l*h/1e4, RESA["m2_min"])
    c = 2 if (max(l,h) >= RESA["deux_a"] or marquise or (n >= 3 and min(l,h) >= 150)) else 1  # 2 compagnons (règles du 03/12/2026)
    t = max(RESA["journee"] if n >= 10 else RESA["demi_journee"] if (marquise or n >= 4) else 1, math.ceil((0.5+n*(0.25+0.5*s))*2)/2)
    verre = n*s*pm; pose = t*RESA["taux"]*c
    maj = n*RESA["hauteur"] if (haut or marquise) else 0
    arc = min(arcs, n)*RESA["arrondi"] if marquise else 0
    tr = RESA["trou"].get(trou, 0)
    base = verre+pose+RESA["forfait"]+dep+maj+arc+tr
    if marquise: base *= 1+RESA["marge_marquise"]
    tot = max(RESA["minimum"], math.ceil(base/5)*5)
    return tot, dict(verre=round(verre), temps=t, comp=c, pose=round(pose), dep=dep, hauteur=maj, arrondi=arc, trou=tr)
# Lien de paiement SumUp : le coller ici quand le compte est prêt (le bouton « Payer en ligne » apparaît alors)
SUMUP_LIEN = "https://pay.sumup.com/p/s/XDQAHTFFK4"

def bloc_resa():
    m = RESA["minimum"]
    return f'''<section class="resa-promo"><div class="wrap">
  <a class="resa-carte" href="/reservation-vitre/">
    <span class="resa-prix"><small>dès</small>{m}<small>€</small></span>
    <span class="resa-txt"><b>Verre simple cassé ? Réservez en ligne.</b><span>Choisissez votre verre, envoyez une photo, voyez le prix tout de suite et choisissez votre créneau.</span></span>
    <span class="resa-go" aria-hidden="true">→</span>
  </a>
</div></section>
'''

def page_reservation():
    chemin = "/reservation-vitre/"
    ariane = [("Accueil","/"),("Réserver en ligne",chemin)]
    mini = RESA["minimum"]
    svc = {"@context":"https://schema.org","@type":"Service","name":"Remplacement de verre simple sur rendez-vous","serviceType":"Remplacement de vitre","provider":{"@id":DOMAINE+"/#entreprise"},"areaServed":"Île-de-France","url":DOMAINE+chemin,
           "offers":{"@type":"Offer","priceCurrency":"EUR","price":str(mini),"description":f"Remplacement d'un verre simple, fourni et posé, à partir de {mini} €"}}
    faq = [("Quels verres ont un prix immédiat ?","Les verres simples que nous coupons sur place : clair, imprimé, cathédrale, G200, dépoli et armé. Pour un double vitrage ou un miroir, c'est sur devis : envoyez vos photos et vos mesures, nous vous répondons avec un prix, puis nous venons prendre les mesures exactes si besoin."),
           ("Pourquoi des photos sont obligatoires ?","La photo du verre nous montre le cadre et le type de verre. La photo de l'accès nous montre l'étage, l'escalier ou la hauteur. Nous vérifions que tout est possible avant de venir, et nous préparons le bon verre."),
           ("Le prix affiché est-il le prix final ?","C'est le prix pour les mesures que vous donnez, verre fourni et posé, déplacement compris. Si les photos ou les mesures réelles montrent autre chose, nous vous appelons avant de venir et vous validez le nouveau prix."),
           ("Pourquoi deux personnes pour un grand verre ?","À partir de 2 mètres de côté, un verre est lourd et fragile à porter. Pour votre sécurité et celle du verre, nous venons toujours à deux. Le calcul en tient compte automatiquement."),
           ("Puis-je reprendre ma demande plus tard ?","Oui. Vos réponses restent sur votre téléphone : revenez sur cette page et tout est déjà rempli, sauf les photos. Si vous nous avez laissé votre numéro, nous pouvons aussi vous rappeler."),
           ("Comment le rendez-vous est-il confirmé ?","Votre rendez-vous est réservé dès que l'acompte est payé : la moitié du prix annoncé. Le reste se paie à la fin de l'intervention. Si nous sommes encore sur une autre intervention à l'heure prévue, nous vous appelons pour vous prévenir de notre heure d'arrivée. Pour une urgence, appelez directement le "+TEL+".")]
    ld = [ENTREPRISE, svc, fil_ld(ariane), faq_ld(faq)]
    h = tete(f"Réserver un vitrier en ligne, dès {mini} € | Miroiterie Winter",
             f"Vitre simple cassée : choisissez votre verre, envoyez une photo, voyez le prix tout de suite et réservez votre créneau. Dès {mini} € fourni et posé.", chemin, ld)
    h += '<div class="wrap">' + fil(ariane) + '</div>'
    h += hero("Réservation en ligne · Verre simple", f"Votre vitre remplacée, dès {mini} €.",
              "Verre clair, imprimé, cathédrale, G200, dépoli ou armé : nous le coupons sur place aux bonnes mesures. Choisissez votre verre, envoyez une photo, voyez le prix et réservez votre créneau.", cta=None)
    verres = "".join(f'''<label class="choix-verre"><input type="radio" name="type_verre" value="{e(n)}" data-cle="{k}" required{" checked" if k=="clair" else ""}><span><b>{e(n)}</b><small>{e(d)}</small></span></label>''' for k,n,d,_p in RESA["verres"])
    creneaux = "".join(f'<label class="choix-creneau"><input type="radio" name="creneau" value="{e(c)}" required{" checked" if i==0 else ""}><span>{e(c)}</span></label>' for i,c in enumerate(RESA["creneaux"]))
    from urllib.parse import quote
    sms = SMS_LIEN + "?&body=" + quote("Bonjour, j'ai un verre à remplacer. Voici la photo et les mesures :")
    grille = f'''<div class="deux-choix">
  <a class="choix-grand choix-ligne" href="#resa"><span class="choix-ico" aria-hidden="true">🧮</span><b>Faire mon devis en ligne</b><span>Le prix s'affiche tout de suite. Vous choisissez votre créneau.</span></a>
  <a class="choix-grand" href="{sms}"><span class="choix-ico" aria-hidden="true">💬</span><b>Envoyer une photo par SMS</b><span>Envoyez la photo et les mesures, nous vous répondons avec le prix.</span></a>
</div>
<p class="aide centre">Dès {RESA["minimum"]}\u00a0€ tout compris : verre, pose et déplacement. Vous préférez l'e-mail ? {mail_devis("lien-mail")}. Ou appelez le <a href="{TEL_LIEN}">{TEL}</a>.</p>'''
    data = json.dumps({"prix":{k:p for k,_n,_d,p in RESA["verres"]},"m2_min":RESA["m2_min"],"taux":RESA["taux"],"forfait":RESA["forfait"],"min":RESA["minimum"],"deux":RESA["deux_a"],"max":RESA["max_cote"],"acompte":RESA["acompte"],"seuil":RESA["acompte_seuil"],"dep":RESA["deplacement_km"],"haut":RESA["hauteur"],"arc":RESA["arrondi"],"trou":RESA["trou"],"marge":RESA["marge_marquise"],"demi":RESA["demi_journee"],"jour":RESA["journee"]}, ensure_ascii=False)
    h += f'''<section><div class="wrap resa">
{grille}
<p class="mode-test" id="mode-test" hidden>🧪 MODE TEST activé sur ce téléphone : l'acompte sera de 1&nbsp;€ (les clients paient l'acompte normal).</p>
<p class="reprise" id="reprise" hidden>Nous avons gardé votre demande. <button type="button" id="effacer">Recommencer à zéro</button></p>
<form name="demande-incomplete" data-netlify="true" netlify-honeypot="adresse_web" hidden><input name="nom"><input name="telephone"><input name="email"><input name="resume"><input name="page"><input name="adresse_web"></form>
<form id="resa" class="resa-form" name="reservation-vitre" method="POST" action="/reservation-vitre/merci/" data-netlify="true" netlify-honeypot="adresse_web" enctype="multipart/form-data" data-grille='{e(data)}'>
  <input type="hidden" name="form-name" value="reservation-vitre">
  <p class="cache"><label>Ne pas remplir : <input name="adresse_web"></label></p>
  <input type="hidden" name="prix_estime" id="prix_estime">
  <input type="hidden" name="detail_calcul" id="detail_calcul">
  <input type="hidden" name="reference" id="reference">

  <fieldset class="etape"><legend><span>1</span> Vos coordonnées</legend>
    <div class="coord">
      <label>Prénom<input name="nom" id="nom" autocomplete="given-name" required></label>
      <label>Téléphone<input type="tel" name="telephone" id="tel" autocomplete="tel" inputmode="tel" required></label>
      <label class="large">E-mail (pour recevoir le récapitulatif)<input type="email" name="email" id="email" autocomplete="email" inputmode="email"></label>
    </div>
    <p class="aide petit">Si vous ne finissez pas, nous gardons votre demande et nous pouvons vous rappeler. Vos réponses restent aussi sur ce téléphone pour reprendre plus tard.</p>
  </fieldset>

  <fieldset class="etape"><legend><span>2</span> Votre verre</legend>
    <p class="aide">Prix immédiat pour les verres simples. Double vitrage et miroir : sur devis, envoyez quand même vos photos et vos mesures, nous vous répondons avec un prix.</p>
    <div class="grille-verres">{verres}</div>
    <div class="coord">
      <label>Où est le verre ?<select name="emplacement" id="emplacement" required><option value="">Choisir…</option><option>Fenêtre</option><option>Porte-fenêtre</option><option>Porte</option><option>Vitrine de commerce</option><option>Imposte (au-dessus d'une porte)</option><option>Marquise ou verrière</option><option>Cloison ou pare-douche</option><option>Autre</option></select></label>
      <label>Ou décrivez (facultatif)<input name="emplacement_detail" placeholder="ex. porte de cuisine"></label>
      <label class="large" id="bloc-hauteur" hidden>À quelle hauteur est le verre, à peu près ?<select name="hauteur_sol" id="hauteur_sol"><option value="">Choisir…</option><option>À hauteur d'homme (moins de 2 m)</option><option>2 à 3 m</option><option>3 à 4 m</option><option>Plus de 4 m</option></select></label>
      <label class="large" id="bloc-forme" hidden>Forme des verres<select name="forme_verres" id="forme"><option value="">Choisir…</option><option value="droit">Verres droits</option><option value="arrondi">Verres arrondis (bout en arc)</option><option value="melange">Droits et arrondis mélangés</option></select></label>
      <label class="large" id="bloc-arc" hidden>Combien de verres sont arrondis ?<select name="verres_arrondis" id="arcs">{"".join(f'<option value="{i}">{i}</option>' for i in range(1,21))}</select></label>
      <label class="large">Faut-il un trou dans le verre ?<select name="trou" id="trou"><option value="">Non</option><option value="chatiere">Oui, pour une chatière</option><option value="clim">Oui, pour une clim ou un tuyau</option></select></label>
      <p class="aide petit large" id="aide-trou" hidden>Le trou est fait sur place : vous nous montrez l'endroit le jour de l'intervention.</p>
    </div>
  </fieldset>

  <fieldset class="etape"><legend><span>3</span> Les mesures, à peu près</legend>
    <p class="aide">Mesurez le verre en centimètres. Une mesure à peu près suffit : nous apportons toujours un verre un peu plus grand et nous le coupons sur place à la bonne taille.</p>
    <div class="mesures">
      <label>Largeur (cm)<input type="number" name="largeur_cm" id="largeur" inputmode="numeric" min="5" max="400" step="1" placeholder="ex. 60" required></label>
      <label>Hauteur (cm)<input type="number" name="hauteur_cm" id="hauteur" inputmode="numeric" min="5" max="400" step="1" placeholder="ex. 100" required></label>
      <label class="large">Ville de l'intervention<input name="ville_intervention" id="cp" list="liste-villes" autocomplete="address-level2" placeholder="ex. Rosny-sous-Bois ou 93110" required><datalist id="liste-villes"></datalist></label>
      <label>Nombre de verres<select name="nombre_verres" id="nombre">{"".join(f'<option value="{i}">{i}</option>' for i in range(1,21))}</select></label>
    </div>
  </fieldset>

  <div class="prix-live" id="prix-live" aria-live="polite">
    <p class="prix-etiquette">Votre prix tout compris : verre, pose, déplacement</p>
    <p class="prix-montant" id="prix-montant">dès {mini} €</p>
    <p class="prix-detail" id="prix-detail">Indiquez vos mesures pour voir le prix.</p>
  </div>

  <fieldset class="etape"><legend><span>4</span> Les photos (obligatoires)</legend>
    <div class="photos">
      <label class="photo-zone"><input type="file" name="photo_verre" id="photo" accept="image/*" required><span class="photo-btn">📷 Photo du verre</span><small>La vitre en entier, avec le cadre</small><img id="apercu-photo" alt="" hidden></label>
      <label class="photo-zone"><input type="file" name="photo_acces" id="photo_acces" accept="image/*" required><span class="photo-btn">🪜 Photo de l'accès</span><small>Escalier, couloir, ou la fenêtre vue de loin</small><img id="apercu-photo_acces" alt="" hidden></label>
    </div>
    <label class="acces">Accès<select name="acces" required>
      <option value="">Choisir…</option><option>Rez-de-chaussée</option><option>Étage avec ascenseur</option><option>Étage sans ascenseur</option><option>En hauteur, il faut une échelle</option></select></label>
  </fieldset>

  <fieldset class="etape"><legend><span>5</span> Votre créneau</legend>
    <div class="jours" id="jours" role="radiogroup" aria-label="Jour du rendez-vous"></div>
    <input type="hidden" name="jour" id="jour">
    <div class="creneaux">{creneaux}</div>
    <p id="duree-chantier" class="aide" hidden></p>
    <p id="jour-complet" class="aide" hidden>Ce jour est complet. Choisissez un autre jour, par exemple le lendemain. C'est une urgence ? Choisissez « Dès que possible » : nous vous appelons.</p>
    <p class="aide">Votre créneau est réservé dès le paiement de l'acompte. Si nous sommes encore sur une autre intervention à ce moment-là, nous vous appelons pour vous prévenir de notre heure d'arrivée.</p>
  </fieldset>

  <fieldset class="etape"><legend><span>6</span> L'adresse</legend>
    <div class="coord">
      <label class="large">Adresse de l'intervention<input name="adresse" autocomplete="street-address" required></label>
      <label class="large">Ville<input name="ville" autocomplete="address-level2" required></label>
      <label class="large">Étage, code d'entrée, précisions (facultatif)<textarea name="message" rows="3"></textarea></label>
    </div>
  </fieldset>

  <button class="btn btn-resa" type="submit" id="envoyer">Réserver mon rendez-vous</button>
  <p class="aide" id="etat" role="status"></p>
  <p class="aide petit">Vos informations servent uniquement à préparer l'intervention. Le prix change seulement si les photos montrent autre chose : dans ce cas, nous vous appelons avant de venir.</p>
</form>
<div class="resa-merci" id="merci" hidden tabindex="-1">
  <p class="eyebrow">✓ C'est envoyé</p>
  <h2 id="merci-titre">Dernière étape : payez l'acompte pour réserver votre créneau.</h2>
  <p class="merci-prix" id="merci-prix"></p>
  <div class="prepaiement" id="prepaiement">
  {f'<a class="btn btn-payer" id="btn-payer" href="{SUMUP_LIEN}"><span>💳 Payer l\'acompte de <span id="merci-ac">{RESA["acompte"]}</span>&nbsp;€</span></a><small>Paiement sécurisé par carte bancaire avec SumUp.</small>' if SUMUP_LIEN else '<small>Nous vous envoyons le lien de paiement par SMS.</small>'}
  <p id="merci-acompte">Votre créneau est réservé dès le paiement. Sans acompte, il n'est pas réservé. Le reste se paie à la fin de l'intervention.</p></div>
  <p class="aide" id="merci-intro">Si nous sommes encore sur une autre intervention à l'heure de votre créneau, nous vous appelons pour vous prévenir de notre heure d'arrivée.</p>
  <a class="btn btn-bleu" href="{TEL_LIEN}">{ICON_TEL} {TEL}</a>
</div>
</div></section>
{bloc_faq(faq, "Réservation en ligne : vos questions")}
<script src="/reservation.js" defer></script>
'''
    h += pied()
    ecrire(chemin, h); PAGES.append((chemin, "0.9"))

# ---------------------------------------------------------------- devis en ligne : volets roulants
# Demande de Dwinter du 04/12/2026. Prix validés par lui (calés sur le devis des 4 volets de Livry-Gargan) :
# volet neuf = base selon la manœuvre + prix au m² ; autre couleur que blanc + « couleur » par volet ; dépose d'un ancien volet
# + « depose » par volet ; 2 poseurs (150 € chacun) par JOURNÉE ; déplacement selon la ville (même grille que la vitrerie) par journée ;
# puis + 10 % sur tout (comme les marquises), arrondi aux 5 € au-dessus. Le client ne voit QUE le prix global.
# Durée : 1 volet = 2 h, 2 volets = 4 h, 3 à 5 volets = 1 journée, puis 1 journée par tranche de 5 (10 volets = 2 jours).
# Remplacement du tablier seul (volet déjà en place) : prix tablier, sans manœuvre ni type de pose ni dépose.
# Motorisation d'un volet manuel déjà posé (ajoutée le 04/12/2026 à la demande de Dwinter) : prix « moto » par volet.
VOLETS = dict(
  base={"electrique":400,"solaire":550,"manuel":350},  # € par volet (solaire +150, manuel −50, demande du 04/12/2026)
  m2=325,          # € par m² de volet
  couleur=100,     # € par volet, toute couleur autre que blanc (couleur rare : sur devis)
  depose=70,       # € par ancien volet déposé et évacué
  main_oeuvre=300, # 2 poseurs × 150 €, par journée
  tablier_base=300, tablier_m2=200,  # remplacement du tablier seul (proposé le 04/12/2026, devis Rosny du 17/11/2026 : 950 €)
  moto={"radio":350,"filaire":300,"solaire":500},  # motorisation d'un volet manuel déjà posé, € par volet (proposé le 04/12/2026)
  marge=0.10,      # + 10 % sur tout (demande du 04/12/2026)
  max_l=250, max_h=300, max_volets=15,
  delai_jours=10,  # premier jour proposé pour la pose : 10 jours (fournisseur de Dwinter, moins de 10 jours, 04/12/2026)
)

def page_volets():
    chemin = "/devis-volet-roulant/"
    ariane = [("Accueil","/"),("Pose de volets roulants","/pose-de-volets-roulants/"),("Devis en ligne",chemin)]
    svc = {"@context":"https://schema.org","@type":"Service","name":"Volet roulant sur mesure, fourni et posé","serviceType":"Pose de volets roulants","provider":{"@id":DOMAINE+"/#entreprise"},"areaServed":"Île-de-France","url":DOMAINE+chemin}
    faq = [("Le prix affiché est-il le prix final ?","C'est le prix pour les mesures que vous donnez : volet fabriqué sur mesure, fourni et posé, déplacement compris. Si les photos ou les mesures montrent autre chose, nous vous appelons avant de lancer la fabrication."),
           ("Comment mesurer ma fenêtre ?","Mesurez la largeur et la hauteur de l'ouverture en centimètres. Une mesure à peu près suffit pour le prix : nous vérifions les mesures exactes avant la fabrication."),
           ("Un volet solaire peut-il se poser partout ?","Le panneau solaire doit recevoir la lumière du jour : il se pose donc avec un coffre à l'extérieur, sous le linteau ou en façade. Pas de pose à l'intérieur pour un volet solaire."),
           ("Faut-il une prise électrique pour un volet électrique ?","Oui, il faut une arrivée électrique près de la fenêtre. Si vous n'en avez pas, choisissez le volet solaire : il n'a besoin d'aucun câble."),
           ("Pouvez-vous changer seulement le tablier ?","Oui. Si le coffre, les coulisses et le moteur ou la manivelle sont bons, nous remplaçons seulement le tablier (les lames). Choisissez « Remplacer le tablier » en haut du formulaire."),
           ("Pouvez-vous motoriser mon volet manuel ?","Oui. Nous gardons votre volet et nous remplaçons la sangle ou la manivelle par un moteur radio, filaire ou solaire. Choisissez « Motoriser mon volet » en haut du formulaire."),
           ("Comment le rendez-vous est-il confirmé ?","Votre date de pose est réservée dès que l'acompte est payé : la moitié du prix annoncé. Nous vous envoyons ensuite le devis écrit. Le reste se paie à la fin de la pose.")]
    ld = [ENTREPRISE, svc, fil_ld(ariane), faq_ld(faq)]
    h = tete("Devis volet roulant en ligne, prix immédiat | Miroiterie Winter",
             "Volet roulant électrique, solaire ou manuel sur mesure : donnez vos mesures, voyez le prix posé tout de suite et réservez votre date de pose en Île-de-France.", chemin, ld)
    h += '<div class="wrap">' + fil(ariane) + '</div>'
    h += hero("Devis en ligne · Volets roulants", "Votre volet roulant sur mesure, prix immédiat.",
              "Électrique, solaire ou manuel, tablier à changer ou volet à motoriser : donnez vos mesures, voyez le prix posé tout de suite et réservez votre date de pose.", cta=None)
    from urllib.parse import quote
    sms = SMS_LIEN + "?&body=" + quote("Bonjour, je voudrais un devis pour un volet roulant. Voici la photo et les mesures :")
    V = VOLETS
    data = json.dumps({**{k: V[k] for k in ("base","m2","couleur","depose","main_oeuvre","tablier_base","tablier_m2","moto","marge","max_l","max_h","delai_jours")}, "dep": RESA["deplacement_km"]}, ensure_ascii=False)
    nmax = V["max_volets"]
    lignes = "".join(f'''<div class="volet-ligne" data-i="{i}"{" hidden" if i > 1 else ""}><b>Volet {i}</b><label>Largeur (cm)<input type="number" name="largeur_{i}" inputmode="numeric" min="30" max="400" step="1" placeholder="ex. 120"{" required" if i == 1 else ""}></label><label>Hauteur (cm)<input type="number" name="hauteur_{i}" inputmode="numeric" min="30" max="400" step="1" placeholder="ex. 135"{" required" if i == 1 else ""}></label></div>''' for i in range(1, nmax + 1))
    creneaux = "".join(f'<label class="choix-creneau"><input type="radio" name="creneau" value="{e(c)}" required{" checked" if i==0 else ""}><span>{e(c)}</span></label>' for i,c in enumerate(RESA["creneaux"][1:]))
    h += f'''<section><div class="wrap resa">
<div class="deux-choix">
  <a class="choix-grand choix-ligne" href="#resa"><span class="choix-ico" aria-hidden="true">🧮</span><b>Faire mon devis en ligne</b><span>Le prix s'affiche tout de suite. Vous choisissez votre date de pose.</span></a>
  <a class="choix-grand" href="{sms}"><span class="choix-ico" aria-hidden="true">💬</span><b>Envoyer une photo par SMS</b><span>Envoyez la photo et les mesures, nous vous répondons avec le prix.</span></a>
</div>
<p class="aide centre">Une autre demande ? Appelez-nous au <a href="{TEL_LIEN}">{TEL}</a>.</p>
<p class="mode-test" id="mode-test" hidden>🧪 MODE TEST activé sur ce téléphone : l'acompte sera de 1&nbsp;€ (les clients paient l'acompte normal).</p>
<p class="reprise" id="reprise" hidden>Nous avons gardé votre demande. <button type="button" id="effacer">Recommencer à zéro</button></p>
<form name="demande-incomplete" data-netlify="true" netlify-honeypot="adresse_web" hidden><input name="nom"><input name="telephone"><input name="email"><input name="resume"><input name="page"><input name="adresse_web"></form>
<form id="resa" class="resa-form" name="reservation-volet" method="POST" action="/reservation-vitre/merci/" data-netlify="true" netlify-honeypot="adresse_web" enctype="multipart/form-data" data-volets='{e(data)}'>
  <input type="hidden" name="form-name" value="reservation-volet">
  <p class="cache"><label>Ne pas remplir : <input name="adresse_web"></label></p>
  <input type="hidden" name="prix_estime" id="prix_estime">
  <input type="hidden" name="detail_calcul" id="detail_calcul">
  <input type="hidden" name="mesures_volets" id="mesures_volets">
  <input type="hidden" name="reference" id="reference">

  <fieldset class="etape"><legend><span>1</span> Vos coordonnées</legend>
    <div class="coord">
      <label>Prénom<input name="nom" id="nom" autocomplete="given-name" required></label>
      <label>Téléphone<input type="tel" name="telephone" id="tel" autocomplete="tel" inputmode="tel" required></label>
      <label class="large">E-mail (pour recevoir le récapitulatif)<input type="email" name="email" id="email" autocomplete="email" inputmode="email"></label>
    </div>
    <p class="aide petit">Si vous ne finissez pas, nous gardons votre demande et nous pouvons vous rappeler. Vos réponses restent aussi sur ce téléphone pour reprendre plus tard.</p>
  </fieldset>

  <fieldset class="etape"><legend><span>2</span> Votre projet</legend>
    <div class="grille-verres travaux">
      <label class="choix-verre"><input type="radio" name="travaux" value="Volet roulant neuf" data-cle="neuf" required checked><span><b>Volet roulant neuf</b><small>Coffre, tablier et moteur ou manivelle : tout est neuf</small></span></label>
      <label class="choix-verre"><input type="radio" name="travaux" value="Remplacer le tablier" data-cle="tablier"><span><b>Remplacer le tablier</b><small>Le volet est déjà posé : on change seulement les lames</small></span></label>
      <label class="choix-verre"><input type="radio" name="travaux" value="Motoriser un volet manuel" data-cle="moto"><span><b>Motoriser mon volet</b><small>Votre volet manuel déjà posé devient électrique</small></span></label>
    </div>
    <div class="coord">
      <label class="large" id="bloc-manoeuvre">Manœuvre<select name="manoeuvre" id="manoeuvre"><option value="electrique">Électrique (interrupteur ou télécommande)</option><option value="solaire">Solaire (sans câble, panneau sur le coffre)</option><option value="manuel">Manuel (sangle ou manivelle)</option></select></label>
      <label class="large" id="bloc-moteur" hidden>Moteur<select name="moteur" id="moteur"><option value="radio">Radio (avec télécommande)</option><option value="filaire">Filaire (avec interrupteur au mur)</option><option value="solaire">Solaire (sans câble, panneau dehors)</option></select></label>
      <label class="large" id="bloc-prise">Y a-t-il une prise ou un fil électrique près de la fenêtre ?<select name="prise" id="prise"><option value="">Choisir…</option><option>Oui</option><option>Non</option><option>Je ne sais pas</option></select></label>
      <p class="aide petit large" id="aide-prise" hidden>Sans arrivée électrique, le volet solaire est le plus simple : il n'a besoin d'aucun câble.</p>
      <label class="large" id="bloc-pose">Type de pose<select name="type_pose" id="type_pose"><option value="">Choisir…</option><option value="sous-linteau">Sous linteau : le coffre se fixe en haut de l'ouverture, côté extérieur</option><option value="inverse">Sous linteau inversé : le coffre se fixe en haut de l'ouverture, côté intérieur</option><option value="facade">En façade (applique) : le coffre se fixe sur le mur, au-dessus de la fenêtre</option><option value="inconnu">Je ne sais pas : vous le verrez sur mes photos</option></select></label>
      <p class="aide petit large" id="aide-solaire" hidden>Volet solaire : le panneau doit voir le jour, le coffre se pose donc dehors (sous le linteau ou en façade).</p>
      <label class="large" id="bloc-couleur">Couleur<select name="couleur" id="couleur"><option value="Blanc">Blanc</option><option value="Gris anthracite">Gris anthracite</option><option value="Gris clair">Gris clair</option><option value="Beige">Beige</option><option value="Marron">Marron</option><option value="Autre couleur">Autre couleur</option></select></label>
      <label class="large" id="bloc-depose">Faut-il enlever d'anciens volets ?<select name="depose" id="depose"><option value="">Non, il n'y a pas de volet</option><option value="roulant">Oui, d'anciens volets roulants</option><option value="battants">Oui, des volets battants</option></select></label>
    </div>
  </fieldset>

  <fieldset class="etape"><legend><span>3</span> Les mesures, à peu près</legend>
    <p class="aide" id="aide-mesures">Mesurez l'ouverture de chaque fenêtre en centimètres (largeur × hauteur). Une mesure à peu près suffit : nous vérifions les mesures exactes avant la fabrication.</p>
    <div class="coord">
      <label>Nombre de volets<select name="nombre_volets" id="nombre">{"".join(f'<option value="{i}">{i}</option>' for i in range(1, nmax + 1))}</select></label>
      <label>Ville de l'intervention<input name="ville_intervention" id="cp" list="liste-villes" autocomplete="address-level2" placeholder="ex. Rosny-sous-Bois ou 93110" required><datalist id="liste-villes"></datalist></label>
    </div>
    <div class="volets-mesures">{lignes}</div>
  </fieldset>

  <div class="prix-live" id="prix-live" aria-live="polite">
    <p class="prix-etiquette">Votre prix tout compris : volet, pose, déplacement</p>
    <p class="prix-montant" id="prix-montant">—</p>
    <p class="prix-detail" id="prix-detail">Indiquez vos mesures pour voir le prix.</p>
  </div>

  <fieldset class="etape"><legend><span>4</span> L'accès et les photos</legend>
    <div class="coord">
      <label>À quel étage ?<select name="etage" required><option value="">Choisir…</option><option>Rez-de-chaussée</option><option>1er étage</option><option>2e étage</option><option>3e étage ou plus</option></select></label>
      <label>Balcon devant la fenêtre ?<select name="balcon" required><option value="">Choisir…</option><option>Oui, un balcon ou une terrasse</option><option>Non</option><option>Ça dépend des fenêtres</option></select></label>
    </div>
    <div class="photos">
      <label class="photo-zone"><input type="file" name="photo_fenetre" id="photo" accept="image/*" required><span class="photo-btn">📷 Photo de la fenêtre</span><small>La fenêtre en entier, de l'extérieur si possible</small><img id="apercu-photo" alt="" hidden></label>
      <label class="photo-zone"><input type="file" name="photo_acces" id="photo_acces" accept="image/*"><span class="photo-btn">🏠 Autre photo</span><small>Le haut de la fenêtre, l'ancien volet ou l'accès (facultatif)</small><img id="apercu-photo_acces" alt="" hidden></label>
    </div>
  </fieldset>

  <fieldset class="etape"><legend><span>5</span> Votre date de pose</legend>
    <div class="jours" id="jours" role="radiogroup" aria-label="Jour de la pose"></div>
    <input type="hidden" name="jour" id="jour">
    <div class="creneaux">{creneaux}</div>
    <p id="duree-chantier" class="aide" hidden></p>
    <p id="jour-complet" class="aide" hidden>Ce jour n'est pas libre pour votre pose. Choisissez un autre jour.</p>
    <p class="aide">Votre date de pose est réservée dès le paiement de l'acompte. Si nous sommes encore sur une autre intervention à ce moment-là, nous vous appelons pour vous prévenir de notre heure d'arrivée.</p>
  </fieldset>

  <fieldset class="etape"><legend><span>6</span> L'adresse</legend>
    <div class="coord">
      <label class="large">Adresse de l'intervention<input name="adresse" autocomplete="street-address" required></label>
      <label class="large">Ville<input name="ville" autocomplete="address-level2" required></label>
      <label class="large">Code d'entrée, précisions (facultatif)<textarea name="message" rows="3"></textarea></label>
    </div>
  </fieldset>

  <button class="btn btn-resa" type="submit" id="envoyer">Réserver ma pose</button>
  <p class="aide" id="etat" role="status"></p>
  <p class="aide petit">Vos informations servent uniquement à préparer la pose. Le prix change seulement si les photos ou les mesures montrent autre chose : dans ce cas, nous vous appelons avant de lancer la fabrication.</p>
</form>
<div class="resa-merci" id="merci" hidden tabindex="-1">
  <p class="eyebrow">✓ C'est envoyé</p>
  <h2 id="merci-titre">Dernière étape : payez l'acompte pour réserver votre date de pose.</h2>
  <p class="merci-prix" id="merci-prix"></p>
  <div class="prepaiement" id="prepaiement">
  <a class="btn btn-payer" id="btn-payer" href="{TEL_LIEN}"><span>💳 Payer l'acompte de <span id="merci-ac"></span>&nbsp;€</span></a><small>Paiement sécurisé par carte bancaire avec SumUp.</small>
  <p id="merci-acompte">Votre date est réservée dès le paiement. Nous vous envoyons ensuite le devis écrit. Le reste se paie à la fin de la pose.</p></div>
  <p class="aide">Si nous sommes encore sur une autre intervention à l'heure prévue, nous vous appelons pour vous prévenir de notre heure d'arrivée.</p>
  <a class="btn btn-bleu" href="{TEL_LIEN}">{ICON_TEL} {TEL}</a>
</div>
</div></section>
{bloc_faq(faq, "Volet roulant en ligne : vos questions")}
<script src="/volets.js" defer></script>
'''
    h += pied()
    ecrire(chemin, h); PAGES.append((chemin, "0.9"))

def page_merci():
    chemin = "/reservation-vitre/merci/"
    h = tete("Demande reçue | Miroiterie Winter", "Votre demande de rendez-vous est bien reçue.", chemin, robots="noindex")
    h += hero("C'est envoyé", "Merci, votre demande est bien reçue.", "Nous regardons vos photos. Votre créneau est réservé dès le paiement de l'acompte. Pour une urgence, appelez-nous directement.", facts=False, cta=None)
    h += pied()
    ecrire(chemin, h)
    # Page affichée par SumUp après le paiement de l'acompte (redirect_url de netlify/functions/payer.js)
    chemin = "/reservation-vitre/paye/"
    h = tete("Acompte payé | Miroiterie Winter", "Votre acompte est payé, votre rendez-vous est réservé.", chemin, robots="noindex")
    h += hero("✓ Acompte payé", "Merci, votre rendez-vous est réservé.", f"Vous recevez la confirmation du rendez-vous et le reçu de paiement par e-mail. Le reste se paie à la fin de l'intervention. Si nous sommes encore sur une autre intervention à l'heure de votre créneau, nous vous appelons pour vous prévenir de notre heure d'arrivée.", facts=False, cta=None)
    h += pied()
    ecrire(chemin, h)


# ---------------------------------------------------------------- mentions légales
def page_mentions():
    chemin = "/mentions-legales/"
    h = tete("Mentions légales | Miroiterie Winter", "Mentions légales du site miroiterie-winter.fr.", chemin, robots="noindex,follow")
    h += '<div class="wrap">' + fil([("Accueil","/"),("Mentions légales",chemin)]) + '</div>'
    h += f'''<section><div class="wrap texte">
<h1>Mentions légales</h1>
<h2>Éditeur du site</h2>
<p>Miroiterie Winter, Dwinter Morisseau, entrepreneur individuel<br>{ADRESSE}<br>SIRET : 982 315 723 00014<br>Téléphone : {TEL} · E-mail : <a href="mailto:{MAIL}">{MAIL}</a><br>Directeur de la publication : Dwinter Morisseau</p>
<h2>Hébergement</h2>
<p>Netlify, Inc., San Francisco, Californie, États-Unis · www.netlify.com</p>
<h2>Données personnelles</h2>
<p>Ce site ne dépose pas de cookie publicitaire. Le formulaire de réservation en ligne est géré par notre hébergeur Netlify : vos réponses et vos photos nous sont transmises par e-mail. Les informations que vous nous transmettez par ce formulaire, par téléphone, SMS ou e-mail servent uniquement à répondre à votre demande et à établir votre devis. Vous pouvez demander leur suppression à tout moment à {MAIL}.</p>
<h2>Propriété</h2>
<p>Les textes, photos et logos de ce site appartiennent à Miroiterie Winter. Toute reproduction sans autorisation est interdite.</p>
<p>Seul le site miroiterie-winter.fr est édité par Miroiterie Winter.</p>
</div></section>
'''
    h += pied()
    ecrire(chemin, h)

def page_404():
    h = tete("Page introuvable | Miroiterie Winter", "Cette page n'existe pas.", "/404/", robots="noindex")
    h += hero("Erreur 404", "Page introuvable", "Cette page n'existe pas ou a été déplacée. Pour une urgence, appelez-nous directement.", facts=False)
    h += '<section><div class="wrap"><p><a class="lien-fort" href="/">← Retour à l\'accueil</a></p></div></section>'
    h += pied()
    open(os.path.join(OUT, "404.html"), "w", encoding="utf-8").write(h.replace(" ?", "\u00a0?"))

page_accueil()
for v in VILLES:
    if v["slug"] in VILLES_ACTIVES: page_ville(v)
for v in ARRONDISSEMENTS:
    page_ville(v)
for d in DEPARTEMENTS:
    page_departement(d)
for k in SERVICES_POSE:
    page_pose(k)
    for vv in VILLES_POSE:
        page_pose_ville(k, vv)
page_reservation()
page_volets()
page_merci()
page_mentions()
page_404()

sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{DOMAINE}{p}</loc><lastmod>{DATE}</lastmod><priority>{pr}</priority></url>\n" for p,pr in PAGES) + "</urlset>\n"
open(os.path.join(OUT, "sitemap.xml"), "w").write(sm)
open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\n\nSitemap: {DOMAINE}/sitemap.xml\n")
print(len(PAGES), "pages indexables")
