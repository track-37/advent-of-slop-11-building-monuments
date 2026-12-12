import * as THREE from 'three';
import { makeCloth, makeGrass } from './materials';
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

// A seamless studio cyclorama: floor sweeping up into a back wall, extruded across X.
function buildSweep(material: THREE.Material): THREE.Mesh {
  const profile: Array<[number, number]> = [];
  for (let z = 320; z >= -120; z -= 40) profile.push([z, 0]);
  for (let t = 0.1; t <= 1.001; t += 0.1) {
    const a = t * Math.PI * 0.5;
    profile.push([-120 - 90 * Math.sin(a), 90 - 90 * Math.cos(a)]);
  }
  for (let y = 130; y <= 460; y += 60) profile.push([-210, y]);

  const W = 700;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < profile.length; i++) {
    const [z, y] = profile[i] as [number, number];
    pos.push(-W, y, z, W, y, z);
  }
  for (let i = 0; i < profile.length - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

// The grassy hill: a displaced plane whose centre plateau carries the monument.
function buildHill(material: THREE.Material): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(240, 240, 80, 80);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setY(i, hillY(Math.hypot(x, z)));
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

export function buildEnvironment(): THREE.Group {
  const group = new THREE.Group();
  group.add(buildSweep(makeCloth()));
  group.add(buildHill(makeGrass()));
  return group;
}