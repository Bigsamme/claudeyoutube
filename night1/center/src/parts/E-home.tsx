import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { EarthCut } from "../../../../templates/remotion/EarthCut";
import { clamp01, hit, mix, ramp, rnd, springAt, TAU } from "../../../../templates/remotion/math";
import { Person } from "../../../../templates/remotion/Person";
import { cue, cueEnd } from "../film";
import { blend, Chip, fmt, Globe, H, Iris, landPath, ortho, Pic, rad, serif, Stars, T, W } from "./E-kit";

// ---------------- Voyager ----------------
const Probe: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y + 8 * Math.sin(f / 22)}) scale(${s}) rotate(${-14 + 2 * Math.sin(f / 30)})`}>
    <defs><radialGradient id="dish" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#D5DCE6" /><stop offset="1" stopColor="#7C8AA0" /></radialGradient></defs>
    <g stroke="#B9C3D2" strokeWidth={5} fill="none"><path d="M 40 30 L 330 150 M 40 50 L 330 150 M 60 90 L 330 150" /><path d="M -30 60 L -300 210" /><path d="M 20 -20 L 420 -250" strokeWidth={4} />{new Array(9).fill(0).map((_, i) => <path key={i} d={`M ${60 + i * 40} ${-43 - i * 23} l 14 18`} strokeWidth={3} />)}<path d="M 10 80 L 120 330 M 10 80 L -120 330" strokeWidth={4} /></g>
    <g fill="#4C5668" stroke="#1D2430" strokeWidth={3}>{[0, 1, 2].map((i) => <rect key={i} x={-215 - i * 44} y={150 + i * 24} width={40} height={36} rx={6} transform={`rotate(-29 ${-195 - i * 44} ${168 + i * 24})`} />)}<rect x={300} y={120} width={74} height={62} rx={8} /><circle cx={384} cy={150} r={18} fill="#9FD8FF" /></g>
    <path d="M -58 20 L 58 20 L 78 62 L 48 104 H -48 L -78 62 Z" fill="#C9A24A" stroke="#5B430F" strokeWidth={4} /><path d="M -58 20 L 0 20 V 104 H -48 L -78 62 Z" fill="#fff" opacity={0.18} /><circle cx={8} cy={66} r={27} fill="#FFD75A" stroke="#7A5312" strokeWidth={4} /><circle cx={8} cy={66} r={9} fill="#7A5312" />
    <ellipse cx={0} cy={-26} rx={156} ry={58} fill="url(#dish)" stroke="#5F6C82" strokeWidth={4} /><ellipse cx={0} cy={-20} rx={112} ry={36} fill="#AEB9C8" opacity={0.55} /><path d="M -60 -40 L 0 -124 L 60 -40" stroke="#D5DCE6" strokeWidth={5} fill="none" /><ellipse cx={0} cy={-124} rx={22} ry={11} fill="#F2F5F9" />
  </g>
);
const Space: React.FC<{ f: number }> = ({ f }) => {
  const c = (s: string) => cue("home", s), d = 25 * ramp(f, c("billions") - 26, cueEnd("home", "away") - 2, (t) => 1 - (1 - t) ** 2), go = f * 7 + 340 * ramp(f, 0, 90), out = ramp(f, c("right") - 6, c("system") + 6), lx = mix(330, 1070, ramp(f, 4, 74));
  const pl: [number, number, number, string, string, string][] = [[640, 700, 62, "#F0C28A", "#B4622E", "m"], [980, 210, 170, "#F6DDB4", "#A8683A", "j"], [1500, 690, 118, "#F7E4B0", "#B08A4A", "s"], [1960, 260, 74, "#8FC0FF", "#234A9E", "n"]];
  return (
    <Pic>
      <defs><radialGradient id="hsp" cx="0.2" cy="0.55" r="1"><stop offset="0" stopColor="#24407A" /><stop offset="0.45" stopColor="#101E4A" /><stop offset="1" stopColor="#060B22" /></radialGradient><radialGradient id="hsu"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.12" stopColor="#FFF0B0" /><stop offset="0.3" stopColor="#FFC24A" stopOpacity={0.45} /><stop offset="1" stopColor="#FF9A2A" stopOpacity={0} /></radialGradient><radialGradient id="hbu" gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1500}><stop offset="0.8" stopColor="#4FA8FF" stopOpacity={0} /><stop offset="0.985" stopColor="#7CD0FF" stopOpacity={0.5} /><stop offset="1" stopColor="#D8F4FF" stopOpacity={0.95} /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#hsp)" />
      <path d="M -100 900 Q 700 300 2020 120 V 420 Q 900 560 -100 1080 Z" fill="#6E7BD0" opacity={0.13} /><Stars f={f} n={230} seed="hs" dx={f * 5} />
      <circle cx={190} cy={600} r={mix(560, 150, ramp(f, 0, 110))} fill="url(#hsu)" />
      {pl.map(([x, y, r, a, b, id]) => { const q = x + 520 - go * (0.55 + r / 210); return q < -400 ? null : (
        <g key={id} transform={`translate(${q} ${y})`}><defs><radialGradient id={`pl${id}`} cx="0.24" cy="0.5" r="0.85"><stop offset="0" stopColor={a} /><stop offset="0.6" stopColor={b} /><stop offset="1" stopColor="#0A0F26" /></radialGradient><clipPath id={`pc${id}`}><circle r={r} /></clipPath></defs>
          {id === "s" ? <path d={`M ${-r * 2.1} 0 A ${r * 2.1} ${r * 0.5} 0 0 1 ${r * 2.1} 0`} transform="rotate(-16)" fill="none" stroke="#E9D3A0" strokeWidth={r * 0.3} opacity={0.85} /> : null}<circle r={r} fill={`url(#pl${id})`} />
          <g clipPath={`url(#pc${id})`} opacity={0.4}>{id === "j" || id === "s" ? [-0.7, -0.42, -0.1, 0.22, 0.5, 0.76].map((k, i) => <rect key={k} x={-r} y={k * r} width={2 * r} height={r * 0.13} fill={i % 2 ? "#FFF3D6" : "#7A3E1C"} />) : null}{id === "j" ? <ellipse cx={-30} cy={62} rx={40} ry={22} fill="#D8482C" /> : null}</g>
          {id === "s" ? <path d={`M ${-r * 2.1} 0 A ${r * 2.1} ${r * 0.5} 0 0 0 ${r * 2.1} 0`} transform="rotate(-16)" fill="none" stroke="#F4E3B8" strokeWidth={r * 0.3} opacity={0.95} /> : null}</g>); })}
      {out > 0 ? <g transform={`translate(${mix(1100, -1050, out)} 480)`}><circle r={1500} fill="url(#hbu)" />{out > 0.35 && out < 0.98 ? new Array(16).fill(0).map((_, i) => { const a = rad(-26 + i * 3.4), r = 1500 + 60 * random(`w${i}`) * Math.sin(f / 3 + i); return <circle key={i} cx={r * Math.cos(a)} cy={r * Math.sin(a)} r={5} fill="#FFFFFF" opacity={0.8} />; }) : null}</g> : null}
      <path d={`M 190 600 L ${lx + 60} ${mix(590, 470, ramp(f, 4, 74))}`} stroke="#FFE27A" strokeWidth={7} strokeDasharray="6 20" strokeLinecap="round" />
      <Probe x={lx + 150} y={mix(500, 390, ramp(f, 4, 90))} s={mix(1.25, 1, ramp(f, 0, 80))} f={f} />
      <rect x={115} y={738} width={790} height={170} rx={34} fill="#060B22" opacity={0.72} /><T x={510} y={862} size={124} fill="#FFE9A8" font={serif}>{`${d < 24.95 ? d.toFixed(1) : "25"} billion km`}</T>
    </Pic>
  );
};

