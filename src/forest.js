import { chance } from './swarm.js';
/** Paints a forest twice: once as the dusk shows it, once as it looks with a light on it. Also says where a firefly could sit. */
export function forest(W, H, n, seed = 11) {
  const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, dusk = make(), leaf = make(), cover = make(), a = dusk.getContext('2d'), b = leaf.getContext('2d'), d = cover.getContext('2d', { willReadFrequently: true });
  const r = chance(seed), R = (x, y) => x + (y - x) * r(), u = H / 100, spots = [], mix = (p, q, t) => `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join()})`;
  const g = a.createLinearGradient(0, 0, 0, H); for (const [t, c] of [[0, '#1b3340'], [0.3, '#36586a'], [0.6, '#6d8f98'], [0.76, '#8aa5a5'], [0.86, '#46625f'], [1, '#12211f']]) g.addColorStop(t, c); a.fillStyle = g; a.fillRect(0, 0, W, H);
  b.fillStyle = '#16241f'; b.fillRect(0, 0, W, H); d.fillStyle = '#000'; d.fillRect(0, 0, W, H);
  const mist = [109, 143, 152], dark = [10, 20, 22];
  for (let L = 0; L < 4; L++) {
    const near = (L + 1) / 4, ground = (72 + L * 7.5) * u, size = u * (0.45 + near * 1.15), shade = (t) => mix(mist, dark, Math.min(1, near * 0.82 + t)), tone = `rgb(${(L + 1) * 50},0,0)`;
    const path = (f) => { for (const [c, col] of f.cols) { c.fillStyle = col; c.beginPath(); f.draw(c); c.fill(); } };
    const dab = (x, y, s, dir, lift) => { const hue = R(66, 104), li = R(22, 50) * (0.55 + near * 0.45); path({ cols: [[a, shade(R(-0.1, 0.08) - lift)], [b, `hsl(${hue} ${R(26, 46)}% ${li}%)`], [d, tone]], draw: (c) => c.ellipse(x, y, s, s * 0.42, dir, 0, 7) }); };
    const clump = (cx, cy, rad, k, hang) => { for (let i = 0; i < k; i++) { const t = R(0, 6.28), q = Math.sqrt(r()) * rad, x = cx + Math.cos(t) * q * 1.25, y = cy + Math.sin(t) * q * 0.8; dab(x, y, size * R(0.7, 1.5), R(-0.9, 0.9) + hang, y < cy ? 0.06 : 0); if (r() < 0.3) spots.push([x, y, L]); } };
    const trees = Math.round((W / H) * [9, 6, 4, 2.2][L]) + 1;
    for (let i = 0; i < trees; i++) {
      const x = (i + R(0.12, 0.88)) / trees * W, wide = u * [0.7, 1.3, 2.3, 4][L] * R(0.7, 1.25), lean = R(-3, 3) * u, foot = ground + R(-1, 2.5) * u, top = -4 * u;
      path({ cols: [[a, shade(0.04)], [b, mix([92, 70, 48], [58, 42, 30], r())], [d, tone]], draw: (c) => { c.moveTo(x - wide * 1.7, foot); c.quadraticCurveTo(x - wide * 0.6, foot - 7 * u, x - wide * 0.5 + lean, top); c.lineTo(x + wide * 0.4 + lean, top); c.quadraticCurveTo(x + wide * 0.55, foot - 7 * u, x + wide * 1.8, foot); } });
      for (let k = 0; k < 5 + near * 8; k++) { const y = R(top, foot), h = R(2, 8) * u, bx = x + R(-0.4, 0.35) * wide + lean * (foot - y) / (foot - top); b.fillStyle = r() < 0.5 ? '#7d6446' : '#2c2018'; b.fillRect(bx, y, Math.max(0.6, wide * 0.05), h); }
      for (let k = 0; k < 26 + L * 12; k++) { const y = R(0, foot); spots.push([x + R(-0.45, 0.4) * wide + lean * (foot - y) / (foot - top), y, L]); }
      if (L < 3) for (let k = 0; k < 3 + L; k++) { const y = R(4, 58) * u, side = r() < 0.5 ? -1 : 1, len = R(3, 11) * u * near + 2 * u, ex = x + lean * 0.6 + side * len, ey = y - R(0, 4) * u; for (const [c, col] of [[a, shade(0.04)], [b, '#4c3826'], [d, tone]]) { c.strokeStyle = col; c.lineWidth = wide * 0.22; c.beginPath(); c.moveTo(x + lean * 0.5, y + 3 * u); c.quadraticCurveTo(x + side * len * 0.5, y, ex, ey); c.stroke(); } clump(ex, ey, R(3.5, 7) * u * (0.6 + near * 0.6), 34, side * 0.4); }
    }
    const tops = Math.round((W / H) * [10, 9, 8, 5][L]); for (let i = 0; i < tops; i++) clump(R(0, W), R(-4, [26, 20, 13, 5][L]) * u, R(5, 10) * u, 60, 0.5);
    for (const [c, col] of [[a, shade(0.1)], [b, mix([34, 48, 24], [22, 34, 20], r())], [d, tone]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, ground + Math.sin(x / u * 0.07 + L * 2) * 1.4 * u + Math.sin(x / u * 0.19 + L) * 0.6 * u); c.lineTo(W, H); c.fill(); }
    const ferns = Math.round((W / H) * [30, 24, 19, 15][L]);
    for (let i = 0; i < ferns; i++) { const x = R(0, W), y = ground + R(0, 4) * u, arms = 5 + Math.floor(r() * 4), len = R(3, 7) * u * (0.5 + near); for (let k = 0; k < arms; k++) { const t = -1.57 + (k / (arms - 1) - 0.5) * 2.5, bend = Math.cos(t) * 0.5; for (let q = 0.2; q <= 1; q += 0.11) { const px = x + Math.cos(t) * len * q, py = y + Math.sin(t) * len * q + q * q * len * 0.45, s = size * (1.15 - q) * 0.95; dab(px, py - s * 0.4, s, t + 0.95 + bend, 0.05); dab(px, py + s * 0.4, s, t - 0.95 + bend, 0); if (r() < 0.05) spots.push([px, py, L]); } } }
    if (L < 3) { const m = a.createLinearGradient(0, 40 * u, 0, H); m.addColorStop(0, 'rgba(130,160,164,0)'); m.addColorStop(0.55, `rgba(138,165,165,${0.34 - L * 0.09})`); m.addColorStop(1, 'rgba(138,165,165,0)'); a.fillStyle = m; a.fillRect(0, 0, W, H); }
  }
  // only what is not hidden behind something nearer
  const px = d.getImageData(0, 0, W, H).data, seen = spots.filter(([x, y, L]) => x > 1 && y > 1 && x < W - 1 && y < H - 1 && px[(Math.floor(y) * W + Math.floor(x)) * 4] <= (L + 1) * 50 + 4), xy = new Float32Array(n * 2), near = new Float32Array(n);
  for (let i = 0; i < n; i++) { const s = seen[Math.floor(r() * seen.length)]; xy[2 * i] = (s[0] + R(-1, 1) * u * 0.6) / H; xy[2 * i + 1] = Math.min(0.999, Math.max(0, (s[1] + R(-1, 1) * u * 0.6) / H)); near[i] = (s[2] + 1) / 4; }
  return { dusk, leaf, xy, near };
}
