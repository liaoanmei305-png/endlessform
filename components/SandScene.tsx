'use client';

import { useRef, useState, useEffect, Suspense, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

// ─── Chair data ───────────────────────────────────────────────────────────────
const CHAIR_DATA = [
  { id: 1, title: 'Form I',   year: '2019', desc: 'A study in negative space — the absence of material becomes the presence of form.' },
  { id: 2, title: 'Form II',  year: '2020', desc: 'Borrowed from the language of industrial scaffolding, reinterpreted as repose.' },
  { id: 3, title: 'Form III', year: '2020', desc: 'The spine remembers what the mind forgets. Designed to hold both.' },
  { id: 4, title: 'Form IV',  year: '2021', desc: 'An homage to the moment between standing and sitting — a perpetual threshold.' },
  { id: 5, title: 'Form V',   year: '2021', desc: 'Drawn from a single gesture, as if someone swept their hand through wet clay.' },
  { id: 6, title: 'Form VI',  year: '2022', desc: 'The weight of emptiness. A chair that asks more than it offers.' },
  { id: 7, title: 'Form VII', year: '2023', desc: 'Silence made structural. The room rearranges itself around it.' },
];

const BASE_XZ: [number, number][] = [
  [-7,  0],  // 0 Form I
  [-8,  9],  // 1 Form II
  [ 7,  7],  // 2 Form III
  [ 5,  1],  // 3 Form IV — dune top (terrainY≈2.02), further from Form III
  [ 3, -7],  // 4 Form V
  [-4, -6],  // 5 Form VI
  [ 0,  1],  // 6 Form VII
];
const BURY = [-0.18, -0.14, -0.85, -0.62, -0.55, -0.10, -0.52];
// Extra Y-rotation offset per chair (radians), added on top of seeded random
const ROT_Y_EXTRA = [0, 0, 0, Math.PI / 4, 0, 0, 0];

function terrainY(x: number, z: number): number {
  return (
    Math.sin(x * 0.28 + 0.5) * 0.90 +
    Math.sin(z * 0.38 + 1.2) * 0.65 +
    Math.sin((x + z) * 0.18) * 1.20 +
    Math.sin(x * 0.12 - z * 0.09) * 0.55
  ) - 0.8;
}

function seeded(n: number) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// ─── Procedural env ───────────────────────────────────────────────────────────
function EnvSetup() {
  const { gl, scene } = useThree();
  useEffect(() => {
    try {
      const pmrem = new THREE.PMREMGenerator(gl);
      const w = 64, h = 32;
      const data = new Uint8Array(w * h * 4);
      for (let row = 0; row < h; row++) {
        const t = row / h;
        const r = Math.round(210 - t * 40);
        const g = Math.round(190 - t * 40);
        const b = Math.round(150 - t * 25);
        for (let col = 0; col < w; col++) {
          const i = (row * w + col) * 4;
          data[i] = r; data[i+1] = g; data[i+2] = b; data[i+3] = 255;
        }
      }
      const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.needsUpdate = true;
      scene.environment = pmrem.fromEquirectangular(tex).texture;
    } catch (_) {}
  }, [gl, scene]);
  return null;
}

// ─── Sand terrain ─────────────────────────────────────────────────────────────
function SandTerrain() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(80, 80, 200, 200);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, terrainY(pos.getX(i), pos.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial color="#c4a26b" roughness={0.97} metalness={0} />
    </mesh>
  );
}

// ─── Wind particles ───────────────────────────────────────────────────────────
const P_COUNT = 6000;
function WindParticles() {
  const ref = useRef<THREE.Points>(null);
  const t = useRef(0);
  const { geo, base, phases, speeds } = useMemo(() => {
    const base = new Float32Array(P_COUNT * 3);
    const phases = new Float32Array(P_COUNT);
    const speeds = new Float32Array(P_COUNT);
    for (let i = 0; i < P_COUNT; i++) {
      base[i*3]   = (seeded(i*3)     - 0.5) * 36;
      base[i*3+1] = seeded(i*3+1) * 5.5 + 0.1;
      base[i*3+2] = (seeded(i*3+2) - 0.5) * 36;
      phases[i]   = seeded(i*7)  * Math.PI * 2;
      speeds[i]   = 0.9 + seeded(i*11) * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3));
    return { geo, base, phases, speeds };
  }, []);
  useFrame((_, dt) => {
    if (!ref.current) return;
    t.current += dt;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < P_COUNT; i++) {
      let x = pos.getX(i) + dt * speeds[i];
      if (x > 18) x -= 36;
      pos.setXY(i, x, base[i*3+1] + Math.sin(t.current * 0.5 + phases[i]) * 0.08);
    }
    pos.needsUpdate = true;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.045} color="#e8d5aa" transparent opacity={0.55} depthWrite={false} sizeAttenuation />
    </points>
  );
}

