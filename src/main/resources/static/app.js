import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

document.getElementById('quoteForm').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, status = document.getElementById('status');
  status.textContent = 'Sending…';
  try {
    const res = await fetch('/api/quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    if (!res.ok) throw new Error();
    status.textContent = 'Thank you! We received your request.';
    form.reset();
  } catch {
    status.textContent = 'Could not send. Please try again.';
  }
});

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
camera.position.set(0, 1.5, 8);
camera.lookAt(0, 0, 0);

const points = [];
for (let i = 0; i <= 40; i++) {
  const t = i / 40;
  points.push(new THREE.Vector2(0.7 + Math.sin(t * Math.PI) * 0.7, t * 3.6 - 1.8));
}
const geo = new THREE.LatheGeometry(points, 160);
const p = geo.attributes.position;
for (let i = 0; i < p.count; i++) {           // adds the ribs
  const k = 1 + 0.05 * Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 24);
  p.setX(i, p.getX(i) * k);
  p.setZ(i, p.getZ(i) * k);
}
geo.computeVertexNormals();

const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), -1.8);
const vase = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(
  { color: 0xcccccc, side: THREE.DoubleSide, clippingPlanes: [clip] }));
scene.add(vase, new THREE.GridHelper(8, 30, 0x00e5ff, 0x134047).translateY(-1.8));
const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(3, 4, 5);
scene.add(light, new THREE.AmbientLight(0x406070, 2));

renderer.setAnimationLoop(time => {
  const progress = (time / 8000) % 1;
  clip.constant = -1.8 + progress * 3.6;
  document.getElementById('layer').textContent = Math.floor(progress * 240);
  vase.rotation.y = time / 3000;
  renderer.render(scene, camera);
});