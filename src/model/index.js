// Assemble la tour de Belém : donjon, bastion, guérites.
import * as THREE from 'three';
import { buildTower } from './tower.js';
import { buildBastion } from './bastion.js';
import { buildGuaritas } from './guaritas.js';

export function buildTorreDeBelem(mats) {
  const group = new THREE.Group();
  group.name = 'torre-de-belem';
  group.add(buildBastion(mats));
  group.add(buildTower(mats));
  group.add(buildGuaritas(mats));
  return group;
}
