// Lumières et ambiances : soleil de fin de matinée (jour), lune, projecteurs chauds et fenêtres éclairées (nuit).
import * as THREE from 'three';

export const AMBIANCES = {
  day: {
    sky: { top: 0x2f72c4, horizon: 0xd3e6f1, bottom: 0xbfd6df, glow: 0xffe4b5, sunStrength: 1 },
    fog: { color: 0xd0e2ec, near: 320, far: 3400 },
    hemi: { sky: 0xd7e9ff, ground: 0xa89c84, intensity: 1.2 },
    sun: { color: 0xfff1da, intensity: 2.7, dir: new THREE.Vector3(0.5, 0.6, 0.62).normalize() },
    exposure: 1.0,
  },
  night: {
    sky: { top: 0x040919, horizon: 0x1d2b4c, bottom: 0x0d1424, glow: 0x8a9cc4, sunStrength: 0.35 },
    fog: { color: 0x121c31, near: 220, far: 2400 },
    hemi: { sky: 0x3c5285, ground: 0x1c1913, intensity: 0.5 },
    sun: { color: 0xa8bce6, intensity: 0.45, dir: new THREE.Vector3(0.45, 0.62, -0.68).normalize() },
    exposure: 1.05,
  },
};

const FLOODS = [
  // Projecteurs posés sur l'eau et sur l'enrochement : lavis chaud et régulier sur toutes les faces.
  { pos: [0, 1.0, 70], target: [0, 15, -2], intensity: 6000, angle: 0.36 },
  { pos: [-34, 1.2, 4], target: [0, 16, -2], intensity: 3000, angle: 0.5 },
  { pos: [34, 1.2, 4], target: [0, 16, -2], intensity: 3000, angle: 0.5 },
  { pos: [0, 1.5, -40], target: [0, 15, -3], intensity: 3200, angle: 0.45 },
];

export function createLights(scene) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const cam = sun.shadow.camera;
  cam.left = -38;
  cam.right = 38;
  cam.top = 38;
  cam.bottom = -38;
  cam.near = 1;
  cam.far = 220;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.target.position.set(0, 8, 6);
  scene.add(sun, sun.target);

  const floods = FLOODS.map((f) => {
    const s = new THREE.SpotLight(0xffc98c, f.intensity, 0, f.angle, 0.65, 2);
    s.position.set(...f.pos);
    s.target.position.set(...f.target);
    s.visible = false;
    scene.add(s, s.target);
    return s;
  });

  return {
    sun,
    apply(name) {
      const a = AMBIANCES[name];
      hemi.color.set(a.hemi.sky);
      hemi.groundColor.set(a.hemi.ground);
      hemi.intensity = a.hemi.intensity;
      sun.color.set(a.sun.color);
      sun.intensity = a.sun.intensity;
      sun.position.copy(sun.target.position).addScaledVector(a.sun.dir, 120);
      sun.updateMatrixWorld();
      sun.target.updateMatrixWorld();
      for (const f of floods) f.visible = name === 'night';
    },
  };
}
