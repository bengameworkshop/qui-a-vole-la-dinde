// ============================================================
//  🦃 QUI A VOLÉ LA DINDE DU BOIS ROUELLE ? : le scénario
//  Tout ce qui est écrit ici peut être modifié librement.
// ============================================================
window.DINDE = {

  // Les 3 codes cachés dans la maison (pièces à conviction).
  // « code »   = le mot écrit sur le papier caché (volontairement impossible à deviner).
  // « tour »   = à partir de quel tour l'énigme pour le trouver apparaît (1, 2 ou 3).
  // « indice » = la phrase qui aide à trouver la cachette du code (montrée à tous dans « Pièces à conviction »).
  // « ou »     = note pour toi seulement (pièce, objet) : n'apparaît pas dans le jeu.
  codes: [
    { code: "FLOCON17", nom: "Une plume de dinde",            tour: 1,
      indice: "La voisine est formelle : pendant le vol, quelqu'un s'est enfermé très longtemps dans la plus petite pièce de la maison… et a farfouillé dans la réserve de rouleaux 🧻",
      ou: "Toilettes, dans la boîte à papier toilette" },
    { code: "LUTIN42",  nom: "Un torchon taché de sauce",     tour: 2,
      indice: "Le livreur de bûches jure avoir vu une silhouette ouvrir le vieux meuble aux mille petits tiroirs, celui où l'on rangeait jadis les graines. Côté droit, un tiroir au nom de salade… une blonde ! 🥬",
      ou: "Dans le grainier, à droite, tiroir « Laitue batavia blonde »" },
    { code: "SAPIN08",  nom: "Une étiquette collante de pommeau", tour: 2,
      indice: "Un mot anonyme glissé sous ta serviette : « J'ai vu quelqu'un rôder près de l'embarcation qui ne navigue jamais, la main sur une bouteille normande… ni cidre, ni calva ! Soulève-la donc 🛶🍎 »",
      ou: "Dans la pirogue, sous la bouteille de pommeau de Normandie" },
  ],

  // LA DINDE (une vraie fausse dinde cachée dans la maison !)
  //   code = le mot écrit sur l'étiquette accrochée à la dinde : celui qui la trouve le tape dans l'appli.
  dinde: { ou: "dans le sèche-linge", code: "GLOUGLOU" },

  // Les rumeurs sur la cachette : des vraies (vers le sèche-linge) et des fausses pistes
  rumeursCachette: {
    // une rumeur par étape (apéro, plat, dessert), de plus en plus précise : impossible de trouver la dinde dès l'apéro
    vraies: [
      "Pendant l'après-midi, quelqu'un a entendu un drôle de ronronnement de machine… sans savoir d'où ça venait.",
      "Une drôle d'odeur de lessive… et de dinde rôtie flottait dans le couloir.",
      "Juste au moment du vol, quelqu'un a entendu claquer… un hublot. 🤔",
    ],
    fausses: [
      "Au moment du vol, une porte aurait grincé quelque part dans la maison… mais laquelle ?",
      "Quelqu'un a entendu un tintement de vaisselle au moment du vol… comme si on rangeait quelque chose dans le meuble.",
      "Des pas ont été entendus à l'étage… et le lit a l'air drôlement bombé ce soir. La baignoire, peut-être ?",
    ],
  },

  // Les lettres du corbeau : une par étape, avec trois phrases dont une seule est fausse.
  // L'appli choisit la version vraie ou fausse. Une phrase par étape (apéro, plat, dessert) pour la dinde.
  corbeau: {
    dindeVrai: [
      "La dinde n'a jamais quitté la maison.",
      "Pour voir la dinde, il faut ouvrir une porte.",
      "Là où se cache la dinde, il fait souvent très chaud.",
    ],
    dindeFaux: [
      "La dinde a quitté la maison depuis longtemps.",
      "La dinde a pris l'escalier : elle se repose à l'étage.",
      "La dinde a pris un bain : elle est cachée tout près de la baignoire.",
    ],
    alibiVrai: "Un innocent vous ment sur ce qu'il faisait cet après-midi.",
    alibiFaux: "À part le voleur, tout le monde dit la vérité sur son alibi.",
    // au plat : une famille de mobiles à écarter (mêmes noms que famillesMobile)
    famillesNon: {
      star: "Le voleur n'a jamais rêvé de faire de la dinde une star.",
      menu: "Le voleur n'avait rien contre la dinde au menu.",
      garder: "Le voleur n'avait aucune envie de garder la dinde pour lui.",
    },
  },

  // L'organisateur : il a caché les codes et la dinde, il ne peut donc pas les utiliser dans l'appli.
  // C'est lui qui fait passer les tours en annonçant les « mots magiques ».
  organisateur: "Benoit",

  // Les lieux où chacun se trouvait cet après-midi, au moment où la dinde a disparu de la cuisine
  lieux: [
    "au salon, près du sapin",
    "dans la grange, sous les guirlandes",
    "sur la terrasse, à la table en fer forgé",
    "dans le pré, près du panneau « Pipi dans les champs »",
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
  //            dessins spéciaux : MOUSTACHE, SOMBRERO, BOTTES, TRUELLE, TSHIRT_GEEK, TSHIRT_FRANCE, TSHIRT_CELINE, TSHIRT_MARSEILLE, TSHIRT_AMOURS
  //   trace  : la rumeur VRAIE qui circule si c'est lui le voleur
  //   mobile / mobileRumeur : sa raison de vouloir la dinde (sur sa fiche / dans les rumeurs des autres)
  // Les mobiles sont rangés en 3 familles. Au plat, une rumeur vraie dit seulement la famille du mobile du voleur.
  famillesMobile: {
    star: "Le voleur ne voulait pas manger la dinde… il voulait en faire une star !",
    menu: "Le voleur voulait surtout que la dinde disparaisse du menu…",
    garder: "Le voleur voulait juste garder la dinde un moment pour lui…",
  },
  joueurs: [
    { nom: "Sylvie", titre: "la brodeuse des Beaux-Arts au chapeau de paille",
      mobileCourt: "La broder sur un coussin",
      famille: "garder",
      mobile: "Tu voulais broder la dinde, plume par plume, sur un grand coussin de Noël… et pour ça, il te fallait le modèle sous les yeux.",
      mobileRumeur: "Sylvie voulait broder la dinde plume par plume sur un coussin de Noël… il lui fallait le modèle sous les yeux !",
      cam: { voit: "un fil à broder rouge et un chapeau de paille", objets: [["🧵", "main"], ["👒", "tete"]] },
      trace: "Un brin de paille et un petit fil à broder rouge traînaient devant le four…" },
    { nom: "Gilles", titre: "le pilote à la moustache légendaire",
      mobileCourt: "Lui offrir un tour de voiture",
      famille: "garder",
      mobile: "Tu avais promis à la dinde un dernier tour de voiture, vitres ouvertes, avant le grand repas. Le moteur était déjà chaud…",
      mobileRumeur: "Gilles voulait offrir à la dinde un dernier tour de voiture avant le repas… le moteur était déjà chaud !",
      cam: { voit: "une moustache reconnaissable entre mille et un trousseau de clés de voiture", objets: [["MOUSTACHE", "visage"], ["🔑", "main"]] },
      trace: "Un poil de moustache a été retrouvé… dans la sauce de la dinde !" },
    { nom: "Anouk", titre: "l'ado kawaii, jamais sans un livre",
      mobileCourt: "En faire une mascotte kawaii",
      famille: "star",
      mobile: "Tu la trouvais bien trop kawaii pour être mangée : un nœud rose, une photo, et c'était la nouvelle mascotte de tes réseaux.",
      mobileRumeur: "Anouk trouvait la dinde trop kawaii pour être mangée… elle rêvait d'en faire la mascotte de ses réseaux, avec un nœud rose !",
      cam: { voit: "un bandeau kawaii et un livre dans les mains", objets: [["🎀", "tete"], ["📖", "main"]] },
      trace: "Un marque-page kawaii a été retrouvé sur le plan de travail de la cuisine…" },
    { nom: "Pablo", titre: "le dresseur de Pokémon, supporter n°1 des Bleus",
      mobileCourt: "Porter chance aux Bleus",
      famille: "menu",
      mobile: "Chaque fois que tu manges de la dinde, les Bleus perdent leur match suivant. Pas question de prendre le risque !",
      mobileRumeur: "Pablo est persuadé que chaque fois qu'il mange de la dinde, les Bleus perdent leur match suivant…",
      cam: { voit: "un ballon de foot et un maillot de l'équipe de France", objets: [["TSHIRT_FRANCE", "torse"], ["⚽", "main"]] },
      trace: "Quelqu'un a crié « Allez les Bleus ! » tout près de la cuisine…" },
    { nom: "Esther", titre: "la paysagiste cinéphile, grande fan de Pialat",
      mobileCourt: "La faire jouer dans son film",
      famille: "star",
      mobile: "Pour ton court-métrage « À nos dindes », en hommage à Pialat, il te fallait ton actrice principale.",
      mobileRumeur: "Esther cherchait une actrice principale pour son court-métrage « À nos dindes », en hommage à Pialat…",
      cam: { voit: "des bottes en plastique et un t-shirt « À nos amours »", objets: [["TSHIRT_AMOURS", "torse"], ["BOTTES", "pieds"]] },
      trace: "Des traces de terre de jardin ont été retrouvées devant le four…" },
    { nom: "Laure", titre: "la comptable qui chante comme Céline Dion",
      mobileCourt: "Cacher un écart budgétaire",
      famille: "menu",
      mobile: "La dinde a coûté bien plus cher que prévu. En bonne comptable, tu voulais faire disparaître cet « écart budgétaire » avant que quelqu'un vérifie les comptes.",
      mobileRumeur: "La dinde aurait coûté bien plus cher que prévu… et Laure, en bonne comptable, déteste les écarts budgétaires !",
      cam: { voit: "un micro de chanteuse et un t-shirt Céline Dion", objets: [["TSHIRT_CELINE", "torse"], ["🎤", "main"]] },
      trace: "Quelqu'un fredonnait « My Heart Will Go On » près de la cuisine juste avant le vol…" },
    { nom: "Lia", titre: "la reine du volley, Marseillaise pur jus",
      mobileCourt: "La remplacer par une bouillabaisse",
      famille: "menu",
      mobile: "Une vraie Marseillaise ne mange pas de dinde à Noël : ton plan, c'était de la remplacer en douce par une bouillabaisse.",
      mobileRumeur: "Lia rêvait de remplacer la dinde en douce par une bouillabaisse… une vraie Marseillaise, peuchère !",
      cam: { voit: "un ballon de volley et un t-shirt « C'est Marseille BB ! »", objets: [["TSHIRT_MARSEILLE", "torse"], ["🏐", "main"]] },
      trace: "Quelqu'un s'est exclamé « Peuchère ! » près de la cuisine, avec un accent qui chante…" },
    { nom: "Benoit", titre: "le geek du Bois Rouelle, développeur et fan de jeux vidéo",
      mobileCourt: "En faire un boss de jeu vidéo",
      famille: "star",
      mobile: "Tu voulais la scanner en 3D pour en faire le boss final de ton prochain jeu vidéo.",
      mobileRumeur: "Benoit voulait scanner la dinde en 3D pour en faire le boss final de son prochain jeu vidéo…",
      cam: { voit: "un ordinateur portable et un t-shirt geek", objets: [["TSHIRT_GEEK", "torse"], ["💻", "main"]] },
      trace: "On a retrouvé une manette de jeu vidéo abandonnée sur le plan de travail de la cuisine…" },
  ],
  // Joueurs absents cette année : gardés de côté, l'appli les ignore.
  // Pour remettre quelqu'un dans la partie, déplace simplement son bloc dans « joueurs » ci-dessus.
  absents: [
    { nom: "Charles", titre: "le documentariste au cœur mexicain",
      cam: { voit: "un grand chapeau mexicain et une caméra à la main", objets: [["SOMBRERO", "tete"], ["🎥", "main"]] },
      trace: "Quelqu'un a entendu chuchoter « Moteur… Action ! » tout près de la cuisine…" },
  ],
};
