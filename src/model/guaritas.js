// Guérites (garitas) : fût cylindrique sur cul-de-lampe, cordons en torsade, frise de dents,
// dôme à côtes (« gomos ») et fleuron à boules. Une seule géométrie (rayon 1) instanciée 12 fois.
import * as THREE from 'three';
import { mergeAll, cylUV, clean } from './helpers.js';
import { GUARITAS, TOWER, BASTION } from './dimensions.js';

function lathe(profile, seg = 24) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}

function ring(radius, tube, y) {
  const t = new THREE.TorusGeometry(radius, tube, 6, 32);
  t.rotateX(Math.PI / 2);
  t.translate(0, y, 0);
  return t;
}

function ball(r, x, y, z) {
  const s = new THREE.SphereGeometry(r, 10, 8);
  s.translate(x, y, z);
  return s;
}

/** Géométrie d'une guérite de rayon 1 ; y = 0 au bas du fût, +z vers l'extérieur. */
export function guaritaGeometry() {
  const stone = [];
  const dark = [];

  // Cul-de-lampe (encorbellement) sous le fût.
  stone.push(lathe([
    [0.0, -1.75], [0.16, -1.74], [0.22, -1.62], [0.3, -1.55], [0.34, -1.42], [0.48, -1.28],
    [0.6, -1.08], [0.75, -0.84], [0.88, -0.58], [0.98, -0.32], [1.05, -0.14], [1.08, 0.0],
  ]));
  stone.push(ring(0.82, 0.06, -0.66));
  stone.push(ring(1.07, 0.07, 0.02));

  // Fût.
  const body = new THREE.CylinderGeometry(1, 1, 2.1, 28, 1, true);
  body.translate(0, 1.05, 0);
  stone.push(body);

  // Frise de dents (triangles pointe en bas) au bas du fût.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const c = new THREE.ConeGeometry(0.15, 0.34, 3);
    c.rotateX(Math.PI);
    c.rotateY(a);
    c.translate(Math.sin(a) * 1.0, 0.33, Math.cos(a) * 1.0);
    stone.push(c);
  }

  // Corniche et cordon en haut du fût.
  const lip = new THREE.CylinderGeometry(1.1, 1.04, 0.16, 28);
  lip.translate(0, 2.18, 0);
  stone.push(lip);
  stone.push(ring(1.08, 0.065, 2.09));

  // Dôme à côtes : demi-sphère dont le rayon ondule selon l'angle (12 quartiers bombés).
  const dome = new THREE.SphereGeometry(1.03, 48, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = dome.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const theta = Math.atan2(z, x);
    const f = 0.92 + 0.08 * Math.sqrt(Math.abs(Math.sin(6 * theta)));
    p.setXYZ(i, x * f, y * 0.82, z * f);
  }
  dome.computeVertexNormals();
  dome.translate(0, 2.26, 0);
  stone.push(dome);

  // Fleuron : bague, pyramide, boule centrale en croix de quatre boules, boule sommitale.
  const fy = 2.26 + 0.83;
  const fin = lathe([[0.0, 0], [0.34, 0], [0.34, 0.07], [0.22, 0.1], [0.27, 0.17], [0.27, 0.21], [0.12, 0.52], [0.08, 0.56], [0.08, 0.66], [0, 0.66]], 12);
  fin.translate(0, fy - 0.04, 0);
  stone.push(fin);
  stone.push(ball(0.11, 0, fy + 0.74, 0));
  for (const [dx, dz] of [[0.14, 0], [-0.14, 0], [0, 0.14], [0, -0.14]]) stone.push(ball(0.075, dx, fy + 0.74, dz));
  stone.push(ball(0.075, 0, fy + 0.9, 0));
  const tip = new THREE.ConeGeometry(0.04, 0.14, 6);
  tip.translate(0, fy + 1.02, 0);
  stone.push(tip);

  // Ouvertures sombres : une meurtrière vers l'extérieur, deux petites fenêtres carrées sur les côtés.
  const slit = new THREE.BoxGeometry(0.22, 0.62, 0.12);
  slit.translate(0, 1.2, 0.97);
  dark.push(slit);
  for (const a of [1.25, -1.25]) {
    const w = new THREE.BoxGeometry(0.3, 0.3, 0.12);
    w.translate(0, 0.95, 0.97);
    w.rotateY(a);
    dark.push(w);
  }

  const stoneGeo = mergeAll(stone, { world: false });
  cylUV(stoneGeo, 2, 0.32);
  return { stone: stoneGeo, dark: mergeAll(dark.map(clean), { world: false }) };
}

/** Liste des guérites : position du bas du fût, rayon et orientation (vers l'extérieur). */
export function guaritaPlacements() {
  const list = [];
  const { half, cz, upperHalf } = TOWER;
  // Bastion : angles nord, jonctions flancs/proue, angles de la proue.
  const O = BASTION.outline;
  const bis = [
    [O[0], [-1, -1]],
    [O[5], [1, -1]],
    [O[1], [-1, 0.45]],
    [O[4], [1, 0.45]],
    [O[2], [-0.35, 1]],
    [O[3], [0.35, 1]],
  ];
  for (const [[x, z], [bx, bz]] of bis) {
    const l = Math.hypot(bx, bz);
    const o = 0.55;
    list.push({ x: x + (bx / l) * o, z: z + (bz / l) * o, y: GUARITAS.bastion.y, r: GUARITAS.bastion.r, ry: Math.atan2(bx, bz) });
  }
  // Angles nord de la tour (la tour dépasse du bastion vers la rive).
  for (const sx of [-1, 1]) {
    list.push({ x: sx * (half + 0.45), z: cz - half - 0.45, y: GUARITAS.towerNorth.y, r: GUARITAS.towerNorth.r, ry: Math.atan2(sx, -1) });
  }
  // Tour haute : quatre angles.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      list.push({ x: sx * (upperHalf + 0.3), z: cz + sz * (upperHalf + 0.3), y: GUARITAS.upper.y, r: GUARITAS.upper.r, ry: Math.atan2(sx, sz) });
    }
  }
  return list;
}

export function buildGuaritas(mats) {
  const geo = guaritaGeometry();
  const places = guaritaPlacements();
  const stone = new THREE.InstancedMesh(geo.stone, mats.stone, places.length);
  const dark = new THREE.InstancedMesh(geo.dark, mats.window, places.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  places.forEach((pl, i) => {
    q.setFromAxisAngle(up, pl.ry);
    m.compose(new THREE.Vector3(pl.x, pl.y, pl.z), q, new THREE.Vector3(pl.r, pl.r, pl.r));
    stone.setMatrixAt(i, m);
    dark.setMatrixAt(i, m);
  });
  stone.castShadow = true;
  stone.receiveShadow = true;
  const group = new THREE.Group();
  group.name = 'guaritas';
  group.add(stone, dark);
  return group;
}