// ─── World chair (overview scene) ────────────────────────────────────────────
function Chair({ index, onClick }: { index: number; onClick: () => void }) {
  const { scene } = useGLTF(`/models/chair${CHAIR_DATA[index].id}.glb`);
  const [bx, bz] = BASE_XZ[index];
  const baseY = terrainY(bx, bz) + BURY[index];
  const rY = seeded(index*3) * Math.PI * 2 + ROT_Y_EXTRA[index];
  const rX = (seeded(index*3+1) - 0.5) * (Math.PI / 20);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    const neutralMat = index === 3
      ? new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.55, metalness: 0.3 })
      : null;
    c.traverse(n => {
      const m = n as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
        if (neutralMat) m.material = neutralMat;
      }
    });
    return c;
  }, [scene, index]);
  return (
    <primitive object={cloned} position={[bx, baseY, bz]} rotation={[rX, rY, 0]}
      onClick={(e: any) => { e.stopPropagation(); onClick(); }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    />
  );
}

// ─── Overview camera ─────────────────────────────────────────────────────────
function OverviewCamera() {
  return (
    <OrbitControls
      enablePan={false} enableZoom={false} enableDamping dampingFactor={0.07}
      minPolarAngle={Math.PI / 10} maxPolarAngle={Math.PI / 2.2}
      minDistance={5} maxDistance={26}
    />
  );
}

// ─── Overview scene ───────────────────────────────────────────────────────────
function OverviewScene({ onSelect }: { onSelect: (i: number) => void }) {
  return (
    <>
      <color attach="background" args={['#b89a5e']} />
      <fog attach="fog" args={['#c8ab7a', 18, 55]} />
      <EnvSetup />
      <ambientLight intensity={0.65} />
      <directionalLight position={[12, 18, 8]} intensity={2.5} castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={70} shadow-camera-left={-25} shadow-camera-right={25}
        shadow-camera-top={25} shadow-camera-bottom={-25}
      />
      <directionalLight position={[-8, 10, -6]} intensity={0.4} color="#c8d8f0" />
      <hemisphereLight args={['#d4b080', '#8a6a30', 0.5]} />
      <SandTerrain />
      <WindParticles />
      {CHAIR_DATA.map((_, i) => (
        <Suspense fallback={null} key={i}>
          <Chair index={i} onClick={() => onSelect(i)} />
        </Suspense>
      ))}
      <OverviewCamera />
    </>
  );
}

