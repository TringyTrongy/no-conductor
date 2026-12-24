/** Every flash is one small tick. Out of step it is drizzle, in step it is a beat. */
export function tick(rate, seed = 1) { const n = Math.round(rate * 0.09), d = new Float32Array(n); let s = seed, y = 0; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; const t = i / rate, w = s / 0x3fffffff - 1; y += (w - y) * 0.35; d[i] = (y * 0.7 * Math.exp(-t * 160) + Math.sin(2 * Math.PI * (1500 + seed * 210) * t) * 0.32 * Math.exp(-t * 75) + Math.sin(2 * Math.PI * 190 * t) * 0.3 * Math.exp(-t * 48)) * Math.min(1, i / 20); } return d; }
/** How loud a moment is, given how many flash in it. */
export const loud = (count, n) => Math.min(0.6, 0.9 * Math.sqrt(count / n));
