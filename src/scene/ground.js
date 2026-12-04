// Contexte au sol : le Tage, la plage au nord de la tour, le quai, la promenade en calcaire, les pelouses
// et les palmiers du jardin, la passerelle d'accès, des immeubles clairs à toits de tuiles au loin
// et les collines de la rive sud.
import * as THREE from 'three';
import { waterTexture } from '../model/textures.js';
import { ENTRY } from '../model/dimensions.js';
import { boxB, cylB, mergeAll, rng } from '../model/helpers.js';
import { VIEWPOINTS } from '../viewpoints.js';

// Aucun arbre entre la caméra d'un point de vue et la tour (distance au segment caméra → cible).
function distToSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}
const clearOfCameras = ([x, z]) =>
  VIEWPOINTS.every((v) => distToSegment(x, z, v.position[0], v.position[2], v.target[0], v.target[2]) > 12);

/** Ligne de rivage (z de la limite eau/sable) en fonction de x. */
export function shoreZ(x) {
  return -11 - 3 * Math.sin(x / 37) - 0.0007 * x * x;
}

/** Hauteur du terrain (eau = 0) : plage en pente douce, quai, promenade, pelouses. */
export function groundHeight(x, z) {
  const d = shoreZ(x) - z;
  if (d < 0) return -0.6 + Math.max(d, -10) * 0.08;
  if (d < 11) return 0.05 + d * 0.075;
  if (d < 13) return 0.875 + ((d - 11) / 2) * (2.4 - 0.875);
  if (d < 28) return 2.4;
  return 2.5 + 0.25 * Math.sin(x / 23) * Math.sin(z / 19);
}

function landColor(x, z, out) {
  const d = shoreZ(x) - z;
  if (d < 0.6) out.set(0xb39c74);
  else if (d < 11) out.set(0xdcc8a0);
  else if (d < 13.2) out.set(0xc9c0ae);
  else if (d < 28) out.set(0xe6e0d4).offsetHSL(0, 0, 0.015 * Math.sin(x * 1.7) * Math.cos(z * 2.3));
  else {
    const v = 0.5 + 0.5 * Math.sin(x / 9) * Math.cos(z / 13);
    out.setRGB(0.36 + v * 0.06, 0.55 + v * 0.07, 0.25 + v * 0.03);
    out.convertSRGBToLinear();
    return;
  }
  out.convertSRGBToLinear();
}

function buildLand() {
  const g = new THREE.PlaneGeometry(700, 320, 280, 128);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, -162);
  const p = g.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setY(i, groundHeight(x, z));
    landColor(x, z, c);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  mesh.receiveShadow = true;
  return mesh;
}

function palmCrownGeometry() {
  const leaves = [];
  for (let i = 0; i < 10; i++) {
    const leaf = new THREE.PlaneGeometry(0.9, 1, 1, 8);
    leaf.translate(0, 0.5, 0);
    const p = leaf.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const t = p.getY(k);
      const x = p.getX(k) * (1 - t * 0.85);
      p.setXYZ(k, x, t * 1.3 - t * t * 2.7 + Math.abs(x) * 0.3, t * 4.3);
    }
    leaf.computeVertexNormals();
    leaf.rotateY((i / 10) * Math.PI * 2 + (i % 2) * 0.2);
    leaves.push(leaf);
  }
  return mergeAll(leaves, { world: false });
}

