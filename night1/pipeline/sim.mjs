// Real physics for a drawn world: water, lava or sand in cross-section, computed once and then drawn by <Fluid> (templates/remotion/Fluid.tsx).
//   node night1/pipeline/sim.mjs night1/SLUG/sims/NAME.json      -> night1/SLUG/public/sim/NAME.bin and src/sims/NAME.json (usually 5 to 40 s)
// NAME.json, everything in metres and seconds, x to the right, y UP:
//   "kind": "water" | "lava" (thick, slow) | "sand" (grains that pile up: rock falls, ash, salt, snow)
//   "seconds": 8, "size": 0.5 (width of a drop or grain: 3,000 to 9,000 of them look good), "box": [x0, y0, x1, y1] (what leaves it is gone; its sides are open)
//   "fill": [[[x, y], ...], ...]                                polygons full of it at the start
//   "source": [{ "at": [x, y], "wide": 2, "speed": [0, -4], "from": 1, "to": 6 }]     it streams in there
//   "solid": [{ "shape": [[x, y], ...], "from": 0, "to": 3 }]   rock, walls, a dam. "to": it vanishes then (a dam breaks, a hole opens), "from": it appears
//   "speed": 1 (0.25 = slow motion: big things move slowly for the eye), "gravity": 9.81, "thick": 0..1 (instead of the kind's own), "settle": 1 (seconds computed before the film starts, so it lies still)
// It is a simulation in 2D: honest about how it flows, not a forecast. When a number depends on it, the film says "simulation".
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

const file = process.argv[2]; if (!file) { console.log(readFileSync(new URL(import.meta.url), "utf8").split("\nimport")[0].replace(/^\/\/ ?/gm, "")); process.exit(1); }
const c = JSON.parse(readFileSync(file, "utf8")), name = basename(file, ".json"), film = dirname(dirname(file)), FPS = 30;
const KIND = { water: { thick: 0.04, iter: 4 }, lava: { thick: 0.4, iter: 4 }, sand: { thick: 0, iter: 8 } }, die = (m) => { console.error(`STOPPED: ${m}`); process.exit(1); };
if (!KIND[c.kind]) die(`kind ${c.kind}: use ${Object.keys(KIND).join(", ")}`); if (!/^[a-z][a-z0-9_]*$/.test(name)) die("the file name: small letters and digits");
const d = c.size, [X0, Y0, X1, Y1] = c.box, G = c.gravity ?? 9.81, thick = c.thick ?? KIND[c.kind].thick, sand = c.kind === "sand", slow = c.speed ?? 1, settle = c.settle ?? (sand ? 1.4 : 0.6), MAX = 14000, h = sand ? d * 1.25 : d * 2.1;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
const inside = (P, x, y) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };

// distance to the solids on a grid (negative inside), made again whenever one appears or vanishes
const cell = d * 0.7, gw = Math.ceil((X1 - X0) / cell) + 3, gh = Math.ceil((Y1 - Y0) / cell) + 3; if (gw * gh > 4e6) die("size is far too small for this box");
const field = (t) => {
  const S = (c.solid ?? []).filter((s) => t >= (s.from ?? -1e9) && t < (s.to ?? 1e9)).map((s) => ({ p: s.shape, x0: Math.min(...s.shape.map((q) => q[0])), x1: Math.max(...s.shape.map((q) => q[0])), y0: Math.min(...s.shape.map((q) => q[1])), y1: Math.max(...s.shape.map((q) => q[1])) })), F = new Float32Array(gw * gh).fill(1e3), far = 4 * d;
  for (const s of S) for (let j = Math.max(0, Math.floor((s.y0 - far - Y0) / cell)); j <= Math.min(gh - 1, (s.y1 + far - Y0) / cell + 1); j++) for (let i = Math.max(0, Math.floor((s.x0 - far - X0) / cell)); i <= Math.min(gw - 1, (s.x1 + far - X0) / cell + 1); i++) {
    const x = X0 + i * cell, y = Y0 + j * cell; let m = 1e9;
    for (let a = 0, b = s.p.length - 1; a < s.p.length; b = a++) { const [ax, ay] = s.p[a], [bx, by] = s.p[b], ex = bx - ax, ey = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))); m = Math.min(m, Math.hypot(x - ax - u * ex, y - ay - u * ey)); }
    F[j * gw + i] = Math.min(F[j * gw + i], inside(s.p, x, y) ? -m : m);
  }
  return F;
};
const marks = [...new Set((c.solid ?? []).flatMap((s) => [s.from, s.to]).filter((t) => t !== undefined))].sort((a, b) => a - b); let F = field(0), stage = marks.filter((t) => t <= 0).length;
const dist = (x, y) => { const u = (x - X0) / cell, v = (y - Y0) / cell, i = u | 0, j = v | 0; if (u < 0 || v < 0 || i >= gw - 1 || j >= gh - 1) return 1e3; const s = u - i, t = v - j, k = j * gw + i; return (F[k] * (1 - s) + F[k + 1] * s) * (1 - t) + (F[k + gw] * (1 - s) + F[k + gw + 1] * s) * t; };

