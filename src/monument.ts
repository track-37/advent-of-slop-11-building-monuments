import * as THREE from 'three';
import { SHAFT_BASE, SHAFT_TOP, SHAFT_H, PYR_H, TOTAL_H } from './dims';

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

  // The cast aluminum tip at the very apex.
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.5, 4),
    new THREE.MeshStandardMaterial({ color: 0xe4e4e2, roughness: 0.35, metalness: 1 }),
  );
  tip.rotation.y = Math.PI / 4;
  tip.position.y = TOTAL_H + 0.5;
  group.add(tip);

  // The east entrance: a dark recessed portal with a marble lintel, as in the HABS photo.
  const portal = new THREE.Mesh(
    new THREE.PlaneGeometry(1.83, 2.44),
    new THREE.MeshStandardMaterial({ color: 0x24221f, roughness: 0.9 }),
  );
  portal.rotation.y = Math.PI / 2;
  portal.position.set(SHAFT_BASE / 2 + 0.06, 1.22, 0);
  group.add(portal);

  const lintel = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.4, 2.4),
    material,
  );
  lintel.position.set(SHAFT_BASE / 2 + 0.05, 2.6, 0);
  group.add(lintel);

  return group;
}