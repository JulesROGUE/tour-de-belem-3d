// Moteur de la scène, rendu À LA DEMANDE : pas de boucle requestAnimationFrame permanente.
// On dessine au chargement, quand la caméra bouge (événement 'change' des OrbitControls), au redimensionnement,
// pendant les transitions de caméra (1,2 s, elles s'arrêtent seules) et pendant la visite guidée (si lancée).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createRenderer } from './renderer.js';
import { createSky } from './sky.js';
import { createLights, AMBIANCES } from './lights.js';
import { createGround, groundHeight } from './ground.js';
import { createMaterials, setNightMaterials } from '../model/materials.js';
import { buildTorreDeBelem } from '../model/index.js';
import { getViewpoint } from '../viewpoints.js';

const TRANSITION_MS = 1200;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createEngine(canvas, { view, night = false, onTourChange } = {}) {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 6000);

  const mats = createMaterials();
  const sky = createSky();
  scene.add(sky.group);
  const lights = createLights(scene);
  const ground = createGround(mats);
  scene.add(ground.group);
  scene.add(buildTorreDeBelem(mats));
  scene.fog = new THREE.Fog(0xffffff, 300, 3000);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = false; // pas d'inertie : elle exigerait une boucle d'animation continue
  controls.minDistance = 9;
  controls.maxDistance = 320;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.zoomSpeed = 0.9;
  controls.rotateSpeed = 0.7;

  // ---- Rendu à la demande ----
  let frameRequested = false;
  let disposed = false;
  function render() {
    if (disposed) return;
    sky.follow(camera);
    renderer.render(scene, camera);
  }
  function requestRender() {
    if (frameRequested || disposed) return;
    frameRequested = true;
    requestAnimationFrame(() => {
      frameRequested = false;
      render();
    });
  }

  // Jamais sous le sol ni sous l'eau, cible gardée autour de la tour.
  function clampCamera() {
    const t = controls.target;
    t.x = THREE.MathUtils.clamp(t.x, -80, 80);
    t.z = THREE.MathUtils.clamp(t.z, -80, 80);
    t.y = THREE.MathUtils.clamp(t.y, 0.5, 40);
    const minY = Math.max(groundHeight(camera.position.x, camera.position.z), 0) + 1.2;
    if (camera.position.y < minY) camera.position.y = minY;
  }
  controls.addEventListener('change', () => {
    clampCamera();
    requestRender();
  });

  // ---- Taille ----
  let size = '';
  function applySize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const key = `${w}x${h}`;
    if (key === size) return false;
    size = key;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return true;
  }
  const ro = new ResizeObserver(() => {
    if (applySize()) render();
  });

  // ---- Points de vue ----
  let anim = 0;
  function setView(id) {
    const v = getViewpoint(id);
    camera.position.set(...v.position);
    controls.target.set(...v.target);
    controls.update();
  }
  // Transition en coordonnées sphériques autour de la cible : la caméra contourne la tour au lieu de la traverser.
  function flyTo(id) {
    stopTour();
    cancelAnimationFrame(anim);
    const v = getViewpoint(id);
    const t0 = controls.target.clone();
    const t1 = new THREE.Vector3(...v.target);
    const s0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(t0));
    const s1 = new THREE.Spherical().setFromVector3(new THREE.Vector3(...v.position).sub(t1));
    let dTheta = s1.theta - s0.theta;
    if (dTheta > Math.PI) dTheta -= Math.PI * 2;
    if (dTheta < -Math.PI) dTheta += Math.PI * 2;
    const start = performance.now();
    const s = new THREE.Spherical();
    const step = (now) => {
      const k = Math.min(1, (now - start) / TRANSITION_MS);
      const e = easeInOut(k);
      controls.target.lerpVectors(t0, t1, e);
      s.set(
        THREE.MathUtils.lerp(s0.radius, s1.radius, e),
        THREE.MathUtils.lerp(s0.phi, s1.phi, e),
        s0.theta + dTheta * e,
      );
      camera.position.setFromSpherical(s).add(controls.target);
      camera.lookAt(controls.target);
      clampCamera();
      render();
      if (k < 1) anim = requestAnimationFrame(step);
      else controls.update();
    };
    anim = requestAnimationFrame(step);
  }

  // ---- Visite guidée (désactivée par défaut, lancée par un bouton) ----
  let touring = false;
  let tourRaf = 0;
  let last = 0;
  function tourStep(now) {
    if (!touring) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const off = camera.position.clone().sub(controls.target);
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.12);
    camera.position.copy(controls.target).add(off);
    camera.lookAt(controls.target);
    render();
    tourRaf = requestAnimationFrame(tourStep);
  }
  function startTour() {
    if (touring) return;
    cancelAnimationFrame(anim);
    touring = true;
    last = performance.now();
    tourRaf = requestAnimationFrame(tourStep);
    onTourChange?.(true);
  }
  function stopTour() {
    if (!touring) return;
    touring = false;
    cancelAnimationFrame(tourRaf);
    controls.update();
    onTourChange?.(false);
  }
  controls.addEventListener('start', () => {
    cancelAnimationFrame(anim);
    stopTour();
  });

  // ---- Jour / nuit ----
  function setNight(isNight) {
    const a = AMBIANCES[isNight ? 'night' : 'day'];
    sky.set({ ...a.sky, sunDir: isNight ? sky.moonDir : a.sun.dir, night: isNight });
    scene.fog.color.set(a.fog.color);
    scene.fog.near = a.fog.near;
    scene.fog.far = a.fog.far;
    lights.apply(isNight ? 'night' : 'day');
    renderer.toneMappingExposure = a.exposure;
    setNightMaterials(mats, isNight);
    ground.setNight(isNight);
    renderer.shadowMap.needsUpdate = true;
    render();
  }

  // ---- Première image complète dès le chargement ----
  setView(view);
  applySize();
  setNight(night); // dessine la première image
  ro.observe(canvas);

  return {
    flyTo,
    setNight,
    startTour,
    stopTour,
    toggleTour() {
      if (touring) stopTour();
      else startTour();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(anim);
      cancelAnimationFrame(tourRaf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
    },
  };
}
