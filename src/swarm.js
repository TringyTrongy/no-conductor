/** Fireflies that only know their own clock and the flashes they can see. Space runs 0..aspect across and 0..1 down. */
export const PERIOD = 1.6, STEP = 1 / 60, ROWS = 40;
export const chance = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const BEND = 3; // Mirollo and Strogatz: charge rises fast, then slowly, so a flash seen late in the wait counts for more
const charge = (p) => Math.log(1 + (Math.exp(BEND) - 1) * p) / BEND, phase = (x) => (Math.exp(BEND * x) - 1) / (Math.exp(BEND) - 1);

export class Swarm {
  /** xy: positions, x0,y0,x1,y1... */
  constructor(xy, aspect, seed = 7, spread = 0.03) {
    this.n = xy.length / 2; this.xy = xy; this.aspect = aspect; this.rand = chance(seed); this.sees = 0.12; this.pull = 0.018; this.lamp = null; this.time = 0; this.flashes = 0;
    this.phase = new Float32Array(this.n); this.rate = new Float32Array(this.n); this.glow = new Float32Array(this.n); this.lit = new Uint8Array(this.n); this.fired = new Uint8Array(this.n);
    this.cols = Math.max(4, Math.round(ROWS * aspect)); this.cell = new Int32Array(this.n); this.table = new Float64Array((this.cols + 1) * (ROWS + 1)); this.count = new Float64Array(this.cols * ROWS); this.ones = new Float64Array(this.table.length); this.extra = null;
    for (let i = 0; i < this.n; i++) { const c = Math.min(this.cols - 1, Math.max(0, Math.floor(xy[2 * i] / aspect * this.cols))), r = Math.min(ROWS - 1, Math.max(0, Math.floor(xy[2 * i + 1] * ROWS))); this.cell[i] = r * this.cols + c; this.rate[i] = 1 + (this.rand() + this.rand() - 1) * spread * 1.5; }
    this.scatter();
  }
  scatter() { for (let i = 0; i < this.n; i++) { this.phase[i] = this.rand(); this.glow[i] = 0; this.fired[i] = 0; } }
  setLamp(x, y, r) { this.lamp = r ? [x, y, r] : null; for (let i = 0; i < this.n; i++) this.lit[i] = r && Math.hypot(this.xy[2 * i] - x, this.xy[2 * i + 1] - y) < r ? 1 : 0; }
  /** You flash too. Anyone close enough sees it. */
  you(x, y, strength = 60) { this.extra = [x, y, strength]; }
  sums(into) { const w = this.cols + 1; for (let r = 0; r < ROWS; r++) { let row = 0; for (let c = 0; c < this.cols; c++) { row += this.count[r * this.cols + c]; into[(r + 1) * w + c + 1] = into[r * w + c + 1] + row; } } }
  step(dt = STEP) {
    const { n, phase: p, fired, count, cols, table } = this, w = cols + 1; count.fill(0); let any = 0; for (let i = 0; i < n; i++) if (fired[i]) { count[this.cell[i]]++; any++; }
    const you = this.extra; this.extra = null; if (any) this.sums(table); const reach = this.sees * ROWS, see = this.sees > 0.005 && any > 0; this.flashes = 0; const R = Math.max(1, Math.round(reach));
    for (let i = 0; i < n; i++) {
      this.glow[i] *= Math.exp(-dt / 0.2); let v = p[i] + dt / PERIOD * this.rate[i], seen = 0;
      if (see && !this.lit[i] && v > 0.12 && v < 1) { const c = this.cell[i] % cols, r = (this.cell[i] - c) / cols, a = Math.max(0, c - R), b = Math.min(cols, c + R + 1), t = Math.max(0, r - R), u = Math.min(ROWS, r + R + 1); seen = table[u * w + b] - table[t * w + b] - table[u * w + a] + table[t * w + a]; }
      if (you && !this.lit[i] && v > 0.12 && v < 1 && Math.hypot(this.xy[2 * i] - you[0], this.xy[2 * i + 1] - you[1]) < 0.22) seen += you[2];
      if (seen) v = phase(Math.min(1, charge(v) + this.pull * (1 - Math.exp(-seen / 6)))); // many flashes at once count for more than one, up to a limit
      if (v >= 1) { v -= 1; if (v > 0.1) v = 0; fired[i] = 1; this.glow[i] = 1; this.flashes++; } else fired[i] = 0; p[i] = v;
    }
    this.time += dt;
  }
  /** How far in step, from 0 (every moment has its flash) to 1 (all at once). */
  together(pick = () => true) { let x = 0, y = 0, k = 0; for (let i = 0; i < this.n; i++) if (pick(i)) { const a = this.phase[i] * 2 * Math.PI; x += Math.cos(a); y += Math.sin(a); k++; } return k ? Math.hypot(x, y) / k : 0; }
}
/** Positions for tests and for a page with no trees. */
export function field(n, aspect, seed = 3) { const r = chance(seed), xy = new Float32Array(n * 2); for (let i = 0; i < n; i++) { xy[2 * i] = r() * aspect; xy[2 * i + 1] = r(); } return xy; }
