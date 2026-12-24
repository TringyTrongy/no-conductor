import test from 'node:test';
import assert from 'node:assert/strict';
import { Swarm, field, PERIOD, STEP } from '../src/swarm.js';
import { tick, loud } from '../src/sound.js';
const run = (s, sec) => { for (let k = 0; k < sec / STEP; k++) s.step(); return s; }, grove = (sees, n = 1500) => { const s = new Swarm(field(n, 1.4), 1.4); s.sees = sees; return s; };

test('they start out of step', () => assert.ok(grove(0.15).together() < 0.08));
test('if nobody can see, nobody agrees, even after five minutes', () => { const s = grove(0); for (let k = 0; k < 10; k++) assert.ok(run(s, 30).together() < 0.12); });
test('with sight of the near ones only, the whole forest falls into step', () => { const s = run(grove(0.15), 90); assert.ok(s.together() > 0.95, `${s.together()}`); });
test('from ten different starts, it still happens', () => { for (let k = 1; k <= 10; k++) { const s = new Swarm(field(900, 1.4, k), 1.4, k * 31); s.sees = 0.18; assert.ok(run(s, 90).together() > 0.93, `start ${k}: ${s.together()}`); } });
test('no firefly runs at the exact same rate as all the others', () => { const s = grove(0.1); assert.ok(new Set(s.rate).size > s.n * 0.95); for (const r of s.rate) assert.ok(Math.abs(r - 1) < 0.05); });
test('left alone, each flashes about once a period', () => { const s = grove(0); let c = 0; for (let k = 0; k < 60 * 64; k++) { s.step(); c += s.flashes; } assert.ok(Math.abs(c / s.n / (64 / PERIOD) - 1) < 0.03); });
test('once in step, the whole forest never flashes more than once a second', () => { const s = run(grove(0.2), 60); let times = 0, was = false; for (let k = 0; k < 60 * 30; k++) { s.step(); const big = s.flashes > s.n * 0.05; if (big && !was) times++; was = big; } assert.ok(times <= 30, `${times}`); });
test('a lamp makes the ones in its light drift apart, and the dark brings them back', () => { const s = run(grove(0.15), 90), lit = (i) => s.lit[i]; s.setLamp(0.7, 0.5, 0.3); const before = s.together(lit); run(s, 90); const during = s.together(lit); assert.ok(before > 0.95 && during < 0.6, `${before} ${during}`); s.setLamp(0, 0, 0); assert.equal(s.lit.some(Boolean), false); assert.ok(run(s, 60).together() > 0.93); });
test('your flash moves only the ones near you', () => { const s = grove(0), q = grove(0); s.you(0.3, 0.5); s.step(); q.step(); for (let i = 0; i < s.n; i++) if (s.phase[i] !== q.phase[i]) assert.ok(Math.hypot(s.xy[2 * i] - 0.3, s.xy[2 * i + 1] - 0.5) < 0.22); assert.ok(s.phase.some((v, i) => v !== q.phase[i])); });
test('the page settings settle within two minutes, wide and tall', () => { for (const [sees, a] of [[0.1, 1.6], [0.075, 0.56]]) for (let k = 1; k <= 2; k++) { const s = new Swarm(field(Math.round(a * 1500 + 500), a, k), a, k * 31); s.sees = sees; assert.ok(run(s, 120).together() > 0.9); } });
test('the same seed gives the same night', () => assert.deepEqual([...run(grove(0.1), 10).phase], [...run(grove(0.1), 10).phase]));
test('the tick is short, clean, and louder when more flash', () => { const d = tick(44100, 2); assert.ok(Math.abs(d[0]) < 1e-9); assert.ok(d.every((v) => Math.abs(v) <= 1.2) && Math.abs(d.at(-1)) < 0.01); assert.ok(loud(1000, 2000) > loud(5, 2000)); });
