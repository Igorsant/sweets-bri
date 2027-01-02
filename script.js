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

// "Choose flavors" on a tray card selects that size in the picker.
document.querySelectorAll('[data-size]').forEach(link => {
  link.addEventListener('click', () => {
    tray.querySelector(`[name=size][value="${link.dataset.size}"]`).checked = true;
    update();
  });
});

// Product photos: swipe or use the arrows; tap a photo to see it larger.
const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

function carousel(root, onOpen) {
  const strip = root.querySelector('.strip');
  const total = strip.children.length;
  let index = 0;
  let settle;
  root.insertAdjacentHTML('beforeend',
    `<button type="button" class="step prev" aria-label="Previous photo">${icon('M15 5l-7 7 7 7')}</button>
     <button type="button" class="step next" aria-label="Next photo">${icon('M9 5l7 7-7 7')}</button>
     <button type="button" class="count"></button>`);
  const count = root.querySelector('.count');
  const show = i => {
    count.textContent = `${i + 1}/${total}`;
    count.setAttribute('aria-label', `Photo ${i + 1} of ${total}${onOpen ? ', view larger' : ''}`);
  };
  const go = i => {
    index = (i + total) % total;
    strip.scrollTo({ left: index * strip.clientWidth });
    show(index);
  };
  strip.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      index = Math.round(strip.scrollLeft / strip.clientWidth);
      show(index);
    }, 120);
  });
  root.querySelector('.prev').addEventListener('click', () => go(index - 1));
  root.querySelector('.next').addEventListener('click', () => go(index + 1));
  if (onOpen) [strip, count].forEach(el => el.addEventListener('click', () => onOpen(root, index)));
  else count.tabIndex = -1;
  show(0);
  return step => go(index + step);
}

const viewer = document.createElement('dialog');
viewer.className = 'viewer';
document.body.append(viewer);
let move;
function openViewer(root, index) {
  const label = root.getAttribute('aria-label');
  viewer.setAttribute('aria-label', label);
  viewer.innerHTML = `<div class="carousel" role="group" aria-label="${label}"><div class="strip">${root.querySelector('.strip').innerHTML}</div></div>
    <button type="button" class="close" aria-label="Close photos">${icon('M6 6l12 12M18 6L6 18')}</button>`;
  viewer.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.showModal();
  const strip = viewer.querySelector('.strip');
  move = carousel(viewer.firstElementChild);
  strip.scrollTo({ left: index * strip.clientWidth, behavior: 'instant' });
}
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', event => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (step) { event.preventDefault(); move(step); }
});
document.querySelectorAll('.carousel').forEach(el => carousel(el, openViewer));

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
