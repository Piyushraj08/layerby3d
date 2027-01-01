import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { STLLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/STLLoader.js';

const form = document.getElementById('customForm'), f = form.elements;
const canvas = document.getElementById('preview');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
camera.position.set(0, 2.8, 7);
camera.lookAt(0, 0, 0);
const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(3, 4, 5);
scene.add(light, new THREE.AmbientLight(0x406070, 2), new THREE.GridHelper(8, 24, 0x00e5ff, 0x134047).translateY(-1.6));

const extrude = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
function vase() {
  const pts = Array.from({ length: 41 }, (_, i) =>
    new THREE.Vector2(0.7 + Math.sin(i / 40 * Math.PI) * 0.7, i / 40 * 3.6));
  return new THREE.LatheGeometry(pts, 96);
}
function gear() {
  const s = new THREE.Shape();
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * Math.PI * 2, r = i % 4 < 2 ? 2 : 1.65;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  s.holes.push(new THREE.Path().absarc(0, 0, 0.5, 0, Math.PI * 2, true));
  return extrude(s, 0.6).rotateX(-Math.PI / 2);
}
function bracket() {
  const s = new THREE.Shape([[0,0],[2,0],[2,0.4],[0.4,0.4],[0.4,2],[0,2]].map(p => new THREE.Vector2(...p)));
  return extrude(s, 1);
}
const poly = pts => new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
const circle = (x, y, r) => new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true);
function keychain() {
  const s = poly([0,1,2,3,4,5].map(i => [2 * Math.cos(i * Math.PI / 3), 1.4 * Math.sin(i * Math.PI / 3)]));
  s.holes.push(circle(-1.4, 0, 0.25));
  return extrude(s, 0.35);
}
function organizer() {
  const s = poly([[0,0],[4,0],[4,2.4],[0,2.4]]);
  s.holes.push(circle(0.9, 1.2, 0.6), circle(2.4, 1.2, 0.6), circle(3.5, 1.2, 0.35));
  return extrude(s, 2).rotateX(-Math.PI / 2);
}
const stand = () => extrude(poly([[0,0],[3,0],[3,0.9],[2.6,0.9],[2.6,0.4],[1.8,0.4],[0.9,2.6],[0.4,2.6],[1.2,0.4],[0,0.4]]), 2);

// name: [shape, width, height, depth in mm]
const models = {
  'Helix Vase': [vase, 80, 140, 80],
  'Spur Gear': [gear, 74, 16, 74],
  'Torus Lattice': [() => new THREE.TorusKnotGeometry(1, 0.3, 120, 16), 90, 90, 40],
  'L-Bracket': [bracket, 60, 60, 30],
  'Facet Lamp': [() => new THREE.IcosahedronGeometry(1), 150, 200, 150],
  'Planter Vase': [() => new THREE.CylinderGeometry(1, 0.7, 1.6, 10, 1, true), 110, 180, 110],
  'Name Keychain': [keychain, 60, 40, 5],
  'Desk Organizer': [organizer, 160, 100, 100],
  'Phone Stand': [stand, 90, 80, 70]
};
const colors = { PLA: 0xd8dde3, PETG: 0x7fd8e8, ABS: 0x8a8f98, TPU: 0xff7a59, Resin: 0xb79cff, Nylon: 0xf1e9d2 };

const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, flatShading: true });
const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
scene.add(mesh);

function resize() {
  const w = +f.width.value || 1, h = +f.height.value || 1, d = +f.depth.value || 1;
  const k = 3 / Math.max(w, h, d);
  mesh.scale.set(w * k, h * k, d * k);
  material.color.set(colors[f.material.value]);
  document.getElementById('dims').textContent = `${f.model.value}: ${w} × ${h} × ${d} mm`;
}
let uploaded = null;
function setShape(geo, w, h, d) {
  geo.center().computeBoundingBox();
  const size = geo.boundingBox.getSize(new THREE.Vector3());
  mesh.geometry.dispose();
  mesh.geometry = geo.scale(1 / (size.x || 1), 1 / (size.y || 1), 1 / (size.z || 1));
  f.width.value = w; f.height.value = h; f.depth.value = d;
  resize();
  for (const b of library.children) b.classList.toggle('on', b.textContent === f.model.value);
}
function pick() {
  const m = models[f.model.value];
  if (m) return setShape(m[0](), m[1], m[2], m[3]);
  const geo = uploaded.clone();
  geo.computeBoundingBox();
  const size = geo.boundingBox.getSize(new THREE.Vector3());
  setShape(geo, ...size.toArray().map(Math.round));
}
const library = document.getElementById('library');
for (const name of Object.keys(models)) {
  f.model.add(new Option(name));
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = name;
  b.onclick = () => { f.model.value = name; pick(); };
  library.append(b);
}
document.getElementById('stl').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    if (file.size > 25e6) throw new Error();
    uploaded = new STLLoader().parse(await file.arrayBuffer()).rotateX(-Math.PI / 2);
    const option = new Option(`Own file: ${file.name}`);
    f.model.add(option);
    option.selected = true;
    pick();
  } catch {
    document.getElementById('dims').textContent = 'Could not open that file. Use an STL under 25 MB.';
  }
};
const zoom = k => { camera.zoom = Math.min(3, Math.max(0.5, camera.zoom * k)); };
document.getElementById('zoomIn').onclick = () => zoom(1.2);
document.getElementById('zoomOut').onclick = () => zoom(1 / 1.2);
document.getElementById('wire').onclick = () => material.wireframe = !material.wireframe;
f.model.addEventListener('change', pick);
form.addEventListener('input', resize);
pick();

let turn = 0.5, lastX = null;
canvas.onpointerdown = e => { lastX = e.clientX; canvas.setPointerCapture(e.pointerId); };
canvas.onpointermove = e => { if (lastX !== null) { turn += (e.clientX - lastX) / 100; lastX = e.clientX; } };
canvas.onpointerup = canvas.onpointercancel = () => lastX = null;

renderer.setAnimationLoop(() => {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
  if (lastX === null) turn += 0.004;
  mesh.rotation.y = turn;
  renderer.render(scene, camera);
});
