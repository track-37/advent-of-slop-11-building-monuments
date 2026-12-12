import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildMonument } from './monument';
import { buildEnvironment } from './cloth';
import { buildFlagRing } from './flags';
import { makeMarble } from './materials';
import { HUMAN_H, CUBE, TOTAL_H, HILL_PEAK } from './dims';

// The stage: renderer, camera, lights, the cloth/hill environment and the monument.
export function createStage(container: HTMLElement): void {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fb6c4);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.5, 4000);
  camera.position.set(0, HILL_PEAK + 95, 320);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, HILL_PEAK + TOTAL_H * 0.5, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 5;
  controls.maxDistance = 900;
  controls.maxPolarAngle = Math.PI * 0.495;

  // Environment: green cloth sweep + grassy hill.
  scene.add(buildEnvironment());

  // Lights: one sun plus a sky/ground fill.
  const sun = new THREE.DirectionalLight(0xfff2dc, 2.6);
  sun.position.set(140, 260, 120);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -140;
  sun.shadow.camera.right = 140;
  sun.shadow.camera.top = 240;
  sun.shadow.camera.bottom = -60;
  sun.shadow.camera.far = 1000;
  scene.add(sun);
  // Neutral ground bounce so the grass does not tint the white marble green.
  scene.add(new THREE.HemisphereLight(0xdfeaf2, 0x8a8a80, 0.75));

  // The monument, standing on the hill plateau.
  const monument = buildMonument(makeMarble());
  monument.position.y = HILL_PEAK;
  monument.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  scene.add(monument);
  scene.add(buildFlagRing());

  // Calibration props on the plateau.
  const human = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.22, HUMAN_H - 0.44, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x3050a0, roughness: 0.8 }),
  );
  human.position.set(14, HILL_PEAK + HUMAN_H / 2, 14);
  human.castShadow = true;
  scene.add(human);

  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(CUBE, CUBE, CUBE),
    new THREE.MeshStandardMaterial({ color: 0xd04030, roughness: 0.6 }),
  );
  cube.position.set(16, HILL_PEAK + CUBE / 2, 14);
  scene.add(cube);

  const resize = (): void => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
  });

  (window as unknown as { __calib?: unknown }).__calib = {
    revision: THREE.REVISION,
    totalH: TOTAL_H,
    cam: () => camera.position.toArray(),
    setView: (pos: [number, number, number], target: [number, number, number]): void => {
      camera.position.set(pos[0], pos[1], pos[2]);
      controls.target.set(target[0], target[1], target[2]);
      controls.update();
    },
  };
}