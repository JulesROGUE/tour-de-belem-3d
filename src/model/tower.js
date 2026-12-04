// Donjon de la tour de Belém : fût carré, cordons, loggia sud à sept arcs, balcons fermés à baies jumelles
// (est, ouest, nord), blason royal et sphères armillaires, mâchicoulis sur consoles, merlons-écus à croix
// de l'ordre du Christ, puis tour haute en retrait couronnée de petits merlons.
import * as THREE from 'three';
import { TOWER } from './dimensions.js';
import {
  boxB, cylB, archShape, archPath, shieldShape, crossShape, extrude, mergeAll, onFace, rodAlong,
} from './helpers.js';

const FACES = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 };

/** Encadrement en plein cintre (anneau de pierre) autour d'une ouverture w × h posée en y = 0. */
function archFrame(w, h, t, depth) {
  const outer = archShape(w + 2 * t, h + t, 0, 0);
  outer.holes.push(archPath(w, h - 0.03, 0, 0.03));
  return extrude(outer, depth, 12);
}

function darkArch(w, h, depth = 0.05) {
  return extrude(archShape(w, h, 0, 0), depth, 12);
}

/** Place une géométrie locale (repère « face sud ») en x, y, z local. */
function at(g, x, y, z) {
  g.translate(x, y, z);
  return g;
}

function ring(radius, tube) {
  return new THREE.TorusGeometry(radius, tube, 6, 24);
}

/** Sphère armillaire manuéline sur sa console. */
function armillary(x, y, z) {
  const parts = [];
  const r = 0.4;
  const a = ring(r, 0.045);
  parts.push(a);
  const b = ring(r, 0.045);
  b.rotateY(Math.PI / 2);
  parts.push(b);
  const c = ring(r, 0.05);
  c.rotateX(Math.PI / 2);
  parts.push(c);
  const d = ring(r * 0.98, 0.04);
  d.rotateX(Math.PI / 2);
  d.rotateZ(0.42);
  parts.push(d);
  const axis = new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6);
  axis.rotateZ(0.42);
  parts.push(axis);
  parts.forEach((p) => p.translate(x, y, z));
  parts.push(boxB(0.5, 0.3, 0.45, x, y - r - 0.45, z - 0.28));
  const cone = new THREE.ConeGeometry(0.22, 0.35, 8);
  cone.rotateX(Math.PI);
  parts.push(at(cone, x, y - r - 0.62, z - 0.28));
  parts.push(cylB(0.05, 0.08, 0.2, x, y - r - 0.16, z));
  return parts;
}

/** Ensemble « balcon fermé » d'une face latérale (repère local face sud). */
function balconySet(H, stone, dark) {
  const B = TOWER.sideBalcony;
  // Consoles en encorbellement et pendentif.
  stone.push(boxB(2.7, 0.3, 1.25, 0, B.floor - 0.3, H + 0.62));
  stone.push(boxB(2.1, 0.35, 0.95, 0, B.floor - 0.65, H + 0.47));
  stone.push(boxB(1.3, 0.4, 0.62, 0, B.floor - 1.05, H + 0.31));
  const pend = new THREE.ConeGeometry(0.32, 0.7, 8);
  pend.rotateX(Math.PI);
  stone.push(at(pend, 0, B.floor - 1.4, H + 0.31));
  // Façade du balcon : deux baies en plein cintre au-dessus d'un garde-corps plein.
  const front = new THREE.Shape();
  front.moveTo(-1.2, 0);
  front.lineTo(1.2, 0);
  front.lineTo(1.2, B.top - B.floor);
  front.lineTo(-1.2, B.top - B.floor);
  front.lineTo(-1.2, 0);
  front.holes.push(archPath(0.74, 1.95, -0.5, 1.0));
  front.holes.push(archPath(0.74, 1.95, 0.5, 1.0));
  stone.push(at(extrude(front, 0.2, 10), 0, B.floor, H + 0.95));
  for (const sx of [-1, 1]) stone.push(boxB(0.2, B.top - B.floor, 1.0, sx * 1.1, B.floor, H + 0.5));
  // Cordon sous les baies.
  stone.push(boxB(2.5, 0.12, 0.12, 0, B.floor + 0.9, H + 1.21));
  dark.push(boxB(2.0, 2.15, 0.04, 0, B.floor + 0.95, H + 0.6));
  // Chapeau pyramidal et fleuron.
  stone.push(boxB(2.85, 0.25, 1.4, 0, B.top, H + 0.7));
  const hood = new THREE.ConeGeometry(1.5, 0.95, 4);
  hood.rotateY(Math.PI / 4);
  hood.scale(1, 1, 0.55);
  stone.push(at(hood, 0, B.top + 0.25 + 0.475, H + 0.7));
  const knob = new THREE.SphereGeometry(0.13, 8, 6);
  stone.push(at(knob, 0, B.top + 1.3, H + 0.7));
  // Baie géminée au-dessus, fenêtre simple en dessous.
  for (const sx of [-0.42, 0.42]) {
    dark.push(at(darkArch(0.62, 1.6), sx, TOWER.upperWindowsSill + 0.1, H + 0.005));
    stone.push(at(archFrame(0.62, 1.6, 0.12, 0.12), sx, TOWER.upperWindowsSill + 0.1, H));
  }
  stone.push(cylB(0.06, 0.06, 1.2, 0, TOWER.upperWindowsSill + 0.1, H + 0.08, 8));
  stone.push(boxB(1.9, 0.16, 0.35, 0, TOWER.upperWindowsSill - 0.06, H + 0.17));
  dark.push(at(darkArch(0.95, 1.9), 0, 8.9, H + 0.005));
  stone.push(at(archFrame(0.95, 1.9, 0.16, 0.14), 0, 8.9, H));
}