const x = new Float64Array(MAX), y = new Float64Array(MAX), px = new Float64Array(MAX), py = new Float64Array(MAX), vx = new Float64Array(MAX), vy = new Float64Array(MAX), lam = new Float64Array(MAX), dx = new Float64Array(MAX), dy = new Float64Array(MAX), on = new Uint8Array(MAX), big = new Float64Array(MAX); let n = 0; // big: grains differ in size, or they lock like a crystal
const put = (a, b, u = 0, v = 0) => { if (n >= MAX) die(`more than ${MAX} drops: use a larger size`); x[n] = px[n] = a; y[n] = py[n] = b; vx[n] = u; vy[n] = v; big[n] = sand ? 1 + 0.36 * rnd() : 1; on[n++] = 1; };
for (const P of c.fill ?? []) for (let j = 0, b = Math.min(...P.map((q) => q[1])) + d / 2; b < Math.max(...P.map((q) => q[1])); b += d * (sand ? 1.02 : 0.88), j++) for (let a = Math.min(...P.map((q) => q[0])) + d / 2 + (j % 2) * d * 0.5; a < Math.max(...P.map((q) => q[0])); a += d * (sand ? 1.12 : 1)) if (inside(P, a, b) && dist(a, b) > d * 0.4) put(a + rnd() * d * 0.08, b + rnd() * d * 0.08);

// neighbours through a grid of cells
const cw = Math.ceil((X1 - X0) / h) + 2, ch = Math.ceil((Y1 - Y0) / h) + 2, head = new Int32Array(cw * ch), next = new Int32Array(MAX), NB = 48, nb = new Int32Array(MAX * NB), nn = new Int32Array(MAX);
const near = () => {
  head.fill(-1); for (let i = 0; i < n; i++) if (on[i]) { const k = Math.min(ch - 1, Math.max(0, ((y[i] - Y0) / h + 1) | 0)) * cw + Math.min(cw - 1, Math.max(0, ((x[i] - X0) / h + 1) | 0)); next[i] = head[k]; head[k] = i; }
  for (let i = 0; i < n; i++) { nn[i] = 0; if (!on[i]) continue; const a = ((x[i] - X0) / h + 1) | 0, b = ((y[i] - Y0) / h + 1) | 0; for (let v = Math.max(0, b - 1); v <= Math.min(ch - 1, b + 1); v++) for (let u = Math.max(0, a - 1); u <= Math.min(cw - 1, a + 1); u++) for (let j = head[v * cw + u]; j >= 0; j = next[j]) if (j !== i && nn[i] < NB) { const p = x[i] - x[j], q = y[i] - y[j]; if (p * p + q * q < h * h * 1.2) nb[i * NB + nn[i]++] = j; } }
};
const W = (r) => (r < h ? (4 / (Math.PI * h ** 8)) * (h * h - r * r) ** 3 : 0), dW = (r) => (r < h ? (-30 / (Math.PI * h ** 5)) * (h - r) ** 2 : 0);
let rest = 0; for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) rest += W(Math.hypot((i + (Math.abs(j) % 2) * 0.5) * d, j * d * 0.88)); // density of the resting pattern
const wall = (i, rub) => { const g = dist(x[i], y[i]), w = d * 0.5 * big[i]; if (g >= w) return; const e = cell * 0.5; let a = dist(x[i] + e, y[i]) - dist(x[i] - e, y[i]), b = dist(x[i], y[i] + e) - dist(x[i], y[i] - e); const l = Math.hypot(a, b) || 1; a /= l; b /= l; const push = Math.min(w - g, d); x[i] += a * push; y[i] += b * push; if (rub) { const u = x[i] - px[i], v = y[i] - py[i], t = -b * u + a * v, k = Math.sign(t) * Math.min(Math.abs(t), push * rub); x[i] += b * k; y[i] -= a * k; } };

