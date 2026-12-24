import { Swarm, STEP } from './swarm.js';
import { forest } from './forest.js';
import { viewer } from './view.js';
import { tick, loud } from './sound.js';

const $ = (id) => document.getElementById(id), cv = $('night'), calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SPAN = 600; // ten seconds of moments on the strip
let view = null, S = null, aspect = 1, on = !calm.matches, lampAt = [0.7, 0.6], lampOn = false, warm = 0, last = 0, debt = 0, raf = 0, words = '', shown = 0, due = 0; const past = new Float32Array(SPAN); let head = 0;

function plant() {
  const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; const k = Math.min(devicePixelRatio || 1, 2), W = Math.round(r.width * k), H = Math.round(r.height * k);
  if (cv.width === W && cv.height === H && S) return; const old = S; cv.width = W; cv.height = H; aspect = W / H; const f = forest(W, H, Math.round(clamp(aspect, 0.55, 2.2) * 1500 + 500)); view?.load(f);
  if (!S) $('sees').value = aspect < 0.9 ? 7.5 : aspect > 2.4 ? 12.5 : 10; S = new Swarm(f.xy, aspect); S.sees = +$('sees').value / 100; if (old) { for (let i = 0; i < S.n; i++) S.phase[i] = old.phase[i % old.n]; S.time = old.time; } lampAt = [aspect * (aspect > 1 ? 0.68 : 0.5), 0.62]; if (lampOn) S.setLamp(...lampAt, 0.3); ruler(); paint();
}
function ruler() { const s = $('strip'), r = s.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); s.width = Math.round(r.width * k); s.height = Math.round(r.height * k); }
/** The last ten seconds: how many flashed at each moment. */
function strip() {
  const s = $('strip'), c = s.getContext('2d'), W = s.width, H = s.height, bar = Math.max(2, Math.round(W / 300)), n = Math.floor(W / bar), per = SPAN / n; c.clearRect(0, 0, W, H); c.fillStyle = '#d9ee6a';
  for (let i = 0; i < n; i++) { let m = 0; const a = Math.floor(i * per), b = Math.max(a + 1, Math.floor((i + 1) * per)); for (let j = a; j < b; j++) m = Math.max(m, past[(head + j) % SPAN]); const h = Math.max(1, Math.min(1, Math.sqrt(m / S.n) * 1.7) * H); c.fillRect(i * bar, H - h, bar - (bar > 2 ? 1 : 0), h); }
}
const say = (v) => (v < 0.3 ? 'Each to its own.' : v < 0.7 ? 'Patches agree.' : v < 0.93 ? 'Waves cross the forest.' : 'All together.');
function tell(force) { const v = lampOn ? S.together((i) => !S.lit[i]) : S.together(), pc = Math.round(v * 100); let s = `${say(v)} ${pc}% in step.`; if (lampOn) s = `Outside the lamp, ${pc}% in step. Inside, ${Math.round(S.together((i) => S.lit[i]) * 100)}%.`; const w = say(v); $('state').textContent = on || S.time ? s : 'Press Start. Many small lights will twinkle, then pulse together.'; if (force || (w !== words && S.time - shown > 3)) { words = w; shown = S.time; $('heard').textContent = s; } }
const soft = () => (calm.matches ? S.glow.map((v) => v * 0.4) : S.glow);
function paint() { view?.draw(soft(), [...lampAt, 0.3, warm], 1 - 0.12 * warm); if (S) strip(); }
function frame(t) {
  raf = 0; if (!on || away) return; const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; debt += dt; let hits = 0;
  while (debt >= STEP) { debt -= STEP; S.step(); past[head] = S.flashes; head = (head + 1) % SPAN; hits += S.flashes; }
  if (hits && ctx) ring(hits); warm += ((lampOn ? 1 : 0) - warm) * Math.min(1, dt * 6); paint(); if (t > due) { due = t + 250; tell(); } raf = requestAnimationFrame(frame);
}
function go(v) { on = v; $('run').textContent = v ? 'Pause' : S.time ? 'Go on' : 'Start'; if (v) { last = 0; if (!raf) raf = requestAnimationFrame(frame); } else { warm = lampOn ? 1 : 0; paint(); } tell(true); }

let away = false; new IntersectionObserver(([e]) => { away = !e.isIntersecting; if (!away && on && !raf) { last = 0; raf = requestAnimationFrame(frame); } }).observe(cv);
let ctx = null, grains = null; document.addEventListener('visibilitychange', () => { last = 0; if (ctx && !document.hidden) ctx.resume().catch(() => {}); });
function ring(hits) { if (ctx.state !== 'running') return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = grains[Math.floor(Math.random() * grains.length)]; s.playbackRate.value = 0.85 + Math.random() * 0.4; g.gain.value = loud(hits, S.n); s.connect(g).connect(ctx.destination); s.start(); }
$('sound').onclick = async () => {
  if (ctx) { ctx.close().catch(() => {}); ctx = null; } else { const A = window.AudioContext || window.webkitAudioContext; if (A) { const c = ctx = new A(); grains = [1, 2, 3, 4].map((k) => { const d = tick(c.sampleRate, k), b = c.createBuffer(1, d.length, c.sampleRate); b.copyToChannel(d, 0); return b; }); await c.resume().catch(() => {}); } }
  $('sound').setAttribute('aria-pressed', !!ctx);
};
$('run').onclick = () => go(!on); $('scatter').onclick = () => { S.scatter(); S.extra = null; past.fill(0); tell(true); paint(); }; $('sees').oninput = () => { S.sees = +$('sees').value / 100; $('sees').setAttribute('aria-valuetext', S.sees ? `${$('sees').value}% of the height of the forest` : 'Nothing at all'); };
$('lamp').onclick = () => { lampOn = !lampOn; $('lamp').setAttribute('aria-pressed', lampOn); S.setLamp(...lampAt, lampOn ? 0.3 : 0); if (!on) { warm = lampOn ? 1 : 0; paint(); } tell(true); };
function touch(x, y) { if (lampOn) { lampAt = [x, y]; S.setLamp(x, y, 0.3); if (!on) { paint(); tell(true); } } else { S.you(x, y); for (let i = 0; i < S.n; i++) { const d = Math.hypot(S.xy[2 * i] - x, S.xy[2 * i + 1] - y); if (d < 0.035) S.glow[i] = 1; } if (!on) paint(); } }
cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(); touch((e.clientX - r.left) / r.height, (e.clientY - r.top) / r.height); });
cv.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k && lampOn) { e.preventDefault(); touch(clamp(lampAt[0] + k[0] * 0.06, 0, aspect), clamp(lampAt[1] + k[1] * 0.06, 0, 1)); } else if (!lampOn && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); touch(aspect * (0.2 + Math.random() * 0.6), 0.3 + Math.random() * 0.5); } });

try { view = viewer(cv); view.back = paint; } catch (e) { console.error(e); $('lead').textContent = 'The forest needs WebGL 2, which this browser does not have. The strip below still counts the flashes.'; }
plant(); $('sees').oninput(); go(on); let wait = 0; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(plant, 150); }).observe(cv);