/** Loggia renaissance de la face sud : consoles, arcade de sept arcs, balustrade ajourée. */
function loggia(H, stone, inner, bal) {
  const L = TOWER.loggia;
  const half = L.width / 2;
  // Consoles sous le plancher.
  for (let i = 0; i < 12; i++) {
    const x = -5.5 + i * 1.0;
    stone.push(boxB(0.4, 0.4, 1.75, x, 12.75, H + 0.875));
    stone.push(boxB(0.4, 0.4, 1.1, x, 12.35, H + 0.55));
    stone.push(boxB(0.36, 0.4, 0.5, x, 11.95, H + 0.25));
  }
  stone.push(boxB(L.width + 0.2, 0.35, L.depth + 0.1, 0, L.floor - 0.35, H + L.depth / 2 + 0.05));
  // Arcade : piles + bandeau découpé en arcs.
  const pierEnd = 0.45;
  const pier = 0.28;
  const w = (L.width - 2 * pierEnd - (L.arches - 1) * pier) / L.arches;
  const spring = L.archTop - L.floor - w / 2; // naissance des arcs (hauteur relative)
  const top = L.top - L.floor;
  const xs = [];
  for (let k = 0; k < L.arches; k++) xs.push(-half + pierEnd + w / 2 + k * (w + pier));
  const band = new THREE.Shape();
  band.moveTo(-half, top);
  band.lineTo(half, top);
  band.lineTo(half, spring);
  for (let k = L.arches - 1; k >= 0; k--) {
    band.lineTo(xs[k] + w / 2, spring);
    band.absarc(xs[k], spring, w / 2, 0, Math.PI, false);
  }
  band.lineTo(-half, spring);
  band.lineTo(-half, top);
  const zFront = H + L.depth - 0.3;
  stone.push(at(extrude(band, 0.3, 14), 0, L.floor, zFront));
  // Piles d'extrémité et colonnettes avec chapiteaux.
  for (const sx of [-1, 1]) stone.push(boxB(pierEnd, spring, 0.3, sx * (half - pierEnd / 2), L.floor, zFront + 0.15));
  for (let k = 0; k < L.arches - 1; k++) {
    const x = xs[k] + w / 2 + pier / 2;
    stone.push(cylB(0.12, 0.13, spring - 0.14, x, L.floor, zFront + 0.15, 10));
    stone.push(boxB(0.34, 0.14, 0.34, x, L.floor + spring - 0.14, zFront + 0.15));
  }
  // Retours latéraux, toit et corniche.
  for (const sx of [-1, 1]) stone.push(boxB(0.3, top, L.depth, sx * (half + 0.15), L.floor, H + L.depth / 2));
  stone.push(boxB(L.width + 0.6, 0.32, L.depth + 0.2, 0, L.top, H + L.depth / 2 + 0.1));
  stone.push(boxB(L.width + 0.8, 0.16, L.depth + 0.32, 0, L.top + 0.32, H + L.depth / 2 + 0.16));
  // Mur du fond (s'éclaire la nuit) et balustrade ajourée.
  inner.push(boxB(L.width - 0.2, top - 0.1, 0.04, 0, L.floor, H + 0.02));
  bal.push(boxB(L.width - 0.5, 0.85, 0.1, 0, L.floor, zFront + 0.12));
}

