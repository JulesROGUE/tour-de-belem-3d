![Tour de Belém 3D](docs/banner.png)

<p align="center">
  <a href="https://github.com/JulesROGUE/tour-de-belem-3d/releases/latest"><img alt="Version" src="https://img.shields.io/github/v/release/JulesROGUE/tour-de-belem-3d?label=version&color=6750A4"></a>
  <img alt="Windows · Linux" src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-app%20de%20bureau-4f378b">
  <img alt="Three.js + Electron" src="https://img.shields.io/badge/Three.js%20%2B%20Electron-r187%20%C2%B7%2045-222222">
  <img alt="Licence MIT" src="https://img.shields.io/badge/licence-MIT-2e7d32">
</p>

<p align="center"><strong>La tour de Belém (Lisbonne, 1514-1520) reconstruite en 3D, uniquement avec du code.</strong></p>

<p align="center"><a href="https://github.com/JulesROGUE/tour-de-belem-3d/releases/latest"><strong>⬇️ Télécharger (Windows / Linux)</strong></a></p>

## L'idée

Le défi : reproduire la tour de Belém, joyau manuélin de Francisco de Arruda au bord du Tage, **sans aucun modèle 3D ni texture téléchargés**. Tout est construit en JavaScript avec les géométries de Three.js : boîtes, extrusions de formes, tours (`LatheGeometry`), tores, instances… Les textures (appareil de calcaire lioz, torsades, balustrade ajourée, rides de l'eau) sont dessinées dans des `canvas`.

Le modèle a été réalisé avec l'aide de l'IA, en le calant sur des **images de référence réelles** (photos et plan de Wikimedia Commons) : hauteur de chaque niveau mesurée sur les photos, nombre d'arcs, de merlons, de guérites et de canonnières comptés, puis chaque capture comparée à la photo prise sous un angle proche. C'est une **reproduction stylisée**, pas un relevé d'architecte.

## Aperçu

<p>
  <img src="docs/screenshots/facade.png" alt="Face sud depuis le Tage : loggia à sept arcs et proue du bastion" width="49%">
  <img src="docs/screenshots/nuit.png" alt="La tour illuminée de nuit, fenêtres éclairées et lune" width="49%">
</p>
<p>
  <img src="docs/screenshots/plage.png" alt="Faces est et nord depuis la plage, avec la passerelle" width="49%">
  <img src="docs/screenshots/aerien.png" alt="Vue aérienne : plan hexagonal du bastion et claustrim" width="49%">
</p>
<p>
  <img src="docs/screenshots/detail.png" alt="Gros plan : loggia, blason, sphères armillaires et guérites" width="49%">
</p>

## Références visuelles

Ces images de Wikimedia Commons ont servi uniquement à mesurer et à comparer. **Elles ne sont pas redistribuées** : ni dans l'application, ni dans ce dépôt, ni dans la bannière.

| Image (Wikimedia Commons) | Ce qu'on en a tiré |
|---|---|
| [Arquitectura y planta de la Torre de Belém.png](https://commons.wikimedia.org/wiki/File:Arquitectura_y_planta_de_la_Torre_de_Bel%C3%A9m.png) | Plan du bastion (largeur ≈ 2 × la tour), position des 6 guérites du bastion, des canonnières, du claustrim et de la statue ; tour qui dépasse au nord |
| [Torre de belem vista do tejo.jpg](https://commons.wikimedia.org/wiki/File:Torre_de_belem_vista_do_tejo.jpg) | Face sud : rapport hauteur/largeur ≈ 2,2, hauteur de la loggia, des baies, du blason, des mâchicoulis et de la tour haute ; point de vue « Tage » |
| [Torre Belém April 2009-4a.jpg](https://commons.wikimedia.org/wiki/File:Torre_Bel%C3%A9m_April_2009-4a.jpg) | Faces est et nord : balcons fermés, guérites des angles nord, palier et passerelle, 5 canonnières du flanc est ; point de vue « Plage » |
| [Torre de Belem 20050728.jpg](https://commons.wikimedia.org/wiki/File:Torre_de_Belem_20050728.jpg) | Faces ouest et nord : longueur du bastion par rapport à la tour, baies géminées, tour haute en retrait |
| [Torre Belem (Lisboa).jpg](https://commons.wikimedia.org/wiki/File:Torre_Belem_(Lisboa).jpg) | Hauteur des guérites des angles nord (8,7 à 14 m) et du parapet du bastion |
| [Torre de Belem -Belem Tower- (Detail) (47286446831).jpg](https://commons.wikimedia.org/wiki/File:Torre_de_Belem_-Belem_Tower-_(Detail)_(47286446831).jpg) | Guérites : cul-de-lampe, cordons en torsade, frise de dents, dôme à côtes, fleuron à boules ; merlons-écus à croix |
| [Belem Tower - detail P1000101.JPG](https://commons.wikimedia.org/wiki/File:Belem_Tower_-_detail_P1000101.JPG) | Sphère armillaire sculptée sur sa console |
| [Torre de Belém - Lisboa Portugal.jpg](https://commons.wikimedia.org/wiki/File:Torre_de_Bel%C3%A9m_-_Lisboa_Portugal.jpg) | Ambiance de nuit : lumière chaude sur la pierre, fenêtres éclairées |

## Ce qui est modélisé

1 unité = 1 mètre. Toutes les cotes sont dans [`src/model/dimensions.js`](src/model/dimensions.js), avec leurs sources.

| Élément | Construction | Dimensions retenues |
|---|---|---|
| Donjon | boîtes fusionnées (`mergeGeometries`), texture d'appareil projetée en coordonnées monde | 12,5 × 12,5 m, consoles à 21 m, terrasse à 22,3 m |
| Tour haute | boîte en retrait, parapet, 28 petits merlons à chapeau pyramidal | 10,6 m de côté, créneaux à 29,75 m (≈ 30 m) |
| Mâchicoulis et merlons-écus | 84 consoles à 3 ressauts, écus et croix de l'ordre du Christ extrudés (`Shape`) | 9 merlons au nord et au sud, 7 à l'est et à l'ouest |
| Loggia sud | bandeau découpé en 7 arcs, colonnettes, 12 consoles, balustrade quadrilobée (`alphaMap` dessinée) | 11,6 m de large, plancher à 13,5 m, arcs à 16,25 m |
| Baies, blason, sphères armillaires | arcs extrudés et encadrés, écu couronné, tores croisés | baies de 1,1 × 2 m à 18,3 m |
| Balcons fermés (est, ouest, nord) | façade à baies jumelles, consoles, pendentif, chapeau pyramidal | plancher à 12,4 m, 2,4 m de large |
| 12 guérites | une seule géométrie (`LatheGeometry`, cylindre, dôme déformé en 12 côtes, fleuron) en `InstancedMesh` | rayon 1,4 m (bastion), 1,25 m (angles nord), 1 m (tour haute) |
| Bastion | prisme extrudé depuis le plan hexagonal, percé du claustrim, parapet à merlons-écus, cordon en torsade | 25 m de large, 36 m du nez de la tour à la proue, terrasse à 7 m |
| Canonnières | 16 ouvertures encadrées (5 par flanc, 2 par pan coupé, 2 à la proue) | 1 × 1 m, appui à 2,8 m |
| Claustrim et Vierge | margelle à pinacles, statue en `LatheGeometry` dans sa niche | puits de 5,2 × 9 m |
| Contexte | Tage (rides dessinées), enrochement instancié, plage, quai, promenade, palmiers, arbres, passerelle, immeubles à toits de tuiles, collines | ciel en dégradé (shader), brouillard léger |

La scène compte une trentaine d'appels de dessin. Elle est rendue **à la demande** : une image au chargement, puis seulement quand la caméra bouge, pendant les transitions de 1,2 s et pendant la visite guidée. Aucune boucle d'animation ne tourne en permanence.

## Commandes

| Action | Souris / clavier |
|---|---|
| Tourner autour de la tour | glisser avec le bouton gauche |
| Zoomer | molette |
| Déplacer | glisser avec le bouton droit |
| Points de vue | boutons **Tage**, **Plage**, **Aérien**, **Loggia** ou touches **1** à **4** |
| Jour / nuit | bouton **Jour/Nuit** ou touche **N** |
| Visite (rotation lente) | bouton **Visite** ou touche **V** |

## Installation

Téléchargez la dernière version sur la page [Releases](https://github.com/JulesROGUE/tour-de-belem-3d/releases/latest).

- **Windows** : l'exécutable portable `…-portable.exe`. Aucune installation : double-cliquez pour lancer. L'exécutable n'est pas signé : si Windows SmartScreen affiche un avertissement, cliquez sur « Informations complémentaires » puis « Exécuter quand même ».
- **Linux** : l'`AppImage` (rendez-la exécutable avec `chmod +x`, puis lancez-la) ou le paquet `.deb` (`sudo apt install ./fichier.deb`).

## Développement

```bash
npm install      # dépendances
npm start        # build Vite + lancement dans Electron
npm run dist     # exécutable portable Windows, AppImage et .deb
```

| Brique | Version |
|---|---|
| [Three.js](https://threejs.org/) | 0.187.0 |
| Electron | 45.2.1 |
| Vite | 8.3.5 |
| React (surcouche) | 19.3.1 |
| electron-builder | 26.18.1 |

Organisation du code :

```
src/
  App.jsx            monte la scène et la surcouche
  viewpoints.js      points de vue (#facade, #plage, #aerien, #detail)
  scene/             moteur, rendu, ciel, lumières, sol et contexte
  model/             dimensions, donjon, bastion, guérites, matériaux, textures
  ui/                carte d'information et barre de commandes
```

Les builds Windows et Linux sont produits par GitHub Actions à chaque tag `v*`.

## Sources

- [Torre de Belém — Wikipédia (pt)](https://pt.wikipedia.org/wiki/Torre_de_Bel%C3%A9m) : ≈ 30 m de haut, bastion hexagonal irrégulier d'environ 40 m, 16 canonnières, niveaux (salle du Gouverneur, salle des Rois, salle des Audiences, chapelle, terrasse), Francisco de Arruda, 1514-1520, UNESCO 1983.
- [Belem Tower — Wikipedia (en)](https://en.wikipedia.org/wiki/Bel%C3%A9m_Tower) : environ 12 m de large et 30 m de haut, loggia de sept arcs, calcaire lioz, guérites, croix de l'ordre du Christ.
- [Torre de Belém — Trienal de Arquitectura de Lisboa (Open House Lisboa)](https://www.trienaldelisboa.com/ohl/en/espaco/torre-de-belem/) : 30 m, quatre étages, construction 1514-1519, loggia sud.
- [Catégorie Torre de Belém — Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Torre_de_Bel%C3%A9m) : photos et plan de référence listés plus haut.

## Licence

Code sous licence [MIT](LICENSE) © Jules ROGUE. Police Roboto sous licence SIL Open Font License (OFL), icônes Material Symbols sous licence Apache 2.0.

Ce projet est une **reproduction stylisée et non officielle**, réalisée avec l'aide de l'IA. Il n'a aucun lien avec la tour de Belém, ses gestionnaires ou l'État portugais. L'œuvre d'origine (XVIe siècle) appartient au domaine public.
