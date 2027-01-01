import React from "react";
import { random } from "remotion";

/**
 * Street map drawn from code, inside an <svg>. World units are metres; the start point (0, 0) sits on a street corner's pavement.
 * scale: px per metre (6 = one block, 0.6 = neighbourhood, 0.03 = whole city). cx, cy: screen position of world point (x, y).
 */
export const CityMap: React.FC<{ w: number; h: number; cx: number; cy: number; x?: number; y?: number; scale: number }> = ({ w, h, cx, cy, x = 0, y = 0, scale }) => {
  const BLOCK = 110;
  const sx = (v: number) => cx + (v - x) * scale;
  const sy = (v: number) => cy + (v - y) * scale;
  const [x0, x1, y0, y1] = [x - cx / scale, x + (w - cx) / scale, y - cy / scale, y + (h - cy) / scale];
  const lod = BLOCK * scale < 14 ? 10 : BLOCK * scale < 40 ? 4 : 1; // merge small streets away when zoomed out
  const B = BLOCK * lod;
  const range = (a: number, b: number) => new Array(Math.max(0, Math.floor(b / B) - Math.floor(a / B) + 2)).fill(0).map((_, i) => Math.floor(a / B) + i);
  const [is, js] = [range(x0, x1), range(y0, y1)];
  const road = (i: number) => (i * lod) % 20 === 0 ? 26 : (i * lod) % 4 === 0 ? 18 : 11;
  const river = new Array(61).fill(0).map((_, i) => {
    const u = -22000 + i * 733;
    return `${sx(u).toFixed(1)} ${sy(2300 + 900 * Math.sin(u / 3100) + 420 * Math.sin(u / 1170)).toFixed(1)}`;
  });
  return (
    <g>
      <rect width={w} height={h} fill="#E9EEF0" />
      {lod === 1 ? is.flatMap((i) => js.map((j) => {
        const k = `${i},${j}`;
        const park = random(`pk${k}`) < 0.1;
        const [a, b] = [i * B + road(i) / 2 + 4, j * B + road(j) / 2 + 4];
        const [bw, bh] = [B - (road(i) + road(i + 1)) / 2 - 8, B - (road(j) + road(j + 1)) / 2 - 8];
        if (park) return <rect key={k} x={sx(a)} y={sy(b)} width={bw * scale} height={bh * scale} rx={4 * scale} fill="#BFE0BF" />;
        const n = 2 + Math.floor(random(`n${k}`) * 2);
        return (
          <g key={k}>
            <rect x={sx(a)} y={sy(b)} width={bw * scale} height={bh * scale} rx={2 * scale} fill="#DCE3E7" />
            {scale > 0.35 ? new Array(n * 2).fill(0).map((_, q) => {
              const [cw, ch] = [bw / n, bh / 2];
              const g = 3 + 5 * random(`g${k}${q}`);
              return <rect key={q} x={sx(a + (q % n) * cw + g / 2)} y={sy(b + Math.floor(q / n) * ch + g / 2)} width={(cw - g) * scale} height={(ch - g) * scale} fill="#CBD4DA" stroke="#B9C4CC" strokeWidth={Math.min(2, scale * 0.4)} />;
            }) : null}
          </g>
        );
      })) : is.flatMap((i) => js.map((j) => (random(`pk${i},${j},${lod}`) < 0.13 ? <rect key={`${i},${j}`} x={sx(i * B)} y={sy(j * B)} width={B * scale} height={B * scale} fill="#C7E3C6" /> : null)))}
      {is.map((i) => <line key={`v${i}`} x1={sx(i * B)} x2={sx(i * B)} y1={0} y2={h} stroke="#fff" strokeWidth={Math.max(1.6, road(i) * scale)} />)}
      {js.map((j) => <line key={`h${j}`} y1={sy(j * B)} y2={sy(j * B)} x1={0} x2={w} stroke="#fff" strokeWidth={Math.max(1.6, road(j) * scale)} />)}
      <polyline points={river.join(" ")} fill="none" stroke="#9CCBEB" strokeWidth={Math.max(5, 420 * scale)} strokeLinejoin="round" />
      <line x1={sx(-22000)} y1={sy(-9000)} x2={sx(22000)} y2={sy(5200)} stroke="#F6D58B" strokeWidth={Math.max(4, 34 * scale)} />
    </g>
  );
};
