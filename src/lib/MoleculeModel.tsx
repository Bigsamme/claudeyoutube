import React, { useMemo } from "react";
import * as THREE from "three";
import { Vec3 } from "./math";

// Heavy-atom skeleton of delta-9-THC: 21 carbons, 2 oxygens. Hydrogens are omitted, as in a skeletal drawing.
const RAW: [string, number, number, number][] = [
  ["C4a", 0.866, -0.5, 0], ["C10b", 0.866, 0.5, 0], ["C10a", 0, 1, 0.1], ["C6a", -0.866, 0.5, -0.25],
  ["C6", -0.866, -0.5, 0.25], ["O5", 0, -1, -0.15],
  ["C1", 1.732, 1, 0], ["C2", 2.598, 0.5, 0], ["C3", 2.598, -0.5, 0], ["C4", 1.732, -1, 0], ["OH", 1.732, 2, 0],
  ["P1", 3.464, -1, 0.1], ["P2", 4.33, -0.5, 0.35], ["P3", 5.196, -1, 0.2], ["P4", 6.062, -0.5, 0.45], ["P5", 6.928, -1, 0.3],
  ["C7", -1.732, 1, 0.2], ["C8", -1.732, 2, -0.25], ["C9", -0.866, 2.5, 0], ["C10", 0, 2, 0.1], ["C11", -0.866, 3.5, 0.05],
  ["M1", -1.732, -0.95, -0.35], ["M2", -0.75, -1.35, 0.85],
];
// Bond, beat group it snaps in on (0 = rings, 1 = cyclohexene and methyls, 2 = tail), order.
const BONDS: [string, string, number, number][] = [
  ["C4a", "C10b", 0, 2], ["C10b", "C10a", 0, 1], ["C10a", "C6a", 0, 1], ["C6a", "C6", 0, 1], ["C6", "O5", 0, 1], ["O5", "C4a", 0, 1],
  ["C10b", "C1", 0, 1], ["C1", "C2", 0, 2], ["C2", "C3", 0, 1], ["C3", "C4", 0, 2], ["C4", "C4a", 0, 1],
  ["C6a", "C7", 1, 1], ["C7", "C8", 1, 1], ["C8", "C9", 1, 1], ["C9", "C10", 1, 2], ["C10", "C10a", 1, 1], ["C9", "C11", 1, 1],
  ["C6", "M1", 1, 1], ["C6", "M2", 1, 1], ["C1", "OH", 1, 1],
  ["C3", "P1", 2, 1], ["P1", "P2", 2, 1], ["P2", "P3", 2, 1], ["P3", "P4", 2, 1], ["P4", "P5", 2, 1],
];
const CENTER: Vec3 = [2.1, 0.55, 0.05];
export const ATOMS = RAW.map(([id, x, y, z]) => ({
  id,
  oxygen: id[0] === "O",
  p: [x - CENTER[0], y - CENTER[1], z - CENTER[2]] as Vec3,
}));
const byId = new Map(ATOMS.map((a) => [a.id, a.p]));

const vertex = `
varying vec3 vN; varying vec3 vV;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;
const fragment = `
varying vec3 vN; varying vec3 vV;
uniform vec3 uBase; uniform vec3 uRim; uniform float uGlow;
void main() {
  vec3 n = normalize(vN);
  float f = pow(1.0 - max(0.0, dot(n, normalize(vV))), 2.2);
  float key = pow(max(0.0, dot(reflect(-normalize(vV), n), normalize(vec3(-0.5, 0.8, 0.6)))), 22.0);
  float fill = max(0.0, dot(n, normalize(vec3(-0.4, 0.7, 0.5))));
  gl_FragColor = vec4(uBase * (0.45 + 0.75 * fill) + uRim * f * (1.0 + uGlow) + vec3(1.0, 0.95, 0.86) * key * 0.8 + uRim * uGlow * 0.35, 1.0);
}`;

const glass = (base: string, rim: string) =>
  new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uBase: { value: new THREE.Vector3(...hex(base)) },
      uRim: { value: new THREE.Vector3(...hex(rim)) },
      uGlow: { value: 0 },
    },
  });
const hex = (h: string): Vec3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Vec3;

export const MoleculeModel: React.FC<{
  scale: number;
  rotation: Vec3;
  open: number;
  bond: (group: number) => number;
  glow: number;
}> = ({ scale, rotation, open, bond, glow }) => {
  const mats = useMemo(
    () => ({
      carbon: glass("#1c1b20", "#ffa51f"),
      oxygen: glass("#ff9a12", "#ffe2a6"),
      bond: glass("#4a4238", "#ffc56a"),
    }),
    [],
  );
  Object.values(mats).forEach((m) => {
    m.uniforms.uGlow.value = glow;
  });
  const bonds = useMemo(
    () =>
      BONDS.map(([a, b, group, order]) => {
        const va = new THREE.Vector3(...byId.get(a)!);
        const dir = new THREE.Vector3(...byId.get(b)!).sub(va);
        return {
          va,
          dir,
          group,
          order,
          len: dir.length(),
          q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
          side: new THREE.Vector3(-dir.y, dir.x, 0).normalize().multiplyScalar(0.085),
        };
      }),
    [],
  );
  return (
    <group scale={scale} rotation={rotation}>
      {ATOMS.map((a) => {
        const t = open;
        return (
          <mesh
            key={a.id}
            position={[a.p[0] * t, a.p[1] * t, a.p[2] * t]}
            scale={(a.oxygen ? 0.36 : 0.28) * Math.max(0.001, t)}
            material={a.oxygen ? mats.oxygen : mats.carbon}
          >
            <sphereGeometry args={[1, 40, 28]} />
          </mesh>
        );
      })}
      {bonds.flatMap((b, i) => {
        const t = bond(b.group);
        if (t <= 0.001) return [];
        // Bonds follow their atoms, so the whole molecule opens and folds as one.
        const mid = b.va.clone().addScaledVector(b.dir, t / 2).multiplyScalar(open);
        return (b.order === 2 ? [-1, 1] : [0]).map((s) => (
          <mesh
            key={`${i}${s}`}
            position={mid.clone().addScaledVector(b.side, s * open)}
            quaternion={b.q}
            scale={[(b.order === 2 ? 0.05 : 0.075) * open, b.len * t * Math.max(0.001, open), (b.order === 2 ? 0.05 : 0.075) * open]}
            material={mats.bond}
          >
            <cylinderGeometry args={[1, 1, 1, 14]} />
          </mesh>
        ));
      })}
    </group>
  );
};
