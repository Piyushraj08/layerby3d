import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

const $ = id => document.getElementById(id);
const canvas = $('viewer');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
camera.position.set(0, 3, 7);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.4, 0);
controls.enableZoom = false; // page keeps scrolling; zoom with the buttons
controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(3, 5, 4);
scene.add(sun, new THREE.GridHelper(9, 28, 0x00e5ff, 0x165a63));

const material = new THREE.MeshStandardMaterial({ color: $('colour').value, side: THREE.DoubleSide, flatShading: true });
const holder = new THREE.Group();
scene.add(holder);

const mesh = (geometry, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  return m;
};
const box = (w, h, d, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), x, y, z);
const group = (...parts) => new THREE.Group().add(...parts);
const lathe = radii => new THREE.LatheGeometry(radii.map((r, i) => new THREE.Vector2(r, i * 2.4 / (radii.length - 1))), 64);
const extrude = (points, depth) => new THREE.ExtrudeGeometry(
  new THREE.Shape(points.map(p => new THREE.Vector2(...p))), { depth, bevelEnabled: false });

const models = {
  'Helix Vase': () => {
    const g = lathe([.5, .7, .85, .9, .85, .7, .45]);
    const p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyAxisAngle(new THREE.Vector3(0, 1, 0), v.y);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return mesh(g);
  },
  'Spur Gear': () => mesh(extrude(Array.from({ length: 64 }, (_, i) => {
    const r = i % 4 < 2 ? 1.2 : .95, a = i / 64 * Math.PI * 2;
    return [Math.cos(a) * r, Math.sin(a) * r];
  }), .4)),
  'Torus Lattice': () => mesh(new THREE.TorusKnotGeometry(1, .18, 140, 10, 3, 5)),
  'L-Bracket': () => mesh(extrude([[0, 0], [2, 0], [2, .35], [.35, .35], [.35, 2], [0, 2]], 1)),
  'Facet Lamp': () => mesh(new THREE.IcosahedronGeometry(1.2, 1)),
  'Planter Vase': () => mesh(lathe([0, .6, .75, .9, 1.05])),
  'Name Keychain': () => group(box(2, .8, .2, 0, 0, 0), mesh(new THREE.TorusGeometry(.25, .07, 12, 32), -1.2, 0, 0)),
  'Desk Organizer': () => group(box(2.4, .15, 1.4, 0, 0, 0), box(.15, 1, 1.4, -1.12, .5, 0),
    box(.15, .7, 1.4, 0, .35, 0), box(.15, 1, 1.4, 1.12, .5, 0), box(2.4, 1, .15, 0, .5, -.65)),
  'Phone Stand': () => group(box(1.8, .25, 1.4, 0, 0, 0), box(1.8, .35, .15, 0, .25, .65), box(1.5, 2, .15, 0, 1, -.3))
};

// fit any object into the chosen width, height and depth
let current;
const size = () => ['width', 'height', 'depth'].map(id => Math.min(300, Math.max(10, +$(id).value || 10)));
function fit() {
  const [w, h, d] = size(), k = 2.8 / Math.max(w, h, d);
  // measure at scale 1, otherwise an earlier resize changes the result
  holder.scale.set(1, 1, 1);
  holder.position.set(0, 0, 0);
  holder.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(current);
  const s = bounds.getSize(new THREE.Vector3());
  current.position.sub(bounds.getCenter(new THREE.Vector3()));
  holder.scale.set(w * k / s.x, h * k / s.y, d * k / s.z);
  holder.position.y = h * k / 2 + .01;
}
function show(object) {
  holder.clear();
  current = object;
  holder.scale.set(1, 1, 1);
  holder.position.set(0, 0, 0);
  holder.add(object);
  fit();
}

let product = 'Helix Vase';
function choose(name) {
  product = name;
  $('model').value = name;
  $('file').value = '';
  $('fileNote').textContent = '';
  [...$('tabs').children].forEach(b => b.setAttribute('aria-pressed', b.textContent === name));
  show(models[name]());
}
for (const name of Object.keys(models)) {
  $('model').add(new Option(name));
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: name, onclick: () => choose(name) });
  $('tabs').append(b);
}
$('model').onchange = () => choose($('model').value);
['width', 'height', 'depth'].forEach(id => $(id).oninput = () => show(current));
$('colour').oninput = () => material.color.set($('colour').value);

const zoom = f => camera.position.sub(controls.target).multiplyScalar(f).clampLength(3, 14).add(controls.target);
$('in').onclick = () => zoom(.85);
$('out').onclick = () => zoom(1.18);
$('wire').onclick = () => material.wireframe = !material.wireframe;
$('spin').onclick = () => {
  controls.autoRotate = !controls.autoRotate;
  $('spin').textContent = controls.autoRotate ? 'Pause rotation' : 'Rotate';
};

async function load(file) {
  if (!file) return;
  const note = $('fileNote');
  const type = file.name.split('.').pop().toLowerCase();
  if (!['stl', 'obj'].includes(type) || file.size > 5 * 1024 * 1024) {
    note.textContent = 'Choose an STL or OBJ file up to 5 MB.';
    return;
  }
  try {
    const object = type === 'stl'
      ? mesh(new STLLoader().parse(await file.arrayBuffer()))
      : new OBJLoader().parse(await file.text());
    object.traverse(o => { if (o.isMesh) o.material = material; });
    show(object);
    product = 'Own design: ' + file.name;
    note.textContent = file.name + ' is previewed here. Please also email it to us.';
  } catch {
    note.textContent = 'This file could not be read. Try another one.';
  }
}
$('file').onchange = () => load($('file').files[0]);
const drop = $('drop');
drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
drop.ondragleave = () => drop.classList.remove('over');
drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); load(e.dataTransfer.files[0]); };

const form = $('quoteForm');
let count = 0;
function addToCart(text) {
  const field = form.elements.message;
  const next = (field.value ? field.value + '\n' : '') + 'Order: ' + text;
  if (next.length > field.maxLength) return alert('The order message is full.');
  field.value = next;
  $('count').textContent = ++count;
}
form.addEventListener('reset', () => { count = 0; $('count').textContent = 0; });
document.querySelectorAll('[data-item]').forEach(b => b.onclick = () => addToCart(b.dataset.item));
$('add').onclick = () => {
  const name = $('label').value.trim();
  addToCart(`${product}, ${size().join(' x ')} mm, ${$('material').value}, ${$('colour').value}${name ? ', name: ' + name : ''}`);
};

renderer.setAnimationLoop(() => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== w || canvas.height !== h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  controls.update();
  renderer.render(scene, camera);
});
choose(product);

