'use client';

import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const WHITE_MAT = new THREE.MeshStandardMaterial({ color: '#e8e4de', roughness: 0.7, metalness: 0.05 });

function StaticModel({ id }: { id: number }) {
  const { scene } = useGLTF(`/models/chair${id}.glb`);
  const { invalidate } = useThree();
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse(n => { const m = n as THREE.Mesh; if (m.isMesh) m.material = WHITE_MAT; });
    return c;
  }, [scene]);

  const groupRef = useRef<THREE.Group>(null);
  const fitted = useRef(false);

  useFrame(({ camera }) => {
    // Keep trying until geometry is available
    if (fitted.current || !groupRef.current) return;
    const box = new THREE.Box3().setFromObject(groupRef.current);
    if (box.isEmpty()) { invalidate(); return; }
    fitted.current = true;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const fovRad = 45 * (Math.PI / 180);
    const dist = (maxDim / 2) / Math.tan(fovRad / 2) * 1.25;

    camera.position.set(
      center.x + dist * 0.707,
      center.y + dist * 0.22,
      center.z + dist * 0.707
    );
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    invalidate(); // render the fitted frame
  });

  return <group ref={groupRef}><primitive object={cloned} /></group>;
}

interface Props {
  id: number;
  name: string;
  selected: boolean;
  onClick: () => void;
}

export default function ModelThumbnail({ id, name, selected, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      style={{
        flexShrink: 0, cursor: 'pointer',
        display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 10,
        transform: selected ? 'scale(1.08) translateX(8px)' : 'scale(1) translateX(0)',
        transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1)',
        transformOrigin: 'left center',
      }}
    >
      <div style={{
        width: 90, height: 90, flexShrink: 0, borderRadius: 3,
        border: selected
          ? '1.5px solid rgba(255,251,245,0.80)'
          : '1px solid rgba(255,251,245,0.15)',
        overflow: 'hidden',
        transition: 'border-color 0.2s',
        background: 'rgba(255,251,245,0.04)',
      }}>
        <Canvas
          frameloop="demand"
          dpr={[1, 1.5]}
          camera={{ fov: 45 }}
          style={{ width: '100%', height: '100%' }}
          gl={{ alpha: true, antialias: false }}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[3, 5, 3]} intensity={2.2} />
          <directionalLight position={[-2, 2, -2]} intensity={0.4} color="#d0e8ff" />
          <StaticModel id={id} />
        </Canvas>
      </div>
      <span style={{
        color: selected ? 'rgba(255,251,245,0.88)' : 'rgba(255,251,245,0.38)',
        fontSize: 9, letterSpacing: '2.5px',
        fontFamily: 'Helvetica, Arial, sans-serif', fontWeight: 300,
        textTransform: 'uppercase', transition: 'color 0.2s',
        whiteSpace: 'nowrap',
      }}>{name}</span>
    </div>
  );
}
