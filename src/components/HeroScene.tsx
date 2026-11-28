import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, PointMaterial, Points } from '@react-three/drei';
import * as THREE from 'three';

// Shared, mutation-only pointer state (no React re-renders).
const pointer = { x: 0, y: 0 };

function Field({ count, color, radius, size, speed }: { count: number; color: string; radius: [number, number]; size: number; speed: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = radius[0] + Math.random() * (radius[1] - radius[0]);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      p[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.6;
      p[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      p[i * 3 + 2] = r * Math.cos(phi);
    }
    return p;
  }, [count, radius]);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    g.rotation.y += dt * speed;
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, pointer.y * 0.3, 0.04);
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -pointer.x * 0.15, 0.04);
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial transparent color={color} size={size} sizeAttenuation depthWrite={false} opacity={0.85} />
    </Points>
  );
}

function Shape({ position, color, geo }: { position: [number, number, number]; color: string; geo: 'ico' | 'torus' | 'oct' }) {
  return (
    <Float speed={1.6} rotationIntensity={1.2} floatIntensity={1.4}>
      <mesh position={position}>
        {geo === 'ico' && <icosahedronGeometry args={[0.55, 0]} />}
        {geo === 'torus' && <torusGeometry args={[0.42, 0.14, 12, 32]} />}
        {geo === 'oct' && <octahedronGeometry args={[0.45, 0]} />}
        <meshBasicMaterial color={color} wireframe transparent opacity={0.45} />
      </mesh>
    </Float>
  );
}

/** Camera drifts toward the pointer for a parallax feel. */
function Rig({ enabled }: { enabled: boolean }) {
  useFrame((state) => {
    if (!enabled) return;
    const c = state.camera;
    c.position.x = THREE.MathUtils.lerp(c.position.x, pointer.x * 0.8, 0.05);
    c.position.y = THREE.MathUtils.lerp(c.position.y, pointer.y * 0.5, 0.05);
    c.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ active, lite }: { active: boolean; lite: boolean }) {
  useEffect(() => {
    if (lite) return;
    const move = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, [lite]);

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={lite ? 1 : [1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 60 }}
      gl={{ antialias: !lite, alpha: true, powerPreference: 'high-performance' }}
    >
      <Field count={lite ? 350 : 1400} color="#2f9e5f" radius={[2.2, 5]} size={lite ? 0.04 : 0.03} speed={0.035} />
      <Field count={lite ? 200 : 800} color="#14b8a6" radius={[1.5, 4.2]} size={lite ? 0.035 : 0.025} speed={-0.025} />
      {!lite && (
        <>
          <Shape position={[3.6, 1.5, -1]} color="#14b8a6" geo="ico" />
          <Shape position={[4.6, -0.6, -1.5]} color="#2f9e5f" geo="torus" />
          <Shape position={[2.6, -2.1, 0]} color="#84cc16" geo="oct" />
        </>
      )}
      <Rig enabled={!lite} />
    </Canvas>
  );
}
