import {AnimationMixer, GLTFLoader, HemisphereLight, LoopOnce, LoopRepeat, MeshoptDecoder, WebGLRenderer} from '../vendor/lagon-3d-deps.js';

const modelUrl = new URL('../../assets/mascot/lvl1_beginner/lagon-bubble.glb', import.meta.url);
const clipNames = {
  idle: 'Ecoute',
  speaking: 'Guide',
  success: 'Reussite',
  muted: 'MicroCoupe',
  loading: 'Activation',
  error: 'IncidentMicro'
};
const loops = new Set(['idle', 'speaking', 'muted']);

export async function createLagonViewer() {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', {alpha: true, antialias: true});
  if (!context || !MeshoptDecoder.supported) throw new Error('Rendu 3D indisponible.');

  const renderer = new WebGLRenderer({canvas, context, alpha: true});
  let gltf;
  try {
    const response = await fetch(modelUrl);
    if (!response.ok) throw new Error('Le modèle de Lagon Bubble est indisponible.');
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    gltf = await loader.parseAsync(await response.arrayBuffer(), new URL('.', modelUrl).href);
    if (!gltf.cameras[0]?.isOrthographicCamera) throw new Error('Caméra de Lagon Bubble indisponible.');
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }

  const {scene, cameras, animations} = gltf;
  const [camera] = cameras;
  scene.add(new HemisphereLight(0xfffcf8, 0xd4e7e2, 1.65));
  const clips = new Map(animations.map(clip => [clip.name, clip]));
  const poses = new Map();
  scene.traverse(node => {
    const reference = node.userData['Référence'];
    if (reference) poses.set(reference, node);
  });
  const mixer = new AnimationMixer(scene);
  const stageProperties = new Set([...poses.values()].flatMap(node => [`${node.name}.scale`, `${node.name}.position`]));
  const anchoredClips = new Map([...clips].map(([name, clip]) => {
    const anchored = clip.clone();
    for (const track of anchored.tracks) {
      if (!stageProperties.has(track.name)) continue;
      const stride = track.getValueSize();
      const anchor = track.values.slice(0, stride);
      for (let offset = stride; offset < track.values.length; offset += stride) track.values.set(anchor, offset);
    }
    return [name, anchored];
  }));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active, refresh, request = 0, contextLost = false;

  function stopFrame() {
    if (request) cancelAnimationFrame(request);
    request = 0;
  }

  canvas.addEventListener('webglcontextlost', () => {
    contextLost = true;
    stopFrame();
    active?.removeAttribute('data-lagon-ready');
  });

  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    refresh?.();
  });

  return {
    attach(host) {
      const art = host.closest('.art');
      active = art;
      host.append(canvas);
      let action, visible = false, dirty = true, lastDraw;
      let width = 0, height = 0;
      const listeners = new AbortController();
      const options = {signal: listeners.signal};

      function schedule() {
        if (!request && visible && !document.hidden && !contextLost) {
          request = requestAnimationFrame(draw);
        }
      }

      function invalidate() {
        dirty = true;
        lastDraw = undefined;
        schedule();
      }

      function draw(now) {
        request = 0;
        if (!visible || document.hidden || !host.isConnected || contextLost) return;
        const moving = !reduced.matches && action?.isRunning();
        if (!moving && !dirty) return;
        const elapsed = lastDraw === undefined ? 0 : now - lastDraw;
        if (!dirty && elapsed < 32) {
          schedule();
          return;
        }
        if (width !== host.clientWidth || height !== host.clientHeight || dirty) {
          width = host.clientWidth;
          height = host.clientHeight;
          if (!width || !height) return;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
          renderer.setSize(width, height, false);
        }
        if (moving) mixer.update(Math.min(elapsed / 1000, .1));
        renderer.render(scene, camera);
        art.setAttribute('data-lagon-ready', '');
        dirty = false;
        lastDraw = now;
        if (!reduced.matches && action?.isRunning()) schedule();
      }

      function showPose(pose) {
        const clip = (art.closest('.voice-art') ? anchoredClips : clips).get(clipNames[pose]);
        if (!clip) return;
        mixer.stopAllAction();
        for (const [reference, node] of poses) {
          node.visible = reference === `melodie_lvl1_${pose}.jpg`;
        }
        action = mixer.clipAction(clip).reset();
        const repeating = loops.has(pose);
        action.setLoop(repeating ? LoopRepeat : LoopOnce, repeating ? Infinity : 1);
        action.clampWhenFinished = !repeating;
        action.play();
        mixer.update(0);
        invalidate();
      }

      const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) invalidate();
        else stopFrame();
      });
      intersection.observe(host);
      const resize = new ResizeObserver(invalidate);
      resize.observe(host);
      reduced.addEventListener('change', () => showPose(host.getAttribute('pose')), options);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopFrame();
        else invalidate();
      }, options);
      refresh = invalidate;
      showPose(host.getAttribute('pose'));

      return {
        showPose,
        detach() {
          stopFrame();
          mixer.stopAllAction();
          intersection.disconnect();
          resize.disconnect();
          listeners.abort();
          art.removeAttribute('data-lagon-ready');
          canvas.remove();
          active = refresh = undefined;
        }
      };
    }
  };
}
