// ============================================================
//  🦃 QUI A VOLÉ LA DINDE DU BOIS ROUELLE ? : le scénario
//  Tout ce qui est écrit ici peut être modifié librement.
// ============================================================
window.DINDE = {

  // Les 3 codes cachés dans la maison (pièces à conviction).
  // « code » = le mot écrit sur le papier caché (en majuscules, sans accent conseillé).
  // « tour »   = à partir de quel tour l'indice pour le trouver apparaît (1 apéro, 2 plat, 3 dessert).
  // « indice » = la phrase qui aide à trouver la cachette du code (montrée à tous dans « Pièces à conviction »).
  // « ou »     = note pour toi seulement (pièce, objet) : n'apparaît pas dans le jeu.
  codes: [
    { code: "PLUME",   nom: "Une plume de dinde",          tour: 1,
      indice: "Le voleur est allé « réfléchir » au calme… dans la plus petite pièce de la maison. Fouille la réserve de rouleaux 🧻",
      ou: "Toilettes, dans la boîte à papier toilette" },
    { code: "TORCHON", nom: "Un torchon taché de sauce",   tour: 2,
      indice: "Le linge sale se lave en famille… Là où les torchons tournent en rond, lève les yeux au-dessus de celle qui essore 🌀",
      ou: "Buanderie, au-dessus de la machine à laver" },
    { code: "CALVA",   nom: "Une étiquette collante de calva", tour: 2,
      indice: "Un trésor normand se cache toujours près de l'eau-de-vie de pomme… Monte à bord de l'embarcation qui ne navigue jamais, et soulève la bouteille 🛶🍎",
      ou: "Dans la pirogue, sous la bouteille de calva" },
  ],

  // Les lieux où chacun se trouvait à 19 h, quand la dinde a disparu de la cuisine
  lieux: [
    "au salon, près du sapin",
    "dans la grange, sous les guirlandes",
    "sur la terrasse, à la table en fer forgé",
    "dans le pré, près du panneau « Pipi dans les champs »",
  ],

  // Les cachettes possibles de la dinde (une est tirée au sort).
  // Important : jamais dans un des « lieux » ci-dessus, sinon les innocents présents auraient vu le voleur !
  //   zone = ce qu'affiche la caméra ; fond = décor de la caméra
  cachettes: [
    { ou: "dans le coffre de la voiture, sous une bâche",      zone: "COUR",     fond: "coucher2" },
    { ou: "au grenier, dans la vieille malle",                  zone: "GRENIER",  fond: "maison2" },
    { ou: "dans le cabanon à outils, au fond du jardin",        zone: "CABANON",  fond: "boites" },
    { ou: "sous l'escalier, dans le placard à balais",          zone: "ENTRÉE",   fond: "maison" },
  ],

  // AVEC QUOI la dinde a été transportée (un moyen est tiré au sort).
  // Ils vont par paires qui laissent la même « trace » (rumeur du 2e tour) ;
  // la « preuve » (pièce à conviction n°1) permet de trancher.
  moyens: [
    { quoi: "la brouette",                trace: "Cette nuit-là, on a entendu un grincement de roues dans l'allée…",
      preuve: "Une seule trace de roue, bien droite, qui mène jusqu'à la cachette." },
    { quoi: "la poussette de bébé Line",  trace: "Cette nuit-là, on a entendu un grincement de roues dans l'allée…",
      preuve: "Quatre petites traces de roues… et une tétine tombée par terre !" },
    { quoi: "la hotte du Père Noël",      trace: "On a aperçu quelqu'un avec un gros chargement sur le dos…",
      preuve: "Une fausse barbe blanche accrochée à une branche, sur le chemin de la cachette." },
    { quoi: "le sac de sport",            trace: "On a aperçu quelqu'un avec un gros chargement sur le dos…",
      preuve: "Une chaussette de sport abandonnée… et une odeur de vestiaire sur le chemin de la cachette." },
    { quoi: "la luge",                    trace: "Quelque chose a été traîné sur le sol jusqu'à la cachette…",
      preuve: "Deux longues traces parallèles, bien lisses, qui glissent jusqu'à la cachette." },
    { quoi: "le tapis du salon",          trace: "Quelque chose a été traîné sur le sol jusqu'à la cachette…",
      preuve: "Le tapis du salon a disparu… et des brins de laine traînent jusqu'à la cachette." },
  ],

  // La fausse suspecte du début
  bebe: "bébé Line",

  // Ce que fait en cachette le « faux suspect » (un innocent qui ment, tiré au sort)
  escapade: "tu t'es éclipsé·e dix minutes au garde-manger pour dévorer du foie gras en cachette",

  // Les joueurs, en version exagérée 😄
  //   titre  : comment l'appli le présente
  //   cam    : ce que la caméra de surveillance voit si c'est lui le voleur.
  //            voit   = la description affichée ;
  //            objets = ce qui est dessiné : [emoji ou dessin spécial, position]
  //            positions : "main", "tete", "visage", "torse", "pieds"
  //            dessins spéciaux : MOUSTACHE, SOMBRERO, BOTTES, TRUELLE, CASQUEVR, TSHIRT_FRANCE, TSHIRT_CELINE, TSHIRT_MARSEILLE, TSHIRT_AMOURS
  //   trace  : la rumeur VRAIE qui circule si c'est lui le voleur
  //   secret : un petit secret innocent à protéger pendant la soirée
  joueurs: [
    { nom: "Sylvie", titre: "la brodeuse des Beaux-Arts au chapeau de paille",
      cam: { voit: "un fil à broder rouge et un chapeau de paille", objets: [["🧵", "main"], ["👒", "tete"]] },
      trace: "Un brin de paille et un petit fil à broder rouge traînaient devant le four…",
      secret: "Tu as brodé les initiales de toute la famille sur les serviettes… et tu t'es trompée sur une. Personne ne doit le remarquer !" },
    { nom: "Gilles", titre: "le pilote à la moustache légendaire",
      cam: { voit: "une moustache reconnaissable entre mille et un trousseau de clés de voiture", objets: [["MOUSTACHE", "visage"], ["🔑", "main"]] },
      trace: "Un poil de moustache a été retrouvé… dans la sauce de la dinde !",
      secret: "Ce matin, tu as raté la taille de ta moustache : elle est un poil plus courte à gauche. Personne ne doit le remarquer !" },
    { nom: "Anouk", titre: "l'ado kawaii, jamais sans un livre",
      cam: { voit: "un bandeau kawaii et un livre dans les mains", objets: [["🎀", "tete"], ["📖", "main"]] },
      trace: "Un marque-page kawaii a été retrouvé sur le plan de travail de la cuisine…",
      secret: "Tu as lu la dernière page de ton livre avant de le commencer. Personne ne doit savoir que tu connais la fin !" },
    { nom: "Pablo", titre: "le dresseur de Pokémon, supporter n°1 des Bleus",
      cam: { voit: "un ballon de foot et un maillot de l'équipe de France", objets: [["TSHIRT_FRANCE", "torse"], ["⚽", "main"]] },
      trace: "Quelqu'un a crié « Allez les Bleus ! » tout près de la cuisine…",
      secret: "Tu as échangé ta meilleure carte contre… un bonbon. Tu le regrettes amèrement." },
    { nom: "Esther", titre: "la paysagiste cinéphile, grande fan de Pialat",
      cam: { voit: "des bottes en plastique et un t-shirt « À nos amours »", objets: [["TSHIRT_AMOURS", "torse"], ["BOTTES", "pieds"]] },
      trace: "Des traces de terre de jardin ont été retrouvées devant le four…",
      secret: "Tu as taillé le rosier du jardin sans demander la permission à personne." },
    { nom: "Charles", titre: "le documentariste au cœur mexicain",
      cam: { voit: "un grand chapeau mexicain et une caméra à la main", objets: [["SOMBRERO", "tete"], ["🎥", "main"]] },
      trace: "Quelqu'un a entendu chuchoter « Moteur… Action ! » tout près de la cuisine…",
      secret: "Tu filmes la soirée en cachette pour ton prochain documentaire. Personne ne doit repérer ta caméra !" },
    { nom: "Laure", titre: "la comptable qui chante comme Céline Dion",
      cam: { voit: "un micro de chanteuse et un t-shirt Céline Dion", objets: [["TSHIRT_CELINE", "torse"], ["🎤", "main"]] },
      trace: "Quelqu'un fredonnait « My Heart Will Go On » près de la cuisine à 19 h…",
      secret: "D'après tes comptes, c'est toi qui as mangé la moitié des chocolats du sapin." },
    { nom: "Lia", titre: "la reine du volley, Marseillaise pur jus",
      cam: { voit: "un ballon de volley et un t-shirt « C'est Marseille BB ! »", objets: [["TSHIRT_MARSEILLE", "torse"], ["🏐", "main"]] },
      trace: "Quelqu'un s'est exclamé « Peuchère ! » près de la cuisine, avec un accent qui chante…",
      secret: "En vrai, tu préfères la bouillabaisse à la dinde… mais ça, jamais tu ne l'avoueras." },
    { nom: "Benoit", titre: "le geek du Bois Rouelle, casque VR vissé sur la tête",
      cam: { voit: "un casque de réalité virtuelle et un ordinateur dans les mains", objets: [["CASQUEVR", "visage"], ["💻", "main"]] },
      trace: "On a retrouvé une manette de jeu vidéo abandonnée sur le plan de travail de la cuisine…",
      secret: "Tu as changé le mot de passe du wifi en « DINDE2026 » sans prévenir personne." },
  ],
};
