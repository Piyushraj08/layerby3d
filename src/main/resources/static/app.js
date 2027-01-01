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

const $ = id => document.getElementById(id);
const nav = document.querySelector('nav');
$('menu').onclick = () => nav.classList.toggle('open');
nav.onclick = () => nav.classList.remove('open');

const materials = {
  PLA: 'Display models, décor, fit-checks and prototypes with crisp surface detail.',
  ABS: 'Tough and heat resistant.', PETG: 'Durable and chemical resistant.',
  TPU: 'Flexible and elastic.', Resin: 'Ultra-fine, smooth detail.',
  Nylon: 'Engineering grade and wear resistant.'
};
for (const [name, text] of Object.entries(materials)) {
  const b = document.createElement('button');
  b.textContent = name;
  b.onclick = () => {
    for (const x of $('matList').children) x.classList.toggle('on', x === b);
    $('matInfo').innerHTML = `<h3>${name}</h3><p>${text}</p>` + (name !== 'PLA' ? '' :
      [['Strength',55],['Flexibility',15],['Heat resistance',25],['Surface detail',80]]
        .map(([k,v]) => `<p>${k} ${v}<progress max="100" value="${v}"></progress></p>`).join(''));
  };
  $('matList').append(b);
}
$('matList').firstChild.click();

const products = [
  ['Ribbed Planter Vase','Home Decor',null], ['Custom Name Keychain','Keychains & Gifts',null],
  ['Modular Desk Organizer','Desk & Organizers',null], ['Custom Lithophane Lamp','Home Decor',null],
  ['Minimalist Phone Stand','Desk & Organizers',349], ['Articulated Crystal Dragon','Keychains & Gifts',699],
  ['Sculpted Headphones Stand','Desk & Organizers',899], ['Custom Industrial Bracket','Industrial & Prototypes',849]
];
function show(category) {
  $('products').replaceChildren(...products.map((p, i) => [p, i]).filter(([p]) => category === 'All' || p[1] === category)
    .map(([[name, cat, price], i]) => {
      const el = document.createElement('article');
      el.className = 'card item';
      el.innerHTML = `<img src="images/shop${i + 1}.jpg" alt="${name}" onerror="this.className='ph';this.removeAttribute('src');this.alt=''"><div><p>${cat}</p><h3>${name}</h3>
        <p class="price">${price ? '₹' + price : 'Ask for price'}</p><button class="btn">Order</button></div>`;
      el.querySelector('button').onclick = () => {
        const f = $('quoteForm');
        f.service.value = 'Shop order';
        f.message.value = `I want to order: ${name}`;
        $('contact').scrollIntoView();
      };
      return el;
    }));
  for (const b of $('filters').children) b.classList.toggle('on', b.textContent === category);
}
for (const c of ['All', ...new Set(products.map(p => p[1]))]) {
  const b = document.createElement('button');
  b.textContent = c;
  b.onclick = () => show(c);
  $('filters').append(b);
}
show('All');

$('customForm').onsubmit = e => {
  e.preventDefault();
  const c = e.target.elements, f = $('quoteForm');
  f.message.value = `Product: ${c.model.value}\nSize: ${c.width.value} x ${c.height.value} x ${c.depth.value} mm\nMaterial: ${c.material.value}\nLayer height: ${c.layer.value}\nInfill: ${c.infill.value}%\nQuantity: ${c.quantity.value}\n`;
  $('contact').scrollIntoView();
  f.elements.name.focus({ preventScroll: true });
};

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

const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4, 4.4, 4)),
  new THREE.LineBasicMaterial({ color: 0x555c68 }));
frame.position.y = 0.4;
scene.add(frame);

renderer.setAnimationLoop(time => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const progress = (time / 8000) % 1;
  clip.constant = -1.8 + progress * 3.6;
  vase.rotation.y = time / 3000;
  renderer.render(scene, camera);
});