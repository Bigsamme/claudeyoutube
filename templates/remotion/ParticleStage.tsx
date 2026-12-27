import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";
import { useTheme } from "./theme";

const FOCAL = 960 / Math.tan((20 * Math.PI) / 180); // 40 degree vertical fov, at 1920 px tall

const Rig: React.FC<{ z: number; roll: number; anchorY: number }> = ({ z, roll, anchorY }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useVideoConfig();
  // Set during render so the camera is in place before this frame is drawn.
  camera.fov = 40;
  camera.near = 0.1;
  camera.far = 100;
  camera.position.set(0, 0, z);
  camera.rotation.set(0, 0, roll);
  camera.setViewOffset(width, height, 0, height / 2 - anchorY, width, height);
  camera.updateMatrixWorld();
  return null;
};

/** 3D stage in the theme's bg colour. camZ: camera distance (8-13 is typical). anchorY: screen y of the world origin. */
export const ParticleStage: React.FC<{ camZ: number; roll?: number; anchorY?: number; children?: React.ReactNode }> = ({ camZ, roll = 0, anchorY = 820, children }) => {
  const { width, height } = useVideoConfig();
  const { bg } = useTheme();
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} dpr={1} flat>
        <color attach="background" args={[bg]} />
        <Rig z={camZ} roll={roll} anchorY={anchorY} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export type P = {
  x: number;
  y: number;
  z: number;
  size: number;
  a: number;
  c: [number, number, number];
};

const pointVertex = `
attribute vec4 aColor;
attribute float aSize;
varying vec4 vColor;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize * ${FOCAL.toFixed(1)} / max(0.2, -mv.z), 1.5, 120.0);
  vColor = aColor;
}`;
const pointFragment = `
varying vec4 vColor;
uniform float uAdd;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.0, d);
  a = a * a * 0.7 + smoothstep(0.45, 0.2, d) * 0.6;
  a = min(a * vColor.a, uAdd > 0.5 ? 9.0 : 1.0);
  gl_FragColor = vec4(vColor.rgb * a, a);
}`;

/** Particle cloud drawn in one call (10,000+ is fine). update(i, p) writes particle i for this frame: x y z size, a = opacity, c = rgb 0..1.
 * Glows add up on dark themes and paint normally on light ones, where additive light would vanish. */
export const Particles: React.FC<{
  count: number;
  update: (i: number, p: P) => void;
}> = ({ count, update }) => {
  const { dark } = useTheme();
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(count * 4), 4));
    g.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(count), 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: pointVertex,
      fragmentShader: pointFragment,
      uniforms: { uAdd: { value: dark ? 1 : 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: dark ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
    });
    return { geometry: g, material: m };
  }, [count, dark]);

  const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
  const col = geometry.getAttribute("aColor") as THREE.BufferAttribute;
  const size = geometry.getAttribute("aSize") as THREE.BufferAttribute;
  const p: P = { x: 0, y: 0, z: 0, size: 0.03, a: 1, c: [1, 1, 1] };
  for (let i = 0; i < count; i++) {
    p.size = 0.03;
    p.a = 1;
    p.c = [1, 1, 1];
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
