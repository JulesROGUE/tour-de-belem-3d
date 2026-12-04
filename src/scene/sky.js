// Ciel en dégradé (shader), soleil, étoiles et lune pour la nuit.
import * as THREE from 'three';
import { rng } from '../model/helpers.js';

const vertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 top;
  uniform vec3 horizon;
  uniform vec3 bottom;
  uniform vec3 glowColor;
  uniform vec3 sunDir;
  uniform float sunStrength;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float h = d.y;
    vec3 c = h > 0.0 ? mix(horizon, top, pow(clamp(h, 0.0, 1.0), 0.5)) : mix(horizon, bottom, pow(clamp(-h, 0.0, 1.0), 0.4));
    float s = max(dot(d, normalize(sunDir)), 0.0);
    c += glowColor * (pow(s, 900.0) * 1.6 + pow(s, 12.0) * 0.22) * sunStrength;
    // Lueur basse sur l'horizon du côté du soleil.
    c += glowColor * 0.12 * sunStrength * pow(1.0 - abs(h), 6.0) * (0.5 + 0.5 * dot(normalize(vec2(d.x, d.z)), normalize(vec2(sunDir.x, sunDir.z))));
    gl_FragColor = vec4(c, 1.0);
  }
`;

export function createSky() {
  const uniforms = {
    top: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    bottom: { value: new THREE.Color() },
    glowColor: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3(0, 1, 0) },
    sunStrength: { value: 1 },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4500, 32, 16),
    new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false }),
  );
  dome.renderOrder = -2;

  // Étoiles.
  const rand = rng(99);
  const n = 1400;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = rand() * Math.PI * 2;
    const v = 0.04 + Math.pow(rand(), 0.8) * 0.96;
    const r = 4200;
    const c = Math.sqrt(1 - v * v);
    pos.set([Math.cos(u) * c * r, v * r, Math.sin(u) * c * r], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe8eeff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85, depthWrite: false }));
  stars.renderOrder = -1;

  // Lune.
  const moon = new THREE.Mesh(new THREE.CircleGeometry(70, 40), new THREE.MeshBasicMaterial({ color: 0xf4f0dc, fog: false, toneMapped: false }));
  const moonDir = new THREE.Vector3(0.5, 0.3, -1).normalize();
  moon.position.copy(moonDir.clone().multiplyScalar(4000));
  moon.lookAt(0, 0, 0);
  moon.renderOrder = -1;

  const group = new THREE.Group();
  group.add(dome, stars, moon);

  return {
    group,
    moonDir,
    set({ top, horizon, bottom, glow, sunDir, sunStrength, night }) {
      uniforms.top.value.set(top);
      uniforms.horizon.value.set(horizon);
      uniforms.bottom.value.set(bottom);
      uniforms.glowColor.value.set(glow);
      uniforms.sunDir.value.copy(sunDir);
      uniforms.sunStrength.value = sunStrength;
      stars.visible = night;
      moon.visible = night;
    },
    follow(camera) {
      group.position.copy(camera.position);
    },
  };
}
