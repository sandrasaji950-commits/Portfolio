import '@fontsource-variable/newsreader';
import '@fontsource-variable/newsreader/wght-italic.css';
import '@fontsource-variable/inter-tight';
import '@fontsource/space-mono';
import '@fontsource/mrs-saint-delafield';
import './style.css';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { films, projects, miles, numbers } from './data.js';
import { mocks } from './mocks.js';
import { createRing } from './ring.js';
import { createPit } from './skills.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = v => Math.max(0, Math.min(1, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 760;
document.body.classList.toggle('reduced', reduced);
let vw = innerWidth, vh = innerHeight;
const setVh = () => { vw = document.documentElement.clientWidth; vh = innerHeight; document.documentElement.style.setProperty('--vh', vh + 'px'); };
setVh();

/* ---------- build DOM ---------- */
const reel = $('.reel');
films.forEach(([id, kind, title, line]) => {
  const f = document.createElement('figure');
  f.className = 'film';
  f.innerHTML = `<video muted loop playsinline preload="none" poster="./img/${id}.webp" data-id="${id}"></video><canvas width="320" height="90" aria-hidden="true"></canvas>
    <figcaption><p class="mono">${kind}</p><h3>${title}</h3><p>${line}</p></figcaption>`;
  f.addEventListener('click', () => openFilm(id));
  reel.append(f);
});
const filmEls = $$('.film');

const coreStage = $('.core-stage'), tabs = $('.tabs');
projects.forEach((p, i) => {
  const a = document.createElement('article');
  a.className = 'proj';
  a.innerHTML = `<div class="p-copy"><p class="mono kind">${p.kind}</p><h2>${p.name}</h2><p class="hook">${p.hook}</p>
    <div class="beats">${p.beats.map(([c, t]) => `<div><p class="mono">${c}</p><p>${t}</p></div>`).join('')}</div>
    <div class="dots"><i></i><i></i><i></i></div><p class="mono stack">${p.stack}</p>
    <a class="pill" href="${p.repo}" target="_blank" rel="noopener"><span>View on GitHub</span><b>→</b></a></div>
    <div class="window"><div class="w-bar"><i></i><i></i><i></i><a href="${p.live}" target="_blank" rel="noopener">${p.url}</a></div><div class="w-body"></div></div>`;
  coreStage.append(a);
  const t = document.createElement('button');
  t.className = 'mono'; t.innerHTML = `<b>0${i + 1}</b> ${p.tab}`;
  tabs.append(t);
});
const projEls = $$('.proj');

$('.miles').innerHTML = miles.map(m => `<article><p class="mono">${m.period}</p><h3>${m.title}</h3><p class="place">${m.place}</p><p>${m.line}</p></article>`).join('');
const mileEls = $$('.miles article');

/* dial: 2023 → end of 2026, on a 300° ring */
const Y0 = 2023, Y1 = 2027, deg = y => -150 + ((y - Y0) / (Y1 - Y0)) * 300;
const pt = (r, a) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)];
const arcPath = (r, a, b) => { const [x1, y1] = pt(r, a), [x2, y2] = pt(r, b); return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`; };
let ticks = '';
for (let y = Y0; y <= Y1; y += .25) {
  const major = y % 1 === 0, a = deg(y), [x1, y1] = pt(150, a), [x2, y2] = pt(major ? 132 : 141, a);
  ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${major ? 'maj' : ''}"/>`;
  if (major && y < Y1) { const [tx, ty] = pt(172, a); ticks += `<text x="${tx}" y="${ty}">${y}</text>`; }
}
$('.dial svg').innerHTML = `<path class="track" d="${arcPath(150, -150, 150)}"/><path class="fill" pathLength="1" d="${arcPath(150, -150, 150)}"/>${ticks}<g class="hand"><line x1="0" y1="0" x2="0" y2="-126"/><circle r="7"/></g>`;

/* ---------- media helpers ---------- */
const box = $('#box'), boxV = $('video', box), boxI = $('img', box);
let lenis;
function openBox() { box.showModal(); lenis?.stop(); }
function openFilm(id) { boxI.hidden = true; boxV.hidden = false; boxV.src = `./video/${id}${small() ? '-sm' : ''}.mp4`; openBox(); boxV.play().catch(() => {}); }
box.addEventListener('close', () => { boxV.pause(); lenis?.start(); });
$('.close', box).onclick = () => box.close();
box.addEventListener('click', e => e.target === box && box.close());
function wantVideo(v, on) {
  if (on) {
    if (!v.src) v.src = `./video/${v.dataset.id}${small() ? '-sm' : ''}.mp4`;
    if (v.paused && !reduced) v.play().catch(() => {});
  } else if (!v.paused) v.pause();
}

