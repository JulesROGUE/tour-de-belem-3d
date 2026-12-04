// Matériaux partagés : calcaire lioz (crème), socle rocheux, ouvertures, métal de la passerelle…
import * as THREE from 'three';
import { masonryTexture, ropeTexture, balustradeAlpha, rockTexture } from './textures.js';

export function createMaterials() {
  const masonry = masonryTexture();
  const stone = new THREE.MeshStandardMaterial({ map: masonry, color: 0xffffff, roughness: 0.9, metalness: 0 });
  const stoneDark = new THREE.MeshStandardMaterial({ map: masonry, color: 0xb3aa98, roughness: 0.95 });
  const rope = new THREE.MeshStandardMaterial({ map: ropeTexture(), color: 0xf2ece0, roughness: 0.85 });
  const rockMap = rockTexture();
  rockMap.repeat.set(1, 1);
  const rock = new THREE.MeshStandardMaterial({ map: rockMap, color: 0x8c8474, roughness: 1 });
  const window = new THREE.MeshStandardMaterial({ color: 0x2a2621, roughness: 0.7, emissive: 0x000000 });
  const loggiaInner = new THREE.MeshStandardMaterial({ map: masonry, color: 0x8f8574, roughness: 0.95, emissive: 0x000000 });
  const balAlpha = balustradeAlpha();
  balAlpha.repeat.set(9, 1);
  const balustrade = new THREE.MeshStandardMaterial({
    color: 0xeee6d6,
    roughness: 0.85,
    alphaMap: balAlpha,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  const metal = new THREE.MeshStandardMaterial({ color: 0x7b3a2c, roughness: 0.6, metalness: 0.35 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6d5a45, roughness: 0.9 });
  const pole = new THREE.MeshStandardMaterial({ color: 0xd8d8d2, roughness: 0.4, metalness: 0.6 });
  return { stone, stoneDark, rope, rock, window, loggiaInner, balustrade, metal, wood, pole };
}

/** Fenêtres et loggia éclairées la nuit. */
export function setNightMaterials(m, night) {
  m.window.color.set(night ? 0x3a2a18 : 0x2a2621);
  m.window.emissive.set(night ? 0xffa64d : 0x000000);
  m.window.emissiveIntensity = night ? 1.25 : 0;
  m.loggiaInner.emissive.set(night ? 0xff9a3d : 0x000000);
  m.loggiaInner.emissiveIntensity = night ? 0.55 : 0;
}
