import * as THREE from 'three';
import { makeGrass } from './materials';
import { HILL_PEAK } from './dims';

const smoothstep = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Height of the grassy mound the monument stands on: a flat plateau under the plinth, falling
// away to the cloth floor.
export function hillY(r: number): number {
  const mound = HILL_PEAK * (1 - smoothstep(18, 95, r));
  // Dip the skirt below the cloth floor so the two never share a plane (z-fighting).
  return mound - 0.4 * smoothstep(90, 120, r);
}

// The grassy hill: a round radial mound whose centre plateau carries the monument, so its edge
// is a clean circle against the webpage backdrop rather than a hard square.
function buildHill(material: THREE.Material): THREE.Mesh {
  const RINGS = 28;
  const SEG = 72;
  const R = 95;
  const pos: number[] = [0, hillY(0), 0];
  const idx: number[] = [];
  for (let i = 1; i <= RINGS; i++) {
    const r = (i / RINGS) * R;
    const y = hillY(r);
    for (let j = 0; j < SEG; j++) {
      const a = (j / SEG) * Math.PI * 2;
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
    }
  }
  // Fan for the centre ring.
  for (let j = 0; j < SEG; j++) {
    const a = 1 + j;
    const b = 1 + ((j + 1) % SEG);
    idx.push(0, b, a);
  }
  // Quads between consecutive rings.
  for (let i = 0; i < RINGS - 1; i++) {
    const base = 1 + i * SEG;
    const next = base + SEG;
    for (let j = 0; j < SEG; j++) {
      const j2 = (j + 1) % SEG;
      idx.push(base + j, next + j, next + j2, base + j, next + j2, base + j2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

export function buildEnvironment(): THREE.Group {
  const group = new THREE.Group();
  group.add(buildHill(makeGrass()));
  return group;
}