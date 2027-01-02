import * as THREE from 'three';

// Floating wireframe shapes that dodge the mouse, spin with scrolling and pulse on click
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
Object.assign(renderer.domElement.style, {
  position: 'fixed', inset: '0', width: '100%', height: '100%',
  zIndex: '-1', pointerEvents: 'none'
});
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
camera.position.z = 14;

const geometries = [
  new THREE.TorusKnotGeometry(1, .3, 80, 10),
  new THREE.IcosahedronGeometry(1.3),
  new THREE.BoxGeometry(1.7, 1.7, 1.7),
  new THREE.TorusGeometry(1.1, .35, 10, 40)
];
const colours = [0x9ff3ff, 0xffa8d2, 0xffe58a, 0xb6ffab, 0xc9b0ff];

const shapes = Array.from({ length: 12 }, (_, i) => {
  const mesh = new THREE.Mesh(
    geometries[i % geometries.length],
    new THREE.MeshBasicMaterial({ color: colours[i % colours.length], wireframe: true, transparent: true, opacity: .65 })
  );
  const home = new THREE.Vector3((i % 2 ? 1 : -1) * (2 + Math.random() * 7), Math.random() * 12 - 6, -Math.random() * 6);
  mesh.position.copy(home);
  mesh.userData = { home, speed: .2 + Math.random() * .4 };
  scene.add(mesh);
  return mesh;
});

const mouse = new THREE.Vector2(99, 99);
let pulse = 0, spin = 0, lastScroll = scrollY;
addEventListener('pointermove', e => mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2));
addEventListener('pointerdown', () => pulse = 1);
addEventListener('scroll', () => { spin += Math.abs(scrollY - lastScroll) * .002; lastScroll = scrollY; }, { passive: true });

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}
addEventListener('resize', resize);
resize();

const target = new THREE.Vector3();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  renderer.setAnimationLoop(ms => {
    const t = ms / 1000;
    const halfH = Math.tan(THREE.MathUtils.degToRad(25)) * 16;
    for (const s of shapes) {
      const { home, speed } = s.userData;
      target.copy(home);
      target.y += Math.sin(t * speed) * .8;
      const dx = target.x - mouse.x * halfH * camera.aspect;
      const dy = target.y - mouse.y * halfH;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance < 4) {
        target.x += dx / distance * (4 - distance);
        target.y += dy / distance * (4 - distance);
      }
      s.position.lerp(target, .05);
      s.rotation.set(t * speed + spin, t * speed * .7 + spin, 0);
      s.scale.setScalar(1 + pulse * .5);
    }
    pulse *= .92;
    renderer.render(scene, camera);
  });
}
