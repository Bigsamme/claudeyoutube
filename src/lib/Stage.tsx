import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { AMBER, ANCHOR_Y, beat, BONE, POINT_SCALE, Rgb, rnd, Vec3 } from "./math";

const Rig: React.FC<{ z: number; roll: number }> = ({ z, roll }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  // Set during render so the camera is in place before this frame is drawn.
  camera.fov = 40;
  camera.near = 0.1;
  camera.far = 100;
  camera.position.set(0, 0, z);
  camera.rotation.set(0, 0, roll);
  // Shift the picture so the world origin lands on ANCHOR_Y at every zoom level.
  camera.setViewOffset(1080, 1920, 0, 960 - ANCHOR_Y, 1080, 1920);
  camera.updateMatrixWorld();
  return null;
};

export type P = {
  x: number;
  y: number;
  z: number;
  size: number;
  a: number;
  c: Rgb;
};

const pointVertex = `
attribute vec4 aColor;
attribute float aSize;
varying vec4 vColor;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize * ${POINT_SCALE.toFixed(1)} / max(0.2, -mv.z), 1.5, 120.0);
  vColor = aColor;
}`;
const pointFragment = `
varying vec4 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, d);
  a = a * a * 0.7 + smoothstep(0.45, 0.2, d) * 0.6;
  gl_FragColor = vec4(vColor.rgb * vColor.a * a, 1.0);
}`;

/** Additive particle cloud. `update` writes particle i for the current frame. */
export const Particles: React.FC<{
  count: number;
  update: (i: number, p: P) => void;
}> = ({ count, update }) => {
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(count * 4), 4));
    g.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(count), 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: pointVertex,
      fragmentShader: pointFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    return { geometry: g, material: m };
  }, [count]);

  const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
  const col = geometry.getAttribute("aColor") as THREE.BufferAttribute;
  const size = geometry.getAttribute("aSize") as THREE.BufferAttribute;
  const p: P = { x: 0, y: 0, z: 0, size: 0.03, a: 1, c: BONE };
  for (let i = 0; i < count; i++) {
    p.size = 0.03;
    p.a = 1;
    p.c = BONE;
    update(i, p);
    pos.setXYZ(i, p.x, p.y, p.z);
    col.setXYZW(i, p.c[0], p.c[1], p.c[2], Math.max(0, p.a));
    size.setX(i, p.size);
  }
  pos.needsUpdate = true;
  col.needsUpdate = true;
  size.needsUpdate = true;
  return <points geometry={geometry} material={material} frustumCulled={false} />;
};

const quadVertex = `
varying vec2 vUv;
void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const glowFragment = `
varying vec2 vUv;
uniform float uPower;
void main() {
  float d = length(vUv);
  float edge = smoothstep(1.0, 0.55, d);
  float halo = 0.030 / (d * d + 0.030) * edge;
  float core = smoothstep(0.10, 0.035, d);
  vec3 c = vec3(1.0, 0.56, 0.08) * halo * 0.85 + vec3(1.0, 0.90, 0.68) * core;
  gl_FragColor = vec4(c * uPower, 1.0);
}`;
const ringFragment = `
varying vec2 vUv;
uniform float uPower;
uniform float uWidth;
void main() {
  float d = length(vUv);
  float w = uWidth;
  float r = exp(-pow((d - 0.9) / w, 2.0));
  gl_FragColor = vec4(vec3(1.0, 0.62, 0.12) * r * uPower * step(d, 1.0), 1.0);
}`;

const Quad: React.FC<{
  position: Vec3;
  size: number;
  power: number;
  width?: number;
  fragment: string;
}> = ({ position, size, power, width = 0.02, fragment }) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: quadVertex,
        fragmentShader: fragment,
        uniforms: { uPower: { value: 1 }, uWidth: { value: 0.02 } },
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
      }),
    [fragment],
  );
  material.uniforms.uPower.value = power;
  material.uniforms.uWidth.value = width;
  return (
    <mesh position={position} scale={size} material={material} renderOrder={10}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
};

/** The amber particle that carries through every scene. Pulses on the beat. */
export const Hero: React.FC<{ position?: Vec3; size?: number; power?: number }> = ({
  position = [0, 0, 0],
  size = 1,
  power = 1,
}) => {
  const frame = useCurrentFrame();
  return (
    <Quad
      position={position}
      size={size * (1 + 0.14 * beat(frame))}
      power={power * (0.9 + 0.25 * beat(frame))}
      fragment={glowFragment}
    />
  );
};

/** Expanding ring that starts at frame `at`. */
export const Shockwave: React.FC<{
  at: number;
  position?: Vec3;
  radius?: number;
  power?: number;
  life?: number;
}> = ({ at, position = [0, 0, 0], radius = 3, power = 0.9, life = 24 }) => {
  const frame = useCurrentFrame();
  const t = (frame - at) / life;
  if (t < 0 || t >= 1) return null;
  const e = 1 - Math.pow(1 - t, 3);
  return (
    <Quad
      position={position}
      size={0.15 + radius * e}
      power={power * (1 - t) * (1 - t)}
      width={0.012 + 0.05 * (1 - e)}
      fragment={ringFragment}
    />
  );
};

/** Three.js stage: obsidian background, drifting dust, camera on the z axis. */
export const Stage: React.FC<{
  camZ: number;
  roll?: number;
  dust?: number;
  children?: React.ReactNode;
}> = ({ camZ, roll = 0, dust = 1, children }) => {
  const frame = useCurrentFrame();
  const seeds = useMemo(
    () =>
      new Array(420).fill(0).map((_, i) => ({
        x: rnd(`dust-x-${i}`) * 4.5,
        y: rnd(`dust-y-${i}`) * 6,
        z: rnd(`dust-z-${i}`) * 6 - 2,
        s: 0.012 + 0.022 * Math.abs(rnd(`dust-s-${i}`)),
        amber: rnd(`dust-c-${i}`) > 0.5,
      })),
    [],
  );
  return (
    <AbsoluteFill name="3D stage">
      <ThreeCanvas width={1080} height={1920} dpr={1} flat>
        {/* The grain layer lifts blacks by 8 levels, so this lands on obsidian #0A0A0C. */}
        <color attach="background" args={["#020204"]} />
        <Rig z={camZ} roll={roll} />
        <Particles
          count={seeds.length}
          update={(i, p) => {
            const s = seeds[i];
            p.x = s.x + Math.sin(frame * 0.012 + i) * 0.12;
            p.y = s.y + frame * 0.003;
            p.z = s.z;
            p.size = s.s;
            p.a = 0.3 * dust;
            p.c = s.amber ? AMBER : BONE;
          }}
        />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
