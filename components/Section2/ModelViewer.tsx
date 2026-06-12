'use client';

import { useMemo, useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '@/store/appStore';
import { getMaterialPath } from '@/lib/materials';

// Module-level state shared between AutoFitModel and CaptureRegistrar
let _orbitCtrl: any = null;
let _fitCenter: THREE.Vector3 | null = null;
let _fitDist = 0;

// Registers a capture function into the store so PosterModal can grab the current frame
function CaptureRegistrar() {
  const { gl, scene, camera } = useThree();
  const setCaptureChair = useAppStore(s => s.setCaptureChair);
  useEffect(() => {
    setCaptureChair(() => {
      if (_orbitCtrl) _orbitCtrl.enabled = false;

      const canvasW = gl.domElement.width;
      const canvasH = gl.domElement.height;

      // Fresh camera with correct aspect — fully controlled, no OrbitControls interference
      const capCam = new THREE.PerspectiveCamera(45, canvasW / canvasH, 0.01, 1000);
      capCam.up.set(0, 1, 0);
      if (_fitCenter && _fitDist > 0) {
        const d = _fitDist;
        capCam.position.set(
          _fitCenter.x + d * 0.707,
          _fitCenter.y + d * 0.3,
          _fitCenter.z + d * 0.707,
        );
        capCam.lookAt(_fitCenter);
        capCam.updateProjectionMatrix();
        capCam.updateMatrixWorld();
      }

      gl.clear();
      gl.render(scene, capCam);
      const dataUrl = gl.domElement.toDataURL('image/png');
      if (_orbitCtrl) _orbitCtrl.enabled = true;
      return dataUrl;
    });
    return () => setCaptureChair(null);
  }, [gl, scene, camera]);
  return null;
}

const MODEL_IDS = [1, 2, 3, 4, 5, 6, 7];

// Preload all models so they're ready when Section 2 appears
MODEL_IDS.forEach(id => useGLTF.preload(`/models/chair${id}.glb`));

function AutoFitModel({ id, textureUrl, materialId, onReady }: { id: number; textureUrl: string | null; materialId: string | null; onReady: () => void }) {
  const { scene } = useGLTF(`/models/chair${id}.glb`);
  const { camera } = useThree();
  const ctrlRef = useRef<any>(null);
  const groupRef = useRef<THREE.Group>(null);
  const fitted = useRef(false);
  const readyCalled = useRef(false);
  const meshesRef = useRef<THREE.Mesh[]>([]);

  const baseMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e8e4de', roughness: 0.65, metalness: 0.05 }),
    []
  );

  const cloned = useMemo(() => {
    const c = scene.clone(true);
    meshesRef.current = [];
    c.traverse(n => {
      const m = n as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.material = baseMat;
        meshesRef.current.push(m);
      }
    });
    return c;
  }, [scene]);

  // Apply PBR material when materialId changes
  useEffect(() => {
    if (!materialId) {
      meshesRef.current.forEach(m => {
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.map = null;
        mat.roughnessMap = null;
        mat.normalMap = null;
        mat.color.set('#e8e4de');
        mat.needsUpdate = true;
      });
      return;
    }

    const loader = new THREE.TextureLoader();
    const colorUrl = getMaterialPath(materialId, 'Color');
    const roughnessUrl = getMaterialPath(materialId, 'Roughness');
    const normalUrl = getMaterialPath(materialId, 'NormalGL');

    let colorTex: THREE.Texture | null = null;
    let roughnessTex: THREE.Texture | null = null;
    let normalTex: THREE.Texture | null = null;
    let loaded = 0;

    function applyWhenReady() {
      loaded++;
      if (loaded < 3) return;
      meshesRef.current.forEach(m => {
        const mat = m.material as THREE.MeshStandardMaterial;
        [colorTex, roughnessTex, normalTex].forEach(t => {
          if (!t) return;
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.repeat.set(2, 2);
          t.needsUpdate = true;
        });
        mat.map = colorTex;
        mat.roughnessMap = roughnessTex;
        mat.normalMap = normalTex;
        mat.color.set('#ffffff');
        mat.needsUpdate = true;
      });
    }

    loader.load(colorUrl, (t) => { colorTex = t; applyWhenReady(); });
    loader.load(roughnessUrl, (t) => { roughnessTex = t; applyWhenReady(); });
    loader.load(normalUrl, (t) => { normalTex = t; applyWhenReady(); });
  }, [materialId]);

  // Legacy single-texture fallback (when textureUrl set without materialId)
  useEffect(() => {
    if (!textureUrl || materialId) return;
    const loader = new THREE.TextureLoader();
    loader.load(textureUrl, (tex) => {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.needsUpdate = true;
      meshesRef.current.forEach(m => {
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.map = tex;
        mat.color.set('#ffffff');
        mat.needsUpdate = true;
      });
    });
  }, [textureUrl, materialId]);

  useFrame(() => {
    if (fitted.current || !groupRef.current) return;
    const box = new THREE.Box3().setFromObject(groupRef.current);
    if (box.isEmpty()) return;
    fitted.current = true;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const fovRad = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
    const dist = (maxDim / 2) / Math.tan(fovRad / 2) * 1.55;

    camera.position.set(
      center.x + dist * 0.707,
      center.y + dist * 0.22,
      center.z + dist * 0.707
    );
    camera.lookAt(center);
    camera.updateProjectionMatrix();

    if (ctrlRef.current) {
      ctrlRef.current.target.copy(center);
      ctrlRef.current.update();
    }
    // Expose fitted state for CaptureRegistrar
    _orbitCtrl = ctrlRef.current;
    _fitCenter = center.clone();
    _fitDist = dist;

    if (!readyCalled.current) {
      readyCalled.current = true;
      onReady();
    }
  });

  return (
    <>
      <group ref={groupRef}><primitive object={cloned} /></group>
      <OrbitControls ref={ctrlRef}
        enablePan={false} enableZoom={false} enableDamping dampingFactor={0.08}
        autoRotate autoRotateSpeed={1.0}
      />
    </>
  );
}