// ---------------- New York to Berlin ----------------
const NY = [-74, 40.7], BE = [13.4, 52.5], N = 41;
const v3 = ([lo, la]: number[]) => [Math.cos(rad(la)) * Math.cos(rad(lo)), Math.cos(rad(la)) * Math.sin(rad(lo)), Math.sin(rad(la))];
const ROUTE = (() => { const a = v3(NY), b = v3(BE), w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]); return new Array(N).fill(0).map((_, i) => { const t = i / (N - 1), p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w), v = a.map((x, k) => x * p + b[k] * q); return [(Math.atan2(v[1], v[0]) * 180) / Math.PI, (Math.asin(v[2]) * 180) / Math.PI]; }); })();
const Near: React.FC<{ f: number }> = ({ f }) => {
  const c = (s: string) => cue("home", s), m1 = ramp(f, c("own") - 14, cueEnd("home", "planet") - 4), arc = ramp(f, c("distance") - 12, c("new") + 4, (t) => t), m2 = ramp(f, c("york") - 2, c("berlin") + 6), x0 = 322, L1 = 1274, L2 = 1277, y1 = 672, y2 = 812, gx = 1370, gy = 330, R = 216, lon = -30, lat = 44, less = springAt(f, cueEnd("home", "berlin") - 8, 13, 140);
  const ends = springAt(f, c("distance") - 14, 14, 130), P = (q: number[], k = 1.012) => { const o = ortho(q[0], q[1], lon, lat); return [gx + o[0] * R * k, gy + o[1] * R * k]; }, sag = (t: number) => 1 + 0.16 * Math.sin(Math.PI * t);
  const pts = ROUTE.slice(0, Math.max(2, Math.ceil(arc * N))).map((q, i) => { const [x, y] = P(q, sag(i / (N - 1))); return [mix(x, x0 + (i / (N - 1)) * L2, m2), mix(y, y2, m2)]; });
  return (
    <Pic>
      <defs><linearGradient id="nrb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1C4A" /><stop offset="0.6" stopColor="#2B5C9E" /><stop offset="1" stopColor="#7FB9DE" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#nrb)" /><Stars f={f} n={120} h={620} seed="nr" />
      <g><EarthCut cx={540} cy={330} r={R} id="nrc" crustPx={7} glow={0.8} /><Person x={540} y={330 - R + 2} h={92} pose="lookdown" t={f} lamp={false} />
        <path d={`M 540 ${330 - R} V 330`} stroke="#14203A" strokeWidth={18} strokeLinecap="round" /><path d={`M 540 ${330 - R} V ${mix(330 - R, 330, ramp(f, c("center") - 10, c("own")))}`} stroke="#FFE27A" strokeWidth={11} strokeLinecap="round" /><circle cx={540} cy={330} r={13 + 3 * Math.sin(f / 4)} fill="#D8342B" stroke="#fff" strokeWidth={5} /></g>
      <Globe cx={gx} cy={gy} r={R} lon={lon} lat={lat} id="nrg" />
      {ends > 0 ? [[NY, "New York", -1], [BE, "Berlin", 1]].map(([q, l, d]) => { const [x, y] = P(q as number[], 1); return <g key={l as string}><circle cx={x} cy={y} r={13 * ends} fill="#D8342B" stroke="#fff" strokeWidth={5} /><path d={`M ${x + 16 * (d as number)} ${y - 6} L ${x + 200 * (d as number) * ends} ${y - 70}`} stroke="#FFFFFF" strokeWidth={4} /><Chip x={gx + (d === -1 ? -330 : 300)} y={P(q as number[], 1)[1] - 96 + (d === 1 ? 20 : 0)} size={42} s={ends} bg="#14203A">{l as string}</Chip></g>; }) : null}
      <rect x={x0 - 26} y={y1 - 72} width={L2 + 52} height={284} rx={36} fill="#0B1636" opacity={0.5} />
      {m1 > 0 ? <g><line x1={mix(540, x0, m1)} y1={mix(330 - R, y1, m1)} x2={mix(540, x0 + L1, m1)} y2={mix(330, y1, m1)} stroke="#FFD75A" strokeWidth={mix(11, 98, m1)} />{m1 > 0.9 ? <g opacity={ramp(f, c("own") + 4, c("own") + 10)}><T x={x0 + 34} y={y1 + 17} size={48} fill="#3A2203" anchor="start">you to the center</T><T x={x0 + L1 - 34} y={y1 + 24} size={68} fill="#3A2203" anchor="end">6,371 km</T></g> : null}</g> : null}
      {arc > 0 ? <path d={`M${pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}`} fill="none" stroke="#FF8A5A" strokeWidth={mix(11, 98, m2)} strokeLinejoin="round" /> : null}
      {m2 > 0.95 ? <g><T x={x0 + 34} y={y2 + 17} size={48} fill="#3A1003" anchor="start">New York to Berlin</T><T x={x0 + L2 - 34} y={y2 + 24} size={68} fill="#3A1003" anchor="end">6,385 km</T></g> : null}
      {less > 0 ? <g><path d={`M ${x0 + L1} ${y1 - 76} V ${y1 + 60}`} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="12 10" /><Chip x={1712} y={y1} size={42} s={less} bg="#FFFFFF" ink="#14203A" w={186}>−14 km</Chip></g> : null}
    </Pic>
  );
};

