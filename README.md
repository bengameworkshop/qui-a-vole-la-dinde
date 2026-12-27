# 🦃 Qui a volé la dinde du Bois Rouelle ?

Une enquête de Noël en famille, sur téléphone (iPhone et Android), sans serveur.
Un après-midi de fêtes, la dinde aux marrons a disparu de la cuisine… Le voleur est parmi vous !

---

## 1. Mise en ligne (nouveau dépôt GitHub)

1. Sur github.com : **+** → **New repository** → nom : `qui-a-vole-la-dinde` → **Public** → **Create repository**.
2. **uploading an existing file** → glisse **tout le contenu** du dossier (`index.html`, `app.js`, `config.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `README.md`, dossiers `bg` et `icons`) → **Commit changes**.
3. **Settings** → **Pages** → Branch `main` / `(root)` → **Save**. Attendre 1 à 2 minutes.
4. L'adresse du jeu : **https://bengameworkshop.github.io/qui-a-vole-la-dinde/**

---

## 2. Comment se joue une partie (le fil rouge de la soirée : apéro, plat, dessert)

**Le but :** pour gagner, trouver **qui** a volé la dinde, **pourquoi** (son mobile) et **où** elle est cachée (une vraie fausse dinde est cachée dans la maison !). Celui qui trouve les trois est **🏆 Grand détective**.

1. **Au début** : chacun ouvre le lien, touche son prénom, puis tape le **code de partie** annoncé par l'organisateur
   (n'importe quel mot, par exemple `RACLETTE`, mais pas `MARRON` qui est bloqué). Tout le monde doit taper **exactement le même**.
   C'est ce code qui tire au sort le voleur, les alibis, les rumeurs… Même l'organisateur ne sait pas qui est coupable !
2. **Intro** : la découverte du vol, puis chacun lit sa **fiche secrète**, en gardant le doigt appuyé, à l'abri des regards 🤫.
3. **3 étapes : 🥂 l'apéro, 🍽️ le plat, 🍰 le dessert.** La soirée reste normale, l'enquête tourne en fond : on enquête à table ou en s'éclipsant discrètement. C'est **l'organisateur (Benoit)** qui fait passer les étapes :
   - il appuie sur « Passer au tour suivant » sur son téléphone, et l'appli lui montre un **mot magique** ;
   - il l'**annonce à voix haute** ;
   - chacun appuie sur « Passer au tour suivant » et tape ce mot.
     Personne ne peut sauter un tour en douce.
   À chaque tour : de nouvelles **rumeurs** (certaines sont fausses !), et la **caméra** s'améliore : floue, puis pixelisée,
   et au tour 3, il faut **régler le signal** (3 boutons) pour obtenir l'image nette.
4. **Les pièces à conviction** : 3 codes sont cachés dans la maison. À chaque étape, chaque joueur reçoit **un témoignage** (la voisine, le livreur de bûches, un mot anonyme…) qui mène à une cachette,
   pas forcément la même que ses voisins : les joueurs sont répartis en 3 équipes (tirées au sort) qui tournent sur les 3 cachettes.
   Pas plus de 3 personnes au même endroit en même temps, et au tour 3 chacun a reçu les 3 énigmes. Chaque code donne un indice, visible seulement par celui qui l'a trouvé.
   **Celui qui trouve les 3 débloque un bonus décisif** : il ne reste que 2 suspects.
5. **La dinde** : celui qui la trouve tape le mot écrit sur son étiquette (`GLOUGLOU`) dans « Pièces à conviction » pour le prouver,
   puis **la remet exactement en place** sans rien dire.
6. **À la fin du repas** : chacun accuse dans « Accuser ». Puis, à tour de rôle, chacun annonce **à voix haute** qui il accuse **et pourquoi** (le mobile) :
   Benoit note les votes dans son **Tableau de bord** (onglet 🗳️ Votes, en cochant 🧩 bon mobile et 🦃 dinde retrouvée).
7. Tout le monde lance **« La grande révélation »** en même temps 🎬, puis Benoit affiche **le podium** :
   le dépouillement, le voleur (il **gagne si la majorité se trompe**), les grands détectives (qui + pourquoi + la dinde),
   les fins limiers, et le plus soupçonné à tort.

### Les nouveautés de l'appli
- **❓ Règles** : 4 pages expliquées après l'intro, à revoir à tout moment depuis le menu.
- **📓 Mon calepin** : chacun marque chaque suspect (suspect, innocent) et prend des notes.
- **Quoi de neuf ?** : au plat et au dessert, une fenêtre résume ce qui a changé.
- **Aa** (en haut à droite) : texte plus gros.
- **🎩 Tableau de bord** (Benoit seulement) : quoi annoncer à chaque étape (avec le mot magique), liste des cachettes à cocher, votes et podium.
- **🎧 L'écoute** : à chaque étape, chacun choisit en secret un joueur à espionner et découvre une de ses rumeurs. Au plat et au dessert, celui qui espionne le voleur tombe sur une fausse rumeur.
- **✉️ Le corbeau** : à chaque étape, Benoit lit une lettre à voix haute (Tableau de bord, onglet ✉️). Trois phrases, un seul mensonge, dévoilé à la révélation. Chacun peut relire les lettres depuis son calepin. Les phrases sont dans `config.js` (`corbeau`).

### Ce qu'il faut préparer
| Quoi | Où | Écrit dessus | Énigme dans l'appli |
|---|---|---|---|
| 🦃 La fausse dinde | dans le **sèche-linge** | `GLOUGLOU` | (aucune : les rumeurs, vraies et fausses, et la pièce n°1 orientent) |
| Pièce n°1 | toilettes, dans la boîte à papier toilette | `FLOCON17` | « …la plus petite pièce de la maison. Fouille la réserve de rouleaux 🧻 » |
| Pièce n°2 | dans le grainier, à droite, tiroir « Laitue batavia blonde » | `LUTIN42` | « Le vieux meuble aux mille petits tiroirs… Côté droit, un tiroir au nom de salade… une blonde ! 🥬 » |
| Pièce n°3 | dans la pirogue, sous la bouteille de pommeau de Normandie | `SAPIN08` | « …l'embarcation qui ne navigue jamais… une bouteille normande… ni cidre, ni calva ! 🛶🍎 » |

Les codes sont volontairement impossibles à deviner : il faut vraiment trouver le papier.

### L'organisateur (Benoit)
Il a caché la dinde et les codes : **il n'a pas accès aux pièces à conviction ni au code de la dinde** dans l'appli.
Il joue quand même (il peut être le voleur !) et cherche seulement **qui** est coupable, en soutirant les infos aux autres.

### Les règles à annoncer
- Les innocents disent la vérité sur leur alibi.
- Le voleur a le droit de mentir.
- 🤫 Quand tu trouves un code ou la dinde : **regarde discrètement**, ne montre à personne où c'est, remets tout en place,
  et tape le code à l'abri des regards.

### Comment on démasque le voleur
- **Les alibis** : le voleur prétend avoir été avec quelqu'un qui, en réalité, était **seul**. Un **faux suspect** ment aussi
  (il dévorait du foie gras au garde-manger).
- **Les rumeurs** : au tour 2, la **vraie trace** du voleur circule… mais une **fausse piste** aussi. Au tour 3, un de ses signes distinctifs.
- **La caméra** (tour 3, signal réglé) : les deux signes distinctifs du voleur. Chaque indice correspond à **une seule personne**.
- **Les pièces à conviction** : n°1 → la dinde est au rez-de-chaussée ; n°2 → 4 innocents ; n°3 → le faux suspect blanchi ; les 3 → 2 suspects.
- **Bébé Line** apparaît dans une rumeur pour rire, mais elle ne fait pas partie des suspects.

### La boîte à outils du voleur 🎭
Sur sa fiche : un **alibi de secours**, des **fausses rumeurs** dans son écran « Rumeurs » (identiques aux vraies, qui accusent
le faux suspect), une **caméra truquable** (appui long d'1 s sur l'image) et des conseils pour éloigner les autres de la dinde.

## 3. Tester (mode test)

👉 **https://bengameworkshop.github.io/qui-a-vole-la-dinde/?reset&test**

En mode test, le menu de l'enquête affiche un **🧪 Panneau de test** qui montre :
- le voleur, le faux suspect, la personne seule, la fausse piste, les innocents blanchis, les codes cachés, les mots magiques ;
- des boutons pour **voir la partie avec la fiche de n'importe qui** et **sauter au tour 1, 2 ou 3** ;
- « Nouvelle partie » pour essayer un autre code (et donc un autre voleur).

Liens pratiques :
| Lien | Effet |
|---|---|
| `…/?reset&test` | Repart de zéro en mode test |
| `…/?test&joueur=Gilles&partie=MARRON` | Directement dans la partie MARRON, en tant que Gilles |
| `…/?test&tour=3` | Saute au tour 3 (accusation et révélation) |
| `…/?test&joueur=Benoit` | Voir l'appli comme l'organisateur (mots magiques) |
| `…/?reset&test=0` | Remet le téléphone comme neuf, sans mode test |

⚠️ Avant la vraie partie, sur ton téléphone : `…/?reset&test=0`, et **choisissez un code de partie que personne n'a testé**
(sinon le testeur connaît déjà le voleur 😉).

---

## 4. Personnaliser (`config.js`)

- `codes` : les 3 codes cachés (mot, énigme, et une note pour toi : où ils sont). Le champ `tour` ne sert plus : l'appli distribue les énigmes elle-même.
- `dinde` : où est la dinde et le mot écrit sur son étiquette.
- `rumeursCachette` : les rumeurs vraies et fausses sur la cachette de la dinde.
- `organisateur` : celui qui cache tout et fait passer les tours.
- `lieux` : où chacun se trouvait au moment du vol.
- `joueurs` : présentation, ce que la caméra voit si c'est le voleur, la rumeur qui le trahit, et son **mobile** (sa raison de vouloir la dinde : tout le monde en a un, seul celui du voleur est le vrai). Les mobiles sont rangés en 3 familles (`famillesMobile`) : au plat, une rumeur vraie dit la famille du mobile du voleur.
- `absents` : les joueurs qui ne viennent pas cette année (Charles), gardés de côté. Pour en remettre un, déplace son bloc dans `joueurs`.
- `bebe`, `escapade` : la fausse suspecte pour rire et ce que fait le faux suspect.

Après une modification, il suffit de redéposer le fichier modifié sur GitHub.
