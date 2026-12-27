import React, { useLayoutEffect, useRef } from "react";

// A painted Earth: one 1024x512 map made once per tab, then wrapped on a ball every frame.
const LAND: [number, number][][] = [
  [[-168,66],[-156,71],[-130,70],[-115,68],[-95,69],[-82,67],[-86,63],[-94,60],[-90,57],[-82,55],[-79,52],[-77,56],[-77,62],[-70,61],[-64,59],[-56,52],[-65,48],[-61,46],[-70,43],[-74,40],[-76,35],[-81,31],[-80,25],[-83,29],[-90,29],[-97,27],[-97,21],[-94,18],[-90,21],[-87,21],[-88,16],[-83,14],[-81,8],[-78,8],[-84,10],[-92,14],[-105,20],[-110,24],[-114,31],[-118,34],[-124,40],[-124,48],[-130,54],[-140,60],[-152,59],[-164,55],[-158,59],[-166,61]],
  [[-55,82],[-30,83],[-20,76],[-24,70],[-40,65],[-44,60],[-52,65],[-55,70],[-68,76]],
  [[-78,8],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-6],[-39,-14],[-41,-22],[-48,-26],[-54,-34],[-58,-38],[-65,-42],[-68,-50],[-66,-55],[-74,-51],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,1]],
  [[-6,36],[10,37],[11,33],[20,31],[32,31],[35,27],[39,18],[43,12],[51,12],[48,5],[41,-2],[39,-7],[40,-15],[35,-20],[35,-25],[31,-30],[27,-34],[19,-35],[15,-27],[12,-17],[13,-8],[9,-1],[9,4],[4,6],[-7,4],[-13,8],[-17,14],[-17,21],[-10,30]],
  [[-10,37],[-9,43],[-2,44],[-2,48],[3,51],[8,54],[9,57],[12,55],[20,55],[24,59],[29,60],[22,60],[21,63],[25,65],[22,66],[17,61],[18,58],[14,55.5],[11,59],[6,58],[5,62],[14,68],[26,71],[40,67],[45,68],[60,69],[70,73],[80,73],[100,78],[113,74],[130,72],[150,71],[170,70],[180,68],[180,65],[177,62],[163,60],[162,56],[157,51],[155,59],[142,59],[135,54],[141,52],[138,46],[130,42],[129,35],[126,35],[125,40],[118,39],[122,37],[119,35],[122,30],[117,23],[109,21],[106,19],[109,12],[105,9],[100,13],[104,2],[101,3],[98,8],[98,16],[94,17],[90,22],[80,15],[80,10],[77,8],[73,17],[72,21],[67,25],[57,26],[50,30],[48,29],[52,24],[56,26],[60,22],[55,17],[44,13],[39,20],[35,28],[35,32],[36,36],[27,37],[26,40],[40,41],[41,43],[37,46],[31,46],[28,42],[23,40],[23,37],[19,40],[13,45],[18,40],[16,38],[10,44],[3,43],[0,39],[-2,37]],
  [[114,-22],[122,-18],[130,-12],[136,-12],[140,-17],[142,-11],[146,-19],[153,-25],[153,-31],[150,-37],[144,-38],[138,-34],[131,-32],[124,-33],[115,-34]],
  [[49,-12],[50,-16],[47,-25],[44,-24],[44,-17]], [[-5,50],[1,51],[0,54],[-3,58],[-6,57],[-3,54]], [[130,32],[140,35],[141,41],[145,44],[141,45],[139,38],[132,34]],
  [[109,1],[117,7],[118,1],[115,-4],[110,-3]], [[95,5],[100,2],[106,-5],[103,-4],[98,1]], [[131,-1],[141,-3],[150,-10],[142,-9],[137,-8]], [[173,-35],[178,-38],[170,-46],[167,-46],[172,-41]], [[-24,65],[-15,66],[-14,64],[-20,63]],
];
const MW = 1024, MH = 512;
let MAP: Uint8ClampedArray | null = null;
const makeMap = () => {
  if (MAP) return MAP;
  const N = new Float32Array(65536); let s = 7717;
  for (let i = 0; i < 65536; i++) N[i] = (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  const nz = (x: number, y: number, wrap: number) => {
    const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const g = (a: number, b: number) => N[(((a % wrap) + wrap) % wrap) + (b & 255) * 256 & 65535];
    return (g(X, Y) * (1 - u) + g(X + 1, Y) * u) * (1 - v) + (g(X, Y + 1) * (1 - u) + g(X + 1, Y + 1) * u) * v;
  };
  // periodic in longitude: x runs 0..1
  const fbm = (x: number, y: number, w: number, oct: number, o: number) => { let a = 0, k = 0.5, t = 0; for (let i = 0; i < oct; i++) { a += k * nz(x * w + o, y * w * 0.5 + o * 3, w); t += k; k *= 0.55; w *= 2; if (w > 256) break; } return a / t; };
  const c = document.createElement("canvas"); c.width = MW; c.height = MH;
  const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#000"; g.fillRect(0, 0, MW, MH); g.fillStyle = "#FFF";
  for (const p of LAND) { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo : g.moveTo).call(g, ((a + 180) / 360) * MW, ((90 - b) / 180) * MH)); g.fill(); }
  const mask = g.getImageData(0, 0, MW, MH).data, out = new Uint8ClampedArray(MW * MH * 4);
  const L = (a: number[], b: number[], t: number) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const u = x / MW, v = y / MH, lat = 90 - v * 180, al = Math.abs(lat);
    const n1 = fbm(u, v, 32, 4, 3), n2 = fbm(u, v, 32, 4, 90), n3 = fbm(u, v, 16, 5, 41);
    const mx = (x + Math.round((n1 - 0.5) * 22) + MW) % MW, my = Math.max(0, Math.min(MH - 1, y + Math.round((n2 - 0.5) * 18)));
    const land = mask[(my * MW + mx) * 4] > 100 || lat < -72 + (n1 - 0.5) * 14;
    let near = false; if (!land) for (const d of [5, 10]) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if (mask[(Math.max(0, Math.min(MH - 1, my + dy)) * MW + ((mx + dx + MW) % MW)) * 4] > 100) near = true;
    let q: number[];
    if (land) {
      const dry = Math.exp(-(((al - 23) / 10) ** 2)) * (u > 0.44 ? 1.25 : 0.55) + (n3 - 0.5) * 1.1;
      q = L([58, 112, 44], [206, 168, 104], (dry - 0.32) * 2.2);
      q = L(q, [92, 118, 66], (al - 42) / 14); q = L(q, [236, 242, 246], (al - 60 - (n2 - 0.5) * 26) / 7);
      if (lat > 59 && u > 0.31 && u < 0.45) q = [240, 245, 249];
      const h = 0.72 + n1 * 0.56; q = q.map((k) => k * h);
    } else { q = L([9, 47, 112], [22, 92, 158], n3 * 1.1 - 0.1); if (near) q = L(q, [44, 150, 178], 0.5); if (al > 74) q = [225, 236, 244]; }
    const w = fbm(u + (n1 - 0.5) * 0.05, v * 1.5 + (n2 - 0.5) * 0.08, 16, 5, 150), band = 0.05 * Math.cos((lat * Math.PI) / 30);
    const cl = Math.max(0, Math.min(1, (w + band - 0.53) * 6.5));
    q = L(q, [250, 252, 255], cl * 0.92);
    const i = (y * MW + x) * 4; out[i] = q[0]; out[i + 1] = q[1]; out[i + 2] = q[2]; out[i + 3] = land || cl > 0.4 ? 0 : 255; // alpha = shiny sea
  }
  return (MAP = out);
};
type Ball = { n: number; i: Int32Array; u: Float32Array; v: Float32Array; d: Float32Array; s: Float32Array; a: Float32Array; e: Float32Array };
const balls = new Map<string, Ball>();
const makeBall = (R: number, tilt: number, light: [number, number, number]): Ball => {
  const key = [R, tilt, ...light].join(); const old = balls.get(key); if (old) return old;
  const S = R * 2 + 2, m = S * S, b: Ball = { n: 0, i: new Int32Array(m), u: new Float32Array(m), v: new Float32Array(m), d: new Float32Array(m), s: new Float32Array(m), a: new Float32Array(m), e: new Float32Array(m) };
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)], ll = Math.hypot(...light), [lx, ly, lz] = light.map((k) => k / ll);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = (x - R - 0.5) / R, Y = -(y - R - 0.5) / R, q = X * X + Y * Y; if (q > 1.004) continue;
    const Z = Math.sqrt(Math.max(0, 1 - q)), rx = X * ct - Y * st, ry = X * st + Y * ct, k = b.n++;
    b.i[k] = (y * S + x) * 4; b.u[k] = Math.atan2(rx, Z) / (2 * Math.PI) + 0.5; b.v[k] = 0.5 - Math.asin(Math.max(-1, Math.min(1, ry))) / Math.PI;
    const dl = X * lx + Y * ly + Z * lz; b.d[k] = 0.05 + 1.12 * Math.max(0, Math.min(1, dl * 1.05 + 0.1)) ** 0.85;
    const hz = 1 + lz, hl = Math.hypot(lx, ly, hz); b.s[k] = Math.max(0, (X * lx + Y * ly + Z * hz) / hl) ** 110 * 0.5;
    b.e[k] = (1 - Z) ** 2.6 * Math.max(0.08, Math.min(1, dl + 0.45)); b.a[k] = Math.min(1, (1.004 - Math.sqrt(q)) * R);
  }
  balls.set(key, b); return b;
};
/** Sunlit turning Earth on a canvas. cx, cy, r in px; lon = longitude at the middle, degrees. */
export const Globe: React.FC<{ cx: number; cy: number; r: number; lon: number; tilt?: number; res?: number; light?: [number, number, number]; style?: React.CSSProperties }> = ({ cx, cy, r, lon, tilt = 0.2, res = 440, light = [-0.55, 0.5, 0.68], style }) => {
  const ref = useRef<HTMLCanvasElement>(null), S = res * 2 + 2;
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!, img = g.createImageData(S, S), o = img.data, M = makeMap(), b = makeBall(res, tilt, light), sh = lon / 360 + 1;
    for (let k = 0; k < b.n; k++) {
      let fx = (b.u[k] + sh) % 1; if (fx < 0) fx += 1; fx *= MW; const fy = Math.min(MH - 1.001, b.v[k] * MH);
      const x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % MW, tx = fx - x0, ty = fy - y0, A = (y0 * MW + (x0 % MW)) * 4, B = (y0 * MW + x1) * 4, C = Math.min(MH - 1, y0 + 1) * MW * 4, D = C + x1 * 4, C0 = C + (x0 % MW) * 4;
      const d = b.d[k], e = b.e[k], s = (M[A + 3] / 255) * b.s[k] * 255, i = b.i[k];
      for (let c = 0; c < 3; c++) {
        const q = (M[A + c] * (1 - tx) + M[B + c] * tx) * (1 - ty) + (M[C0 + c] * (1 - tx) + M[D + c] * tx) * ty;
        o[i + c] = (q * d + s) * (1 - e * 0.7) + [96, 172, 255][c] * e;
      }
      o[i + 3] = b.a[k] * 255;
    }
    g.putImageData(img, 0, 0);
  }, [lon, res, S, tilt, light]);
  const k = r / res;
  return (
    <>
      <div style={{ position: "absolute", left: cx - r * 1.2, top: cy - r * 1.2, width: r * 2.4, height: r * 2.4, background: "radial-gradient(circle closest-side, rgba(90,170,255,0) 80%, rgba(110,185,255,0.75) 83%, rgba(70,140,255,0.28) 88%, rgba(60,120,255,0) 100%)", ...style, scale: undefined }} />
      <canvas ref={ref} width={S} height={S} style={{ position: "absolute", left: cx - (S / 2) * k, top: cy - (S / 2) * k, width: S * k, height: S * k, ...style }} />
    </>
  );
};
