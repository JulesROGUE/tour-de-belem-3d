// Petits outils de géométrie : boîtes posées sur leur base, formes (arc, écu, croix), fusion des géométries
// et coordonnées de texture « monde » pour que la maçonnerie garde la même échelle partout.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Boîte de largeur w (x), hauteur h (y), profondeur d (z), posée en y0, éventuellement tournée autour de y. */
export function boxB(w, h, d, x = 0, y0 = 0, z = 0, ry = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  if (ry) g.rotateY(ry);
  g.translate(x, y0, z);
  return g;
}

/** Cylindre vertical posé en y0. */
export function cylB(rTop, rBottom, h, x = 0, y0 = 0, z = 0, seg = 12) {
  const g = new THREE.CylinderGeometry(rTop, rBottom, h, seg);
  g.translate(x, y0 + h / 2, z);
  return g;
}

/** Ouverture en plein cintre : rectangle surmonté d'un demi-cercle. */
export function archShape(w, h, cx = 0, cy = 0, shape = new THREE.Shape()) {
  const r = w / 2;
  shape.moveTo(cx - r, cy);
  shape.lineTo(cx + r, cy);
  shape.lineTo(cx + r, cy + h - r);
  shape.absarc(cx, cy + h - r, r, 0, Math.PI, false);
  shape.lineTo(cx - r, cy);
  return shape;
}

export function archPath(w, h, cx = 0, cy = 0) {
  return archShape(w, h, cx, cy, new THREE.Path());
}

export function rectShape(x0, y0, x1, y1) {
  const s = new THREE.Shape();
  s.moveTo(x0, y0);
  s.lineTo(x1, y0);
  s.lineTo(x1, y1);
  s.lineTo(x0, y1);
  s.lineTo(x0, y0);
  return s;
}

/** Écu à pointe (merlons du parapet, blason). Centré sur l'origine. */
export function shieldShape(w, h) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw, hh);
  s.lineTo(hw, hh);
  s.lineTo(hw, -hh * 0.1);
  s.quadraticCurveTo(hw, -hh * 0.75, 0, -hh);
  s.quadraticCurveTo(-hw, -hh * 0.75, -hw, -hh * 0.1);
  s.lineTo(-hw, hh);
  return s;
}

/** Croix pattée de l'ordre du Christ, inscrite dans un carré de côté `size`. */
export function crossShape(size) {
  const k = size / 0.88;
  const s = 0.05 * k;
  const a = 0.44 * k;
  const b = 0.16 * k;
  const pts = [
    [s, s], [b, a], [-b, a], [-s, s],
    [-a, b], [-a, -b], [-s, -s],
    [-b, -a], [b, -a], [s, -s],
    [a, -b], [a, b],
  ];
  const shape = new THREE.Shape();
  pts.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.lineTo(pts[0][0], pts[0][1]);
  return shape;
}

/** Extrusion d'une forme du plan XY vers +z (épaisseur depth). */
export function extrude(shape, depth, curveSegments = 10) {
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments });
}

/** Ne garde que position/normal/uv, en non indexé, pour pouvoir tout fusionner. */
export function clean(g) {
  const geo = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(geo.attributes)) {
    if (!['position', 'normal', 'uv'].includes(name)) geo.deleteAttribute(name);
  }
  if (!geo.attributes.normal) geo.computeVertexNormals();
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  geo.clearGroups();
  return geo;
}

/** Projection « boîte » en coordonnées monde : 1 m = `scale` unité de texture. */
export function worldUV(geo, scale = 0.25) {
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    let u;
    let v;
    if (ay >= ax && ay >= az) {
      u = p.getX(i);
      v = p.getZ(i);
    } else if (ax >= az) {
      u = p.getZ(i);
      v = p.getY(i);
    } else {
      u = p.getX(i);
      v = p.getY(i);
    }
    uv.setXY(i, u * scale, v * scale);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Coordonnées cylindriques (guérites) : `around` répétitions sur le tour, v proportionnel à la hauteur. */
export function cylUV(geo, around = 2, vScale = 0.3) {
  const p = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i));
    uv.setXY(i, (a / (Math.PI * 2) + 0.5) * around, p.getY(i) * vScale);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Fusionne une liste de géométries (après nettoyage) ; world = projection monde des UV. */
export function mergeAll(list, { world = true, scale = 0.25 } = {}) {
  const geos = list.map(clean);
  if (world) geos.forEach((g) => worldUV(g, scale));
  const merged = mergeGeometries(geos, false);
  merged.computeBoundingSphere();
  merged.computeBoundingBox();
  return merged;
}

/** Place une géométrie construite « face sud » (face à +z) sur une face d'angle `ry`, autour du centre (0, cz). */
export function onFace(geo, ry, cz = 0) {
  geo.rotateY(ry);
  geo.translate(0, 0, cz);
  return geo;
}

/** Arêtes d'un polygone avec normale extérieure (déterminée par rapport au centroïde). */
export function edgesOf(points, centroid, closed = true) {
  const out = [];
  const n = points.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    let nx = dz / len;
    let nz = -dx / len;
    const mx = (a[0] + b[0]) / 2;
    const mz = (a[1] + b[1]) / 2;
    if (nx * (mx - centroid[0]) + nz * (mz - centroid[1]) < 0) {
      nx = -nx;
      nz = -nz;
    }
    out.push({ a, b, len, dir: [dx / len, dz / len], normal: [nx, nz], mid: [mx, mz], ry: Math.atan2(nx, nz) });
  }
  return out;
}

/** Décale un polygone convexe vers l'extérieur de d (intersection des arêtes décalées). */
export function offsetPolygon(points, centroid, d) {
  const edges = edgesOf(points, centroid, true);
  const lines = edges.map((e) => ({ p: [e.a[0] + e.normal[0] * d, e.a[1] + e.normal[1] * d], v: e.dir }));
  return lines.map((l1, i) => {
    const l0 = lines[(i - 1 + lines.length) % lines.length];
    const det = l0.v[0] * -l1.v[1] - l0.v[1] * -l1.v[0];
    if (Math.abs(det) < 1e-6) return l1.p;
    const rx = l1.p[0] - l0.p[0];
    const rz = l1.p[1] - l0.p[1];
    const t = (rx * -l1.v[1] - rz * -l1.v[0]) / det;
    return [l0.p[0] + l0.v[0] * t, l0.p[1] + l0.v[1] * t];
  });
}

/** Prisme vertical à partir d'un polygone (x, z), de y0 à y1, avec trous éventuels. */
export function prism(points, y0, y1, holes = []) {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = extrude(shape, y1 - y0, 4);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y0, 0);
  return g;
}

/** Cylindre posé le long d'un segment horizontal (cordons, garde-corps). */
export function rodAlong(a, b, y, radius, seg = 8, ropeScale = 0) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.hypot(dx, dz);
  const g = new THREE.CylinderGeometry(radius, radius, len, seg, 1, true);
  if (ropeScale) {
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * len * ropeScale);
  }
  g.rotateZ(Math.PI / 2);
  g.rotateY(-Math.atan2(dz, dx));
  g.translate((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2);
  return g;
}

/** Générateur pseudo-aléatoire déterministe (mêmes captures à chaque build). */
export function rng(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