// ─── Detail view: auto-fit camera + orbit controls ───────────────────────────
function DetailChair({ id, ctrlRef }: { id: number; ctrlRef: React.RefObject<any> }) {
  const { scene: gltfScene } = useGLTF(`/models/chair${id}.glb`);
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const fitted = useRef(false);

  const cloned = useMemo(() => {
    const c = gltfScene.clone(true);
    if (id === 4) {
      const mat = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.55, metalness: 0.3 });
      c.traverse(n => { const m = n as THREE.Mesh; if (m.isMesh) m.material = mat; });
    }
    return c;
  }, [gltfScene, id]);

  useFrame(() => {
    if (fitted.current || !groupRef.current) return;
    const box = new THREE.Box3().setFromObject(groupRef.current);
    if (box.isEmpty()) return;
    fitted.current = true;

    const center = new THREE.Vector3();
    const size   = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const maxDim = Math.max(size.x, size.y, size.z);
    const fovRad = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
    const dist = (maxDim / 2) / Math.tan(fovRad / 2) * 1.55;

    camera.position.set(center.x + dist * 0.5, center.y + dist * 0.4, center.z + dist * 0.85);
    camera.lookAt(center);
    camera.updateProjectionMatrix();

    if (ctrlRef.current) {
      ctrlRef.current.target.copy(center);
      ctrlRef.current.update();
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={cloned} />
    </group>
  );
}

// ─── Sandy gradient + grain background (fullscreen quad) ─────────────────────
const BG_VERT = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;
const BG_FRAG = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;

  float rand(vec2 co) {
    return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = rand(i);
    float b = rand(i + vec2(1.0, 0.0));
    float c = rand(i + vec2(0.0, 1.0));
    float d = rand(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  void main() {
    vec3 top = vec3(0.80, 0.67, 0.46);
    vec3 bot = vec3(0.55, 0.43, 0.26);
    vec3 col = mix(bot, top, pow(vUv.y, 0.75));

    float g1 = noise(vUv * 420.0 + uTime * 0.3)  * 0.055;
    float g2 = noise(vUv * 160.0 - uTime * 0.15) * 0.030;
    float g3 = noise(vUv * 60.0  + uTime * 0.08) * 0.018;
    col += (g1 + g2 + g3) - 0.05;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function SandBackground() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.getElapsedTime();
  });
  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={matRef}
        vertexShader={BG_VERT}
        fragmentShader={BG_FRAG}
        uniforms={{ uTime: { value: 0 } }}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

function DetailScene({ chairId }: { chairId: number }) {
  const ctrlRef = useRef<any>(null);

  return (
    <>
      <color attach="background" args={['#c8a96e']} />
      <SandBackground />
      <directionalLight position={[-3, 6, 4]} intensity={3.5} color="#fff5e0" castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[5, 3, 2]} intensity={1.0} color="#d0e8ff" />
      <directionalLight position={[1, 4, -6]} intensity={2.0} color="#ffffff" />
      <ambientLight intensity={0.25} color="#c8b090" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <shadowMaterial opacity={0.25} />
      </mesh>
      <Suspense fallback={null}>
        <DetailChair id={chairId} ctrlRef={ctrlRef} />
      </Suspense>
      <OrbitControls ref={ctrlRef}
        enablePan={false} enableZoom enableDamping dampingFactor={0.08}
        autoRotate autoRotateSpeed={1.2}
        minDistance={0.5} maxDistance={30}
      />
    </>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function SandScene({ scrollProgress = 0, section = 0 }: { scrollProgress?: number; section?: number }) {
  const [sel, setSel] = useState<number | null>(null);
  const info = sel !== null ? CHAIR_DATA[sel] : null;

  const TRANS = 'top 0.8s cubic-bezier(0.22,1,0.36,1), right 0.8s cubic-bezier(0.22,1,0.36,1), bottom 0.8s cubic-bezier(0.22,1,0.36,1), left 0.8s cubic-bezier(0.22,1,0.36,1), opacity 0.4s';

  // section 0 = S1 bottom-left, section 1 = S2 top-right, section 2 = S3 top-left
  const quoteStyle: React.CSSProperties =
    section === 2 ? {
      position: 'fixed', bottom: 'auto', right: 'auto', top: 28, left: 32,
      maxWidth: 680, textAlign: 'left',
      zIndex: 30, color: '#fffbf5',
      pointerEvents: 'none', userSelect: 'none',
      opacity: sel !== null ? 0 : 0,  // hidden on S3 (Section3 owns this space)
      transition: TRANS,
    } : section === 1 ? {
      position: 'fixed', bottom: 'auto', left: 'auto', top: 28, right: 32,
      textAlign: 'right',
      zIndex: 30, color: '#fffbf5',
      pointerEvents: 'none', userSelect: 'none',
      opacity: sel !== null ? 0 : 1,
      transition: TRANS,
    } : {
      position: 'fixed', bottom: 36, left: 36, top: 'auto', right: 'auto',
      maxWidth: 680, textAlign: 'left',
      zIndex: 30, color: '#fffbf5',
      pointerEvents: 'none', userSelect: 'none',
      opacity: sel !== null ? 0 : 1,
      transition: TRANS,
    };

  const quoteText = section >= 1
    ? { line1: 'Reason belongs to the past;', line2: 'emotion belongs to the future.' }
    : { line1: 'Time reveals all things.', line2: 'When time itself fades away,', line3: 'what remains?' };

  return (
    <>
      {/* Overview canvas */}
      <Canvas shadows frameloop="always"
        camera={{ position: [0, 7, 13], fov: 45 }}
        style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh' }}
        onPointerMissed={() => { if (sel === null) return; }}
      >
        <OverviewScene onSelect={setSel} />
      </Canvas>

      {/* Detail overlay */}
      {sel !== null && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 10,
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          background: 'rgba(180,150,90,0.18)',
        }}>
          <Canvas
            camera={{ fov: 45 }}
            style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: '55vw', height: '70vh', borderRadius: 2 }}
            gl={{ alpha: true }}
          >
            <Suspense fallback={null}>
              <DetailScene chairId={CHAIR_DATA[sel].id} />
            </Suspense>
          </Canvas>
        </div>
      )}

      {/* Top-left wordmark */}
      <div style={{
        position: 'fixed', top: 28, left: 32, zIndex: 30,
        color: '#fffbf5', fontSize: 13, letterSpacing: '4px',
        fontFamily: 'Helvetica, Arial, sans-serif', fontWeight: 300,
        pointerEvents: 'none', userSelect: 'none',
      }}>EndlessForm</div>

      {/* Quote */}
      <div style={quoteStyle}>
        <p style={{
          margin: 0,
          fontFamily: '"Playfair Display", "Georgia", "Times New Roman", serif',
          fontSize: 45, lineHeight: 1.45,
          letterSpacing: '0.02em', fontStyle: 'italic', fontWeight: 400, opacity: 0.90,
          whiteSpace: section >= 1 ? 'nowrap' : 'normal',
        }}>
          {section >= 1 ? (
            <>{quoteText.line1}<br />{quoteText.line2}</>
          ) : (
            <>{quoteText.line1}<br />{quoteText.line2}<br />{quoteText.line3}</>
          )}
        </p>
      </div>

      {/* Chair info panel */}
      <div style={{
        position: 'fixed',
        bottom: sel !== null ? 44 : -260,
        left: '50%', transform: 'translateX(-50%)',
        zIndex: 30, color: '#fffbf5', width: 480, textAlign: 'center',
        transition: 'bottom 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: info ? 'auto' : 'none',
      }}>
        <p style={{
          margin: '0 0 5px', fontFamily: 'Helvetica, Arial, sans-serif',
          fontSize: 11, letterSpacing: '3px', fontWeight: 300,
          opacity: 0.55, textTransform: 'uppercase',
        }}>{info?.year ?? ''}</p>
        <h2 style={{
          margin: '0 0 14px',
          fontFamily: '"Playfair Display", Georgia, serif',
          fontSize: 30, fontWeight: 400, letterSpacing: '0.06em', lineHeight: 1.1,
        }}>{info?.title ?? ''}</h2>
        <div style={{ width: 28, height: 1, background: 'rgba(255,251,245,0.4)', margin: '0 auto 14px' }} />
        <p style={{
          margin: '0 0 22px',
          fontFamily: '"Playfair Display", Georgia, serif',
          fontSize: 14, lineHeight: 1.8, fontStyle: 'italic', opacity: 0.82,
        }}>{info?.desc ?? ''}</p>
        <button onClick={() => setSel(null)}
          style={{
            background: 'none', border: '1px solid rgba(255,251,245,0.35)',
            color: '#fffbf5', fontSize: 10, letterSpacing: '3.5px',
            padding: '8px 20px', cursor: 'pointer',
            fontFamily: 'Helvetica, Arial, sans-serif', fontWeight: 300,
            textTransform: 'uppercase', transition: 'border-color 0.2s',
          }}
          onMouseOver={(e) => (e.currentTarget.style.borderColor = 'rgba(255,251,245,0.9)')}
          onMouseOut={(e)  => (e.currentTarget.style.borderColor = 'rgba(255,251,245,0.35)')}
        >Close</button>
      </div>
    </>
  );
}