/* ---------- section renderers (p: 0 → 1 across the pinned story) ---------- */
const why = {
  panel: $('#why .panel'), about: $('#why .about'), word: $('.bigwhy'), door: $('.doorway'), leaves: $$('.leaf'), copy: $('.arch-copy'),
  counts: $$('.count'), wires: $$('.wires path'), hint: $('.hint'), dark: $('#why .dark'),
};
function arch() {
  const s = small(), w = s ? vw * .62 : Math.min(440, vw * .32), h = s ? vh * .46 : vh * .74;
  return { w, h, x: (vw - w) / 2, y: (vh - h) / 2 + (s ? 10 : 24) };
}
const clip = (a, k) => {
  const t = a.y * (1 - k), x = a.x * (1 - k), b = (vh - a.y - a.h) * (1 - k), r = (a.w / 2) * (1 - k);
  return `inset(${t}px ${x}px ${b}px ${x}px round ${r}px ${r}px 0 0)`;
};
function renderWhy(p) {
  const a = arch();
  const shrink = ease(seg(p, .06, .22)), count = seg(p, .22, .38), open = ease(seg(p, .42, .56)), grow = ease(seg(p, .52, .66));
  const back = ease(seg(p, .82, .9)), shut = ease(seg(p, .88, .95)), dark = seg(p, .94, 1);
  const grown = grow * (1 - back), opened = open * (1 - shut);
  why.panel.style.clipPath = clip(a, 1 - shrink);
  const doorOn = shrink >= 1;
  why.panel.style.visibility = doorOn ? 'hidden' : 'visible';
  why.door.style.visibility = doorOn && grown < .999 ? 'visible' : 'hidden';
  Object.assign(why.door.style, { left: a.x + 'px', top: a.y + 'px', width: a.w + 'px', height: a.h + 'px', opacity: 1 - seg(grown, .5, 1) });
  why.door.style.transform = `scale(${lerp(1, Math.max(vw / a.w, vh / a.h) * 1.15, grown)})`;
  why.leaves[0].style.transform = `rotateY(${-108 * opened}deg)`;
  why.leaves[1].style.transform = `rotateY(${108 * opened}deg)`;
  why.leaves.forEach(l => (l.style.filter = `brightness(${1 - .6 * opened})`));
  why.about.style.clipPath = clip(a, grown);
  why.about.style.visibility = doorOn && (opened > 0 || grown > 0) ? 'visible' : 'hidden';
  why.about.style.setProperty('--z', lerp(.86, 1, Math.max(grown, open * .3)));
  why.about.style.pointerEvents = grown > .9 ? 'auto' : 'none';
  why.word.style.opacity = lerp(1, .14, shrink) * (1 - open);
  const copyIn = seg(p, .14, .24) * (1 - seg(p, .42, .47)) + seg(p, .955, .965) * 0;
  why.copy.style.opacity = copyIn;
  why.copy.style.visibility = copyIn > 0 ? 'visible' : 'hidden';
  Object.assign(why.copy.style, { width: a.w + 'px', top: a.y + a.h * .2 + 'px', left: a.x + 'px' });
  const cOp = seg(p, .2, .25) * (1 - seg(p, .42, .48));
  why.counts.forEach((c, i) => {
    c.style.opacity = cOp; c.style.visibility = cOp > 0 ? 'visible' : 'hidden';
    const b = $('b', c); b.textContent = Math.round(+b.dataset.n * ease(count)).toLocaleString('en-US');
    const cr = c.getBoundingClientRect(), left = i % 2 === 0, top = i < 2;
    const x1 = left ? cr.right + 10 : cr.left - 10, y1 = cr.top + cr.height / 2;
    const x2 = left ? a.x : a.x + a.w, y2 = a.y + a.h * (top ? .34 : .78);
    const path = why.wires[i];
    path.setAttribute('d', small() ? `M${cr.left + cr.width / 2} ${top ? cr.bottom + 4 : cr.top - 4}L${left ? a.x + a.w * .25 : a.x + a.w * .75} ${top ? a.y + a.h * .1 : a.y + a.h}` : `M${x1} ${y1}H${(x1 + x2) / 2}L${x2} ${y2}`);
    path.style.strokeDashoffset = 1 - ease(count); path.style.opacity = cOp;
    path.setAttribute('pathLength', 1);
  });
  why.hint.style.opacity = seg(p, .3, .36) * (1 - seg(p, .41, .45));
  why.dark.style.opacity = dark;
}

