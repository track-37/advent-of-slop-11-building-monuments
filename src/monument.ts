import * as THREE from 'three';
import { SHAFT_BASE, SHAFT_TOP, SHAFT_H, PYR_H, TOTAL_H } from './dims';

// A 4-sided cylinder's vertices sit on the circumscribed circle, so a square of side s
// has circumradius s * sqrt(1/2). Rotating by 45 deg puts the flat faces on the axes.
const CIRC = Math.SQRT1_2;

// Massing: tapered square shaft + truncated pyramidion + seated aluminum tip + base stone and
// walkway. The silhouette follows HABS DC-428 measured dimensions.
export function buildMonument(material: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(SHAFT_TOP * CIRC, SHAFT_BASE * CIRC, SHAFT_H, 4, 1, false),
    material,
  );
  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = SHAFT_H / 2;
  group.add(shaft);

  // Truncated pyramidion: a flat top so the aluminum tip seats on it instead of floating.
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, SHAFT_TOP * CIRC, PYR_H, 4, 1, false),
    material,
  );
  cap.rotation.y = Math.PI / 4;
  cap.position.y = SHAFT_H + PYR_H / 2;
  group.add(cap);

  // The cast aluminum tip, seated on the flat top.
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.9, 1.6, 4),
    new THREE.MeshStandardMaterial({ color: 0xe4e4e2, roughness: 0.35, metalness: 1 }),
  );
  tip.rotation.y = Math.PI / 4;
  tip.position.y = TOTAL_H + 0.8;
  group.add(tip);

  // Base stone: a low moulding and a wider step the shaft rises from.
  const mould = new THREE.Mesh(
    new THREE.CylinderGeometry((SHAFT_BASE + 1.6) * CIRC, (SHAFT_BASE + 1.6) * CIRC, 0.8, 4, 1, false),
    material,
  );
  mould.rotation.y = Math.PI / 4;
  mould.position.y = 0.4;
  group.add(mould);
  const step = new THREE.Mesh(
    new THREE.CylinderGeometry((SHAFT_BASE + 4) * CIRC, (SHAFT_BASE + 4) * CIRC, 0.4, 4, 1, false),
    material,
  );
  step.rotation.y = Math.PI / 4;
  step.position.y = 0.2;
  group.add(step);

  // Paved walkway apron around the base.
  const apron = new THREE.Mesh(
    new THREE.RingGeometry(SHAFT_BASE / 2 + 2.2, 20, 48),
    new THREE.MeshStandardMaterial({ color: 0xb9b4a8, roughness: 1 }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = 0.06;
  apron.receiveShadow = true;
  group.add(apron);

  // The east entrance: a dark recessed portal with a marble lintel, above the base moulding.
  const portal = new THREE.Mesh(
    new THREE.PlaneGeometry(1.83, 2.44),
    new THREE.MeshStandardMaterial({ color: 0x24221f, roughness: 0.9 }),
  );
  portal.rotation.y = Math.PI / 2;
  portal.position.set(SHAFT_BASE / 2 + 0.06, 2.02, 0);
  group.add(portal);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 2.4), material);
  lintel.position.set(SHAFT_BASE / 2 + 0.05, 3.44, 0);
  group.add(lintel);

  return group;
}