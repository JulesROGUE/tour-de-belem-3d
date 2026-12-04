// Textures générées en code (CanvasTexture) : aucune image téléchargée.
import * as THREE from 'three';
import { rng } from './helpers.js';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finish(c, { repeat = [1, 1], color = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Appareil de calcaire lioz : tuile de 4 m × 4 m, assises de 50 cm, blocs de 0,7 à 1,6 m. */
export function masonryTexture() {
  const [c, g] = canvas(512, 512);
  const rand = rng(11);
  g.fillStyle = '#b9ad95';
  g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    let x = -rand() * 120;
    while (x < 512) {
      const w = 90 + rand() * 115;
      const light = 79 + rand() * 9;
      const sat = 16 + rand() * 12;
      const hue = 38 + rand() * 8;
      g.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`;
      for (const off of [0, 512]) g.fillRect(x + 1.5 - off, row * 64 + 1.5, w - 3, 61);
      x += w;
    }
  }
  // Patine : coulures grises et légères taches.
  for (let i = 0; i < 70; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const h = 30 + rand() * 140;
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, 'rgba(90,85,75,0.16)');
    grad.addColorStop(1, 'rgba(90,85,75,0)');
    g.fillStyle = grad;
    g.fillRect(x, y, 4 + rand() * 14, h);
  }
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = rand() < 0.5 ? 'rgba(255,255,250,0.10)' : 'rgba(70,65,55,0.08)';
    g.fillRect(rand() * 512, rand() * 512, 2, 2);
  }
  return finish(c);
}

/** Torsade des cordons manuélins (bandes obliques). */
export function ropeTexture() {
  const [c, g] = canvas(64, 64);
  g.fillStyle = '#d9cfb9';
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#9f937b';
  g.lineWidth = 7;
  for (let k = -2; k < 4; k++) {
    g.beginPath();
    g.moveTo(k * 32, 64);
    g.lineTo(k * 32 + 64, 0);
    g.stroke();
  }
  return finish(c);
}

/** Balustrade ajourée de la loggia : quadrilobes percés (sert de alphaMap). */
export function balustradeAlpha() {
  const [c, g] = canvas(128, 64);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#000';
  for (const cx of [32, 96]) {
    for (const [dx, dy] of [[0, -11], [0, 11], [-11, 0], [11, 0]]) {
      g.beginPath();
      g.arc(cx + dx, 34 + dy, 9.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = '#fff';
  for (const cx of [32, 96]) {
    g.beginPath();
    g.arc(cx, 34, 4, 0, Math.PI * 2);
    g.fill();
  }
  return finish(c, { color: false });
}

/** Rides de l'eau du Tage. */
export function waterTexture() {
  const [c, g] = canvas(256, 256);
  const rand = rng(5);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 10 + rand() * 34;
    g.strokeStyle = rand() < 0.55 ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.09)';
    g.lineWidth = 1 + rand() * 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + w / 2, y - 2, x + w, y);
    g.stroke();
    if (x + w > 256) {
      g.beginPath();
      g.moveTo(x - 256, y);
      g.quadraticCurveTo(x - 256 + w / 2, y - 2, x - 256 + w, y);
      g.stroke();
    }
  }
  return finish(c, { repeat: [90, 90] });
}

/** Grain de roche du socle. */
export function rockTexture() {
  const [c, g] = canvas(128, 128);
  const rand = rng(3);
  g.fillStyle = '#6b6457';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const l = 25 + rand() * 30;
    g.fillStyle = `hsla(${40 + rand() * 30}, 10%, ${l}%, 0.5)`;
    g.fillRect(rand() * 128, rand() * 128, 2 + rand() * 6, 2 + rand() * 4);
  }
  return finish(c);
}