function buildVegetation(groupNight) {
  const rand = rng(8);
  const group = new THREE.Group();
  // Palmiers le long de la promenade.
  const palms = [];
  for (let x = -130; x <= 150; x += 15) {
    if (Math.abs(x - ENTRY.x) < 7) continue;
    palms.push([x + (rand() - 0.5) * 4, shoreZ(x) - 24 - rand() * 3]);
  }
  for (let i = 0; i < 10; i++) {
    const x = -60 + rand() * 140;
    palms.push([x, shoreZ(x) - 32 - rand() * 20]);
  }
  for (let i = palms.length - 1; i >= 0; i--) if (!clearOfCameras(palms[i])) palms.splice(i, 1);
  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.32, 9, 7);
  trunkGeo.translate(0, 4.5, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x8a7558, roughness: 1 }), palms.length);
  const crowns = new THREE.InstancedMesh(
    palmCrownGeometry(),
    new THREE.MeshStandardMaterial({ color: 0x4f7d34, roughness: 0.9, side: THREE.DoubleSide }),
    palms.length,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  palms.forEach(([x, z], i) => {
    const h = 0.8 + rand() * 0.45;
    const lean = (rand() - 0.5) * 0.12;
    e.set(lean, rand() * 6, lean * 0.6);
    q.setFromEuler(e);
    const y = groundHeight(x, z);
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, h, 1));
    trunks.setMatrixAt(i, m);
    const top = new THREE.Vector3(0, 9 * h, 0).applyQuaternion(q);
    m.compose(new THREE.Vector3(x + top.x, y + top.y, z + top.z), q, new THREE.Vector3(1, 1, 1));
    crowns.setMatrixAt(i, m);
  });
  trunks.castShadow = crowns.castShadow = true;
  group.add(trunks, crowns);

  // Arbres ronds des jardins.
  const trees = [];
  for (let i = 0; i < 60; i++) {
    const x = -200 + rand() * 400;
    const z = shoreZ(x) - 40 - rand() * 110;
    if ((Math.abs(x) < 20 && z > -60) || !clearOfCameras([x, z])) continue;
    trees.push([x, z, 0.8 + rand() * 0.7]);
  }
  const canopyGeo = new THREE.IcosahedronGeometry(3.6, 1);
  canopyGeo.scale(1, 0.85, 1);
  const canopies = new THREE.InstancedMesh(canopyGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true }), trees.length);
  const tGeo = new THREE.CylinderGeometry(0.3, 0.45, 4, 6);
  tGeo.translate(0, 2, 0);
  const tTrunks = new THREE.InstancedMesh(tGeo, new THREE.MeshStandardMaterial({ color: 0x6b5641, roughness: 1 }), trees.length);
  const col = new THREE.Color();
  trees.forEach(([x, z, s], i) => {
    const y = groundHeight(x, z);
    m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
    tTrunks.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, y + 4 * s + 2.2 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
    canopies.setMatrixAt(i, m);
    col.setHSL(0.27 + rand() * 0.06, 0.38 + rand() * 0.15, 0.27 + rand() * 0.08);
    canopies.setColorAt(i, col);
  });
  canopies.castShadow = true;
  group.add(canopies, tTrunks);

  // Lampadaires de la promenade (s'allument la nuit).
  const lamps = [];
  for (let x = -70; x <= 90; x += 20) lamps.push([x, shoreZ(x) - 15.5]);
  const postGeo = cylB(0.07, 0.1, 4.6, 0, 0, 0, 6);
  const posts = new THREE.InstancedMesh(postGeo, new THREE.MeshStandardMaterial({ color: 0x3b3f44, roughness: 0.6, metalness: 0.5 }), lamps.length);
  const headGeo = new THREE.SphereGeometry(0.28, 10, 8);
  headGeo.translate(0, 4.75, 0);
  const headMat = new THREE.MeshStandardMaterial({ color: 0xf0ede4, roughness: 0.4, emissive: 0x000000 });
  const heads = new THREE.InstancedMesh(headGeo, headMat, lamps.length);
  lamps.forEach(([x, z], i) => {
    m.makeTranslation(x, groundHeight(x, z), z);
    posts.setMatrixAt(i, m);
    heads.setMatrixAt(i, m);
  });
  group.add(posts, heads);
  groupNight.lampHeads = headMat;
  return group;
}

