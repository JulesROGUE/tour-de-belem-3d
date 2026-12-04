// Dimensions de la tour de Belém — 1 unité = 1 mètre. Reproduction stylisée, non officielle.
//
// Références utilisées :
// - Wikipédia (pt) « Torre de Belém » : ≈ 30 m de hauteur, bastion hexagonal irrégulier d'environ 40 m,
//   16 canonnières, quatre niveaux au-dessus du bastion + terrasse, guérites cylindriques à dômes à côtes.
// - Wikipédia (en) « Belem Tower » : tour d'environ 12 m de large et 30 m de haut, loggia de sept arcs,
//   calcaire lioz, guérites (bartizans), croix de l'ordre du Christ sur les parapets.
// - Trienal de Arquitectura de Lisboa (Open House) : 30 m, quatre étages, 1514-1519/1520, Francisco de Arruda.
// - Wikimedia Commons, « Arquitectura y planta de la Torre de Belém.png » : plan (position des guérites,
//   des canonnières, du claustrim et de la statue), proportions du bastion.
// - Photos Commons (vues sud, nord-est, nord-ouest, détails) : hauteurs relatives des niveaux, mesurées en pixels.
//
// Repère : +x = est, +z = sud (vers le Tage), y = hauteur au-dessus de l'eau.

export const WATER_LEVEL = 0;

// Tour (donjon) : carrée, 12,5 m de côté (≈ 12 m selon Wikipédia, 12,4 à 13,5 m mesurés sur les photos).
export const TOWER = {
  half: 6.25,
  cz: -2.15, // centre de la tour : face nord à z = -8,4, face sud à z = 4,1
  rockTop: 0.9,
  plinthTop: 1.6,
  belt: 7.0, // cordon au niveau de la terrasse du bastion
  corbelBottom: 21.0, // table de consoles (mâchicoulis)
  terrace: 22.3, // terrasse du donjon
  parapetTop: 23.3,
  merlonTop: 24.7,
  merlonsPerFace: 9,
  upperHalf: 5.3, // tour haute en retrait (10,6 m)
  upperTop: 28.6,
  upperParapetTop: 29.0,
  upperMerlonTop: 29.75, // ≈ 30 m de hauteur
  loggia: { floor: 13.5, archTop: 16.25, top: 17.1, depth: 1.8, width: 11.6, arches: 7 },
  sideBalcony: { floor: 12.4, top: 16.0, width: 2.4, depth: 1.1 },
  upperWindowsSill: 18.3,
};

// Bastion : hexagone irrégulier (plan Commons), ≈ 25 m de large, 36 m du nez de la tour à la proue.
export const BASTION = {
  outline: [
    [-12.5, 0],
    [-12.5, 22],
    [-5.4, 27.4],
    [5.4, 27.4],
    [12.5, 22],
    [12.5, 0],
  ],
  centroid: [0, 13],
  base: 1.6,
  terrace: 7.0,
  parapetTop: 8.2,
  merlonTop: 9.5,
  wall: 0.9,
  merlonSpacing: 1.8,
  court: { halfX: 2.6, z0: 7.0, z1: 16.0 }, // claustrim : puits de lumière de la casemate
  portSill: 2.8,
  portSize: 1.0,
  statueZ: 17.4, // Vierge du Bon Retour, au sud du claustrim
};

// Guérites (garitas) : rayon du fût et hauteur du bas du fût.
export const GUARITAS = {
  bastion: { r: 1.4, y: 7.6 },
  towerNorth: { r: 1.25, y: 8.7 },
  upper: { r: 1.0, y: 28.7 },
};

// Passerelle d'accès au nord-est (plan : palier à l'est de la tour, porte dans le mur nord du bastion).
export const ENTRY = { x: 8.6, deck: 2.45, landingZ: -3.4, shoreZ: -26 };

export const FACTS = [
  { value: '≈ 30 m', label: 'de hauteur' },
  { value: '4 + 1', label: 'étages et terrasse' },
  { value: '≈ 40 m', label: 'de bastion' },
  { value: '1983', label: 'UNESCO' },
];
