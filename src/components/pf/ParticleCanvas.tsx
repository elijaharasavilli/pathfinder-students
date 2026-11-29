import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { buildShape, type ShapeSpec } from "@/lib/particles/shapes";

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertex = /* glsl */ `
${NOISE}
attribute vec3 aTarget; attribute vec3 aColor; attribute vec3 aColorT; attribute float aSeed;
uniform float uTime; uniform float uMorph; uniform float uSize; uniform float uPixel; uniform float uBurst; uniform float uDrift;
varying vec3 vColor; varying float vAlpha;
float ease(float t){ return t<0.5 ? 4.0*t*t*t : 1.0-pow(-2.0*t+2.0,3.0)/2.0; }
void main(){
  float m = ease(clamp(uMorph*1.4 - aSeed*0.4, 0.0, 1.0));
  vec3 p = mix(position, aTarget, m);
  vec3 dir = normalize(p + vec3(0.001, 0.002, 0.003));
  p += dir * sin(m*3.14159) * uBurst * (0.4 + aSeed);
  float t = uTime * 0.12;
  p += vec3(snoise(p*0.35 + vec3(t, 0.0, aSeed)), snoise(p*0.35 + vec3(0.0, t, aSeed*2.0)), snoise(p*0.35 + vec3(aSeed, 0.0, t))) * 0.06 * uDrift;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixel * (0.45 + aSeed * 0.9) / -mv.z;
  vColor = mix(aColor, aColorT, m);
  vAlpha = 0.55 + 0.45 * sin(uTime * 1.3 + aSeed * 40.0);
}`;

const fragment = /* glsl */ `
uniform float uLight; varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d); a *= a;
  if (uLight > 0.5) gl_FragColor = vec4(vColor, a * vAlpha * 0.9);
  else gl_FragColor = vec4(vColor * a * vAlpha, a * vAlpha);
}`;

type Props = { spec: ShapeSpec; count: number; light: boolean; dpr: number; active: boolean; size?: number; speed?: number; onReady?: () => void };

function sequenceFor(spec: ShapeSpec): ShapeSpec[] {
  if (spec.kind === "path" || spec.kind === "fork") return [{ kind: "river" }, spec];
  return [spec];
}

function Field({ spec, count, light, dpr, size = 72, speed = 1, onReady }: Omit<Props, "active">) {
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const group = useRef<THREE.Group>(null);
  const tilt = useRef({ x: 0, y: 0 });
  const readyFired = useRef(false);

  const { geometry, material, seeds } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) seeds[i] = Math.random();
    const init = buildShape({ kind: "scatter" }, count, light);
    g.setAttribute("position", new THREE.BufferAttribute(init.positions.slice(), 3));
    g.setAttribute("aTarget", new THREE.BufferAttribute(init.positions.slice(), 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(init.colors.slice(), 3));
    g.setAttribute("aColorT", new THREE.BufferAttribute(init.colors.slice(), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 1 },
        uSize: { value: size },
        uPixel: { value: dpr },
        uBurst: { value: 0 },
        uDrift: { value: 1 },
        uLight: { value: light ? 1 : 0 },
      },
    });
    return { geometry: g, material: m, seeds };
  }, [count, light, dpr, size]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  const key = JSON.stringify(spec);
  useEffect(() => {
    const u = material.uniforms as Record<string, { value: number }>;
    const retarget = (s: ShapeSpec) => {
      const morph = u["uMorph"]!.value;
      const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
      const tgt = geometry.getAttribute("aTarget") as THREE.BufferAttribute;
      const col = geometry.getAttribute("aColor") as THREE.BufferAttribute;
      const colT = geometry.getAttribute("aColorT") as THREE.BufferAttribute;
      const P = pos.array as Float32Array, T = tgt.array as Float32Array, C = col.array as Float32Array, CT = colT.array as Float32Array;
      for (let i = 0; i < count; i++) {
        let m = Math.min(Math.max(morph * 1.4 - (seeds[i] ?? 0) * 0.4, 0), 1);
        m = m < 0.5 ? 4 * m * m * m : 1 - Math.pow(-2 * m + 2, 3) / 2;
        for (let k = 0; k < 3; k++) {
          const j = i * 3 + k;
          P[j] = (P[j] ?? 0) + ((T[j] ?? 0) - (P[j] ?? 0)) * m;
          C[j] = (C[j] ?? 0) + ((CT[j] ?? 0) - (C[j] ?? 0)) * m;
        }
      }
      const next = buildShape(s, count, light);
      T.set(next.positions);
      CT.set(next.colors);
      pos.needsUpdate = tgt.needsUpdate = col.needsUpdate = colT.needsUpdate = true;
      u["uMorph"]!.value = 0;
      u["uBurst"]!.value = s.kind === "icon" || s.kind === "dualIcon" ? 2.2 : s.kind === "path" ? 0.2 : 0.5;
    };
    const tl = gsap.timeline();
    sequenceFor(spec).forEach((s, idx, arr) => {
      tl.add(() => retarget(s));
      tl.to(u["uMorph"]!, { value: 1, duration: idx === 0 && arr.length > 1 ? 2.2 : 1.8, ease: "none" });
      if (idx === 0 && arr.length > 1) tl.to({}, { duration: 0.3 });
    });
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, geometry, material]);

  useEffect(() => {
    const onTilt = (e: DeviceOrientationEvent) => {
      tilt.current = { x: Math.max(-1, Math.min(1, (e.gamma ?? 0) / 30)), y: Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 30)) };
    };
    window.addEventListener("deviceorientation", onTilt);
    return () => window.removeEventListener("deviceorientation", onTilt);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    {
      const u = state.scene.userData as { pfSpeed?: number };
      u.pfSpeed = (u.pfSpeed ?? 1) + (speedRef.current - (u.pfSpeed ?? 1)) * (1 - Math.exp(-2 * dt));
      (material.uniforms["uTime"] as { value: number }).value += dt * u.pfSpeed;
    }
    const g = group.current;
    if (g) {
      const tx = state.pointer.x * 0.5 + tilt.current.x * 0.3;
      const ty = state.pointer.y * 0.3 + tilt.current.y * 0.2;
      const k = 1 - Math.exp(-3 * dt);
      g.rotation.y += (tx * 0.35 - g.rotation.y) * k;
      g.rotation.x += (-ty * 0.18 - g.rotation.x) * k;
    }
    if (!readyFired.current) {
      readyFired.current = true;
      onReady?.();
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} />
    </group>
  );
}

export default function ParticleCanvas({ active, ...rest }: Props) {
  return (
    <Canvas
      dpr={rest.dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 7.5], fov: 45 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Field {...rest} />
    </Canvas>
  );
}
