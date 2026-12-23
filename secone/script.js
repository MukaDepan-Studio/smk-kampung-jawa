'use strict';

const hero = document.querySelector('.hero');
const replayButton = document.querySelector('.replay');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let replayFrame;
let userHasReplayed = false;
let holdTimer;

// Integration hook: next layers can listen without altering Layer 1.
// This demo is a motion study; the host app must also await its real page data.
hero.addEventListener('animationend', event => {
  if (event.animationName !== 'sprite-travel') return;
  const seconds = parseFloat(getComputedStyle(hero).getPropertyValue('--hold-duration')) || 0;
  holdTimer = setTimeout(() => {
    hero.dispatchEvent(new CustomEvent('layerone:complete', { bubbles: true }));
  }, seconds * 1000);
});

function replay() {
  cancelAnimationFrame(replayFrame);
  clearTimeout(holdTimer);
  hero.classList.remove('is-playing');
  if (reducedMotion.matches) return;
  // One intentional style flush resets all CSS timelines, even on rapid clicks.
  void hero.offsetWidth;
  replayFrame = requestAnimationFrame(() => hero.classList.add('is-playing'));
}

replayButton.addEventListener('click', () => {
  userHasReplayed = true;
  replay();
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    cancelAnimationFrame(replayFrame);
    clearTimeout(holdTimer);
    hero.classList.remove('is-playing');
  }
});

// Wait briefly for photographs/fonts so the first pass has actual media.
// A bounded wait leaves the static poster usable on slow/offline connections.
const mediaReady = [...hero.querySelectorAll('img')].map(img =>
  img.decode().catch(() => { img.style.visibility = 'hidden'; })
);
hero.querySelectorAll('video').forEach(video => {
  video.muted = true;
  video.play().catch(() => {}); // Poster/background remains if autoplay is blocked.
  mediaReady.push(new Promise(resolve => {
    if (video.readyState >= 2) return resolve();
    video.addEventListener('loadeddata', resolve, { once: true });
    video.addEventListener('error', resolve, { once: true });
  }));
});
Promise.race([
  Promise.all([...mediaReady, document.fonts.ready]),
  new Promise(resolve => setTimeout(resolve, 1800))
]).then(() => { if (!userHasReplayed) replayAll(); });

// Layers 2–5 use their own play state. Layer 1's implementation stays locked.
const remainingLayers = [...hero.querySelectorAll('.hero-layer')].slice(1);
let sequenceTimer;
let sequenceActive = false;
const completedLayers = new Set();
function emitComplete(number) {
  hero.dispatchEvent(new CustomEvent('layer:complete', {
    bubbles: true, detail: { layer: number, reducedMotion: reducedMotion.matches }
  }));
  completedLayers.add(number);
  if (sequenceActive && [2, 3, 4, 5].every(n => completedLayers.has(n))) {
    sequenceActive = false;
    const hold = parseFloat(getComputedStyle(hero).getPropertyValue('--sequence-hold')) * 1000;
    sequenceTimer = setTimeout(() => hero.dispatchEvent(new CustomEvent('transition:complete', {
      bubbles: true, detail: { reducedMotion: reducedMotion.matches }
    })), reducedMotion.matches ? 0 : hold);
  }
}
function playRemaining(number = null) {
  clearTimeout(sequenceTimer);
  sequenceActive = number === null;
  completedLayers.clear();
  const targets = number === null ? remainingLayers : [remainingLayers[number - 2]];
  for (const layer of targets) {
    layer.classList.remove('is-active');
    layer.classList.toggle('is-solo', number !== null);
  }
  void hero.offsetWidth;
  for (const layer of targets) {
    const index = remainingLayers.indexOf(layer) + 2;
    if (reducedMotion.matches) emitComplete(index);
    else layer.classList.add('is-active');
  }
}
function replayAll() {
  replay();
  // Start on the same animation frame as the locked Layer 1 replay.
  requestAnimationFrame(() => playRemaining());
  if (reducedMotion.matches) emitComplete(1);
}
hero.addEventListener('animationend', event => {
  if (event.animationName === 'sprite-travel') emitComplete(1);
  if (event.target.classList.contains('layer-mask') &&
      ['sequence-ltr', 'sequence-rtl'].includes(event.animationName)) {
    emitComplete(remainingLayers.indexOf(event.target.closest('.hero-layer')) + 2);
  }
});
document.querySelector('.sequence-controls').addEventListener('click', event => {
  const button = event.target.closest('[data-replay]');
  if (!button) return;
  userHasReplayed = true;
  const target = button.dataset.replay;
  if (target === 'all') replayAll();
  else playRemaining(target === 'remaining' ? null : Number(target));
});
reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) return;
  for (const layer of remainingLayers) {
    if (!layer.classList.contains('is-active')) continue;
    layer.classList.remove('is-active');
    const number = remainingLayers.indexOf(layer) + 2;
    if (!completedLayers.has(number)) emitComplete(number);
  }
});
// Public demo API; the host must await actual page readiness separately.
window.editorialTransition = {
  replay: replayAll,
  replayLayer(number) {
    if (!Number.isInteger(number) || number < 1 || number > 5) return;
    userHasReplayed = true;
    if (number === 1) replay(); else playRemaining(number);
  }
};