const work = { n: $('.big-count b'), info: $('.work-info'), current: -1, f: -1 };
function setInfo(i) {
  if (i === work.current) return;
  work.current = i;
  const [, kind, title, line] = films[i];
  work.n.textContent = String(i + 1).padStart(2, '0');
  $('.kind', work.info).textContent = kind; $('h3', work.info).textContent = title; $('.line', work.info).textContent = line;
  gsap.fromTo(work.info.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, overwrite: true });
}
$('.watch').onclick = () => openFilm(films[work.current][0]);
let workLive = false;
function renderReel() {
  const gap = small() ? vw * .92 : vw * .6;
  filmEls.forEach((el, i) => {
    const d = i - work.f, ad = Math.abs(d), near = ad < 1.6;
    el.style.visibility = near ? 'visible' : 'hidden';
    if (near) {
      const c = Math.max(-1.6, Math.min(1.6, d));
      el.style.transform = `translate3d(${c * gap}px,0,${-Math.min(ad, 1.6) * 340}px) rotateY(${-c * 46}deg)`;
      el.style.opacity = 1 - Math.min(ad, 1.5) * .45;
    }
    wantVideo($('video', el), workLive && ad < 1.1);
  });
  setInfo(Math.max(0, Math.min(films.length - 1, Math.round(work.f))));
}
function reflect() {
  if (workLive) filmEls.forEach(el => {
    if (el.style.visibility === 'hidden') return;
    const v = $('video', el), c = $('canvas', el), x = c.getContext('2d');
    if (v.readyState < 2) return;
    x.save(); x.clearRect(0, 0, 320, 90); x.translate(0, 180); x.scale(1, -1); x.drawImage(v, 0, 0, 320, 180); x.restore();
  });
}

let coreBeat = -1, coreProj = -1;
function renderCore(p) {
  const n = projects.length, pos = Math.min(p * n, n - .0001), i = Math.floor(pos), t = pos - i;
  projEls.forEach((el, k) => {
    // k slides up and out near its end, the next one rises with a slight tilt
    const enter = k === 0 ? 1 : ease(seg(p * n, k - .08, k + .1));
    const exit = k === n - 1 ? 0 : ease(seg(p * n, k + .9, k + 1.04));
    const op = enter * (1 - exit);
    el.style.opacity = op; el.style.visibility = op > .01 ? 'visible' : 'hidden';
    el.style.transform = `translateY(${(1 - enter) * 90 - exit * 90}px) rotateX(${(1 - enter) * 12}deg)`;
  });
  const beat = Math.min(2, Math.floor(t * 3)), bt = clamp(t * 3 - beat);
  const el = projEls[i];
  $$('.beats > div', el).forEach((d, k) => d.classList.toggle('on', k === beat));
  $$('.dots i', el).forEach((d, k) => d.classList.toggle('on', k === beat));
  $('.w-body', el).innerHTML = mocks[projects[i].key][beat](clamp(.12 + bt * 1.15));
  if (i !== coreProj) { coreProj = i; $('.core-count').textContent = `0${i + 1} / 0${n}`; $$('button', tabs).forEach((b, k) => b.classList.toggle('on', k === i)); }
  coreBeat = beat;
}

function renderJourney(p) {
  const stops = miles.map(m => m.at);
  const s = clamp(p / .92) * stops.length; // one equal slice per milestone
  const i = Math.min(stops.length - 1, Math.floor(s)), from = i ? stops[i - 1] : Y0;
  const at = lerp(from, stops[i], ease(clamp((s - i) / .5)));
  $('.dial .hand').setAttribute('transform', `rotate(${deg(at)})`);
  $('.dial .fill').style.strokeDashoffset = 1 - (at - Y0) / (Y1 - Y0);
  $('.year').textContent = miles[i].year;
  mileEls.forEach((m, k) => m.classList.toggle('on', k === i));
}