// ---------------- the apple ----------------
const Apple: React.FC<{ f: number }> = ({ f }) => {
  const c = (s: string) => cue("home", s), s = springAt(f, 284, 17, 70), lens = springAt(f, c("past") - 14, 15, 90), hole = ramp(f, c("nobody's"), c("ever")), hx = 850, hy = 330, wob = 2 * Math.sin(f / 14), lx = 1420, ly = 450, lr = 330 * lens, arrow = springAt(f, c("skin") - 4, 13, 150);
  return (
    <Pic>
      <defs>
        <linearGradient id="kit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF4D8" /><stop offset="1" stopColor="#F2D39C" /></linearGradient>
        <radialGradient id="app" cx="0.34" cy="0.28" r="0.82"><stop offset="0" stopColor="#FF8A6A" /><stop offset="0.28" stopColor="#E63A2C" /><stop offset="0.7" stopColor="#B81A1C" /><stop offset="1" stopColor="#5E0A14" /></radialGradient>
        <clipPath id="len"><circle cx={lx} cy={ly} r={Math.max(1, lr)} /></clipPath><clipPath id="apc"><path d="M 0 -250 C 90 -330 330 -300 330 -40 C 330 180 180 330 80 330 C 40 330 30 312 0 312 C -30 312 -40 330 -80 330 C -180 330 -330 180 -330 -40 C -330 -300 -90 -330 0 -250 Z" /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#kit)" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-200 + i * 560} -40 h 250 l -520 1200 h -250 z`} fill="#FFFFFF" opacity={0.3} />)}
      <rect y={800} width={W} height={300} fill="#C98F55" />{new Array(8).fill(0).map((_, i) => <path key={i} d={`M 0 ${824 + i * 34} q 480 ${12 * rnd(`kw${i}`)} 960 0 t 960 0`} stroke="#8E5A2A" strokeWidth={4} opacity={0.35} fill="none" />)}<rect y={800} width={W} height={12} fill="#E9B980" />
      <ellipse cx={740} cy={858} rx={390 * s} ry={48} fill="#5E3412" opacity={0.45} />
      <g transform={`translate(680 ${mix(-500, 530, s)}) rotate(${wob}) scale(1.04)`}>
        <path d="M 0 -250 C 90 -330 330 -300 330 -40 C 330 180 180 330 80 330 C 40 330 30 312 0 312 C -30 312 -40 330 -80 330 C -180 330 -330 180 -330 -40 C -330 -300 -90 -330 0 -250 Z" fill="url(#app)" />
        <g clipPath="url(#apc)">{new Array(26).fill(0).map((_, i) => { const x = -300 + i * 24; return <path key={i} d={`M ${x * 0.3} -240 Q ${x * 1.35} ${-60 + 40 * rnd(`ap${i}`)} ${x * 0.6} ${120 + 160 * random(`aq${i}`)}`} stroke={i % 2 ? "#FFC98A" : "#7E0C16"} strokeWidth={4} opacity={0.22} fill="none" />; })}{new Array(46).fill(0).map((_, i) => <circle key={i} cx={620 * random(`ax${i}`) - 310} cy={560 * random(`ay${i}`) - 240} r={2.6} fill="#FFE3B8" opacity={0.6} />)}</g>
        <path d="M -70 -246 Q 0 -196 76 -248 Q 0 -222 -70 -246 Z" fill="#4A0810" opacity={0.8} /><path d="M -4 -224 Q -10 -320 46 -372 L 66 -360 Q 22 -310 16 -224 Z" fill="#6B3F20" /><path d="M 26 -310 Q 120 -420 250 -350 Q 160 -250 26 -310 Z" fill="#6FAE46" /><path d="M 26 -310 Q 130 -350 250 -350" stroke="#3F7A2A" strokeWidth={5} fill="none" />
        <path d="M -236 -150 Q -210 -230 -120 -236 Q -180 -180 -196 -90 Q -232 -90 -236 -150 Z" fill="#FFFFFF" opacity={0.55} />
      </g>
      <path d={`M ${hx - 34} ${hy - 26} L ${mix(hx - 34, hx + 30, hole)} ${mix(hy - 26, hy + 22, hole)}`} stroke="#4A0810" strokeWidth={11} strokeLinecap="round" opacity={s > 0.95 ? 1 : 0} /><path d={`M ${hx - 30} ${hy - 28} L ${mix(hx - 30, hx + 28, hole)} ${mix(hy - 28, hy + 16, hole)}`} stroke="#FFE3C8" strokeWidth={4} strokeLinecap="round" opacity={s > 0.95 ? 1 : 0} />
      {lens > 0.02 ? <g>
        <path d={`M ${hx + 34} ${hy - 50} L ${lx - lr * 0.3} ${ly - lr * 0.95} L ${lx - lr * 0.6} ${ly + lr * 0.8} L ${hx - 10} ${hy + 50} Z`} fill="#FFFFFF" opacity={0.4} /><circle cx={hx} cy={hy} r={56} fill="none" stroke="#FFFFFF" strokeWidth={9} />
        <circle cx={lx + 8} cy={ly + 18} r={lr + 22} fill="#5E3412" opacity={0.35} /><circle cx={lx} cy={ly} r={lr + 22} fill="#14203A" />
        <g clipPath="url(#len)"><rect x={lx - 340} y={ly - 340} width={680} height={700} fill="#FFF3D0" />{new Array(34).fill(0).map((_, i) => <ellipse key={i} cx={lx - 330 + 660 * random(`fx${i}`)} cy={ly + 60 + 290 * random(`fy${i}`)} rx={16} ry={11} fill="none" stroke="#E3C88A" strokeWidth={4} />)}
          <rect x={lx - 340} y={ly - 340} width={680} height={190} fill="#FBE3D2" /><path d={`M ${lx - 340} ${ly - 150} H ${lx - 40} L ${lx - 14} ${ly - 62} H ${lx + 14} L ${lx + 40} ${ly - 150} H ${lx + 340} V ${ly + 50} H ${lx - 340} Z`} fill="#C4201F" /><path d={`M ${lx - 340} ${ly - 150} H ${lx - 40} L ${lx - 14} ${ly - 62} H ${lx + 14} L ${lx + 40} ${ly - 150} H ${lx + 340}`} stroke="#FF8A6A" strokeWidth={13} fill="none" strokeLinejoin="round" /><rect x={lx - 340} y={ly + 38} width={680} height={14} fill="#7E0C16" />
          <Person x={lx} y={ly - 62} h={118} pose={f > c("past") ? "lookdown" : "stand"} t={f} /></g>
        {arrow > 0 ? <g opacity={clamp01(arrow)}><path d={`M ${lx + 190} ${ly - 142} v 176`} stroke="#FFFFFF" strokeWidth={8} /><path d={`M ${lx + 166} ${ly - 142} h 48 M ${lx + 166} ${ly + 34} h 48`} stroke="#FFFFFF" strokeWidth={8} /><T x={lx + 176} y={ly - 28} size={60} fill="#FFFFFF" anchor="end">{" "}</T><T x={lx - 170} y={ly - 32} size={64} fill="#FFFFFF" font={serif}>skin</T></g> : null}
      </g> : null}
    </Pic>
  );
};

