# GTA Plessis

Jeu 3D en monde ouvert dans Le Plessis-Bouchard (95), reconstruit avec des données et des photos réelles ouvertes.

**Jouer : https://am3su.github.io/gta-plessis/** (ordinateur, iPhone, Android)

## Commandes

| Action | Clavier | Téléphone |
|---|---|---|
| Bouger, conduire | Z Q S D ou flèches | rond à gauche, pédales Gaz et Frein |
| Regarder | souris | glisser le doigt |
| Entrer, monter, accepter | E | bandeau jaune |
| Courir, sauter, déraper | Maj, Espace | boutons |
| Carte, missions | C, M | boutons en haut |
| Heure, klaxon | N, H | boutons en haut |
| Remettre la voiture sur la route | R | Replacer |

## Comment la ville est faite

- Bâtiments : emprises et hauteurs IGN BD TOPO, pentes de toit LiDAR HD, couleur des toits tirée de la photo aérienne. Les façades sont redessinées (fenêtres, volets, portes, balcons) selon le type et la taille du bâtiment : ce ne sont pas les façades exactes.
- Rues, trottoirs, passages piétons, feux, stops, arrêts de bus et lampadaires : IGN et OpenStreetMap.
- 18 000 arbres et les haies : position et taille LiDAR HD. Clôtures : limites de parcelles du cadastre côté rue, style inventé.
- Sol : herbe ou revêtement d'après la BD ORTHO, matières photographiées (Poly Haven).
- Église Saint-Nicolas : clocher modélisé d'après photo.
- Vues 360° (points verts) : vraies photos Panoramax.
- Boutiques : vrais noms et adresses OpenStreetMap ; intérieurs modelés en 3D selon le type de commerce, avec du mobilier photoscanné. Ce ne sont pas les vrais intérieurs.
- Physique : pesanteur, suspension, objets renversables, collisions avec tout le décor.
- Oiseaux, cyclistes, passants, avions, cloches et ambiance sonore sont générés par le jeu.

## Couleurs des façades

La teinte des murs et la couleur des volets de 1 336 bâtiments ont été mesurées sur les panoramas ouverts de la commune (Panoramax, producteur « sig cavp »). Les autres bâtiments reprennent les teintes de leurs voisins. L'église Saint-Nicolas, l'hôtel de ville, leur place, la Chaussée Jules-César et une vingtaine d'immeubles sont modelés d'après ces mêmes photos (étages, travées, balcons, matériaux, toits). La couleur des trottoirs y a aussi été relevée quand elle était visible. Ailleurs, la position exacte des fenêtres, des balcons et des portes reste inventée, dans le style des immeubles voisins.

## Voitures

16 modèles de voitures et 8 deux-roues (`deux.js`) vendus en France en 2026, avec puissance, 0 à 100 km/h, vitesse maxi et masse relevés dans des fiches techniques publiques, quelques masses et dimensions étant approchées. Les carrosseries sont génériques : ce ne sont pas les modèles officiels. La tôle se déforme selon la vitesse, le point de choc, la masse et le type de voiture.

## Fichiers

- `index.html`, `moteur/<version>/` : le jeu (three.js, sans étape de compilation)
- `monde.js` sol et rues, `facades.js` et `bati.js` bâtiments, `nature.js` arbres et mobilier, `vie.js` oiseaux et sons, `gens.js` personnages, `voitures.js`, `interieur.js` boutiques, `carte.js` plan
- `ville.json` : la ville ; `img/sol.webp` : nature des sols ; `gens/` personnages ; `int/` pièces vues de la vitrine ; `mat/` matières ; `obj/` meubles et arbres ; `img/p*` panoramas ; `img/l*` photos des lieux

Pour lancer en local : `python3 -m http.server` puis http://localhost:8000

## Crédits

- IGN : BD TOPO, BD ORTHO, LiDAR HD, Parcellaire Express. Licence Ouverte Etalab 2.0.
- Panoramas de rue : Panoramax, producteur « sig cavp ». Licence Ouverte Etalab 2.0.
- © les contributeurs d'OpenStreetMap, ODbL.
- Photos de la mairie, de l'église Saint-Nicolas, du centre culturel et du parc Yves Carric : Chabe01, Wikimedia Commons, CC BY-SA 4.0 (recadrées).
- Matières, meubles et objets photoscannés : [Poly Haven](https://polyhaven.com), CC0, en partie via le paquet npm `fitout-assets`.
- Arbres : générateur [ez-tree](https://github.com/dgreenheck/ez-tree) de Daniel Greenheck, licence MIT. Tilleuls, thuyas, écorce et rameaux : [Amazon Lumberyard Bistro](https://developer.nvidia.com/orca/amazon-lumberyard-bistro) (ORCA), licence CC-BY 4.0, géométrie allégée et teintes modifiées.
- Voitures, bus, motos et vélos : modèles du simulateur [CARLA](https://carla.org), licence CC-BY 4.0, repris par le dépôt UB-MR (ub-cavas), allégés, repeints et retexturés. Les marques et logos visibles appartiennent à leurs propriétaires ; ce jeu n'est ni affilié ni approuvé par eux.
- Tracés, arrêts et numéros des lignes de bus 1413, 1424 et 1428 : [Île-de-France Mobilités](https://data.iledefrance-mobilites.fr), Open Database License (ODbL).
- Visages affinés avec [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) (BSD-3) à partir des textures d'origine.
- Mouvements des personnages : captures de l'université Carnegie Mellon. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Conversion BVH : B. Hahne.
- three.js, licence MIT.

Projet amateur, sans lien avec Rockstar Games, Take-Two, les constructeurs, les commerces cités ni la commune. Intérieurs, prix, personnages et missions sont inventés.

## Personnages

Soixante habitants, commerçants, policiers et enfants, plus le joueur : modèles de la bibliothèque [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (licence MIT, copyright Microsoft 2020, texte dans `gens/ROCKETBOX-LICENSE.txt`), allégés, recalés sur un squelette simple et retouchés pour certaines tenues. Ce sont des personnages de synthèse, aucun habitant réel n'est représenté. Cent quarante-sept mouvements capturés viennent de la même bibliothèque, les chutes et le coup de poing de Carnegie Mellon.

## Ce qu'on peut faire (`scene.js`)

Bousculer, se battre, faire tomber et ramasser de l'argent, saluer, parler, s'asseoir, acheter puis manger ou boire en marchant, ramasser un déchet et le jeter, se soulager contre un arbre, prendre le bus, prendre un vélo, un scooter ou une moto à son conducteur.