function buildCity(groupNight) {
  const rand = rng(17);
  const list = [];
  for (let i = 0; i < 90; i++) {
    const x = -340 + rand() * 680;
    const z = shoreZ(x) - 170 - rand() * 140;
    list.push({ x, z, w: 10 + rand() * 16, d: 9 + rand() * 12, h: 8 + rand() * 16, ry: (rand() - 0.5) * 0.3 });
  }
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, emissive: 0x000000 });
  const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), bodyMat, list.length);
  const roofGeo = new THREE.ConeGeometry(0.72, 1, 4);
  roofGeo.rotateY(Math.PI / 4);
  roofGeo.translate(0, 0.5, 0);
  const roofs = new THREE.InstancedMesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), list.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const col = new THREE.Color();
  list.forEach((b, i) => {
    const y = groundHeight(b.x, b.z);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), b.ry);
    m.compose(new THREE.Vector3(b.x, y, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
    bodies.setMatrixAt(i, m);
    col.setHSL(0.1 + rand() * 0.04, 0.25 + rand() * 0.2, 0.82 + rand() * 0.1);
    bodies.setColorAt(i, col);
    m.compose(new THREE.Vector3(b.x, y + b.h, b.z), q, new THREE.Vector3(b.w, 3.5, b.d));
    roofs.setMatrixAt(i, m);
    col.setHSL(0.03 + rand() * 0.02, 0.55, 0.42 + rand() * 0.08);
    roofs.setColorAt(i, col);
  });
  groupNight.cityBodies = bodyMat;
  const group = new THREE.Group();
  group.add(bodies, roofs);
  return group;
}

function buildHills() {
  const geo = new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const hills = [
    [-1400, 1500, 700, 90], [-500, 1650, 650, 70], [350, 1550, 700, 85], [1250, 1450, 650, 75],
    [-900, -950, 600, 80], [600, -1050, 700, 95],
  ];
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x6f8068, roughness: 1 }), hills.length);
  const m = new THREE.Matrix4();
  hills.forEach(([x, z, r, h], i) => {
    m.compose(new THREE.Vector3(x, -2, z), new THREE.Quaternion(), new THREE.Vector3(r, h, r * 0.6));
    mesh.setMatrixAt(i, m);
  });
  return mesh;
}

/** Passerelle métallique entre le palier de la tour et la promenade. */
function buildFootbridge(mats) {
  const z0 = ENTRY.landingZ;
  const z1 = ENTRY.shoreZ;
  const len = z0 - z1;
  const zm = (z0 + z1) / 2;
  const x = ENTRY.x;
  const y = ENTRY.deck;
  const metal = [];
  for (const sx of [-1, 1]) {
    metal.push(boxB(0.14, 0.4, len, x + sx * 1.05, y - 0.55, zm));
    metal.push(boxB(0.07, 0.07, len, x + sx * 1.08, y + 1.0, zm));
    metal.push(boxB(0.05, 0.05, len, x + sx * 1.08, y + 0.5, zm));
    for (let z = z0; z >= z1; z -= 1.6) metal.push(boxB(0.06, 1.05, 0.06, x + sx * 1.08, y, z));
  }
  for (let z = z0 - 1.5; z > z1 + 1; z -= 3.6) {
    for (const sx of [-1, 1]) {
      const gz = groundHeight(x + sx, z);
      const base = Math.min(gz, -0.8);
      metal.push(cylB(0.09, 0.09, y - 0.5 - base, x + sx * 1.0, base, z, 8));
    }
    metal.push(boxB(2.2, 0.16, 0.16, x, y - 0.62, z));
  }
  const group = new THREE.Group();
  const m = new THREE.Mesh(mergeAll(metal, { world: false }), mats.metal);
  m.castShadow = true;
  const deck = new THREE.Mesh(boxB(2.1, 0.14, len, x, y - 0.14, zm), mats.wood);
  deck.castShadow = deck.receiveShadow = true;
  group.add(m, deck);
  return group;
}

export function createGround(mats) {
  const night = {};
  const group = new THREE.Group();
  group.name = 'contexte';

  const tex = waterTexture();
  tex.repeat.set(500, 500);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0xa9d2db, map: tex, roughness: 0.34, metalness: 0.05 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.receiveShadow = true;
  group.add(water);
  night.water = waterMat;

  group.add(buildLand());
  group.add(buildVegetation(night));
  group.add(buildCity(night));
  group.add(buildHills());
  group.add(buildFootbridge(mats));

  return {
    group,
    setNight(isNight) {
      waterMat.color.set(isNight ? 0x4f7fa6 : 0xa9d2db);
      waterMat.roughness = isNight ? 0.22 : 0.32;
      night.lampHeads.emissive.set(isNight ? 0xffd28a : 0x000000);
      night.lampHeads.emissiveIntensity = isNight ? 2.2 : 0;
      night.cityBodies.emissive.set(isNight ? 0x5a3c18 : 0x000000);
      night.cityBodies.emissiveIntensity = isNight ? 0.35 : 0;
    },
  };
}
