// Tray picker: turns the chosen size and flavors into a WhatsApp message.
const tray = document.getElementById('tray');
const send = document.getElementById('send');
const summary = document.getElementById('status');
const boxes = [...tray.elements.flavor];

function update(event) {
  const size = tray.querySelector('[name=size]:checked');
  const max = Number(size.dataset.max);
  const changed = event && event.target;

  // One-flavor trays behave like a single choice: the newest pick wins.
  if (max === 1 && changed && changed.name === 'flavor' && changed.checked) {
    boxes.forEach(box => { box.checked = box === changed; });
  }
  // Moving to a smaller tray keeps only the first flavors that fit.
  boxes.filter(box => box.checked).slice(max).forEach(box => { box.checked = false; });

  const picked = boxes.filter(box => box.checked).map(box => box.value);
  boxes.forEach(box => {
    box.disabled = max > 1 && picked.length === max && !box.checked;
  });

  const label = `${size.value} tray, $${size.dataset.price}.`;
  const limit = max === 1 ? '1 flavor' : `up to ${max} flavors`;
  summary.textContent = picked.length
    ? `${label} ${picked.join(', ')} (${picked.length} of ${max}).`
    : `${label} Choose ${limit}.`;

  const flavors = picked.length
    ? `Flavors: ${picked.join(', ')}.`
    : 'Can you help me choose the flavors?';
  const message = `Hi! I would like to order a ${size.value.toLowerCase()} brigadeiro tray ($${size.dataset.price}). ${flavors}`;
  send.href = `https://wa.me/13176277534?text=${encodeURIComponent(message)}`;
}
tray.addEventListener('change', update);
tray.addEventListener('submit', event => event.preventDefault());
update();

// Mark the section being read in the main navigation.
const links = [...document.querySelectorAll('nav a')];
const watcher = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    const link = links.find(a => a.hash === `#${entry.target.id}`);
    if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-35% 0px -64% 0px' });
links.forEach(a => watcher.observe(document.querySelector(a.hash)));
