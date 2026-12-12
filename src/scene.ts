import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildMonument } from './monument';
import { HUMAN_H, CUBE, TOTAL_H } from './dims';

// The stage: renderer, camera, lights, ground and the calibration props (a 1.8 m human and a
// 10 cm cube) that let us check scale against a reference photo before any beauty work.
export function createStage(container: HTMLElement): void {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fb6c4);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.5, 4000);
  camera.position.set(0, 95, 320);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, TOTAL_H * 0.5, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 5;
  controls.maxDistance = 900;
  controls.maxPolarAngle = Math.PI * 0.495;

  // Ground.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(900, 48),
    new THREE.MeshStandardMaterial({ color: 0x8a9a7b, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Lights: one sun plus a sky/ground fill.
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.4);
  sun.position.set(140, 260, 120);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -120;
  sun.shadow.camera.right = 120;
  sun.shadow.camera.top = 220;
  sun.shadow.camera.bottom = -40;
  sun.shadow.camera.far = 900;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xdfeaf2, 0x8a9a7b, 0.9));

  // The monument massing.
  const monument = buildMonument();
  monument.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  scene.add(monument);

  // Calibration props: a human and a 10 cm cube at the base, for scale.
  const human = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.22, HUMAN_H - 0.44, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x3050a0, roughness: 0.8 }),
  );
  human.position.set(14, HUMAN_H / 2, 14);
  human.castShadow = true;
  scene.add(human);

  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(CUBE, CUBE, CUBE),
    new THREE.MeshStandardMaterial({ color: 0xd04030, roughness: 0.6 }),
  );
  cube.position.set(16, CUBE / 2, 14);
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
  };
}