const rec = { b: $('.num-roll b'), i: -1 };
function renderRec(p) {
  const n = numbers.length, pos = Math.min(clamp(p / .94) * n, n - .0001), i = Math.floor(pos), t = pos - i;
  const [val, cap, sub] = numbers[i];
  rec.b.textContent = Math.round(val * ease(clamp(t / .6))).toLocaleString('en-US');
  rec.b.style.transform = `translateY(${(1 - ease(clamp(t / .25))) * 100}%)`;
  rec.b.classList.toggle('long', val > 999);
  if (i !== rec.i) { rec.i = i; $('.num-cap').textContent = cap; $('.num-sub').textContent = sub; $('.num-count').textContent = `0${i + 1} / 0${n} · Highlights`; }
  $('.progress i').style.transform = `scaleX(${clamp(p / .94)})`;
  const li = $('.register li'), r = ease(seg(p, .15, .55));
  li.style.opacity = r; li.style.transform = `translateY(${(1 - r) * 24}px)`;
  li.classList.toggle('new', r > .5); $('i', li).style.transform = `scaleX(${ease(seg(p, .3, .7))})`;
  $('.reg-n').textContent = `${r > .5 ? 1 : 0} / 1`;
}

/* ---------- other behaviour ---------- */
const toast = $('#toast');
$('.email').onclick = async () => {
  const text = $('.email span');
  try { await navigator.clipboard.writeText(text.textContent); toast.textContent = 'Email copied'; }
  catch { getSelection().selectAllChildren(text); toast.textContent = 'Selected: press copy'; }
  toast.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => toast.classList.remove('show'), 1800);
};
const clock = () => ($('#clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
clock(); setInterval(clock, 1000); $('#yr').textContent = new Date().getFullYear();

if (import.meta.env.MODE === 'preview-host') {
  // sandboxed preview hosts cannot open PDFs, so show the same redacted resume as an image
  $$('a.resume').forEach(a => a.addEventListener('click', e => { e.preventDefault(); boxV.hidden = true; boxI.hidden = false; boxI.src = './img/resume.webp'; openBox(); }));
}

const ring = createRing($('#ring'), small(), reduced);
const pit = createPit($('#balls'), reduced);

/* ---------- motion ---------- */
const acts = {};
const themes = { hero: 'dark', why: 'blue', work: 'dark', projects: 'dark', skills: 'light', journey: 'blue', recognition: 'dark', contact: 'dark' };

function pinned(id, screens, render) {
  const stage = $(`#${id} .stage`);
  const state = { p: 0 };
  const tail = 1; // one extra screen while the next section rises over this one
  const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: () => `+=${(screens + tail) * vh}`, pin: true, scrub: true, invalidateOnRefresh: true, onRefresh: () => render?.(state.p) } });
  tl.to(state, { p: 1, ease: 'none', duration: screens || .001, onUpdate: () => render?.(state.p) }).to({}, { duration: tail });
  acts[id] = { st: tl.scrollTrigger, screens };
}