function ViewerScene({ id, textureUrl, materialId, onReady }: { id: number; textureUrl: string | null; materialId: string | null; onReady: () => void }) {
  return (
    <>
      <ambientLight intensity={0.4} color="#c8b090" />
      <directionalLight position={[-3, 6, 4]} intensity={3.0} color="#fff5e0" castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[5, 3, 2]} intensity={0.9} color="#d0e8ff" />
      <directionalLight position={[1, 4, -6]} intensity={1.8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial opacity={0.18} />
      </mesh>
      <Suspense fallback={null}>
        <AutoFitModel key={id} id={id} textureUrl={textureUrl} materialId={materialId} onReady={onReady} />
      </Suspense>
    </>
  );
}

export default function ModelViewer({ selectedIndex }: { selectedIndex: number | null }) {
  const textureUrl = useAppStore(s => s.textureUrl);
  const materialId = useAppStore(s => s.materialId);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [opacity, setOpacity] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const targetId = selectedIndex !== null ? MODEL_IDS[selectedIndex] : null;
    if (targetId === activeId) return;

    if (targetId === null) {
      setOpacity(0);
      const t = setTimeout(() => setActiveId(null), 300);
      return () => clearTimeout(t);
    }

    setOpacity(0);
    setLoading(true);
    const t = setTimeout(() => setActiveId(targetId), 250);
    return () => clearTimeout(t);
  }, [selectedIndex]);

  function handleReady() {
    setLoading(false);
    setOpacity(1);
  }

  if (activeId === null && selectedIndex === null) {
    return (
      <div style={{
        width: '100%', height: '100%',
        border: '1px solid rgba(255,251,245,0.06)',
        borderRadius: 4,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{
          color: 'rgba(255,251,245,0.15)',
          fontFamily: '"Playfair Display", Georgia, serif',
          fontStyle: 'italic', fontSize: 13,
        }}>Select a form to explore</span>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div style={{
        position: 'absolute', inset: 0,
        opacity, transition: 'opacity 0.35s ease',
        borderRadius: 4, overflow: 'hidden',
      }}>
        {activeId !== null && (
          <Canvas
            shadows
            frameloop="always"
            camera={{ fov: 45, position: [0, 2, 6] }}
            style={{ width: '100%', height: '100%' }}
            gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
          >
            <ViewerScene id={activeId} textureUrl={textureUrl} materialId={materialId} onReady={handleReady} />
            <CaptureRegistrar />
          </Canvas>
        )}
      </div>

      {loading && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'none',
        }}>
          <div style={{
            width: 26, height: 26,
            border: '1.5px solid rgba(255,251,245,0.12)',
            borderTopColor: 'rgba(255,251,245,0.65)',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </div>
  );
}
