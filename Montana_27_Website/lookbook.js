const runway = document.querySelector('.runway');
const runwayWindow = runway.querySelector('.runway-window');
const runwayProgress = runway.querySelector('progress');
const runwayCards = [...runway.querySelectorAll('.runway-card')];
const wideRunway = matchMedia('(min-width: 800px)');
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const sceneLayers = [...document.querySelectorAll('[data-depth-scene]')].map(scene => ({
  scene,
  layers: [...scene.querySelectorAll('[data-depth]')]
}));
const limit = (number, min, max) => Math.min(max, Math.max(min, number));
let frame = 0;
function motionAllowed() {
  return !prefersStill.matches && !document.body.classList.contains('motion-off');
}
function paintLookbook() {
  frame = 0;
  const animated = motionAllowed();
  const pinned = animated && wideRunway.matches;
  runway.classList.toggle('pinned', pinned);
  const travel = runway.offsetHeight - runway.firstElementChild.offsetHeight;
  const width = runwayWindow.scrollWidth - runwayWindow.clientWidth;
  if (pinned && travel > 0) {
    runwayWindow.scrollLeft = limit(-runway.getBoundingClientRect().top / travel, 0, 1) * width;
  }
  runwayProgress.value = width > 0 ? runwayWindow.scrollLeft / width : 0;
  for (const {scene, layers} of sceneLayers) {
    const bounds = scene.getBoundingClientRect();
    if (!animated || (bounds.bottom > 0 && bounds.top < innerHeight)) {
      const distance = scene.id === 'home' ? Math.max(0, -bounds.top) : innerHeight / 2 - (bounds.top + bounds.height / 2);
      for (const layer of layers) {
        layer.style.setProperty('--shift', (animated ? limit(distance * Number(layer.dataset.depth), -160, 160) : 0) + 'px');
      }
    }
  }
}
function requestLookbookFrame() {
  if (!frame) frame = requestAnimationFrame(paintLookbook);
}
function goToFrame(left, behavior) {
  const width = runwayWindow.scrollWidth - runwayWindow.clientWidth;
  if (runway.classList.contains('pinned') && width > 0) {
    const travel = runway.offsetHeight - runway.firstElementChild.offsetHeight;
    window.scrollTo({ top: scrollY + runway.getBoundingClientRect().top + limit(left / width, 0, 1) * travel, behavior });
  } else {
    runwayWindow.scrollTo({left, behavior});
  }
}
document.querySelectorAll('[data-runway]').forEach(button => {
  button.addEventListener('click', () => {
    const stride = runwayCards[1].offsetLeft - runwayCards[0].offsetLeft;
    goToFrame(runwayWindow.scrollLeft + Number(button.dataset.runway) * stride, motionAllowed() ? 'smooth' : 'instant');
  });
});
runwayCards.forEach(card => card.addEventListener('focus', () => {
  if (runway.classList.contains('pinned') && card.matches(':focus-visible')) {
    goToFrame(card.offsetLeft - runwayCards[0].offsetLeft, 'instant');
  }
}));
addEventListener('scroll', requestLookbookFrame, {passive:true});
addEventListener('resize', requestLookbookFrame);
runwayWindow.addEventListener('scroll', requestLookbookFrame, {passive:true});
document.querySelector('#motion').addEventListener('click', requestLookbookFrame);
prefersStill.addEventListener('change', requestLookbookFrame);
requestLookbookFrame();
