const contactCards = document.querySelectorAll('.contact-card');
const cardObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const card = entry.target;
    card.classList.add('arriving');
    card.addEventListener('animationend', () => card.classList.remove('arriving'), {once: true});
    cardObserver.unobserve(card);
  }
}, {threshold: .15});
contactCards.forEach((card, index) => {
  card.style.setProperty('--delay', ((index % 3) * .09) + 's');
  cardObserver.observe(card);
});

const clipCards = [...document.querySelectorAll('[data-clip]')];
const clipRail = document.querySelector('.clip-rail');
const clipDialog = document.querySelector('#clip-viewer');
const player = clipDialog.querySelector('video');
const clipStatus = document.querySelector('#clip-status');
let clipIndex = 0;

const previewObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const preview = entry.target;
    preview.preload = 'metadata';
    preview.src = preview.dataset.preview;
    previewObserver.unobserve(preview);
  }
}, {threshold: .12});
clipRail.querySelectorAll('video').forEach(video => previewObserver.observe(video));

function playClip(index) {
  clipIndex = (index + clipCards.length) % clipCards.length;
  const source = clipCards[clipIndex].dataset.clip;
  clipStatus.textContent = 'Clip ' + (clipIndex + 1) + ' of ' + clipCards.length;
  if (!clipDialog.open) clipDialog.showModal();
  player.src = source;
  player.play().catch(() => {
    // The native play button remains available when autoplay is blocked.
  });
}
clipCards.forEach((card, index) => card.addEventListener('click', () => playClip(index)));
document.querySelectorAll('[data-clip-step]').forEach(button => {
  button.addEventListener('click', () => playClip(clipIndex + Number(button.dataset.clipStep)));
});
document.querySelectorAll('[data-rail]').forEach(button => button.addEventListener('click', () => {
  const behavior = document.body.classList.contains('motion-off') ? 'auto' : 'smooth';
  clipRail.scrollBy({ left: Number(button.dataset.rail) * clipRail.clientWidth * .8, behavior });
}));
clipDialog.addEventListener('close', () => {
  player.pause();
  player.removeAttribute('src');
  player.load();
});
player.addEventListener('error', () => {
  clipStatus.textContent = 'This clip could not be played in this browser.';
});
