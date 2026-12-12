import * as THREE from 'three';
import { SHAFT_BASE, SHAFT_TOP, SHAFT_H, TOTAL_H, HILL_PEAK } from './dims';
import { hillY } from './cloth';
import type { TransformKey } from './facts';

const label = (text: string): THREE.Sprite => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 48;
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  g.fillStyle = 'rgba(10,26,18,0.85)';
  g.fillRect(0, 0, 128, 48);
  g.fillStyle = '#f2ead6';
  g.font = '700 28px system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 64, 26);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  s.scale.set(10, 3.75, 1);
  return s;
};

const cow = (): THREE.Group => {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.9, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 1 }),
  );
  body.position.y = 1.0;
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.5, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 1 }),
  );
  head.position.set(1.0, 1.2, 0);
  g.add(body, head);
  for (const [x, z] of [[-0.6, 0.25], [-0.6, -0.25], [0.6, 0.25], [0.6, -0.25]] as const) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.7, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x3a281a, roughness: 1 }),
    );
    leg.position.set(x, 0.35, z);
    g.add(leg);
  }
  return g;
};

// Per-fact scene states. Each transform is a prebuilt group toggled by apply(); update() drives
// the time-based bits (aluminum glint pulse, earthquake shudder).
export function createTransforms(scene: THREE.Scene, monument: THREE.Group, renderer: THREE.WebGLRenderer) {
  const root = new THREE.Group();
  scene.add(root);

  // glint: a light at the tip that pulses when the aluminum fact is showing.
  const glint = new THREE.PointLight(0xffffff, 0, 60, 2);
  glint.position.set(0, TOTAL_H + HILL_PEAK + 2, 0);
  root.add(glint);

  // plumb: a vertical reference line beside a faint exaggerated-lean ghost line.
  const plumb = new THREE.Group();
  const vline = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 40, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  vline.position.set(SHAFT_BASE / 2 + 3, 20, 0);
  const lean = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 40, 6),
    new THREE.MeshBasicMaterial({ color: 0xff5544, transparent: true, opacity: 0.8 }),
  );
  lean.position.set(SHAFT_BASE / 2 + 3, 20, 0);
  lean.rotation.z = 0.03;
  plumb.add(vline, lean);
  root.add(plumb);

  // cattle: four low-poly cows grazing on the hill.
  const cattle = new THREE.Group();
  for (const [x, z, r] of [[24, 8, 0.4], [-20, 14, 2.2], [10, -24, 1.1], [-14, -18, 3.6]] as const) {
    const c = cow();
    c.position.set(x, hillY(Math.hypot(x, z)), z);
    c.rotation.y = r;
    cattle.add(c);
  }
  root.add(cattle);

  // ticks: a dimension line with height labels, like the 1885 engraving.
  const ticks = new THREE.Group();
  const dim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, TOTAL_H, 6),
    new THREE.MeshBasicMaterial({ color: 0xf2ead6 }),
  );
  dim.position.set(SHAFT_BASE / 2 + 8, TOTAL_H / 2, 0);
  ticks.add(dim);
  for (const ft of [150, 300, 450, 555]) {
    const y = ft * 0.3048 + HILL_PEAK;
    const s = label(`${ft}'`);
    s.position.set(SHAFT_BASE / 2 + 14, y, 0);
    ticks.add(s);
  }
  root.add(ticks);

  // cracks: dark fracture decals lying flat on the two visible shaft faces, at the true
  // half-width for their height so they hug the taper instead of floating off it.
  const cracks = new THREE.Group();
  const crackMat = new THREE.MeshBasicMaterial({ color: 0x2a2622 });
  const halfW = (y: number): number => (SHAFT_BASE + (SHAFT_TOP - SHAFT_BASE) * (y / SHAFT_H)) / 2;
  for (const [y, slant] of [[110, 0.3], [125, -0.2], [140, 0.5]] as const) {
    const wx = halfW(y) + 0.06;
    const gx = new THREE.PlaneGeometry(0.5, 12);
    gx.rotateZ(slant);
    gx.rotateY(Math.PI / 2);
    const mx = new THREE.Mesh(gx, crackMat);
    mx.position.set(wx, y + HILL_PEAK, 1.5);
    cracks.add(mx);

    const gz = new THREE.PlaneGeometry(0.5, 12);
    gz.rotateZ(slant);
    const mz = new THREE.Mesh(gz, crackMat);
    mz.position.set(1.5, y + HILL_PEAK, wx);
    cracks.add(mz);
  }
  root.add(cracks);

  // marker: a ring on the ground at the cornerstone (east base).
  const marker = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.12, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xe2ab2f }),
  );
  marker.rotation.x = -Math.PI / 2;
  marker.position.set(SHAFT_BASE / 2 + 2, HILL_PEAK + 0.1, 0);
  root.add(marker);

  // band: a glowing ring at the 150 ft quarry break.
  const bandY = 45.72 + HILL_PEAK;
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(SHAFT_BASE / 2 + 0.4, 0.15, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0xff8833 }),
  );
  band.rotation.x = -Math.PI / 2;
  band.position.y = bandY;
  root.add(band);

  // cutaway: clip the +x half of the monument and reveal a simple interior.
  renderer.localClippingEnabled = true;
  const clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const interior = new THREE.Group();
  const shaftCore = new THREE.Mesh(
    new THREE.BoxGeometry(2, TOTAL_H, 2),
    new THREE.MeshStandardMaterial({ color: 0x8a8478, roughness: 1 }),
  );
  shaftCore.position.y = TOTAL_H / 2;
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b6458, roughness: 1 }),
  );
  deck.position.y = 152;
  interior.add(shaftCore, deck);
  interior.visible = false;
  root.add(interior);

  const groups: Record<TransformKey, THREE.Object3D | null> = {
    none: null,
    glint,
    plumb,
    cattle,
    ticks,
    cracks,
    marker,
    band,
    cutaway: null,
  };

  let current: TransformKey = 'none';
  let shudder = 0;
  let t = 0;

  const apply = (key: TransformKey): void => {
    current = key;
    for (const [k, obj] of Object.entries(groups)) {
      if (obj) obj.visible = k === key;
    }
    interior.visible = key === 'cutaway';
    const marble = (monument.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
    marble.clippingPlanes = key === 'cutaway' ? [clip] : [];
    if (key === 'cracks') shudder = 0.6;
  };

  const update = (dt: number): void => {
    t += dt;
    if (current === 'glint') glint.intensity = 20 + 14 * Math.sin(t * 6);
    else glint.intensity = 0;
    if (shudder > 0) {
      shudder -= dt;
      monument.position.x = Math.sin(t * 60) * 0.06 * Math.max(0, shudder);
      monument.position.z = Math.cos(t * 55) * 0.06 * Math.max(0, shudder);
    } else {
      monument.position.x = 0;
      monument.position.z = 0;
    }
  };

  return { apply, update };
}