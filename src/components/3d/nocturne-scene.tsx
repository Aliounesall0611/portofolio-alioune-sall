'use client';

import * as React from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { useTheme } from 'next-themes';
import gsap from 'gsap';

function CameraRig() {
  const { camera } = useThree();
  const scrollProgress = React.useRef(0);

  React.useEffect(() => {
    const handleScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;

      gsap.to(scrollProgress, {
        current: progress,
        duration: 0.8,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useFrame((state) => {
    const p = scrollProgress.current;
    const targetX = Math.sin(p * Math.PI * 2) * 1.4 + state.pointer.x * 0.35;
    const targetY = -p * 2.5 + state.pointer.y * 0.25;
    const targetZ = 6 - p * 8.5;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.06);
    camera.lookAt(0, -p * 2.2, -3);
  });

  return null;
}

function ArchitecturalNodes({ isDark }: { isDark: boolean }) {
  const coreRef = React.useRef<THREE.Mesh>(null);
  const wireframeRef = React.useRef<THREE.Mesh>(null);

  const primaryColor = isDark ? '#10B981' : '#059669';
  const monolithColor = isDark ? '#141418' : '#F1F5F9';
  const edgeColor = isDark ? '#27272A' : '#CBD5E1';

  useFrame((_, delta) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.18;
      coreRef.current.rotation.x += delta * 0.08;
    }
    if (wireframeRef.current) {
      wireframeRef.current.rotation.y -= delta * 0.12;
    }
  });

  const monoliths: Array<{ pos: [number, number, number]; scale: [number, number, number] }> = [
    { pos: [3.2, 0.2, 0.2], scale: [0.85, 3.0, 0.85] },
    { pos: [-3.4, -1.4, -2.2], scale: [1.0, 3.8, 1.0] },
    { pos: [3.3, -2.5, -4.6], scale: [0.95, 3.6, 0.95] },
    { pos: [-2.8, -3.6, -6.6], scale: [1.1, 4.0, 1.1] },
  ];

  return (
    <group>
      {/* Noyau géométrique central décalé à droite pour laisser le texte respirer */}
      <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.5}>
        <group position={[2.6, 0.2, 0.4]}>
          <mesh ref={coreRef}>
            <icosahedronGeometry args={[1.0, 1]} />
            <meshStandardMaterial
              color={monolithColor}
              roughness={0.3}
              metalness={isDark ? 0.8 : 0.2}
            />
          </mesh>
          <mesh ref={wireframeRef} scale={1.18}>
            <icosahedronGeometry args={[1.0, 1]} />
            <meshBasicMaterial color={primaryColor} wireframe transparent opacity={isDark ? 0.5 : 0.65} />
          </mesh>
        </group>
      </Float>

      {/* Monolithes architecturaux jalonnant le défilement */}
      {monoliths.map((item, idx) => (
        <group key={idx} position={item.pos}>
          <mesh>
            <boxGeometry args={item.scale} />
            <meshStandardMaterial
              color={monolithColor}
              roughness={0.4}
              metalness={isDark ? 0.75 : 0.15}
              transparent
              opacity={isDark ? 0.95 : 0.75}
            />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(...item.scale)]} />
            <lineBasicMaterial
              color={idx === 0 ? primaryColor : edgeColor}
              transparent
              opacity={isDark ? 0.55 : 0.8}
            />
          </lineSegments>
        </group>
      ))}

      {/* Particules subtiles */}
      <Sparkles
        count={45}
        scale={[10, 10, 14]}
        size={1.6}
        speed={0.25}
        opacity={isDark ? 0.55 : 0.45}
        color={primaryColor}
      />
    </group>
  );
}


export default function NocturneScene() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== 'light';
  const bgColor = isDark ? '#09090B' : '#F8FAFC';

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: new Array(0, 0, 6) as [number, number, number], fov: 45 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 4, 15]} />
        <ambientLight intensity={isDark ? 0.6 : 1.1} />
        <directionalLight position={[5, 5, 5]} intensity={1.4} color="#10B981" />
        <pointLight position={[-4, -2, 2]} intensity={0.8} color={isDark ? '#34D399' : '#059669'} />

        <CameraRig />
        <ArchitecturalNodes isDark={isDark} />
      </Canvas>
    </div>
  );
}