/** does something carry this grain: the ground, one grain straight below it or one on either side below */
const held = (i) => { if (dist(x[i], y[i]) < d * 0.6) return true; let l = false, r = false; for (let k = 0; k < nn[i]; k++) { const j = nb[i * NB + k], u = x[j] - x[i], v = y[j] - y[i]; if (v > -0.3 * d || Math.hypot(u, v) > d * 1.05) continue; if (u < 0.25 * d) l = true; if (u > -0.25 * d) r = true; } return l && r; };
const sub = Math.max(3, Math.ceil(((sand ? 6 : 4) * slow * Math.sqrt(G / 9.81) * Math.sqrt(1 / Math.max(0.05, Math.min(d, 4)))) / 1)), dt = slow / FPS / sub, top = (0.45 * d) / dt; let T = -settle * slow, due = (c.source ?? []).map(() => 0);
const step = () => {
  if (T >= 0) while (stage < marks.length && T / slow >= marks[stage]) { stage++; F = field(T / slow + 1e-6); }
  (c.source ?? []).forEach((s, k) => { const t = T / slow, v = Math.hypot(...s.speed); if (t < (s.from ?? 0) || t >= (s.to ?? 1e9)) return; due[k] += (v * dt) / d; while (due[k] >= 1) { due[k] -= 1; const nx = -s.speed[1] / v, ny = s.speed[0] / v; for (let w = -s.wide / 2 + d / 2; w < s.wide / 2; w += d) put(s.at[0] + nx * w + rnd() * d * 0.2, s.at[1] + ny * w + rnd() * d * 0.2, s.speed[0], s.speed[1]); } });
  for (let i = 0; i < n; i++) if (on[i]) { vy[i] -= G * dt; const s = Math.hypot(vx[i], vy[i]); if (s > top) { vx[i] *= top / s; vy[i] *= top / s; } px[i] = x[i]; py[i] = y[i]; x[i] += vx[i] * dt; y[i] += vy[i] * dt; if (x[i] < X0 || x[i] > X1 || y[i] < Y0 || y[i] > Y1 + 40 * d) { on[i] = 0; x[i] = 1e6; } }
  near();
  for (let it = 0; it < KIND[c.kind].iter; it++) {
    if (sand) {
      for (let i = 0; i < n; i++) if (on[i]) { for (let k = 0; k < nn[i]; k++) { const j = nb[i * NB + k]; if (j < i) continue; let a = x[i] - x[j], b = y[i] - y[j]; const r = Math.hypot(a, b) || 1e-9, o = (d * 0.98 * (big[i] + big[j])) / 2 - r; if (o <= 0) continue; a /= r; b /= r; const m = o * 0.48; x[i] += a * m; y[i] += b * m; x[j] -= a * m; y[j] -= b * m; const u = x[i] - px[i] - (x[j] - px[j]), v = y[i] - py[i] - (y[j] - py[j]), t = -b * u + a * v, f = Math.sign(t) * Math.min(Math.abs(t) * 0.5, o * 0.3); x[i] += b * f; y[i] -= a * f; x[j] -= b * f; y[j] += a * f; } wall(i, 0.5); }
      continue;
    }
    for (let i = 0; i < n; i++) if (on[i]) { let rho = W(0), gx = 0, gy = 0, sum = 0; for (let k = 0; k < nn[i]; k++) { const j = nb[i * NB + k], a = x[i] - x[j], b = y[i] - y[j], r = Math.hypot(a, b) || 1e-9; if (r >= h) continue; rho += W(r); const g = dW(r) / r / rest; gx += g * a; gy += g * b; sum += g * g * r * r; } const g = dist(x[i], y[i]); if (g < h * 0.5) rho += rest * 0.5 * (1 - g / (h * 0.5)) * 0.55; const C = Math.max(0, rho / rest - 1); lam[i] = -C / (sum + gx * gx + gy * gy + 0.04 / (d * d)); }
    for (let i = 0; i < n; i++) if (on[i]) { let a = 0, b = 0; for (let k = 0; k < nn[i]; k++) { const j = nb[i * NB + k], u = x[i] - x[j], v = y[i] - y[j], r = Math.hypot(u, v) || 1e-9; if (r >= h) continue; const q = W(r) / W(0.3 * h), s = (lam[i] + lam[j] - 0.0006 * d * d * q ** 4) * dW(r) / r / rest; a += s * u; b += s * v; } dx[i] = a; dy[i] = b; }
    for (let i = 0; i < n; i++) if (on[i]) { const s = Math.hypot(dx[i], dy[i]), k = s > 0.3 * d ? (0.3 * d) / s : 1; x[i] += dx[i] * k; y[i] += dy[i] * k; wall(i, thick > 0.2 ? 0.3 : 0); }
  }
  for (let i = 0; i < n; i++) if (on[i]) { vx[i] = (x[i] - px[i]) / dt; vy[i] = (y[i] - py[i]) / dt; if (sand) { vx[i] *= 0.9995; vy[i] *= 0.9995; if (Math.hypot(vx[i], vy[i]) < Math.min((0.002 * d) / dt, 2 * G * dt) && held(i)) { vx[i] = vy[i] = 0; x[i] = px[i]; y[i] = py[i]; } } }
  if (!sand) { for (let i = 0; i < n; i++) if (on[i]) { let a = 0, b = 0, w = 0; for (let k = 0; k < nn[i]; k++) { const j = nb[i * NB + k], r = Math.hypot(x[i] - x[j], y[i] - y[j]), q = Math.max(0, 1 - r / h); a += (vx[j] - vx[i]) * q; b += (vy[j] - vy[i]) * q; w += q; } dx[i] = w ? (a / w) * thick : 0; dy[i] = w ? (b / w) * thick : 0; } for (let i = 0; i < n; i++) if (on[i]) { vx[i] += dx[i]; vy[i] += dy[i]; } }
  T += dt;
};

