import * as THREE from 'three';
import {finishOf} from './finishes.js';
import {hatShape} from './hat-shape.js';
import {fitHatVariant} from './hat-model.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
// Each preview clone shares its original's geometry and textures. Keep only recently
// viewed originals in memory on a long shopping trip; HTTP still caches the GLBs.
const models = new Map();
const colourways = new WeakMap();
function disposeModel(model) {
  const resources = new Set();
  model.traverse(node => {
    if (node.geometry) resources.add(node.geometry);
    for (const material of [].concat(node.material ?? [])) {
      resources.add(material);
      for (const dye of colourways.get(material)?.values() ?? []) resources.add(dye);
      for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
    }
  });
  for (const resource of resources) resource.dispose();
}
function getModel(url) {
  let request = models.get(url);
  if (request) models.delete(url);
  else request = loader.loadAsync(url).then(({scene}) => {
    // Outdoor terrain is a global vertex shader. Never warp a preview or
    // bend furniture whose world transform already follows the pavement.
    scene.traverse(node => {
      for (const material of [].concat(node.material ?? [])) {
        material.defines = {...material.defines, BANPO_RIGID:1};
      }
    });
    return scene;
  }).catch(error => {
    if (models.get(url) === request) models.delete(url);
    throw error;
  });
  models.set(url, request);
  if (models.size > 8) {
    const oldest = models.keys().next().value;
    models.get(oldest).then(disposeModel, () => {});
    models.delete(oldest);
  }
  return request;
}

// Reuse the same source geometry for the shopping window, bag and street.
export async function productModel(item) {
  const file = item.model?.split('/').pop() ?? item.shape + '.glb';
  if (!/^[a-z0-9_-]+\.glb$/i.test(file)) throw new Error('상품 모형 경로 오류');
  const url = new URL('../../assets/models/shopping-goods/' + file, import.meta.url);
  const model = (await getModel(url.href)).clone();
  if (item.shape === 'hat' && item.name) fitHatVariant(model,hatShape(item.name));
  const finish = finishOf(item);
  if (finish && finish.color !== finish.original) {
    // Objects cloned from the LRU share materials. Recolour only the named
    // fabric of this instance so another SKU (or a placed item) stays intact.
    model.traverse(mesh => {
      if (mesh.material?.name !== finish.material) return;
      const source = mesh.material;
      if (!colourways.has(source)) colourways.set(source,new Map());
      const dyes = colourways.get(source);
      if (!dyes.has(finish.color)) {
        const dyed = source.clone();
        dyed.color.setHex(finish.color);
        dyes.set(finish.color,dyed);
      }
      mesh.material = dyes.get(finish.color);
    });
  }
  const bounds = new THREE.Box3().setFromObject(model);
  if (bounds.isEmpty()) throw new Error('상품 모델에 메시가 없습니다.');
  const size = bounds.getSize(new THREE.Vector3());
  return { model, bounds, longest:Math.max(size.x,size.y,size.z) };
}

// Keep colour temperature and key direction identical on both sides of
// the fitting room toggle. Other merchandise retains the display lights.
export function fittingLights() {
  const lights = new THREE.Group();
  const key = new THREE.DirectionalLight(0xfff8f3, 2.2);
  key.position.set(-.86, .72, .69);
  const fill = new THREE.DirectionalLight(0xe4eeff, .5);
  fill.position.set(.82, .13, .47);
  const rim = new THREE.DirectionalLight(0xd7e7ff, 2.75);
  rim.position.set(.65, .37, -.79);
  lights.add(key, fill, rim, new THREE.AmbientLight(0xffffff, .23),
    new THREE.HemisphereLight(0xf5f8ff, 0xf8e7dc, .45));
  return lights;
}

// The shop and bag are mutually exclusive dialogs. Move one canvas between
// them so the fitting room's textures only need one upload to the GPU.
let sharedRenderer;
export function createProductView(host) {
  if (!sharedRenderer) {
    sharedRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    sharedRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    sharedRenderer.setClearColor(0, 0);
  }
  const renderer = sharedRenderer, canvas = renderer.domElement;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, .01, 20);
  const stage = new THREE.Group();
  const fitting = fittingLights(), display = new THREE.Group();
  scene.add(stage, fitting, display);
  display.add(new THREE.HemisphereLight(0xfff6df, 0xd4c5ae, 2.1));
  const key = new THREE.DirectionalLight(0xfff3dd, 2.4);
  key.position.set(-2, 4, 3);
  display.add(key);
  const fill = new THREE.DirectionalLight(0xe5f2ff, 1.2);
  fill.position.set(3, 2, -3);
  display.add(fill);
  let version = 0, dragging = null, preview = null;
  const size = new THREE.Vector2();
  function draw() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    if (canvas.parentNode !== host) host.prepend(canvas);
    renderer.getSize(size);
    if (w !== size.x || h !== size.y) renderer.setSize(w, h, false);
    if (preview) return preview.draw(renderer, w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  new ResizeObserver(draw).observe(host);
  host.addEventListener('pointerdown', e => {
    if (e.target !== canvas) return;
    dragging = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  host.addEventListener('pointermove', e => {
    if (dragging === null) return;
    const delta = (e.clientX - dragging) * .014;
    if (preview) preview.rotate(delta);
    else stage.rotation.y += delta;
    dragging = e.clientX;
    draw();
  });
  host.addEventListener('lostpointercapture', () => { dragging = null; });
  function present(room = null) {
    version++;
    dragging = null;
    stage.clear();
    preview = room;
    draw();
  }
  function clear() { present(); }
  async function show(item) {
    clear();
    const ticket = version;
    const {model,bounds,longest} = await productModel(item);
    if (ticket !== version) return;
    const scale = 1.14 / longest;
    const fit = new THREE.Group();
    fit.add(model);
    fit.scale.setScalar(scale);
    fit.position.copy(bounds.getCenter(new THREE.Vector3())).multiplyScalar(-scale);
    stage.rotation.y = 0;
    // Look down on the keyboard so the white keys stay visible at phone sizes.
    fitting.visible = !!finishOf(item);
    display.visible = !fitting.visible;
    if (fitting.visible && !['hat','shoe','clog','ankleboot','loafer','scarf','watch','runningwatch'].includes(item.shape)) {
      camera.position.set(.45,.24,2.33);
    } else camera.position.set(1.2, item.shape === 'piano' ? 1.35 : .82, 2.1);
    camera.lookAt(0, 0, 0);
    stage.add(fit);
    draw();
  }
  return { show, clear, present, draw };
}
