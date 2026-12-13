import {mascot} from '../assets.js';

const poses = ['idle', 'speaking', 'muted', 'loading', 'error', 'success'];
const reactions = {
  speaking: { lift: 4, tilt: -1.5, scale: 1.025 },
  idle: { lift: 3, tilt: 1, scale: 1.015 },
  muted: { lift: -2, tilt: .8, scale: .98 },
  loading: { lift: 3, tilt: 1.5, scale: 1.015 },
  error: { lift: 0, tilt: -2, scale: .985 },
  success: { lift: 12, tilt: -2, scale: 1.07 }
};

export function animateMascot(art, level) {
  const panel = art.querySelector('.art-frames');
  const current = panel.querySelector('img');
  const model = panel.querySelector('lagon-mascot');
  const frames = new Map([[current.dataset.frame, {image: current, ready: current.decode().catch(() => {})}]]);
  let active = current, request = 0, desired = current.dataset.frame, motion;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  for (const pose of poses) {
    if (frames.has(pose)) continue;
    const image = new Image(640, 640);
    image.className = 'art-frame';
    image.alt = '';
    image.dataset.frame = pose;
    image.src = mascot(level, pose);
    const ready = image.decode().then(() => true, () => false);
    frames.set(pose, {image, ready});
    panel.append(image);
  }

  return async function showPose(pose) {
    if (pose === desired) return;
    desired = pose;
    const version = ++request;
    const frame = frames.get(pose);
    model?.setAttribute('pose', pose);
    if (art.hasAttribute('data-lagon-ready')) art.dataset.pose = pose;
    if (await frame.ready === false || version !== request || !art.isConnected || active === frame.image) return;
    active.removeAttribute('data-visible');
    frame.image.setAttribute('data-visible', '');
    active = frame.image;
    art.dataset.pose = pose;
    motion?.cancel();
    if (reduced.matches || art.closest('.voice-art') || art.hasAttribute('data-lagon-ready') || !panel.animate) return;
    const {lift, tilt, scale} = reactions[pose];
    motion = panel.animate([
      {transform: 'none'},
      {transform: `translateY(${-lift}px) rotate(${tilt}deg) scale(${scale})`, offset: .48},
      {transform: 'none'}
    ], {duration: pose === 'success' ? 800 : 540, easing: 'ease-in-out'});
  };
}
