import * as THREE from 'three';
import { SHAFT_BASE, SHAFT_TOP, SHAFT_H, PYR_H } from './dims';

// A 4-sided cylinder's vertices sit on the circumscribed circle, so a square of side s
// has circumradius s * sqrt(1/2). Rotating by 45 deg puts the flat faces on the axes.
const CIRC = Math.SQRT1_2;

// Massing: tapered square shaft + pyramidion cap. The silhouette is final; detail (joints,
// entrance, windows, tip) and material are layered on in later rounds.
export function buildMonument(material: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(SHAFT_TOP * CIRC, SHAFT_BASE * CIRC, SHAFT_H, 4, 1, false),
    material,
  );
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = SHAFT_H / 2;
  group.add(shaft);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(SHAFT_TOP * CIRC, PYR_H, 4, 1, false), material);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = SHAFT_H + PYR_H / 2;
  group.add(cap);

  return group;
}