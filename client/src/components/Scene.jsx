import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Float, Sparkles, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sceneState } from '../state/sceneState';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t) => {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const damp = THREE.MathUtils.damp;

// where the heart sits (fraction of viewport height above centre) and how big it is
const HEART_Y = 0.27;
const heartFit = (viewportWidth) => Math.min(0.5, viewportWidth / 6.6);

/* ───────────── geometry: a softly bevelled glass heart ───────────── */
function makeHeartGeometry(mobile) {
  const s = new THREE.Shape();
  s.moveTo(25, 25);
  s.bezierCurveTo(25, 25, 20, 0, 0, 0);
  s.bezierCurveTo(-30, 0, -30, 35, -30, 35);
  s.bezierCurveTo(-30, 55, -10, 77, 25, 95);
  s.bezierCurveTo(60, 77, 80, 55, 80, 35);
  s.bezierCurveTo(80, 35, 80, 0, 50, 0);
  s.bezierCurveTo(35, 0, 25, 25, 25, 25);

  let g = new THREE.ExtrudeGeometry(s, {
    depth: 4,
    bevelEnabled: true,
    bevelThickness: 18,
    bevelSize: 10,
    bevelSegments: mobile ? 8 : 14,
    curveSegments: mobile ? 28 : 48,
  });
  g.center();
  g.rotateZ(Math.PI); // the source outline is drawn point-up
  g.scale(0.03, 0.03, 0.03);
  // weld vertices so the bevel shades smoothly, like poured glass
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-3);
  g.computeVertexNormals();
  return g;
}

function circleTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,0.85)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ───────────── the hero heart ───────────── */
function Heart({ mobile }) {
  const geo = useMemo(() => makeHeartGeometry(mobile), [mobile]);
  const root = useRef();
  const spin = useRef();
  const glass = useRef();
  const core = useRef();
  const frontMat = useRef();
  const backMat = useRef();
  const viewport = useThree((s) => s.viewport);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const { intro, expand, finale } = sceneState;
    const fit = heartFit(viewport.width);

    let k;
    let alpha;
    let y;
    if (expand < 0.999) {
      const e = easeInOut(expand);
      k = fit * (0.55 + 0.45 * easeOut(intro)) * (1 + e * 3.6);
      alpha = easeOut(intro) * (1 - smooth(0.35, 0.9, expand));
      y = viewport.height * HEART_Y * (1 - e);
    } else {
      const f = easeOut(finale);
      k = fit * (0.6 + 0.4 * f);
      alpha = f;
      y = viewport.height * HEART_Y;
    }

    root.current.position.y = y;
    root.current.scale.setScalar(Math.max(k, 0.0001));

    // slow, restrained sway: follows the pointer a little, never spins
    const px = state.pointer.x;
    const py = state.pointer.y;
    spin.current.rotation.y = damp(spin.current.rotation.y, Math.sin(t * 0.35) * 0.32 + px * 0.35, 3, dt);
    spin.current.rotation.x = damp(spin.current.rotation.x, -py * 0.2 + Math.sin(t * 0.28) * 0.05, 3, dt);

    frontMat.current.opacity = alpha * 0.4;
    backMat.current.opacity = alpha * 0.22;
    glass.current.visible = alpha > 0.01;
    // the glowing core is opaque (so the glass can refract it), so it fades by scale
    const pulse = 1 + Math.sin(t * 1.5) * 0.025;
    core.current.scale.setScalar(Math.max(0.0001, 0.5 * pulse * alpha));
    core.current.visible = alpha > 0.02;
  });

  return (
    <Float speed={1.1} rotationIntensity={0.15} floatIntensity={0.55} floatingRange={[-0.08, 0.08]}>
      <group ref={root}>
        <group ref={spin}>
          <group ref={glass}>
            {/* inner wall: gives the glass a sense of volume */}
            <mesh geometry={geo} renderOrder={1}>
              <meshPhysicalMaterial
                ref={backMat}
                side={THREE.BackSide}
                transparent
                depthWrite={false}
                color="#b9abea"
                roughness={0.08}
                metalness={0}
                envMapIntensity={1.4}
              />
            </mesh>
            {/* outer wall: bright rim reflections with a faint thin-film sheen */}
            <mesh geometry={geo} renderOrder={2}>
              <meshPhysicalMaterial
                ref={frontMat}
                transparent
                depthWrite={false}
                color="#e6e0ff"
                roughness={0.04}
                metalness={0}
                clearcoat={1}
                clearcoatRoughness={0.03}
                envMapIntensity={2.4}
                iridescence={0.45}
                iridescenceIOR={1.3}
              />
            </mesh>
          </group>
          <mesh ref={core} geometry={geo}>
            <meshStandardMaterial color="#d9b46a" emissive="#e8b657" emissiveIntensity={1.1} roughness={0.35} metalness={0.4} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

/* ───────────── starfield ───────────── */
function StarLayer({ count, size, r0, r1, baseOpacity, speed }) {
  const ref = useRef();
  const map = useMemo(circleTexture, []);
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const ivory = new THREE.Color('#fff6e4');
    const gold = new THREE.Color('#f0d49a');
    const lav = new THREE.Color('#c4b6ff');
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = r0 + Math.random() * (r1 - r0);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      const roll = Math.random();
      tmp.copy(roll < 0.7 ? ivory : roll < 0.88 ? gold : lav).multiplyScalar(0.55 + Math.random() * 0.45);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    return { positions: pos, colors: col };
  }, [count, r0, r1]);

  useFrame((state) => {
    if (!ref.current) return;
    const tw = 0.88 + Math.sin(state.clock.elapsedTime * speed) * 0.12;
    ref.current.material.opacity = sceneState.starsAlpha * baseOpacity * tw;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        sizeAttenuation
        map={map}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* slow scroll-linked drift + gentle camera parallax */
function Rig({ mobile }) {
  const group = useRef();
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = sceneState.expand >= 0.999 ? window.scrollY / max : 0;

    group.current.rotation.y = damp(group.current.rotation.y, p * 1.4 + t * 0.004, 2.5, dt);
    group.current.rotation.x = damp(group.current.rotation.x, p * 0.32, 2.5, dt);

    const cam = state.camera;
    cam.position.x = damp(cam.position.x, state.pointer.x * 0.35 + Math.sin(t * 0.15) * 0.14, 2, dt);
    cam.position.y = damp(cam.position.y, state.pointer.y * 0.2 + Math.cos(t * 0.12) * 0.08, 2, dt);
    cam.lookAt(0, 0, 0);
  });

  return (
    <group ref={group}>
      <StarLayer count={mobile ? 700 : 1600} size={0.16} r0={22} r1={60} baseOpacity={0.9} speed={0.9} />
      <StarLayer count={mobile ? 90 : 220} size={0.34} r0={14} r1={40} baseOpacity={1} speed={1.7} />
    </group>
  );
}

export default function Scene({ mobile, onFail }) {
  const [dpr, setDpr] = useState(mobile ? 1.5 : Math.min(window.devicePixelRatio || 1, 2));

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 40, position: [0, 0, 8.5], near: 0.1, far: 200 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onFail?.();
        });
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)}>
        <ambientLight intensity={0.25} />
        <pointLight position={[3, 3, 4]} intensity={40} color="#f3dfb2" />
        <pointLight position={[-4, -2, 3]} intensity={26} color="#b9abea" />
        <pointLight position={[0, 2, -4]} intensity={20} color="#ffffff" />

        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2.2} position={[0, 6, 1]} scale={[8, 1.5, 1]} color="#ffffff" />
          <Lightformer form="rect" intensity={5} position={[-5, 0.5, 2]} scale={[0.8, 7, 1]} color="#b9a6ff" />
          <Lightformer form="rect" intensity={6} position={[5, 0.5, 2]} scale={[0.8, 7, 1]} color="#f3dfb2" />
          <Lightformer form="rect" intensity={1.5} position={[0, -5, 2]} scale={[7, 1, 1]} color="#fff2d6" />
        </Environment>

        <Rig mobile={mobile} />
        <Sparkles
          count={mobile ? 45 : 90}
          scale={[12, 7, 6]}
          size={mobile ? 3 : 2.4}
          speed={0.2}
          opacity={0.55}
          noise={0.4}
          color="#e8cf9c"
        />
        <Heart mobile={mobile} />
      </PerformanceMonitor>
    </Canvas>
  );
}
