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
   À chaque tour : de nouvelles **rumeurs** arrivent (certaines sont fausses !) et l'image de la **caméra** devient plus nette.
4. **Les pièces à conviction** : 3 codes sont cachés dans la maison. Chaque code tapé dans l'appli donne un indice,
   visible seulement par celui qui l'a trouvé.
5. **Au dessert** : chacun accuse dans « Accuser » : **qui**, **où** (la cachette) et **avec quoi** (le moyen de transport), façon « C'est Gilles, au grenier, avec la brouette ! ». Puis tout le monde lance **« La grande révélation »** en même temps 🎬.

### Les règles à annoncer
- Les innocents disent la vérité sur leur alibi… **sauf pour protéger leur petit secret**.
- Le voleur a le droit de mentir.
- 🤫 **Conseil pour les codes cachés** : quand tu en trouves un, **regarde-le discrètement**, ne montre à personne où il est,
  remets-le bien en place, et tape-le à l'abri des regards. Les autres doivent le trouver eux-mêmes !

### Comment on peut trouver le voleur
- Le voleur prétend avoir été avec la personne qui, en réalité, était **toute seule**. Les alibis ne collent pas !
- Un **faux suspect** (innocent) ment aussi, pour cacher qu'il était au garde-manger en train de manger du foie gras.
- **Bébé Line** est la suspecte du début (« de la sauce plein les joues »… c'était de la compote 😄).
- La **caméra** montre au 3ᵉ tour un objet que le voleur avait sur lui.
- **Avec quoi ?** Au 2ᵉ tour, une rumeur donne la trace laissée (des roues, un chargement sur le dos, quelque chose traîné) : il reste 2 possibilités. La pièce à conviction n°1 contient la preuve qui tranche.
- Les 3 codes : la direction de la cachette + la preuve du moyen de transport, 4 innocents blanchis, et le secret du faux suspect.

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

- `codes` : les 3 mots-codes cachés dans la maison (+ une note pour toi : où ils sont).
- `lieux` : où chacun se trouvait à 19 h.
- `cachettes` : les cachettes possibles de la dinde (jamais dans un des `lieux` !).
- `joueurs` : pour chacun, sa présentation, ce que la caméra voit s'il est le voleur, la rumeur qui le trahit, son petit secret.
- `missions` : les missions secrètes des innocents.
- `moyens` : avec quoi la dinde a été transportée (par paires qui laissent la même trace).
- `bebe`, `escapade` : la fausse suspecte et ce que fait le faux suspect.

Après une modification, il suffit de redéposer le fichier modifié sur GitHub.