if (!reduced) {
  lenis = new Lenis({ anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  gsap.ticker.add(reflect);

  pinned('hero', 0);
  pinned('why', 5, renderWhy);
  pinned('work', 5, p => { work.f = p * (films.length - 1) + work.lead; renderReel(); });
  work.lead = 0;
  pinned('projects', projects.length * 1.5, renderCore);
  pinned('skills', 1);
  pinned('journey', 2.6, renderJourney);
  pinned('recognition', 3, renderRec);

  // the section underneath sinks back while the next one rises
  const order = ['hero', 'why', 'work', 'projects', 'skills', 'journey', 'recognition', 'contact'];
  order.slice(1).forEach((id, i) => {
    if (id === 'work') return; // the closed door fades instead
    const under = $(`#${order[i]} .inner`);
    gsap.fromTo(under, { scale: 1, filter: 'brightness(1)' }, { scale: .92, filter: 'brightness(.45)', ease: 'none', immediateRender: false, scrollTrigger: { trigger: `#${id}`, start: 'top bottom', end: 'top top', scrub: true } });
  });
  // first film is already rising as the door fades
  ScrollTrigger.create({ trigger: '#work', start: 'top bottom', end: 'top top', scrub: true, onUpdate: s => { work.lead = s.progress - 1; if (s.progress < 1) { work.f = work.lead; renderReel(); } else work.lead = 0; }, onLeave: () => (work.lead = 0) });
  const rise = $('#work .inner');
  gsap.fromTo(rise, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '#work', start: 'top bottom', end: 'top 30%', scrub: true } });

  const live = (id, on, off) => ScrollTrigger.create({ trigger: `#${id}`, start: 'top bottom', end: () => `+=${$(`#${id}`).offsetHeight}`, onToggle: s => (s.isActive ? on() : off()) });
  live('work', () => { workLive = true; renderReel(); }, () => { workLive = false; filmEls.forEach(f => $('video', f).pause()); });
  live('skills', () => pit.play(), () => pit.pause());
  ScrollTrigger.create({ trigger: '#skills', start: 'top 45%', onEnter: () => { pit.drop(); pit.play(); } });
  ScrollTrigger.create({ trigger: '#why', start: 'top top', onEnter: () => ring.pause(), onLeaveBack: () => ring.play() });
  renderWhy(0); renderCore(0); renderJourney(0); renderRec(0); work.f = -1; renderReel();
  ring.play();

  document.fonts.ready.then(() => {
    gsap.from('body', { opacity: 0, duration: .8 });
    gsap.from('#hero .mask > span', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: .12, delay: .25 });
    gsap.from('#hero .rise-fade', { y: 24, opacity: 0, duration: .9, stagger: .15, delay: .7, ease: 'power2.out' });
    pit.resize(); ScrollTrigger.refresh();
    if (location.hash) go(location.hash.slice(1), true);
  });
} else {
  filmEls.forEach(f => { const v = $('video', f); v.controls = false; });
  projEls.forEach((el, i) => {
    $$('.beats > div', el).forEach(d => d.classList.add('on'));
    $('.w-body', el).innerHTML = mocks[projects[i].key][2](1);
  });
  mileEls.forEach(m => m.classList.add('on'));
  $('.dial .hand').setAttribute('transform', `rotate(${deg(Y1)})`);
  $('.dial .fill').style.strokeDashoffset = 0; $('.year').textContent = '2026';
  $('.nums').innerHTML = numbers.map(([v, c, s]) => `<div class="num-static"><b>${v.toLocaleString('en-US')}</b><p class="num-cap">${c}</p><p class="mono">${s}</p></div>`).join('');
  $('.register li').classList.add('new'); $('.reg-n').textContent = '1 / 1';
  document.fonts.ready.then(() => pit.resize());
}
addEventListener('resize', () => { if (Math.abs(innerWidth - vw) < 2 && small()) return; setVh(); pit.resize(); });

/* ---------- navigation: jump to the right point inside each pinned section ---------- */
const jump = { hero: ['hero', 0], about: ['why', .73], work: ['work', 0], projects: ['projects', .1], skills: ['skills', .6], journey: ['journey', .12], contact: ['contact', 0] };
function go(name, instant) {
  const [id, frac] = jump[name] || [name, 0];
  if (reduced) return $(name === 'about' ? '.about' : `#${id}`)?.scrollIntoView();
  const a = acts[id];
  const y = a ? a.st.start + frac * a.screens * vh : document.documentElement.scrollHeight - vh;
  lenis.scrollTo(Math.round(y), { immediate: instant, duration: 1.6, force: true });
}
$$('[data-go]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); go(el.dataset.go); }));
$$('button', tabs).forEach((b, i) => b.addEventListener('click', () => {
  if (reduced) return projEls[i].scrollIntoView();
  const a = acts.projects; lenis.scrollTo(a.st.start + ((i + .2) / projects.length) * a.screens * vh);
}));

/* top bar colour follows whatever is under it */
const bar = $('#bar');
function theme() {
  let current = 'hero';
  for (const s of $$('.act')) if (s.getBoundingClientRect().top <= 30) current = s.id;
  let t = themes[current];
  if (current === 'why' && acts.why) { const p = acts.why.st.progress * (acts.why.screens + 1) / acts.why.screens; t = p < .09 ? 'blue' : p > .63 && p < .84 ? 'light' : 'dark'; }
  if (reduced && current === 'why') t = 'dark';
  if (bar.dataset.theme !== t) bar.dataset.theme = t;
}
addEventListener('scroll', theme, { passive: true }); theme();
