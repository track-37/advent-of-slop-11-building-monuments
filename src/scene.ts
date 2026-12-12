import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildMonument } from './monument';
import { buildEnvironment } from './cloth';
import { buildFlagRing } from './flags';
import { makeMarble } from './materials';
import { createTransforms } from './transforms';
import { HUMAN_H, CUBE, TOTAL_H, HILL_PEAK } from './dims';
import type { Viewpoint, TransformKey } from './facts';

export type Stage = {
  flyTo: (v: Viewpoint) => void;
  setTransform: (k: TransformKey) => void;
  camera: THREE.PerspectiveCamera;
};

const ease = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);

// The stage: renderer, camera, lights, the cloth/hill environment and the monument, plus a
// cinematic camera-flight system the facts pane drives.
export function createStage(container: HTMLElement): Stage {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fb6c4);

  // A soft sky/ground environment so PBR metal (the aluminum tip) has something to reflect.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envCanvas = document.createElement('canvas');
  envCanvas.width = 64;
  envCanvas.height = 32;
  const eg = envCanvas.getContext('2d') as CanvasRenderingContext2D;
  const grad = eg.createLinearGradient(0, 0, 0, 32);
  grad.addColorStop(0, '#bcd6e4');
  grad.addColorStop(0.5, '#dfeaf2');
  grad.addColorStop(0.55, '#9fb6c4');
  grad.addColorStop(1, '#6f8f5a');
  eg.fillStyle = grad;
  eg.fillRect(0, 0, 64, 32);
  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  scene.environment = pmrem.fromEquirectangular(envTex).texture;
  scene.environmentIntensity = 0.6;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.5, 4000);
  camera.position.set(0, HILL_PEAK + 95, 320);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, HILL_PEAK + TOTAL_H * 0.5, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 5;
  controls.maxDistance = 900;
  controls.maxPolarAngle = Math.PI * 0.495;

  scene.add(buildEnvironment());
  scene.add(buildFlagRing());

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
  scene.add(new THREE.HemisphereLight(0xdfeaf2, 0x8a8a80, 0.75));

  const monument = buildMonument(makeMarble());
  monument.position.y = HILL_PEAK;
  monument.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  scene.add(monument);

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

  // Cinematic flights: eased lerp of camera position and orbit target; any user input cancels.
  const clock = new THREE.Clock();
  const flight = {
    active: false,
    t: 0,
    dur: 1.4,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTgt: new THREE.Vector3(),
    toTgt: new THREE.Vector3(),
  };
  const flyTo = (v: Viewpoint): void => {
    flight.fromPos.copy(camera.position);
    flight.toPos.set(v.pos[0], v.pos[1], v.pos[2]);
    flight.fromTgt.copy(controls.target);
    flight.toTgt.set(v.target[0], v.target[1], v.target[2]);
    flight.t = 0;
    flight.active = true;
  };
  controls.addEventListener('start', () => {
    flight.active = false;
  });

  const transforms = createTransforms(scene, monument, renderer);
  let transform: TransformKey = 'none';
  const setTransform = (k: TransformKey): void => {
    transform = k;
    transforms.apply(k);
  };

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
    const dt = Math.min(clock.getDelta(), 0.1);
    if (flight.active) {
      flight.t = Math.min(1, flight.t + dt / flight.dur);
      const e = ease(flight.t);
      camera.position.lerpVectors(flight.fromPos, flight.toPos, e);
      controls.target.lerpVectors(flight.fromTgt, flight.toTgt, e);
      if (flight.t >= 1) flight.active = false;
    }
    transforms.update(dt);
    controls.update();
    renderer.render(scene, camera);
  });

  (window as unknown as { __calib?: unknown }).__calib = {
    revision: THREE.REVISION,
    totalH: TOTAL_H,
    transform: () => transform,
    cam: () => camera.position.toArray(),
    setView: (pos: [number, number, number], target: [number, number, number]): void => {
      camera.position.set(pos[0], pos[1], pos[2]);
      controls.target.set(target[0], target[1], target[2]);
      controls.update();
    },
  };

  return { flyTo, setTransform, camera };
}