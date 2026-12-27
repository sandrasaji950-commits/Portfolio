import * as THREE from 'three';
import { films } from './data.js';

export function createRing(canvas, small, still) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { return { play() {}, pause() {} }; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 100);
  camera.position.set(0, 0.1, 3.2);
  const group = new THREE.Group(); scene.add(group);
  const count = small ? 6 : 8, R = 11, slot = (Math.PI * 2) / count, len = slot * 0.82, h = (R * len) * 9 / 16 * (small ? 1 : .92);
  const videos = [];
  for (let i = 0; i < count; i++) {
    const name = films[i][0];
    const mat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: 0xffffff });
    // lift the near-black of each screen so it reads as a lit panel behind the portrait
    mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.rgb = gl_FragColor.rgb * 1.15 + vec3(0.04, 0.072, 0.13);\n#include <dithering_fragment>'); };
    const poster = new THREE.TextureLoader().load(`./img/${name}.webp`, t => { prep(t); if (!mat.map) { mat.map = t; mat.needsUpdate = true; } draw(); });
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous', preload: 'auto' });
    v.defaultPlaybackRate = v.playbackRate = 1.35;
    if (!still) {
      v.src = `./video/${name}${small ? '-sm' : ''}.mp4`;
      v.addEventListener('playing', () => {
        v.playbackRate = 1.35;
        const t = new THREE.VideoTexture(v); prep(t); mat.map = t; mat.needsUpdate = true; poster.dispose();
      }, { once: true });
      videos.push(v);
    }
    const geo = new THREE.CylinderGeometry(R, R, h, 40, 1, true, i * slot, len);
    group.add(new THREE.Mesh(geo, mat));
  }
  // seen from inside, so mirror horizontally
  function prep(t) { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; }
  function resize() {
    const w = canvas.clientWidth, hh = canvas.clientHeight;
    renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.fov = w < hh ? 70 : 58; camera.updateProjectionMatrix(); draw();
  }
  function draw() { renderer.render(scene, camera); }
  let raf = 0, last = 0;
  function tick(t) { group.rotation.y += Math.min(t - last, 50) * 0.00007; last = t; draw(); raf = requestAnimationFrame(tick); }
  addEventListener('resize', resize); resize();
  return {
    play() { if (raf || still) return; videos.forEach(v => v.play().catch(() => {})); last = performance.now(); raf = requestAnimationFrame(tick); },
    pause() { cancelAnimationFrame(raf); raf = 0; videos.forEach(v => v.pause()); },
  };
}
