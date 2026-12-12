import * as THREE from 'three';
import { hillY } from './cloth';

// A simplified US flag drawn to a canvas: 13 stripes + blue canton with star dots. At the
// distance the ring is viewed from, this reads as "US flags" without a texture download.
function flagTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 80;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const stripe = 80 / 13;
  for (let i = 0; i < 13; i++) {
    g.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff';
    g.fillRect(0, i * stripe, 128, stripe + 1);
  }
  g.fillStyle = '#3c3b6e';
  g.fillRect(0, 0, 128 * 0.4, stripe * 7);
  g.fillStyle = '#ffffff';
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 6; col++) {
      g.beginPath();
      g.arc(8 + col * 8, 6 + row * 10, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// The ring of 50 US flags that circles the monument in nearly every photograph.
export function buildFlagRing(radius = 30): THREE.Group {
  const group = new THREE.Group();
  const count = 50;
  const poleH = 6;

  const poleMat = new THREE.MeshStandardMaterial({ color: 0xcfd2d6, roughness: 0.4, metalness: 0.6 });
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.07, poleH, 6), poleMat, count);
  const flagMat = new THREE.MeshStandardMaterial({ map: flagTexture(), roughness: 0.9, side: THREE.DoubleSide });
  const flags = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.1, 0.7), flagMat, count);

  const dummy = new THREE.Object3D();
  const ground = hillY(radius);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const x = Math.cos(a) * radius;
    const z = Math.sin(a) * radius;

    dummy.position.set(x, ground + poleH / 2, z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);

    // Hang the flag from the pole top, extending tangentially so it reads attached, not a sign.
    const tx = -Math.sin(a);
    const tz = Math.cos(a);
    dummy.position.set(x + tx * 0.62, ground + poleH - 0.45, z + tz * 0.62);
    dummy.rotation.set(0, Math.PI / 2 - a, 0);
    dummy.updateMatrix();
    flags.setMatrixAt(i, dummy.matrix);
  }
  poles.instanceMatrix.needsUpdate = true;
  flags.instanceMatrix.needsUpdate = true;
  poles.castShadow = true;
  group.add(poles, flags);
  return group;
}