const t0 = Date.now(), N = Math.round(c.seconds * FPS), rows = []; for (let k = 0; k < settle * FPS * sub; k++) step();
for (let f = 0; f < N; f++) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = on[i] ? x[i] : NaN; a[i * 3 + 1] = y[i]; a[i * 3 + 2] = Math.hypot(vx[i], vy[i]); } rows.push(a); for (let k = 0; k < sub; k++) step(); if ((Date.now() - t0) / 1000 > 240) die(`too slow (${f} of ${N} frames in 4 minutes): use a larger size`); }
// 16-bit: x and y across the box, speed up to `fast`; 65535 = gone
let fast = 0; for (const a of rows) for (let i = 2; i < a.length; i += 3) if (!Number.isNaN(a[i - 2])) fast = Math.max(fast, a[i]); const most = n, q = (v, a, b) => Math.max(0, Math.min(65000, Math.round(((v - a) / (b - a)) * 65000))), out = new Uint16Array(N * most * 3).fill(65535), yTop = Y1 + 40 * d;
rows.forEach((a, f) => { for (let i = 0; i < a.length / 3; i++) if (!Number.isNaN(a[i * 3])) { const k = (f * most + i) * 3; out[k] = q(a[i * 3], X0, X1); out[k + 1] = q(a[i * 3 + 1], Y0, yTop); out[k + 2] = q(a[i * 3 + 2], 0, fast || 1); } });
mkdirSync(join(film, "public/sim"), { recursive: true }); mkdirSync(join(film, "src/sims"), { recursive: true }); writeFileSync(join(film, "public/sim", `${name}.bin`), Buffer.from(out.buffer));
writeFileSync(join(film, "src/sims", `${name}.json`), JSON.stringify({ file: `sim/${name}.bin`, kind: c.kind, size: d, frames: N, count: most, box: [X0, Y0, X1, yTop], fast, solid: c.solid ?? [] }) + "\n");
console.log(`${name}: ${N} frames, ${most} ${sand ? "grains" : "drops"}, fastest ${fast.toFixed(1)} m/s, ${(out.byteLength / 1e6).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
