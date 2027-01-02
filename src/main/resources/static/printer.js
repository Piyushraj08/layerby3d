import * as THREE from 'three';

const canvas = document.getElementById('printer');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(0, 4.2, 9);
camera.lookAt(0, 1.6, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, 1.8));
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(4, 5, 3);
scene.add(sun, new THREE.GridHelper(9, 28, 0x00e5ff, 0x165a63));

const frameBox = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(4.2, 4, 4.2)),
  new THREE.LineBasicMaterial({ color: 0x555a66 })
);
frameBox.position.y = 2;
scene.add(frameBox);

// ribbed vase
const HEIGHT = 3;
const radius = y => .7 + .75 * Math.sin(Math.PI * (.08 + .8 * y / HEIGHT));
const points = Array.from({ length: 50 }, (_, i) => new THREE.Vector2(radius(i / 49 * HEIGHT), i / 49 * HEIGHT));
const geometry = new THREE.LatheGeometry(points, 160);
const pos = geometry.attributes.position;
for (let i = 0; i < pos.count; i++) {
  const rib = 1 + .035 * Math.sin(Math.atan2(pos.getZ(i), pos.getX(i)) * 32);
  pos.setXYZ(i, pos.getX(i) * rib, pos.getY(i), pos.getZ(i) * rib);
}
geometry.computeVertexNormals();
const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0); // hides everything above the print height
scene.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
  color: 0xd5dbe0, roughness: .6, side: THREE.DoubleSide, clippingPlanes: [cut]
})));

const nozzle = new THREE.Mesh(new THREE.ConeGeometry(.16, .35, 20), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
nozzle.rotation.x = Math.PI;
scene.add(nozzle);

function frame(ms) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (canvas.width !== width || canvas.height !== height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const progress = Math.min((ms % 12000) / 10000, 1); // 10 s print, 2 s pause
  const y = progress * HEIGHT, angle = ms / 150;
  cut.constant = y;
  nozzle.position.set(Math.cos(angle) * radius(y), y + .2, Math.sin(angle) * radius(y));
  nozzle.visible = progress < 1;
  renderer.render(scene, camera);
}

if (matchMedia('(prefers-reduced-motion: reduce)').matches) frame(11000);
else renderer.setAnimationLoop(frame);
