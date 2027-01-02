import * as THREE from 'three';

const form = document.getElementById('quoteForm');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const status = document.getElementById('status');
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
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
camera.position.set(0, 1.5, 8);
camera.lookAt(0, 0, 0);

const points = Array.from({ length: 41 }, (_, i) =>
  new THREE.Vector2(0.7 + Math.sin(i / 40 * Math.PI) * 0.7, i / 40 * 3.6 - 1.8));
const vase = new THREE.Mesh(new THREE.LatheGeometry(points, 80),
  new THREE.MeshStandardMaterial({ color: 0xcccccc, side: THREE.DoubleSide }));
const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(3, 4, 5);
scene.add(vase, light, new THREE.AmbientLight(0x406070, 2),
  new THREE.GridHelper(8, 30, 0x00e5ff, 0x134047).translateY(-1.8));

renderer.setAnimationLoop(time => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  vase.rotation.y = time / 3000;
  renderer.render(scene, camera);
});
