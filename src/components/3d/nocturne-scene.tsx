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
        duration: 0.85,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useFrame((state) => {
    const p = scrollProgress.current;

    // Effet Genjutsu : au scroll, la caméra se recentre sur l'œil d'Itachi (x=2.4) puis plonge à travers lui !
    const diveFactor = Math.min(p * 2.5, 1);
    const targetX = THREE.MathUtils.lerp(0, 2.4, diveFactor) + state.pointer.x * 0.25;
    const targetY = THREE.MathUtils.lerp(0, 0.15, diveFactor) - p * 0.4 + state.pointer.y * 0.2;
    const targetZ = 6.2 - p * 14.5; // Plongée profonde de Z = +6.2 jusqu'à Z = -8.3

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.06);
    camera.lookAt(THREE.MathUtils.lerp(0.5, 2.4, diveFactor), 0.1 - p * 0.4, targetZ - 6);
  });

  return null;
}

/* 1. MANGEKYŌ SHARINGAN D'ITACHI (Premier plan — Hero) */
function ItachiMangekyo({ isDark }: { isDark: boolean }) {
  const containerRef = React.useRef<THREE.Group>(null);
  const bladesGroupRef = React.useRef<THREE.Group>(null);
  const outerRingRef = React.useRef<THREE.Mesh>(null);

  const crimsonColor = isDark ? '#EF4444' : '#DC2626';
  const darkMetal = isDark ? '#141418' : '#1E293B';

  const bladeGeometry = React.useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.28);
    shape.bezierCurveTo(0.45, 0.65, 0.65, 1.15, 0.12, 1.48);
    shape.bezierCurveTo(0.28, 1.05, 0.12, 0.68, -0.18, 0.35);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
  }, []);

  useFrame((state, delta) => {
    if (bladesGroupRef.current) {
      bladesGroupRef.current.rotation.z -= delta * 0.65;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.2;
    }
    if (containerRef.current) {
      containerRef.current.rotation.y = THREE.MathUtils.lerp(
        containerRef.current.rotation.y,
        state.pointer.x * 0.3,
        0.05
      );
      containerRef.current.rotation.x = THREE.MathUtils.lerp(
        containerRef.current.rotation.x,
        state.pointer.y * 0.2,
        0.05
      );
    }
  });

  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.3}>
      <group ref={containerRef} position={[2.4, 0.15, 0.5]}>
        <mesh position={[0, 0, -0.05]}>
          <circleGeometry args={[1.65, 64]} />
          <meshStandardMaterial
            color={darkMetal}
            roughness={0.3}
            metalness={0.8}
            transparent
            opacity={isDark ? 0.65 : 0.1}
          />
        </mesh>

        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.65, 0.035, 16, 100]} />
          <meshStandardMaterial
            color={crimsonColor}
            emissive={crimsonColor}
            emissiveIntensity={isDark ? 0.9 : 0.4}
          />
        </mesh>

        <group ref={bladesGroupRef}>
          <mesh>
            <torusGeometry args={[0.88, 0.045, 16, 80]} />
            <meshStandardMaterial
              color={crimsonColor}
              emissive={crimsonColor}
              emissiveIntensity={isDark ? 0.85 : 0.35}
            />
          </mesh>

          <mesh position={[0, 0, 0.02]}>
            <circleGeometry args={[0.26, 32]} />
            <meshBasicMaterial color="#09090B" />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <ringGeometry args={[0.25, 0.29, 32]} />
            <meshBasicMaterial color={crimsonColor} />
          </mesh>

          {angles.map((angle, index) => (
            <group key={index} rotation={[0, 0, angle]}>
              <mesh geometry={bladeGeometry} position={[0, 0, -0.02]}>
                <meshStandardMaterial
                  color={crimsonColor}
                  emissive={crimsonColor}
                  emissiveIntensity={isDark ? 0.85 : 0.35}
                  roughness={0.2}
                  metalness={0.6}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </Float>
  );
}

/* 2. SHARINGAN 3 TOMOES (Milieu — Section Compétences / Projets) */
function ThreeTomoeSharingan({ isDark }: { isDark: boolean }) {
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#EF4444' : '#DC2626';

  const tomoeGeometry = React.useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.14, 0, Math.PI * 1.4, false);
    shape.bezierCurveTo(-0.22, -0.15, -0.12, -0.35, 0.04, -0.32);
    shape.bezierCurveTo(-0.04, -0.22, -0.02, -0.12, 0.14, 0);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.z += delta * 0.8;
    }
  });

  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <group ref={groupRef} position={[1.2, -0.1, -4.5]}>
      {/* Cercle externe */}
      <mesh>
        <torusGeometry args={[1.55, 0.03, 16, 100]} />
        <meshStandardMaterial
          color={crimsonColor}
          emissive={crimsonColor}
          emissiveIntensity={isDark ? 0.85 : 0.4}
        />
      </mesh>
      {/* Cercle guide des tomoes */}
      <mesh>
        <torusGeometry args={[0.85, 0.015, 12, 80]} />
        <meshBasicMaterial color={crimsonColor} transparent opacity={0.6} />
      </mesh>
      {/* Pupille centrale */}
      <mesh>
        <circleGeometry args={[0.24, 32]} />
        <meshBasicMaterial color="#09090B" />
      </mesh>
      {/* Les 3 Tomoes */}
      {angles.map((angle, i) => (
        <group key={i} rotation={[0, 0, angle]}>
          <mesh geometry={tomoeGeometry} position={[0, 0.85, 0]}>
            <meshStandardMaterial
              color={crimsonColor}
              emissive={crimsonColor}
              emissiveIntensity={isDark ? 0.9 : 0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* 3. MANGEKYŌ ÉTERNEL DE SASUKE (Fond — Dimension Genjutsu) */
function SasukeMangekyo({ isDark }: { isDark: boolean }) {
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#EF4444' : '#DC2626';
  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <group ref={groupRef} position={[2.4, -0.3, -9.8]}>
      <mesh>
        <torusGeometry args={[1.7, 0.035, 16, 100]} />
        <meshStandardMaterial
          color={crimsonColor}
          emissive={crimsonColor}
          emissiveIntensity={isDark ? 0.9 : 0.4}
        />
      </mesh>

      {/* Trois ellipses entrelacées formant l'étoile à 6 branches */}
      {angles.map((angle, i) => (
        <group key={i} rotation={[0, 0, angle]}>
          <mesh scale={[0.42, 1.45, 1]}>
            <torusGeometry args={[1.05, 0.035, 12, 80]} />
            <meshStandardMaterial
              color={crimsonColor}
              emissive={crimsonColor}
              emissiveIntensity={isDark ? 0.9 : 0.4}
            />
          </mesh>
        </group>
      ))}

      <mesh>
        <circleGeometry args={[0.22, 32]} />
        <meshBasicMaterial color="#09090B" />
      </mesh>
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
        camera={{ position: new Array(0, 0, 6.2) as [number, number, number], fov: 45 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 4, 15]} />
        <ambientLight intensity={isDark ? 0.6 : 1.0} />
        <pointLight position={[2.4, 0.5, 2]} intensity={2.2} color="#EF4444" />
        <pointLight position={[2.0, 0, -6]} intensity={1.8} color="#EF4444" />

        <CameraRig />
        <ItachiMangekyo isDark={isDark} />
        <ThreeTomoeSharingan isDark={isDark} />
        <SasukeMangekyo isDark={isDark} />

        <Sparkles
          count={85}
          scale={[10, 10, 22]}
          size={1.8}
          speed={0.35}
          opacity={isDark ? 0.7 : 0.45}
          color="#EF4444"
        />
      </Canvas>
    </div>
  );
}
