# 🦃 Qui a volé la dinde du Bois Rouelle ?

Une enquête de Noël en famille, sur téléphone (iPhone et Android), sans serveur.
Le 24 décembre à 19 h, la dinde aux marrons a disparu de la cuisine… Le voleur est parmi vous !

---

## 1. Mise en ligne (nouveau dépôt GitHub)

1. Sur github.com : **+** → **New repository** → nom : `qui-a-vole-la-dinde` → **Public** → **Create repository**.
2. **uploading an existing file** → glisse **tout le contenu** du dossier (`index.html`, `app.js`, `config.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `README.md`, dossiers `bg` et `icons`) → **Commit changes**.
3. **Settings** → **Pages** → Branch `main` / `(root)` → **Save**. Attendre 1 à 2 minutes.
4. L'adresse du jeu : **https://bengameworkshop.github.io/qui-a-vole-la-dinde/**

---

## 2. Comment se joue une partie (environ 1 h 30, pendant le repas)

1. **Au début** : chacun ouvre le lien, touche son prénom, puis **tape le code de partie** annoncé à voix haute par le meneur
   (n'importe quel mot, par exemple `MARRON`). Tout le monde doit taper **exactement le même**.
   → C'est ce code qui tire au sort le voleur, les alibis, la cachette… Même le meneur ne sait pas qui est coupable !
2. **Intro** : la découverte du vol, puis chacun lit sa **fiche secrète**, en gardant le doigt appuyé, à l'abri des regards 🤫.
3. **3 tours** : 🥂 l'apéro, 🍽️ le plat, 🍰 le dessert. Quand tout le monde est prêt, quelqu'un appuie sur
   « Passer au tour suivant » **sur chaque téléphone**.
   À chaque tour : de nouvelles **rumeurs** arrivent (certaines sont fausses !) et l'image de la **caméra** s'améliore :
   floue à l'apéro, pixelisée au plat, et au dessert il faut **régler le signal** (3 boutons, avec un indicateur de signal)
   pour obtenir l'image nette. Chacun doit la régler sur son propre téléphone.
4. **Les pièces à conviction** : 3 codes sont cachés dans la maison. Une **énigme pour trouver chaque cachette** apparaît dans l'appli
   (n°1 dès l'apéro, n°2 et n°3 à partir du plat). Chaque code tapé dans l'appli donne un indice d'enquête,
   visible seulement par celui qui l'a trouvé. **Celui qui trouve les 3 débloque un bonus décisif** : il ne reste que 2 suspects.

### Les 3 codes à cacher
| Mot à écrire sur le papier | Où le cacher | L'énigme affichée dans l'appli |
|---|---|---|
| **PLUME** | Toilettes, dans la boîte à papier toilette | « Le voleur est allé « réfléchir » au calme… dans la plus petite pièce de la maison. Fouille la réserve de rouleaux 🧻 » |
| **TORCHON** | Buanderie, au-dessus de la machine à laver | « Le linge sale se lave en famille… Là où les torchons tournent en rond, lève les yeux au-dessus de celle qui essore 🌀 » |
| **CALVA** | Dans la pirogue, sous la bouteille de calva | « Un trésor normand se cache toujours près de l'eau-de-vie de pomme… Monte à bord de l'embarcation qui ne navigue jamais, et soulève la bouteille 🛶🍎 » |
5. **Au dessert** : chacun accuse dans « Accuser » : **qui**, **où** (la cachette) et **avec quoi** (le moyen de transport), façon « C'est Gilles, au grenier, avec la brouette ! ». Puis tout le monde lance **« La grande révélation »** en même temps 🎬.

### Les règles à annoncer
- Les innocents disent la vérité sur leur alibi… **sauf pour protéger leur petit secret**.
- Le voleur a le droit de mentir.
- 🤫 **Conseil pour les codes cachés** : quand tu en trouves un, **regarde-le discrètement**, ne montre à personne où il est,
  remets-le bien en place, et tape-le à l'abri des regards. Les autres doivent le trouver eux-mêmes !

### La boîte à outils du voleur 🎭
Sur sa fiche, le voleur reçoit :
- un **alibi de secours** si la personne de son faux alibi le contredit ;
- des **fausses rumeurs** dans son écran « Rumeurs », qui accusent le faux suspect, identiques aux vraies : il peut montrer son téléphone comme « preuve » ;
- une **caméra truquable** : un appui long (1 s) sur l'image de sa caméra montre les objets du faux suspect (sans aucun bouton visible) ;
- des conseils pour bluffer avec les pièces à conviction.

### Comment on peut trouver le voleur
- Le voleur prétend avoir été avec la personne qui, en réalité, était **toute seule**. Les alibis ne collent pas !
- Un **faux suspect** (innocent) ment aussi, pour cacher qu'il était au garde-manger en train de manger du foie gras.
- **Bébé Line** apparaît dans une rumeur pour rire (« de la sauce plein les joues »… c'était de la compote 😄), mais elle ne fait pas partie des suspects.
- Au 2ᵉ tour, la **vraie trace** du voleur circule… mais une **fausse piste** (la trace d'un autre innocent) aussi ! À recouper avec les alibis.
- La **caméra**, une fois le signal réglé au dessert, montre les deux signes distinctifs du voleur.
- **Avec quoi ?** Au 2ᵉ tour, une rumeur donne la trace laissée (des roues, un chargement sur le dos, quelque chose traîné) : il reste 2 possibilités. La pièce à conviction n°1 contient la preuve qui tranche.
- Les 3 codes : la direction de la cachette + la preuve du moyen de transport, 4 innocents blanchis, le secret du faux suspect… et, avec les 3, le bonus décisif.

---

## 3. Tester (mode test)

👉 **https://bengameworkshop.github.io/qui-a-vole-la-dinde/?reset&test**

En mode test, le menu de l'enquête affiche un **🧪 Panneau de test** qui montre :
- le voleur, le faux suspect, la personne seule, la cachette, les innocents blanchis, les 3 codes cachés ;
- des boutons pour **voir la partie avec la fiche de n'importe qui** et **sauter au tour 1, 2 ou 3** ;
- « Nouvelle partie » pour essayer un autre code (et donc un autre voleur).

Liens pratiques :
| Lien | Effet |
|---|---|
| `…/?reset&test` | Repart de zéro en mode test |
| `…/?test&joueur=Gilles&partie=MARRON` | Directement dans la partie MARRON, en tant que Gilles |
| `…/?test&tour=3` | Saute au tour 3 (accusation et révélation) |
| `…/?reset&test=0` | Remet le téléphone comme neuf, sans mode test |

⚠️ Avant la vraie partie, sur ton téléphone : `…/?reset&test=0`, et **choisissez un code de partie que personne n'a testé**
(sinon le testeur connaît déjà le voleur 😉).

---

## 4. Personnaliser (`config.js`)

- `codes` : les 3 mots-codes cachés dans la maison, l'**indice** pour trouver chacun, le tour où cet indice apparaît, et une note pour toi (où ils sont).
- `lieux` : où chacun se trouvait à 19 h.
- `cachettes` : les cachettes possibles de la dinde (jamais dans un des `lieux` !).
- `joueurs` : pour chacun, sa présentation, ce que la caméra voit s'il est le voleur, la rumeur qui le trahit, son petit secret.
- `moyens` : avec quoi la dinde a été transportée (par paires qui laissent la même trace).
- `bebe`, `escapade` : la fausse suspecte et ce que fait le faux suspect.

Après une modification, il suffit de redéposer le fichier modifié sur GitHub.
