// name, tags, print temperature, use, [strength, flexibility, heat resistance, surface detail]
const materials = [
  ['PLA', 'Eco · detailed', '190–220 °C', 'Display models, décor and prototypes with crisp detail.', [55, 15, 25, 80]],
  ['ABS', 'Tough · heat resistant', '230–260 °C', 'Enclosures, car interior parts and items that take knocks.', [65, 35, 75, 55]],
  ['PETG', 'Durable · chemical resistant', '230–250 °C', 'Containers, brackets and everyday functional parts.', [70, 40, 55, 60]],
  ['TPU', 'Flexible · elastic', '210–240 °C', 'Phone covers, grips, seals and shock absorbers.', [50, 95, 40, 40]],
  ['Resin', 'Ultra-fine · smooth', 'UV cured', 'Miniatures, jewellery patterns and very detailed models.', [45, 10, 30, 98]],
  ['Nylon', 'Engineering · wear resistant', '240–270 °C', 'Gears, hinges and moving mechanical parts.', [85, 65, 70, 45]],
  ['ASA', 'Outdoor · UV stable', '240–260 °C', 'Outdoor fixtures, signs and automotive trim.', [65, 30, 80, 55]],
  ['Polycarbonate', 'Very strong · heat proof', '260–310 °C', 'High-load parts and hot environments.', [90, 35, 95, 40]],
  ['Carbon fibre PLA', 'Stiff · matte', '200–230 °C', 'Rigid, light frames and parts with a premium matte look.', [70, 5, 30, 75]]
];
const labels = ['Strength', 'Flexibility', 'Heat resistance', 'Surface detail'];
const list = document.getElementById('matList');
const info = document.getElementById('matInfo');

function select(index) {
  const [name, , temp, use, scores] = materials[index];
  [...list.children].forEach((b, i) => b.setAttribute('aria-pressed', i === index));
  info.innerHTML = `<div class="ball"></div><h3>${name}</h3><p class="temp">Print temp: ${temp}</p><p>${use}</p>` +
    labels.map((label, i) => `<div class="score"><span>${label}</span><span>${scores[i]}</span>
      <i><b style="--w:${scores[i]}%"></b></i></div>`).join('');
}
materials.forEach(([name, tags], i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = `<strong>${name}</strong><span>${tags}</span>`;
  b.onclick = () => select(i);
  list.append(b);
});
select(0);

const chips = document.querySelectorAll('[data-filter]');
chips.forEach(chip => chip.onclick = () => {
  const filter = chip.dataset.filter;
  chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
  let shown = 0;
  document.querySelectorAll('.product').forEach(p => {
    p.hidden = filter !== 'all' && p.dataset.cat !== filter;
    if (!p.hidden) shown++;
  });
  document.getElementById('empty').hidden = shown > 0;
});
