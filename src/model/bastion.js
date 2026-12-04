// Bastion hexagonal : massif percé du claustrim, 16 canonnières, cordon en torsade, parapet à merlons-écus
// (croix de l'ordre du Christ), statue de la Vierge, porte d'entrée et palier au nord-est.
import * as THREE from 'three';
import { BASTION, ENTRY, TOWER } from './dimensions.js';
import {
  boxB, cylB, prism, offsetPolygon, edgesOf, extrude, shieldShape, crossShape, archShape, archPath,
  mergeAll, rodAlong, rng,
} from './helpers.js';

function edgeBox(e, len, h, d, y0, along, out) {
  const x = e.a[0] + e.dir[0] * along + e.normal[0] * out;
  const z = e.a[1] + e.dir[1] * along + e.normal[1] * out;
  return boxB(len, h, d, x, y0, z, -Math.atan2(e.dir[1], e.dir[0]));
}

function onEdge(g, e, along, y, out = 0) {
  g.rotateY(e.ry);
  g.translate(e.a[0] + e.dir[0] * along + e.normal[0] * out, y, e.a[1] + e.dir[1] * along + e.normal[1] * out);
  return g;
}

export function buildBastion(mats) {
  const B = BASTION;
  const O = B.outline;
  const C = B.centroid;
  const stone = [];
  const stoneDark = [];
  const rope = [];
  const dark = [];
  const rock = [];
  const statue = [];

  // Socle rocheux et plinthe.
  rock.push(prism(offsetPolygon(O, C, 1.3), -0.8, TOWER.rockTop));
  stoneDark.push(prism(offsetPolygon(O, C, 0.35), TOWER.rockTop, B.base));

  // Massif du bastion, percé du claustrim (puits de lumière de la casemate).
  const c = B.court;
  const court = [[-c.halfX, c.z0], [c.halfX, c.z0], [c.halfX, c.z1], [-c.halfX, c.z1]];
  stone.push(prism(O, B.base, B.terrace, [court]));
  stoneDark.push(boxB(2 * c.halfX, 0.4, c.z1 - c.z0, 0, 2.2, (c.z0 + c.z1) / 2));

  const edges = edgesOf(O, C, true);
  const inTower = (x, z) => Math.abs(x) < TOWER.half + 0.5 && z < TOWER.cz + TOWER.half + 0.5;

  for (const [i, e] of edges.entries()) {
    // Bandeau et cordon en torsade sous le parapet.
    stone.push(edgeBox(e, e.len + 0.3, 0.24, 0.24, B.terrace - 0.42, e.len / 2, 0.08));
    const a = [e.a[0] + e.normal[0] * 0.14 - e.dir[0] * 0.2, e.a[1] + e.normal[1] * 0.14 - e.dir[1] * 0.2];
    const b = [e.b[0] + e.normal[0] * 0.14 + e.dir[0] * 0.2, e.b[1] + e.normal[1] * 0.14 + e.dir[1] * 0.2];
    rope.push(rodAlong(a, b, B.terrace - 0.05, 0.15, 8, 3.2));
    // Parapet.
    stone.push(edgeBox(e, e.len + 0.9, B.parapetTop - B.terrace, B.wall, B.terrace, e.len / 2, -B.wall / 2));
    // Merlons-écus à croix de l'ordre du Christ (espace laissé aux guérites dans les angles).
    const margin = 1.95;
    const n = Math.floor((e.len - 2 * margin) / B.merlonSpacing) + 1;
    const start = (e.len - (n - 1) * B.merlonSpacing) / 2;
    for (let k = 0; k < n; k++) {
      const t = start + k * B.merlonSpacing;
      const px = e.a[0] + e.dir[0] * t;
      const pz = e.a[1] + e.dir[1] * t;
      if (inTower(px, pz)) continue;
      stone.push(edgeBox(e, 1.25, B.merlonTop - B.parapetTop, B.wall, B.parapetTop, t, -B.wall / 2));
      stone.push(onEdge(extrude(shieldShape(1.05, 1.15), 0.08, 8), e, t, B.parapetTop + 0.66));
      stone.push(onEdge(extrude(crossShape(0.62), 0.05), e, t, B.parapetTop + 0.72, 0.08));
    }
    // Canonnières : 5 par flanc, 2 par pan coupé, 2 sur la proue (16 au total).
    let ports = [];
    if (i === 0 || i === 4) ports = [2.4, 6.2, 10.0, 13.8, 17.6].map((d) => (i === 0 ? d + 2.2 : e.len - d - 2.2));
    if (i === 1 || i === 3) ports = [e.len * 0.36, e.len * 0.68];
    if (i === 2) ports = [e.len / 2 - 2.5, e.len / 2 + 2.5];
    for (const t of ports) {
      const y = B.portSill;
      const s = B.portSize;
      dark.push(edgeBox(e, s, s, 0.1, y, t, 0.02));
      stone.push(edgeBox(e, s + 0.5, 0.22, 0.2, y + s, t, 0.06));
      stone.push(edgeBox(e, s + 0.5, 0.2, 0.2, y - 0.2, t, 0.06));
      stone.push(edgeBox(e, 0.25, s, 0.2, y, t - s / 2 - 0.12, 0.06));
      stone.push(edgeBox(e, 0.25, s, 0.2, y, t + s / 2 + 0.12, 0.06));
    }
    // Pinacles au milieu des flancs.
    if (i === 0 || i === 4) {
      stone.push(edgeBox(e, 0.7, 0.5, 0.7, B.parapetTop, e.len / 2, -B.wall - 0.4));
      const spire = new THREE.ConeGeometry(0.3, 1.6, 4);
      spire.rotateY(Math.PI / 4);
      stone.push(onEdge(spire, e, e.len / 2, B.parapetTop + 0.5 + 0.8, -B.wall - 0.4));
    }
  }

  // Margelle du claustrim avec ses pinacles.
  const zc = (c.z0 + c.z1) / 2;
  stone.push(boxB(2 * c.halfX + 0.6, 0.95, 0.3, 0, B.terrace, c.z0 - 0.15));
  stone.push(boxB(2 * c.halfX + 0.6, 0.95, 0.3, 0, B.terrace, c.z1 + 0.15));
  for (const sx of [-1, 1]) stone.push(boxB(0.3, 0.95, c.z1 - c.z0, sx * (c.halfX + 0.15), B.terrace, zc));
  const pin = (x, z) => {
    const g = new THREE.ConeGeometry(0.17, 0.75, 4);
    g.rotateY(Math.PI / 4);
    g.translate(x, B.terrace + 0.95 + 0.375, z);
    stone.push(g);
  };
  for (let x = -c.halfX; x <= c.halfX + 0.01; x += c.halfX / 2) {
    pin(x, c.z0 - 0.15);
    pin(x, c.z1 + 0.15);
  }
  for (let z = c.z0 + 1.5; z < c.z1 - 0.5; z += 1.5) {
    pin(-c.halfX - 0.15, z);
    pin(c.halfX + 0.15, z);
  }

  // Vierge du Bon Retour : piédestal, niche et statue, tournée vers le fleuve.
  const sz = B.statueZ;
  stone.push(boxB(1.6, 3.4, 0.35, 0, B.terrace, sz - 0.55));
  const pyr = new THREE.ConeGeometry(1.1, 1.1, 4);
  pyr.rotateY(Math.PI / 4);
  pyr.scale(1, 1, 0.35);
  pyr.translate(0, B.terrace + 3.4 + 0.55, sz - 0.55);
  stone.push(pyr);
  stone.push(boxB(1.05, 1.1, 0.9, 0, B.terrace, sz));
  stone.push(boxB(1.25, 0.14, 1.05, 0, B.terrace + 1.1, sz));
  const robe = new THREE.LatheGeometry(
    [[0.0, 0], [0.4, 0], [0.38, 0.35], [0.32, 0.95], [0.26, 1.35], [0.3, 1.5], [0.17, 1.62], [0.0, 1.62]].map(([r, y]) => new THREE.Vector2(r, y)),
    16,
  );
  robe.translate(0, B.terrace + 1.24, sz);
  statue.push(robe);
  const head = new THREE.SphereGeometry(0.15, 12, 10);
  head.translate(0, B.terrace + 1.24 + 1.78, sz);
  statue.push(head);
  statue.push(cylB(0.12, 0.1, 0.14, 0, B.terrace + 1.24 + 1.9, sz, 10));
  const child = new THREE.SphereGeometry(0.1, 10, 8);
  child.translate(0.22, B.terrace + 1.24 + 1.2, sz + 0.26);
  statue.push(child);

  // Entrée : porte dans le mur nord, palier crénelé à l'est de la tour.
  const door = extrude(archShape(1.3, 2.5, 0, 0), 0.05, 12);
  door.rotateY(Math.PI);
  door.translate(ENTRY.x, ENTRY.deck, -0.02);
  dark.push(door);
  const frame = archShape(1.75, 2.75, 0, 0);
  frame.holes.push(archPath(1.3, 2.47, 0, 0.03));
  const fr = extrude(frame, 0.16, 12);
  fr.rotateY(Math.PI);
  fr.translate(ENTRY.x, ENTRY.deck, 0.02);
  stone.push(fr);
  const lz = ENTRY.landingZ / 2;
  stoneDark.push(boxB(4.6, 0.45, -ENTRY.landingZ + 0.4, ENTRY.x, ENTRY.deck - 0.45, lz));
  stone.push(boxB(0.45, 0.9, -ENTRY.landingZ, ENTRY.x + 2.1, ENTRY.deck, lz));
  stone.push(boxB(1.0, 0.9, 0.45, TOWER.half + 0.75, ENTRY.deck, ENTRY.landingZ + 0.2));
  for (const mz of [-0.7, -2.2]) stone.push(boxB(0.45, 0.6, 0.8, ENTRY.x + 2.1, ENTRY.deck + 0.9, mz));
  stone.push(boxB(0.6, 0.6, 0.45, TOWER.half + 0.75, ENTRY.deck + 0.9, ENTRY.landingZ + 0.2));
  for (const sx of [-1, 1]) {
    const post = cylB(0.25, 0.3, ENTRY.deck + 0.8, ENTRY.x + sx * 1.6, -0.8, ENTRY.landingZ + 0.5, 8);
    stoneDark.push(post);
  }

  const group = new THREE.Group();
  group.name = 'bastion';
  const add = (list, mat, { world = true, cast = true } = {}) => {
    const mesh = new THREE.Mesh(mergeAll(list, { world }), mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  add(stone, mats.stone);
  add(stoneDark, mats.stoneDark);
  add(rope, mats.rope, { world: false });
  add(rock, mats.rock);
  add(dark, mats.window, { cast: false });
  add(statue, mats.stone);
  group.add(buildRiprap(mats));
  return group;
}

/** Enrochement autour du socle (blocs sombres à fleur d'eau), en une seule InstancedMesh. */
function buildRiprap(mats) {
  const rand = rng(21);
  const ring = offsetPolygon(BASTION.outline, BASTION.centroid, 2.0);
  const pts = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.ceil(len / 1.6);
    for (let k = 0; k < n; k++) {
      const t = (k + rand()) / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const z = a[1] + (b[1] - a[1]) * t;
      if (z < -0.5 && Math.abs(x) < TOWER.half + 1.5) continue;
      pts.push([x + (rand() - 0.5) * 1.2, z + (rand() - 0.5) * 1.2]);
    }
  }
  // Autour de la partie nord de la tour.
  const h = TOWER.half + 2.0;
  for (let x = -h; x <= h; x += 1.7) pts.push([x + (rand() - 0.5), TOWER.cz - h + (rand() - 0.5)]);
  for (let z = TOWER.cz - h; z < -1; z += 1.7) {
    pts.push([-h + (rand() - 0.5), z]);
    pts.push([h + (rand() - 0.5), z]);
  }
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mesh = new THREE.InstancedMesh(geo, mats.rock, pts.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  pts.forEach(([x, z], i) => {
    const s = 0.55 + rand() * 0.75;
    e.set(rand() * 3, rand() * 3, rand() * 3);
    q.setFromEuler(e);
    m.compose(new THREE.Vector3(x, -0.15 + rand() * 0.3, z), q, new THREE.Vector3(s * 1.3, s * 0.7, s));
    mesh.setMatrixAt(i, m);
  });
  mesh.receiveShadow = true;
  return mesh;
}
