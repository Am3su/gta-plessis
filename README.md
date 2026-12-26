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
- Sol : herbe ou revêtement d'après la BD ORTHO, matières redessinées.
- Église Saint-Nicolas : clocher modélisé d'après photo.
- Vues 360° (points verts) : vraies photos Panoramax.
- Boutiques : vrais noms et adresses OpenStreetMap ; intérieurs = photos libres d'autres commerces du même type.
- Oiseaux, cyclistes, passants, avions, cloches et ambiance sonore sont générés par le jeu.

## Voitures

16 modèles vendus en France en 2026, avec puissance, 0 à 100 km/h, vitesse maxi et masse relevés dans des fiches techniques publiques, quelques masses et dimensions étant approchées. Les carrosseries sont génériques : ce ne sont pas les modèles officiels. La tôle se déforme selon la vitesse, le point de choc, la masse et le type de voiture.

## Fichiers

- `index.html`, `js/` : le jeu (three.js, sans étape de compilation)
- `js/monde.js` sol et rues, `facades.js` et `bati.js` bâtiments, `nature.js` arbres et mobilier, `vie.js` oiseaux et sons, `gens.js` personnages, `voitures.js`, `interieur.js` boutiques, `carte.js` plan
- `ville.json` : la ville ; `img/sol.webp` : nature des sols ; `gens/` personnages ; `int/` intérieurs ; `img/p*` panoramas ; `img/l*` photos des lieux

Pour lancer en local : `python3 -m http.server` puis http://localhost:8000

## Crédits

- IGN : BD TOPO, BD ORTHO, LiDAR HD, Parcellaire Express. Licence Ouverte Etalab 2.0.
- Panoramas de rue : Panoramax, producteur « sig cavp ». Licence Ouverte Etalab 2.0.
- © les contributeurs d'OpenStreetMap, ODbL.
- Photos de la mairie, de l'église Saint-Nicolas, du centre culturel et du parc Yves Carric : Chabe01, Wikimedia Commons, CC BY-SA 4.0 (recadrées).
- three.js, licence MIT.

Projet amateur, sans lien avec Rockstar Games, Take-Two, les constructeurs, les commerces cités ni la commune. Intérieurs, prix, personnages et missions sont inventés.

## Personnages

Habitants et joueur : maillages, peaux, vêtements et coiffures de la [communauté MakeHuman](http://www.makehumancommunity.org/) (CC0), allégés pour le web et animés par le jeu (`js/gens.js`). Aucune personne réelle n'est représentée.

## Photos d'intérieurs

Recadrées, recompressées, visages et enseignes floutés quand il y en avait. Les photos CC BY-SA restent sous leur licence.

- `int/bak0.webp` : « Marcel Boulangerie, Les Échets », Benoît Prieur, CC0
- `int/pha0.webp` : « Interior of a modern pharmacy », Harrison Keely, CC BY 4.0
- `int/sup0.webp` : « Dia intérieur », Pierre Rudloff, domaine public
- `int/sup1.webp` : « Monoprix, Carcassonne », Andy Mitchell, CC BY-SA 2.0
- `int/coi0.webp` : « Le Temps d’une Coupe, Estrablin », Jlgay38, CC BY 4.0
- `int/coi1.webp` : « Le Temps d’une Coupe, Estrablin », Jlgay38, CC BY 4.0
- `int/coi2.webp` : « Owa Colors, Juan », Owa Colors, CC BY-SA 4.0
- `int/inst0.webp` : « Modern beauty salon », Shixart1985, CC BY 2.0
- `int/lav0.webp` : « Laundromat Wasknijper », Renée Kools, CC BY-SA 4.0
- `int/pos0.webp` : « Roncesvalles Canada Post outlet », Qviri, CC BY-SA 4.0
- `int/spo0.webp` : « Sports clothing store, Cala Millor », Steffen Mokosch, CC BY-SA 4.0
- `int/spo1.webp` : « Clothing store, Cala Millor », Steffen Mokosch, CC BY-SA 4.0
- `int/vel0.webp` : « Bicycles shop in Ebisu », Syced, CC0
- `int/bou0.webp` : « U Rzeźnika, Białystok », Henryk Borawski, CC BY-SA 4.0
- `int/piz0.webp` : « Cafe Deco Pizzeria », Cafedecogrouphk, CC BY-SA 4.0
- `int/piz1.webp` : « Brozinni Pizzeria », Missvain, CC0
- `int/piz2.webp` : « Brozinni Pizzeria Speedway », Missvain, CC BY 4.0
- `int/fas0.webp` : « House of Kebabs », Ser Amantio di Nicolao, CC BY-SA 4.0
- `int/mai0.webp` : « Accueil de la mairie de Saint-Cyr-sur-Menthon », Chabe01, CC BY-SA 4.0
- `int/ban0.webp` : « Bank counter, Falmouth », Mutney, CC BY-SA 4.0
- `int/comfy_cafe.webp` : « Comfy Cafe », Poly Haven, CC0
- `int/bush_restaurant.webp` : « Bush Restaurant », Poly Haven, CC0
- `int/decor_shop.webp` : « Decor Shop », Poly Haven, CC0
- `int/auto_service.webp` : « Auto Service », Poly Haven, CC0
- `int/autoshop_01.webp` : « Autoshop », Poly Haven, CC0
- `int/phone_shop.webp` : « Phone Shop », Poly Haven, CC0
