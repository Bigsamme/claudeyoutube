import React, { useId } from "react";

// Building silhouettes for scale comparisons. Use inside an svg; H is the height in px, so draw every building with the same px per metre.
const INK = "#2A2018";

/** Burj Khalifa: three wings with alternating setbacks and a needle. Base centre at 0,0, H tall, pointing up. */
export const Burj: React.FC<{ H: number; w?: number }> = ({ H, w = 0.26 }) => {
  const W = H * w;
  const L = [
    [0, 0.5],
    [0.1, 0.44],
    [0.23, 0.37],
    [0.36, 0.3],
    [0.48, 0.23],
    [0.59, 0.17],
    [0.69, 0.11],
  ];
  const R = [
    [0, 0.5],
    [0.16, 0.42],
    [0.29, 0.34],
    [0.42, 0.27],
    [0.54, 0.2],
    [0.64, 0.14],
    [0.73, 0.085],
  ];
  const side = (st: number[][], sg: number, inner: number) => {
    let d = `M 0 0 `;
    st.forEach(([h, x], i) => {
      const next = st[i + 1]?.[0] ?? 0.77;
      d += `L ${sg * x * W * inner} ${-h * H} L ${sg * x * W * inner} ${-next * H} `;
    });
    return d + `L 0 ${-0.77 * H} Z`;
  };
  const sw = Math.max(1, H / 260);
  return (
    <g strokeLinejoin="round">
      <path d={side(L, -1, 1)} fill="#6F8BA0" stroke={INK} strokeWidth={sw} />
      <path d={side(R, 1, 1)} fill="#8FA9BB" stroke={INK} strokeWidth={sw} />
      <path d={side(L, -1, 0.42)} fill="#DCE8EE" />
      <path d={side(R, 1, 0.42)} fill="#C2D3DD" />
      <path
        d={`M ${-0.05 * W} ${-0.77 * H} L ${-0.032 * W} ${-0.86 * H} L 0 ${-H} L ${0.032 * W} ${-0.86 * H} L ${0.05 * W} ${-0.77 * H} Z`}
        fill="#6F8BA0"
        stroke={INK}
        strokeWidth={sw * 0.8}
      />
      {H > 300 &&
        Array.from({ length: 34 }, (_, i) => {
          const h = 0.02 + i * 0.022;
          const l = [...L].reverse().find((q) => q[0] <= h)![1],
            r = [...R].reverse().find((q) => q[0] <= h)![1];
          return (
            <path
              key={i}
              d={`M ${-l * W} ${-h * H} H ${r * W}`}
              stroke={INK}
              strokeWidth={sw * 0.5}
              opacity={0.35}
            />
          );
        })}
    </g>
  );
};

/** Eiffel Tower with curved legs, platforms and lattice. Base centre at 0,0, H tall, pointing up. */
export const Eiffel: React.FC<{ H: number; w?: number; color?: string }> = ({
  H,
  w = 0.46,
  color = "#6B3A1E",
}) => {
  const id = useId().replace(/[^\w]/g, "");
  const W = H * w;
  const half = (h: number) => W * (0.5 * (1 - h) ** 3.4 + 0.022);
  const hs = Array.from({ length: 25 }, (_, i) => i / 26);
  const outer =
    "M" +
    hs.map((h) => `${-half(h)},${-h * H}`).join("L") +
    `L0,${-H}L` +
    [...hs]
      .reverse()
      .map((h) => `${half(h)},${-h * H}`)
      .join("L") +
    "Z";
  const fine = H > 200;
  const n = fine ? 26 : 9;
  const sw = H * (fine ? 0.006 : 0.016);
  const hole = `M ${-half(0) * 0.62} 0 Q ${-half(0) * 0.45} ${-0.15 * H} 0 ${-0.155 * H} Q ${half(0) * 0.45} ${-0.15 * H} ${half(0) * 0.62} 0 Z M ${-half(0.21) * 0.45} ${-0.21 * H} L ${-half(0.33) * 0.25} ${-0.325 * H} H ${half(0.33) * 0.25} L ${half(0.21) * 0.45} ${-0.21 * H} Z`;
  return (
    <g>
      <clipPath id={id}>
        <path d={outer + hole} clipRule="evenodd" />
      </clipPath>
      <path
        d={outer + hole}
        fillRule="evenodd"
        fill={fine ? "#C98A55" : color}
      />
      <g clipPath={`url(#${id})`} stroke={color} strokeWidth={sw}>
        {fine &&
          Array.from({ length: n }, (_, i) => {
            const a = (i / n) ** 1.1 * 0.94,
              b = ((i + 1) / n) ** 1.1 * 0.94;
            return (
              <path
                key={i}
                d={`M ${-half(a)} ${-a * H} L 0 ${-b * H} L ${half(a)} ${-a * H} M ${-half(b)} ${-b * H} L 0 ${-a * H} L ${half(b)} ${-b * H} M ${-half(a)} ${-a * H} H ${half(a)}`}
                fill="none"
              />
            );
          })}
      </g>
      <path
        d={outer + hole}
        fill="none"
        stroke={color}
        strokeWidth={sw * 1.6}
        strokeLinejoin="round"
      />
      {[0.175, 0.345].map((h) => (
        <rect
          key={h}
          x={-half(h) * 1.2}
          y={-h * H - 0.012 * H}
          width={half(h) * 2.4}
          height={0.026 * H}
          fill={color}
        />
      ))}
      <rect
        x={-0.018 * H}
        y={-0.9 * H}
        width={0.036 * H}
        height={0.018 * H}
        fill={color}
      />
      <path
        d={`M 0 ${-0.96 * H} V ${-H}`}
        stroke={color}
        strokeWidth={sw * 1.6}
      />
    </g>
  );
};