export function buildTower(mats) {
  const T = TOWER;
  const H = T.half;
  const U = T.upperHalf;
  const stone = [];
  const stoneDark = [];
  const rope = [];
  const dark = [];
  const inner = [];
  const bal = [];
  const rock = [];

  // Socle rocheux, plinthe, fût.
  rock.push(boxB(2 * H + 2.6, T.rockTop + 0.8, 2 * H + 2.6, 0, -0.8, T.cz));
  stoneDark.push(boxB(2 * H + 0.7, T.plinthTop - T.rockTop, 2 * H + 0.7, 0, T.rockTop, T.cz));
  stone.push(boxB(2 * H, T.corbelBottom - T.plinthTop, 2 * H, 0, T.plinthTop, T.cz));

  // Cordons (torsades) au niveau de la terrasse du bastion et sous les consoles.
  const square = (h) => [[-h, T.cz - h], [h, T.cz - h], [h, T.cz + h], [-h, T.cz + h]];
  const ropeSquare = (h, y, r) => {
    const p = square(h);
    for (let i = 0; i < 4; i++) {
      const a = p[i];
      const b = p[(i + 1) % 4];
      const dx = Math.sign(b[0] - a[0]) * r;
      const dz = Math.sign(b[1] - a[1]) * r;
      rope.push(rodAlong([a[0] - dx, a[1] - dz], [b[0] + dx, b[1] + dz], y, r, 8, 3.2));
    }
  };
  ropeSquare(H + 0.08, T.belt, 0.14);
  ropeSquare(H + 0.08, T.corbelBottom - 0.12, 0.11);
  ropeSquare(U + 0.12, T.upperTop - 0.35, 0.09);

  // Pour chaque face : consoles des mâchicoulis, parapet, merlons-écus.
  const perFace = (face, build) => {
    const local = [];
    build(local);
    for (const g of local) stone.push(onFace(g, FACES[face], T.cz));
  };
  for (const face of Object.keys(FACES)) {
    perFace(face, (out) => {
      for (let i = 0; i <= 20; i++) {
        const x = -6.0 + i * 0.6;
        out.push(boxB(0.3, 0.32, 0.22, x, T.corbelBottom, H + 0.11));
        out.push(boxB(0.3, 0.34, 0.42, x, T.corbelBottom + 0.32, H + 0.21));
        out.push(boxB(0.3, 0.34, 0.62, x, T.corbelBottom + 0.66, H + 0.31));
      }
      out.push(boxB(2 * H + 1.3, T.parapetTop - T.terrace, 0.45, 0, T.terrace, H + 0.65 - 0.225));
      const corners = face === 'south' || face === 'north';
      for (let i = 0; i < T.merlonsPerFace; i++) {
        if (!corners && (i === 0 || i === T.merlonsPerFace - 1)) continue;
        const x = -6.0 + i * 1.5;
        out.push(boxB(1.0, T.merlonTop - T.parapetTop, 0.45, x, T.parapetTop, H + 0.425));
        out.push(at(extrude(shieldShape(0.86, 1.12), 0.07, 8), x, T.parapetTop + 0.72, H + 0.65));
        out.push(at(extrude(crossShape(0.56), 0.05), x, T.parapetTop + 0.78, H + 0.72));
      }
      // Tour haute : corniche, parapet, petits merlons à chapeau pyramidal, fenêtre.
      out.push(boxB(2 * U + 0.5, 0.22, 0.32, 0, T.upperTop - 0.22, U + 0.04));
      out.push(boxB(2 * U + 0.3, T.upperParapetTop - T.upperTop, 0.45, 0, T.upperTop, U - 0.075));
      for (let i = 0; i < 7; i++) {
        const x = -3.9 + i * 1.3;
        out.push(boxB(0.62, T.upperMerlonTop - T.upperParapetTop, 0.45, x, T.upperParapetTop, U - 0.075));
        const cap = new THREE.ConeGeometry(0.44, 0.34, 4);
        cap.rotateY(Math.PI / 4);
        out.push(at(cap, x, T.upperMerlonTop + 0.17, U - 0.075));
      }
      out.push(at(archFrame(0.85, 1.7, 0.14, 0.12), 0, 24.8, U));
    });
  }
  // Fenêtres de la tour haute (sombres).
  for (const face of Object.keys(FACES)) dark.push(onFace(at(darkArch(0.85, 1.7), 0, 24.8, U + 0.005), FACES[face], T.cz));
  // Dalle de la terrasse (débord sur les consoles) et tour haute.
  stone.push(boxB(2 * H + 1.3, 0.3, 2 * H + 1.3, 0, T.terrace - 0.3, T.cz));
  stone.push(boxB(2 * U, T.upperTop - T.terrace, 2 * U, 0, T.terrace, T.cz));

  // Face sud : loggia, deux fenêtres à balconnet, blason couronné, sphères armillaires.
  {
    const local = [];
    const ldark = [];
    const linner = [];
    const lbal = [];
    loggia(H, local, linner, lbal);
    for (const sx of [-2.7, 2.7]) {
      ldark.push(at(darkArch(1.1, 2.0), sx, T.upperWindowsSill, H + 0.005));
      local.push(at(archFrame(1.1, 2.0, 0.18, 0.14), sx, T.upperWindowsSill, H));
      local.push(boxB(1.35, 0.55, 0.28, sx, T.upperWindowsSill, H + 0.14));
      local.push(boxB(1.65, 0.14, 0.42, sx, T.upperWindowsSill - 0.14, H + 0.21));
    }
    local.push(at(extrude(shieldShape(1.5, 1.95), 0.25, 10), 0, 19.15, H));
    local.push(at(extrude(shieldShape(1.18, 1.58), 0.08, 10), 0, 19.2, H + 0.25));
    for (const [qx, qy] of [[0, 19.55], [-0.32, 19.2], [0, 19.2], [0.32, 19.2], [0, 18.85]]) {
      local.push(at(extrude(shieldShape(0.18, 0.24), 0.06, 4), qx, qy, H + 0.33));
    }
    local.push(cylB(0.62, 0.55, 0.3, 0, 20.15, H + 0.32, 16));
    for (let i = 0; i < 5; i++) {
      const x = -0.48 + i * 0.24;
      const f = new THREE.ConeGeometry(0.08, 0.26, 6);
      local.push(at(f, x, 20.58, H + 0.62));
    }
    for (const sx of [-4.7, 4.7]) local.push(...armillary(sx, 19.6, H + 0.55));
    for (const g of local) stone.push(g.translate(0, 0, T.cz));
    for (const g of ldark) dark.push(g.translate(0, 0, T.cz));
    for (const g of linner) inner.push(g.translate(0, 0, T.cz));
    for (const g of lbal) bal.push(g.translate(0, 0, T.cz));
  }

  // Faces est, ouest et nord : balcons fermés.
  for (const face of ['east', 'west', 'north']) {
    const local = [];
    const ldark = [];
    balconySet(H, local, ldark);
    for (const g of local) stone.push(onFace(g, FACES[face], T.cz));
    for (const g of ldark) dark.push(onFace(g, FACES[face], T.cz));
  }

  // Mât sur la terrasse, devant la tour haute.
  const pole = mergeAll([cylB(0.05, 0.08, 10.2, 0, T.terrace, T.cz + U + 0.5, 8)], { world: false });

  const group = new THREE.Group();
  group.name = 'tour';
  const add = (list, mat, { world = true, cast = true } = {}) => {
    if (!list.length) return null;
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
  add(inner, mats.loggiaInner, { cast: false });
  add(bal, mats.balustrade, { world: false });
  const poleMesh = new THREE.Mesh(pole, mats.pole);
  poleMesh.castShadow = true;
  group.add(poleMesh);
  return group;
}
