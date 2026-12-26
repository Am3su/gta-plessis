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
| Photos réelles, heure, klaxon | V, N, H | boutons en haut |
| Remettre la voiture sur la route | R | Replacer |

## Comment la ville est faite

- Bâtiments : IGN BD TOPO ; hauteurs, pentes de toit, arbres et haies : LiDAR HD ; sol et toits : BD ORTHO 20 cm.
- Clôtures : limites de parcelles du cadastre côté rue.
- Façades, clôtures et portails : 4 578 vues redressées depuis les photos de rue 360° Panoramax, recalées sur le LiDAR. Les murs jamais photographiés portent la façade d'un bâtiment voisin de même gabarit.
- « Photos réelles » : 3 676 photos 360° projetées en direct sur la 3D depuis leur point de prise de vue. Elles sont chargées depuis panoramax.ign.fr pendant le jeu : une connexion est nécessaire.
- Noms des commerces et passages piétons : OpenStreetMap.

## Voitures

16 modèles vendus en France en 2026, avec puissance, 0 à 100 km/h, vitesse maxi et masse relevés dans des fiches techniques publiques, quelques masses et dimensions étant approchées. Les carrosseries sont génériques : ce ne sont pas les modèles officiels. La tôle se déforme selon la vitesse, le point de choc, la masse et le type de voiture.

## Fichiers

- `index.html`, `js/` : le jeu (three.js, sans étape de compilation)
- `ville.json` : la ville ; `vues.json` : position des photos 360°
- `img/f*`, `m*`, `b*` : planches de façades (haute, moyenne, basse définition) ; `o*` : photo aérienne ; `p*` : panoramas ; `l*` : photos des lieux

Pour lancer en local : `python3 -m http.server` puis http://localhost:8000

## Crédits

- IGN : BD TOPO, BD ORTHO, LiDAR HD, Parcellaire Express. Licence Ouverte Etalab 2.0.
- Photos de rue : Panoramax, producteur « sig cavp ». Licence Ouverte Etalab 2.0.
- © les contributeurs d'OpenStreetMap, ODbL.
- Photos de la mairie, de l'église Saint-Nicolas, du centre culturel et du parc Yves Carric : Chabe01, Wikimedia Commons, CC BY-SA 4.0 (recadrées).
- three.js, licence MIT.

Projet amateur, sans lien avec Rockstar Games, Take-Two, les constructeurs, les commerces cités ni la commune. Intérieurs, prix, personnages et missions sont inventés.

## Personnages

Habitants et joueur : maillages, peaux, vêtements et coiffures de la [communauté MakeHuman](http://www.makehumancommunity.org/) (CC0), allégés pour le web et animés par le jeu (`js/gens.js`). Aucune personne réelle n'est représentée.
