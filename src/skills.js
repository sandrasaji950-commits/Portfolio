import { skills } from './data.js';
const TONES = { k: ['#2a2f3b', '#0a0b0f', '#ffffff'], b: ['#a3c4f1', '#4f88d8', '#07080c'], w: ['#ffffff', '#f4f4f2', '#0a0b0f'] };

export function createPit(canvas, still) {
  const ctx = canvas.getContext('2d');
  const balls = Object.entries(skills).flatMap(([tone, list]) => list.map(name => ({ name: name.replace('\u00ad', ''), lines: name.replace('\u00ad', '- ').split(' '), tone })));
  canvas.setAttribute('aria-label', 'Skills: ' + balls.map(b => b.name).join(', '));
  balls.sort((a, b) => ((a.name.length * 7919) % 97) - ((b.name.length * 7919) % 97));
  let W = 0, H = 0, raf = 0, acc = 0, last = 0, held = null;
  const mouse = { x: -999, y: -999, vx: 0, vy: 0 };
  const G = 2200, STEP = 1 / 60;

  function resize() {
    const nw = canvas.clientWidth, nh = canvas.clientHeight;
    if (!nw || (nw === W && nh === H)) return;
    W = nw; H = nh;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const weight = balls.map(b => 0.85 + Math.min(Math.max(...b.lines.map(l => l.length)), 13) / 32);
    const unit = Math.sqrt((0.5 * W * H) / (Math.PI * weight.reduce((s, w) => s + w * w, 0)));
    balls.forEach((b, i) => { b.r = unit * weight[i]; sprite(b); });
    drop(); draw();
  }
  function sprite(b) {
    const dpr = Math.min(devicePixelRatio, 2), c = document.createElement('canvas'), s = Math.ceil(b.r * 2);
    c.width = c.height = s * dpr;
    const x = c.getContext('2d'); x.scale(dpr, dpr);
    const [hi, base, ink] = TONES[b.tone];
    const g = x.createRadialGradient(b.r * .65, b.r * .5, b.r * .05, b.r, b.r, b.r);
    g.addColorStop(0, hi); g.addColorStop(.6, base); g.addColorStop(1, b.tone === 'w' ? '#dfe1e6' : base);
    x.fillStyle = g; x.beginPath(); x.arc(b.r, b.r, b.r - .5, 0, 7); x.fill();
    if (b.tone === 'w') { x.strokeStyle = '#c3c6ce'; x.lineWidth = 1; x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.ellipse(b.r * .68, b.r * .42, b.r * .28, b.r * .15, -.5, 0, 7); x.fill();
    let size = b.r * .34;
    const font = () => (x.font = `500 ${size}px "Inter Tight Variable", sans-serif`);
    font();
    const widest = Math.max(...b.lines.map(l => x.measureText(l).width));
    if (widest > b.r * 1.68) { size *= (b.r * 1.68) / widest; font(); }
    x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
    b.lines.forEach((l, i) => x.fillText(l, b.r, b.r + (i - (b.lines.length - 1) / 2) * size * 1.08));
    b.img = c;
  }
  function drop() {
    const cols = Math.max(4, Math.floor(W / 120));
    balls.forEach((b, i) => {
      b.x = ((i % cols) + .5 + (Math.random() - .5) * .5) * (W / cols);
      b.y = -b.r - Math.floor(i / cols) * b.r * 2.1 - Math.random() * 60;
      b.vx = (Math.random() - .5) * 80; b.vy = 0;
    });
  }
  function step() {
    for (const b of balls) {
      if (b === held) { b.vx = (mouse.x - b.x) / STEP * .5; b.vy = (mouse.y - b.y) / STEP * .5; }
      else b.vy += G * STEP;
      const sp = Math.hypot(b.vx, b.vy); if (sp > 2600) { b.vx *= 2600 / sp; b.vy *= 2600 / sp; }
      b.x += b.vx * STEP; b.y += b.vy * STEP;
      if (!held || b !== held) {
        const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy), min = b.r + 26;
        if (d < min && d > 0) { const push = (min - d) / min; b.vx += (dx / d) * push * 500 + mouse.vx * .08; b.vy += (dy / d) * push * 500 + mouse.vy * .08; }
      }
    }
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j], dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
          if (d2 >= min * min || !d2) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, over = min - d;
          const ma = a === held ? 0 : b === held ? 1 : .5, mb = 1 - ma;
          a.x -= nx * over * ma; a.y -= ny * over * ma; b.x += nx * over * mb; b.y += ny * over * mb;
          const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) { const k = rel * 1.15; a.vx += nx * k * ma; a.vy += ny * k * ma; b.vx -= nx * k * mb; b.vy -= ny * k * mb; }
        }
        if (a.x < a.r) { a.x = a.r; a.vx = Math.abs(a.vx) * .4; }
        if (a.x > W - a.r) { a.x = W - a.r; a.vx = -Math.abs(a.vx) * .4; }
        if (a.y > H - a.r) { a.y = H - a.r; if (a.vy > 0) a.vy *= -.3; a.vx *= .985; }
      }
    }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const b of balls) if (b.img) ctx.drawImage(b.img, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  }
  function tick(t) {
    acc += Math.min((t - last) / 1000, .1); last = t;
    while (acc >= STEP) { step(); acc -= STEP; }
    mouse.vx *= .8; mouse.vy *= .8; draw(); raf = requestAnimationFrame(tick);
  }
  const at = (cx, cy) => { const r = canvas.getBoundingClientRect(), k = W / r.width; return [(cx - r.left) * k, (cy - r.top) * k]; };
  const under = (x, y) => balls.find(b => Math.hypot(b.x - x, b.y - y) < b.r);
  canvas.addEventListener('pointerdown', e => {
    [mouse.x, mouse.y] = at(e.clientX, e.clientY); held = under(mouse.x, mouse.y) || null;
    if (held) { canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; }
  });
  canvas.addEventListener('pointermove', e => {
    const [x, y] = at(e.clientX, e.clientY);
    if (mouse.x > -900) { mouse.vx = (x - mouse.x) * 30; mouse.vy = (y - mouse.y) * 30; }
    mouse.x = x; mouse.y = y; if (!held) canvas.style.cursor = under(x, y) ? 'grab' : 'default';
  });
  const release = e => { held = null; if (e.pointerType !== 'mouse') mouse.x = mouse.y = -999; };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => { if (!held) mouse.x = mouse.y = -999; });
  // only block page scrolling when the finger starts on a ball
  canvas.addEventListener('touchstart', e => { if (under(...at(e.touches[0].clientX, e.touches[0].clientY))) e.preventDefault(); }, { passive: false });

  return {
    resize() {
      resize();
      if (still) { for (let i = 0; i < 420; i++) step(); draw(); }
    },
    play() { resize(); if (raf || still) return; last = performance.now(); raf = requestAnimationFrame(tick); },
    pause() { cancelAnimationFrame(raf); raf = 0; },
    drop,
  };
}