// ---------------- look down ----------------
const FRAG = `
precision highp float;
uniform vec2 uC; uniform float uR; uniform float uT; uniform float uLit;
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float ns(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return .55*ns(p)+.28*ns(p*2.1+7.)+.17*ns(p*4.3+3.); }
void main(){
  vec2 fc=vec2(gl_FragCoord.x,1080.-gl_FragCoord.y);
  vec2 p=(fc-uC)/uR; float r=length(p);
  float ang=atan(p.y,p.x);
  if(r>=1.){
    float ray=.5+.5*ns(vec3(cos(ang)*5.,sin(ang)*5.,uT*.35)); ray*=.6+.8*ns(vec3(cos(ang)*17.,sin(ang)*17.,uT*.5+4.));
    float d=(r-1.)*max(uR/362.,1.);
    float g=exp(-d*5.5)*.55*ray+exp(-d*30.)*.6;
    vec3 c=mix(vec3(1.,.62,.28),vec3(.45,.78,1.),exp(-d*26.))*g*uLit;
    gl_FragColor=vec4(c,max(c.r,max(c.g,c.b))*.55); return;
  }
  float z=sqrt(1.-r*r); vec3 col=vec3(0.); float tr=1.;
  float cs=cos(uT*.10), sn=sin(uT*.10);
  const int N=76; float dz=2.*z/float(N); float jit=h31(vec3(fc,1.));
  for(int i=0;i<N;i++){
    float zz=z-(float(i)+jit)*dz; vec3 q=vec3(p.x,-p.y,zz); float rr=length(q);
    vec3 w=vec3(q.x*cs+q.z*sn,q.y,-q.x*sn+q.z*cs); vec3 dir=w/max(rr,.001);
    if(rr<.192){
      vec3 n=q/rr; float fac=ns(dir*9.+2.); fac=floor(fac*7.)/7.;
      float l=.72+.5*fac+.35*max(0.,dot(n,normalize(vec3(-.4,.6,.7))));
      col+=tr*vec3(1.,.95,.80)*l*3.4; tr=0.; break;
    } else if(rr<.546){
      float k=(rr-.192)/.354; float s=fbm(vec3(dir*4.2+vec3(uT*.12,0.,-uT*.07))+rr*5.);
      float v=pow(smoothstep(.32,.78,s),1.6);
      float dens=1.5+3.4*v; vec3 e=mix(vec3(1.,.74,.26),vec3(1.,.34,.045),k)*(.62+2.9*v+1.6*exp(-k*4.));
      
      float a=1.-exp(-dens*dz); col+=tr*e*a; tr*=1.-a;
    } else if(rr<.985){
      float k=(rr-.546)/.439;
      float plume=1.-abs(2.*fbm(vec3(dir*3.4)+vec3(0.,0.,uT*.03))-1.); plume=pow(plume,7.);
      float flow=pow(fbm(dir*6.+vec3(rr*3.-uT*.10)),2.);
      float b1=smoothstep(.80,.97,dot(dir,normalize(vec3(.9,-.05,.45))))*smoothstep(.36,.0,k);
      float b2=smoothstep(.80,.97,dot(dir,normalize(vec3(-.95,-.1,.1))))*smoothstep(.36,.0,k);
      vec3 e=mix(vec3(1.,.27,.05),vec3(.55,.05,.12),k)*(.30+2.0*flow)+vec3(1.,.58,.18)*plume*(1.6-k)*1.5+vec3(1.,.12,.34)*(b1+b2)*2.6;
      float dens=.55+1.1*plume*(1.-k)+2.4*(b1+b2);
      float a=1.-exp(-dens*dz); col+=tr*e*a; tr*=1.-a;
    }
  }
  col+=tr*vec3(.05,.09,.20);
  if(r<.546){ float q=r/.546; col+=vec3(1.,.72,.30)*.085/sqrt(max(1.-q*q,.012)); }
  // glass shells
  float s1=exp(-pow((r-.936)/.0035,2.)), s2=exp(-pow((r-.896)/.0035,2.)); col+=vec3(.55,.80,1.)*(s1+s2)*.16;
  float fr=pow(1.-z,3.2); col+=vec3(.25,.62,1.)*fr*1.15; col+=vec3(.75,.93,1.)*smoothstep(.975,1.,r)*.55;
  vec2 hp=p-vec2(-.46,-.56); float hl=smoothstep(.30,.0,length(vec2(hp.x*.80+hp.y*.60,(hp.x*-.60+hp.y*.80)*2.6)*1.)); col+=vec3(.85,.94,1.)*hl*.34;
  float arcl=smoothstep(.02,.0,abs(r-.955))*smoothstep(.55,.15,abs(ang-.95)); col+=vec3(1.,.86,.66)*arcl*.35;
  col+=vec3(1.,.80,.42)*exp(-max(r-.17,0.)*11.)*.55;
  col=1.-exp(-col*1.12*mix(.75,1.,uLit)); float lum=dot(col,vec3(.3,.59,.11)); col=clamp(mix(vec3(lum),col,1.28),0.,1.); col=pow(col,vec3(1.12));
  gl_FragColor=vec4(col,1.);
}`;
const Quad: React.FC<{ cx: number; cy: number; r: number; t: number; lit: number }> = ({ cx, cy, r, t, lit }) => {
  useThree();
  const m = useMemo(() => new THREE.ShaderMaterial({ vertexShader: "void main(){ gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: FRAG, uniforms: { uC: { value: new THREE.Vector2() }, uR: { value: 1 }, uT: { value: 0 }, uLit: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.NoBlending }), []);
  m.uniforms.uC.value.set(cx, cy); m.uniforms.uR.value = r; m.uniforms.uT.value = t; m.uniforms.uLit.value = lit;
  return <mesh frustumCulled={false} material={m}><planeGeometry args={[2, 2]} /></mesh>;
};

/** The Milky Way as soft clouds and star dust along a rising diagonal. */
const Milky: React.FC<{ f: number; dy: number }> = ({ f, dy }) => {
  const D = useMemo(() => new Array(330).fill(0).map((_, i) => { const t = random(`kx${i}`), w = (random(`ky${i}`) + random(`kz${i}`) + random(`kw${i}`) - 1.5) * 210; return { x: -60 + 2060 * t + w * 0.45, y: 800 - 830 * t + w - 130 * Math.sin(t * 3.1), r: 0.7 + 1.7 * random(`kr${i}`) ** 3, o: 0.25 + 0.6 * random(`ko${i}`) }; }), []);
  return (
    <g transform={`translate(0 ${dy})`}>
      <defs>{[["ka", "#9FB4FF"], ["kb", "#E3B8FF"], ["kc", "#FFE2C0"]].map(([k, c]) => <radialGradient key={k} id={k}><stop offset="0" stopColor={c} stopOpacity={0.3} /><stop offset="0.5" stopColor={c} stopOpacity={0.11} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>)}<radialGradient id="kd"><stop offset="0" stopColor="#0A0F30" stopOpacity={0.4} /><stop offset="1" stopColor="#0A0F30" stopOpacity={0} /></radialGradient></defs>
      {new Array(15).fill(0).map((_, i) => { const t = i / 14; return <ellipse key={i} transform={`translate(${-60 + 2060 * t} ${800 - 830 * t - 130 * Math.sin(t * 3.1) + 34 * rnd(`kj${i}`)}) rotate(${-24 + 8 * rnd(`kq${i}`)})`} rx={330 + 90 * random(`kp${i}`)} ry={(120 + 60 * random(`kv${i}`)) * (0.75 + 0.5 * Math.sin(t * 3.1))} fill={`url(#${["ka", "kb", "ka", "kc"][i % 4]})`} />; })}
      {new Array(8).fill(0).map((_, i) => { const t = 0.1 + i / 9; return <ellipse key={i} transform={`translate(${-60 + 2060 * t} ${800 - 830 * t - 130 * Math.sin(t * 3.1) + 26 * rnd(`kn${i}`)}) rotate(${-26 + 12 * rnd(`km${i}`)})`} rx={190} ry={26 + 18 * random(`kl${i}`)} fill="url(#kd)" />; })}
      {D.map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={q.r} fill={i % 5 ? "#FFFFFF" : "#FFDDB0"} opacity={q.o * (0.8 + 0.2 * Math.sin(f / 13 + i))} />)}
    </g>
  );
};
const Meadow: React.FC<{ f: number }> = ({ f }) => {
  const look = cue("home", "look"), pull = ramp(f, look + 2, look + 34), hold = ramp(f, look + 20, 576, (t) => t), glass = ramp(f, look, look + 26, (t) => t * t);
  const R = mix(5200, 362, 1 - (1 - pull) ** 1) * (1 + 0.035 * hold * pull), G = mix(706, 236, pull) - 6 * hold, k = mix(1, 0.34, pull), cy = G + R, up = ramp(f, 372, 440), th = mix(0.215, Math.PI, pull ** 1.5);
  const S = useMemo(() => new Array(190).fill(0).map((_, i) => ({ u: random(`mu${i}`) * 2 - 1, h: 34 + 60 * random(`mh${i}`), c: random(`mc${i}`), l: rnd(`ml${i}`) })).sort((a, b) => a.h - b.h), []);
  const at = (u: number) => { const a = u * th; return `translate(${960 + R * Math.sin(a)} ${cy - R * Math.cos(a)}) rotate(${(a * 180) / Math.PI}) scale(${k * mix(1.25, 0.95, pull)})`; };
  const shoot = (f - 412) / 22, ph = 350 * k, night = pull, thick = mix(1300, 9, glass);
  return (
    <>
      <Pic>
        <defs>
          <linearGradient id="dus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={blend("#0C1648", "#050A22", night)} /><stop offset="0.38" stopColor={blend("#33408E", "#0C1640", night)} /><stop offset="0.56" stopColor={blend("#C4708E", "#1C2A62", night)} /><stop offset="0.68" stopColor={blend("#FFC07A", "#2A2F6A", night)} /><stop offset="1" stopColor={blend("#FFC07A", "#120F33", night)} /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#dus)" />
        <Milky f={f} dy={mix(-40, 0, up)} />
        <Stars f={f} n={250} h={mix(640, 1080, pull)} seed="md" />
        {[[430, 150], [1320, 110], [1610, 330], [240, 420], [1480, 520]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(${0.2 + 0.07 * Math.sin(f / 9 + i * 2)})`} d="M 0 -100 Q 5 -5 100 0 Q 5 5 0 100 Q -5 5 -100 0 Q -5 -5 0 -100 Z" fill="#FFFFFF" />)}
        {shoot > 0 && shoot < 1 ? <path d={`M ${1500 - 620 * shoot} ${110 + 240 * shoot} l ${230 * Math.sin(Math.PI * shoot)} ${-89 * Math.sin(Math.PI * shoot)}`} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={Math.sin(Math.PI * shoot)} /> : null}
        <g opacity={1 - pull} transform={`translate(0 ${500 * pull})`}><path d="M -40 700 Q 200 560 470 640 Q 700 520 980 650 Q 1300 540 1500 630 Q 1720 560 1960 660 V 1100 H -40 Z" fill="#4A4C86" /><path d="M -40 730 Q 300 640 640 700 Q 1100 620 1960 720 V 1100 H -40 Z" fill="#2F4A5E" /></g>
      </Pic>
      {f >= look - 1 ? <div style={{ position: "absolute", inset: 0 }}><ThreeCanvas width={W} height={H} dpr={1} flat linear gl={{ alpha: true, premultipliedAlpha: true }}><Quad cx={960} cy={cy} r={R} t={f / 30} lit={glass} /></ThreeCanvas></div> : null}
      <Pic>
        <defs><linearGradient id="soi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4E9A4A" /><stop offset="0.1" stopColor="#2F6B3A" /><stop offset="0.5" stopColor="#1C4230" /><stop offset="1" stopColor="#0F2A24" /></linearGradient><linearGradient id="soi2" gradientUnits="userSpaceOnUse" x1="0" y1={G} x2="0" y2={G + 400}><stop offset="0" stopColor="#5AA850" /><stop offset="0.25" stopColor="#2F6B3A" /><stop offset="1" stopColor="#123026" /></linearGradient>
          <clipPath id="gnd"><circle cx={960} cy={cy} r={R} /></clipPath><mask id="gls"><rect width={W} height={H} fill="#fff" /><ellipse cx={960} cy={G + 10} rx={1500 * glass} ry={1100 * glass} fill="#000" /></mask><radialGradient id="und"><stop offset="0" stopColor="#FFD08A" stopOpacity={0.85} /><stop offset="1" stopColor="#FF9A3A" stopOpacity={0} /></radialGradient></defs>
        {f < look + 28 ? <g mask={glass > 0 ? "url(#gls)" : undefined}><circle cx={960} cy={cy} r={R} fill="url(#soi2)" />{pull < 0.3 ? new Array(60).fill(0).map((_, i) => <path key={i} d={`M ${1960 * random(`gx${i}`)} ${G + 60 + 330 * random(`gy${i}`)} q -8 -30 -18 -40 m 18 40 q 2 -34 8 -48 m -8 48 q 12 -26 24 -34`} stroke={i % 3 ? "#6FBF5C" : "#1C4A2C"} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />) : null}</g> : null}
        {glass > 0.02 && glass < 1 ? <ellipse clipPath="url(#gnd)" cx={960} cy={G + 10} rx={1500 * glass} ry={1100 * glass} fill="none" stroke="#E4F8FF" strokeWidth={14 * (1 - glass) + 2} opacity={0.9 * (1 - glass)} /> : null}
        {glass > 0 ? <g opacity={glass}><path d={landPath(960, cy, R * 0.992, -30 + (f - look) * 0.12, 24)} fill="#DFF3FF" fillOpacity={0.045} stroke="#DDF4FF" strokeWidth={2.2} strokeOpacity={0.3} strokeLinejoin="round" /></g> : null}
        <circle cx={960} cy={cy} r={R - thick * 0.1} fill="none" stroke="#2F7A3C" strokeWidth={mix(20, 8, pull)} opacity={glass} /><circle cx={960} cy={cy} r={R + 1} fill="none" stroke="#8AD66E" strokeWidth={mix(9, 5, pull)} />
        {S.map((s, i) => { const sw = 5 * Math.sin(f / 17 + s.u * 9) + s.l * 9; return Math.abs(s.u * th * R) > 1100 && R > 900 ? null : Math.abs(s.u * th) < 0.012 * mix(1, 9, pull) && s.h > 60 ? null : <g key={i} transform={at(s.u)}>{s.c > 0.8 ? <><path d={`M 0 4 Q ${sw * 0.4} ${-s.h * 0.6} ${sw} ${-s.h}`} stroke="#4E9A4A" strokeWidth={5} fill="none" /><circle cx={sw} cy={-s.h} r={11} fill={s.c > 0.93 ? "#FF7A8A" : s.c > 0.86 ? "#FFD84A" : "#F4F1FF"} /><circle cx={sw} cy={-s.h} r={4.5} fill="#F2A02B" /></> : <path d={`M -9 5 Q ${-12 + sw * 0.3} ${-s.h * 0.4} ${-18 + sw} ${-s.h * 0.75} Q ${-2 + sw * 0.3} ${-s.h * 0.4} 0 0 Q ${2 + sw * 0.4} ${-s.h * 0.6} ${5 + sw} ${-s.h} Q ${10 + sw * 0.3} ${-s.h * 0.4} 10 5 Z`} fill={s.c > 0.5 ? "#6FBF5C" : s.c > 0.25 ? "#3F8A45" : "#2A6638"} />}</g>; })}
        {[-0.86, -0.72, -0.42, -0.33, 0.3, 0.44, 0.63, 0.8, 0.95].map((u, i) => pull > 0.25 ? <g key={u} transform={at(u)} opacity={ramp(pull, 0.25, 0.7)}><rect x={-8} y={-70} width={16} height={76} fill="#5A3A22" /><path d={i % 2 ? "M 0 -230 L 56 -60 H -56 Z" : "M -62 -100 q -6 -66 52 -84 q 66 -10 74 50 q 0 62 -62 66 q -58 0 -64 -32 z"} fill={i % 2 ? "#2F7A4A" : "#4E9A4A"} /></g> : null)}
        <ellipse cx={960} cy={G} rx={210 * k} ry={70 * k} fill="url(#und)" opacity={glass * (0.8 + 0.2 * Math.sin(f / 9))} />
        <Person x={960} y={G + 4} h={ph} pose={f < look + 1 ? "lookup" : "lookdown"} t={f} />
        {glass > 0.1 ? new Array(34).fill(0).map((_, i) => { const q = (f / (70 + 60 * random(`ps${i}`)) + random(`pp${i}`)) % 1, a = rad(-90 + 150 * rnd(`pa${i}`)), d = R * (1.0 + 0.55 * q); return <circle key={i} cx={960 + d * Math.cos(a)} cy={cy + d * Math.sin(a)} r={2 + 3 * random(`pz${i}`)} fill="#FFE3A0" opacity={glass * Math.sin(Math.PI * q) * 0.9} />; }) : null}
        <rect width={W} height={H} fill="#FFF3D8" opacity={0.16 * hit(f, look + 10, 7)} />
      </Pic>
    </>
  );
};
void serif; void fmt; void TAU;

export const Home: React.FC = () => {
  const f = useCurrentFrame(), a = cue("home", "but") - 8, b = cue("home", "and") - 8, c = cue("home", "so") - 8, ez = (t: number) => t * t;
  return (
    <>
      {f < a + 18 ? <Space f={f} /> : null}
      {f >= a && f < b + 18 ? <Iris x={190} y={600} r={ramp(f, a, a + 16, ez) * 1900}><Near f={f} /></Iris> : null}
      {f >= b && f < c + 18 ? <Iris x={540} y={330} r={ramp(f, b, b + 16, ez) * 1700}><Apple f={f} /></Iris> : null}
      {f >= c ? <Iris x={1420} y={388} r={ramp(f, c, c + 16, ez) * 1800}><Meadow f={f} /></Iris> : null}
    </>
  );
};
