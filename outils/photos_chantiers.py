# Photos de chantier reprises de la fiche Google de Miroiterie Winter (demande de Dwinter du 13/12/2026 :
# « les remettre au bon endroit, genre dans la case verrière, dans la case marquise… et créer un diaporama »).
# Chaque service a son diaporama de photos (images/chantier-<service>-NN.jpg, NN = numéro de la photo
# dans la liste de la fiche). Affiché sur la page du service, ses pages villes et (sélection) l'accueil.
# Légendes courtes et prudentes : à corriger si Dwinter précise un chantier.

PHOTOS_CHANTIERS = {
  "verrieres": ("Nos marquises et verrières", [
    (60, "Marquise d'entrée", "Marquise en fer forgé au-dessus de la porte d'entrée : la ferronnerie d'origine est gardée."),
    (16, "Marquise en éventail", "Marquise ancienne sur une maison en meulière, verres posés dans l'armature existante."),
    (59, "Marquise de maison", "Marquise vitrée au-dessus d'une porte-fenêtre, consoles en fer forgé conservées."),
    (9, "Marquise ancienne", "Marquise en éventail au-dessus d'une porte en bois ancienne."),
    (10, "Verrière de cage d'escalier", "Toiture vitrée au-dessus d'un escalier : la lumière entre de nouveau."),
    (11, "Verrière de toit", "Verrière à trois verres, armature métallique conservée."),
  ]),
  "urgences": ("Nos vitres remplacées en photos", [
    (17, "Grande baie vitrée", "Grand vitrage de baie remplacé, la menuiserie est gardée."),
    (44, "Vitrine de commerce", "Vitrine d'un café-bar : verre remplacé sur la façade."),
    (14, "Porte vitrée en fer forgé", "Verres imprimés remplacés derrière la ferronnerie."),
    (3, "Porte-fenêtre à petits bois", "Vitrage remplacé, petits bois conservés."),
    (0, "Fenêtre ancienne en bois", "Verre remplacé dans le cadre en bois d'origine."),
    (61, "Porte d'entrée en fer forgé", "Verre imprimé posé derrière la grille décorative."),
    (4, "Porte-fenêtre sur balcon", "Verre neuf posé sur une porte-fenêtre de balcon."),
    (43, "Fenêtre à petits carreaux", "Carreaux remplacés sur une fenêtre ancienne."),
    (73, "Porte intérieure vitrée", "Verre imprimé ambré posé dans une porte intérieure."),
    (15, "Fenêtre en verre imprimé", "Verre imprimé : la lumière passe, la vue est cachée."),
    (67, "Imposte vitrée", "Verre imprimé posé dans une imposte de salle d'eau."),
    (54, "Verre dépoli", "Verre dépoli en partie basse pour garder l'intimité côté rue."),
    (31, "Porte-fenêtre aluminium", "Vitrage changé sur une porte-fenêtre en aluminium."),
    (41, "Baie coulissante sur jardin", "Vitrage de baie coulissante remplacé."),
    (22, "Fenêtre en bois", "Vitre remplacée sur un ouvrant en bois."),
    (2, "Vitres de véranda", "Verres remplacés sur les châssis de la véranda : verre clair en face, verre imprimé sur le côté."),
    (27, "Verre sur châssis", "Ancien verre déposé, le verre neuf est posé dans le même châssis."),
    (51, "Porte-fenêtre en étage", "Vitrage remplacé sur une porte-fenêtre en étage."),
  ]),
  "fenetres": ("Nos fenêtres posées en photos", [
    (35, "Fenêtre 3 vantaux", "Fenêtre PVC blanc 3 vantaux posée, vue dégagée sur le jardin."),
    (33, "Fenêtre 2 vantaux", "Fenêtre PVC blanc neuve en rez-de-jardin."),
    (64, "Coulissant aluminium", "Fenêtre coulissante en aluminium gris anthracite, vue de l'intérieur."),
    (65, "Coulissant aluminium, côté rue", "La même fenêtre vue de l'extérieur, avec son volet roulant."),
    (38, "Baie coulissante sur terrasse", "Grande baie coulissante PVC blanc donnant sur la terrasse."),
    (36, "Porte-fenêtre et fenêtre", "Ensemble de menuiseries PVC blanc posé dans la même pièce."),
    (24, "Fenêtre aluminium", "Fenêtre aluminium gris posée au-dessus de l'évier."),
    (68, "Porte-fenêtre PVC", "Porte-fenêtre PVC blanc 2 vantaux."),
  ]),
  "miroirs": ("Nos miroirs posés en photos", [
    (66, "Miroir de salle de bain", "Grand miroir au-dessus du double vasque."),
    (49, "Mur de miroirs", "Miroirs posés en angle sur toute la longueur du mur."),
    (53, "Miroir toute hauteur", "Grand miroir posé sur le mur d'une salle de bain."),
    (70, "Miroir ovale", "Miroir ovale sur mesure, prêt à être posé."),
    (13, "Portes de placard miroir", "Portes coulissantes miroir dans une chambre."),
    (46, "Placard miroir d'entrée", "Grande porte miroir dans une entrée."),
    (58, "Miroir sur mesure", "Miroir coupé à la mesure, posé entre mur et coffrage."),
  ]),
  "douches": ("Nos parois de douche en photos", [
    (21, "Paroi de douche fixe", "Paroi fixe en verre clair pour une douche à l'italienne."),
    (20, "Paroi de douche, autre angle", "La même paroi : grand verre clair, profilé discret."),
  ]),
  "chatieres": ("Nos chatières et verres percés en photos", [
    (5, "Chatière dans une vitre", "Chatière posée dans le verre d'une fenêtre, sans changer le cadre."),
    (6, "Chatière dans une fenêtre", "Chatière ronde posée dans une vitre de fenêtre."),
    (75, "Chatière en bas de porte-fenêtre", "Chatière posée dans le vitrage d'une porte-fenêtre."),
    (74, "Verre percé pour la chatière", "Le verre est percé à la bonne hauteur, avant la pose de la chatière."),
    (62, "Passage de gaine de climatiseur", "Verre percé pour la gaine d'un climatiseur mobile."),
    (63, "Passage de gaine, côté balcon", "Le trou est fait dans le verre, la fenêtre se ferme normalement."),
  ]),
}

# Sélection pour l'accueil : (service, numéro)
ACCUEIL = [("verrieres", 60), ("urgences", 17), ("fenetres", 35), ("miroirs", 66), ("verrieres", 10),
           ("douches", 21), ("chatieres", 5), ("urgences", 14), ("fenetres", 64), ("miroirs", 70)]
