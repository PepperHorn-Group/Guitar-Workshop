// Renderer, lights, environment reflections, camera moves.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function buildScene(canvas, lite) {
  const renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: false, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xe9e6df);
  const camera = new THREE.PerspectiveCamera(40, 1, .02, 40); camera.position.set(.9, 1.95, 2.5);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: .09, minDistance: .07, maxDistance: 8, zoomToCursor: true, maxPolarAngle: Math.PI * .93, rotateSpeed: .7, zoomSpeed: .9 }); controls.target.set(-.2, .95, -.1);

  // a tiny bright loft rendered once for reflections: tall windows on the left, white walls all round
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  { const b = (c, i, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); es.add(m); };
    es.add(new THREE.Mesh(new THREE.BoxGeometry(8, 3.8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xe6e1d6).multiplyScalar(.62), side: THREE.BackSide })));
    for (const z of [-1.8, 0, 1.8]) for (const y of [-.2, .55, 1.3]) b(0xe8f2ff, 7.5, .05, .62, 1.3, -3.9, y, z); b(0x8a6038, .55, 8, .05, 6, 0, -1.85, 0); b(0xffe2b0, 9, .3, .05, .3, -.6, 1.4, .2); b(0xffe2b0, 9, .3, .05, .3, .7, 1.4, .2); for (let i = 0; i < 7; i++) b([0x8a3a24, 0x2c5a70, 0x17171a][i % 3], .5, .5, 1.4, .05, -3 + i, .4, -2.9); }
  scene.environment = pm.fromScene(es, .02).texture; scene.environmentIntensity = .72;

  const sun = new THREE.DirectionalLight(0xfff1da, 4.4); sun.position.set(-7.5, 5.6, 2.3); sun.target.position.set(-.4, .5, .1); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(lite ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -4.2, right: 4.2, top: 3.4, bottom: -3.4, near: 1, far: 16 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .006; sun.shadow.radius = 2.5;
  const lamp = new THREE.SpotLight(0xffe6c0, 7, 4, .95, .8, 1.7); lamp.position.set(.12, 2.42, .42); lamp.target.position.set(.05, .9, -.06); scene.add(lamp, lamp.target);
  lamp.castShadow = true; lamp.shadow.mapSize.setScalar(lite ? 1024 : 2048); lamp.shadow.bias = -.0005; lamp.shadow.normalBias = .003; lamp.shadow.camera.near = .4; lamp.shadow.radius = 4;
  const sky = new THREE.HemisphereLight(0xf3f6fa, 0xb08e66, 1.05); scene.add(sky); const amps = new THREE.PointLight(0xffe0b8, .5, 3, 2); amps.position.set(-2.1, 1.5, 1.0); scene.add(amps);
  const inspect = new THREE.PointLight(0xffffff, 0, 1.6, 1.6); scene.add(inspect); // follows the camera when it is close to the work
  function setEvening(on) { sun.intensity = on ? 0 : 4.4; sky.intensity = on ? .2 : 1.05; lamp.intensity = on ? 26 : 7; amps.intensity = on ? 3 : .5; scene.environmentIntensity = on ? .2 : .72; scene.background.set(on ? 0x15130f : 0xe9e6df); scene.traverse(o => { if (o.name === 'sky') o.material.color.setScalar(on ? .05 : 1); }); renderer.shadowMap.needsUpdate = true; }

  let composer = null, gtao = null, hq = false;
  function setQuality(on) {
    hq = on && !lite; if (hq && !composer) {
      const rt = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType }); composer = new EffectComposer(renderer, rt);
      composer.addPass(new RenderPass(scene, camera)); gtao = new GTAOPass(scene, camera, 4, 4); gtao.updateGtaoMaterial({ radius: .09, distanceExponent: 1.4, thickness: .6, scale: 1.15, samples: 12 }); gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 }); composer.addPass(gtao); composer.addPass(new OutputPass()); }
    resize();
  }
  let W = 2, H = 2, inset = { r: 0, b: 0 };
  function resize() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; const dpr = Math.min(devicePixelRatio || 1, lite ? 1.5 : 2);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); composer?.setPixelRatio(dpr); composer?.setSize(W, H);
    // keep the subject centred in the area the panel leaves free
    camera.aspect = W / H; camera.setViewOffset(W, H, inset.r / 2, inset.b / 2, W, H); const free = (W - inset.r) / Math.max(1, H - inset.b); camera.fov = free < 1.25 ? Math.min(68, 40 / Math.pow(free / 1.25, .6)) : 40; camera.updateProjectionMatrix();
  }
  let fly = null;
  function flyTo(pos, tgt, ms = 1100) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 1; fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...tgt), t: 0, ms: ms / 1000 }; }
  controls.addEventListener('start', () => { fly = null; });
  function update(dt) {
    if (fly) { fly.t = Math.min(1, fly.t + dt / fly.ms); const e = fly.t < .5 ? 4 * fly.t ** 3 : 1 - Math.pow(-2 * fly.t + 2, 3) / 2; camera.position.lerpVectors(fly.p0, fly.p1, e); controls.target.lerpVectors(fly.t0, fly.t1, e); if (fly.t >= 1) fly = null; }
    controls.target.clamp(new THREE.Vector3(-3.4, 0, -2.4), new THREE.Vector3(3.2, 2.9, 2.6)); controls.update();
    const d = camera.position.distanceTo(controls.target); inspect.position.copy(camera.position); inspect.intensity = d < 1.3 ? .42 * (1 - d / 1.3) : 0; camera.near = Math.max(.008, Math.min(.05, d * .05)); camera.updateProjectionMatrix();
  }
  const render = () => hq ? composer.render() : renderer.render(scene, camera);
  return { renderer, scene, camera, controls, sun, lamp, update, render, resize, flyTo, setEvening, setQuality, setInset: (r, b) => { inset = { r, b }; resize(); }, get hq() { return hq; }, size: () => [W, H] };
}
