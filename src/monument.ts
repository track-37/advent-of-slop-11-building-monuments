import * as THREE from 'three';
import { SHAFT_BASE, SHAFT_TOP, SHAFT_H, PYR_H } from './dims';

// A 4-sided cylinder's vertices sit on the circumscribed circle, so a square of side s
// has circumradius s * sqrt(1/2). Rotating by 45 deg puts the flat faces on the axes.
const CIRC = Math.SQRT1_2;

// Grey-box massing for the calibration pass: tapered square shaft + pyramidion cap.
// Real materials, joints and detail replace this in later rounds; the silhouette is final.
export function buildMonument(): THREE.Group {
  const group = new THREE.Group();
  const grey = new THREE.MeshStandardMaterial({ color: 0xc9c2b6, roughness: 0.95, metalness: 0 });

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(SHAFT_TOP * CIRC, SHAFT_BASE * CIRC, SHAFT_H, 4, 1, false),
    grey,
  );
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = SHAFT_H / 2;
  group.add(shaft);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(SHAFT_TOP * CIRC, PYR_H, 4, 1, false), grey);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = SHAFT_H + PYR_H / 2;
  group.add(cap);

  return group;
}