'use client';

import * as React from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { useTheme } from '@/components/providers/theme-provider';
import gsap from 'gsap';

function CameraRig() {
  const { camera, viewport } = useThree();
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
    const isMobile = viewport.width < 5.5;
    const focusX = isMobile ? 0.55 : 2.15;
    const focusY = isMobile ? 1.35 : 0.0;

    const diveFactor = Math.min(p * 2.5, 1);
    const targetX = THREE.MathUtils.lerp(0, focusX, diveFactor) + state.pointer.x * 0.18;
    const targetY = THREE.MathUtils.lerp(0, focusY, diveFactor) + state.pointer.y * 0.15;
    const targetZ = 6.5 - p * 14.5;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.06);

    camera.lookAt(
      THREE.MathUtils.lerp(0, focusX, diveFactor),
      THREE.MathUtils.lerp(0, focusY, diveFactor),
      targetZ - 6
    );
  });

  return null;
}

/* NUAGES ROUGES SIMPLIFIÉS (5 au lieu de 9) */
function AkatsukiClouds({ isDark }: { isDark: boolean }) {
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#DC2626' : '#B91C1C';
  const outlineColor = isDark ? '#F8FAFC' : '#0F172A';

  const { cloudFill, cloudOutline } = React.useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.5, -0.15);
    shape.lineTo(0.5, -0.15);
    shape.absarc(0.4, 0.0, 0.18, -Math.PI / 2, Math.PI * 0.6, false);
    shape.absarc(0.0, 0.12, 0.25, 0.2, Math.PI * 0.9, false);
    shape.absarc(-0.35, 0.0, 0.2, Math.PI * 0.3, Math.PI * 1.4, false);
    shape.closePath();

    return { cloudFill: new THREE.ShapeGeometry(shape), cloudOutline: new THREE.EdgesGeometry(new THREE.ShapeGeometry(shape)) };
  }, []);

  const clouds = React.useMemo(
    () => [
      { pos: [-2.5, 1.5, 2.0] as [number, number, number], scale: 0.5, speed: 0.3, offset: 0 },
      { pos: [3.0, -1.3, 0.5] as [number, number, number], scale: 0.45, speed: 0.25, offset: 1.5 },
      { pos: [-3.0, -1.0, -2.0] as [number, number, number], scale: 0.6, speed: 0.35, offset: 3.1 },
      { pos: [3.5, 1.7, -4.0] as [number, number, number], scale: 0.48, speed: 0.22, offset: 4.2 },
      { pos: [-2.0, 2.0, -7.0] as [number, number, number], scale: 0.55, speed: 0.28, offset: 2.0 },
    ],
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;

    groupRef.current.children.forEach((child, idx) => {
      const cfg = clouds[idx];
      if (!cfg) return;
      child.position.x = cfg.pos[0] + Math.sin(t * cfg.speed + cfg.offset) * 0.6;
      child.position.y = cfg.pos[1] + Math.cos(t * cfg.speed * 0.7 + cfg.offset) * 0.18;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={[c.scale, c.scale, c.scale]}>
          <mesh geometry={cloudFill}>
            <meshBasicMaterial color={crimsonColor} transparent opacity={isDark ? 0.7 : 0.55} side={THREE.DoubleSide} />
          </mesh>
          <lineSegments geometry={cloudOutline} position={[0, 0, 0.005]}>
            <lineBasicMaterial color={outlineColor} transparent opacity={isDark ? 0.8 : 0.6} />
          </lineSegments>
        </group>
      ))}
    </group>
  );
}

/* 1. MANGEKYŌ SHARINGAN PRINCIPAL (Itachi) - SIMPLIFIÉ */
function ItachiMangekyo({ isDark }: { isDark: boolean }) {
  const { viewport } = useThree();
  const containerRef = React.useRef<THREE.Group>(null);
  const bladesGroupRef = React.useRef<THREE.Group>(null);
  const outerRingRef = React.useRef<THREE.Mesh>(null);

  const isMobile = viewport.width < 5.5;
  const posX = isMobile ? 0.55 : 2.15;
  const posY = isMobile ? 1.35 : 0.0;
  const eyeScale = isMobile ? 0.52 : 0.88;

  const crimsonColor = isDark ? '#EF4444' : '#DC2626';
  const darkMetal = isDark ? '#141418' : '#1E293B';

  const bladeGeometry = React.useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.25);
    shape.bezierCurveTo(0.4, 0.6, 0.6, 1.1, 0.1, 1.4);
    shape.bezierCurveTo(0.25, 1.0, 0.1, 0.65, -0.15, 0.3);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.012, bevelThickness: 0.012 });
  }, []);

  useFrame((state, delta) => {
    if (bladesGroupRef.current) bladesGroupRef.current.rotation.z -= delta * 0.6;
    if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.18;
    if (containerRef.current) {
      containerRef.current.rotation.y = THREE.MathUtils.lerp(containerRef.current.rotation.y, state.pointer.x * 0.12, 0.04);
      containerRef.current.rotation.x = THREE.MathUtils.lerp(containerRef.current.rotation.x, -state.pointer.y * 0.1, 0.04);
    }
  });

  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <Float speed={1.0} rotationIntensity={0.03} floatIntensity={0.15}>
      <group ref={containerRef} position={[posX, posY, 0.4]} scale={[eyeScale, eyeScale, eyeScale]}>
        <mesh position={[0, 0, -0.04]}>
          <circleGeometry args={[1.5, 48]} />
          <meshStandardMaterial color={darkMetal} roughness={0.3} metalness={0.7} transparent opacity={isDark ? 0.6 : 0.08} />
        </mesh>

        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.5, 0.03, 12, 80]} />
          <meshStandardMaterial color={crimsonColor} emissive={crimsonColor} emissiveIntensity={isDark ? 0.85 : 0.35} />
        </mesh>

        <group ref={bladesGroupRef}>
          <mesh>
            <torusGeometry args={[0.8, 0.04, 12, 60]} />
            <meshStandardMaterial color={crimsonColor} emissive={crimsonColor} emissiveIntensity={isDark ? 0.8 : 0.3} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <circleGeometry args={[0.22, 24]} />
            <meshBasicMaterial color="#09090B" />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <ringGeometry args={[0.21, 0.25, 24]} />
            <meshBasicMaterial color={crimsonColor} />
          </mesh>

          {angles.map((angle, index) => (
            <group key={index} rotation={[0, 0, angle]}>
              <mesh geometry={bladeGeometry} position={[0, 0, -0.015]}>
                <meshStandardMaterial color={crimsonColor} emissive={crimsonColor} emissiveIntensity={isDark ? 0.8 : 0.3} roughness={0.2} metalness={0.5} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </Float>
  );
}

/* 2. SHARINGAN 3 TOMOES SECONDARY (Milieu) - SIMPLIFIÉ */
function ThreeTomoeSharingan({ isDark }: { isDark: boolean }) {
  const { viewport } = useThree();
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#EF4444' : '#DC2626';
  const isMobile = viewport.width < 5.5;

  const tomoeGeometry = React.useMemo(() => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.12, 0, Math.PI * 1.3, false);
    shape.bezierCurveTo(-0.18, -0.12, -0.1, -0.3, 0.03, -0.28);
    shape.bezierCurveTo(-0.03, -0.18, -0.01, -0.1, 0.12, 0);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.z += delta * 0.7;
  });

  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <group ref={groupRef} position={[isMobile ? 0.35 : 1.0, isMobile ? 0.7 : -0.05, -4.0]} scale={isMobile ? 0.65 : 0.9}>
      <mesh>
        <torusGeometry args={[1.4, 0.025, 12, 80]} />
        <meshStandardMaterial color={crimsonColor} emissive={crimsonColor} emissiveIntensity={isDark ? 0.8 : 0.35} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.75, 0.012, 10, 60]} />
        <meshBasicMaterial color={crimsonColor} transparent opacity={0.5} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.2, 24]} />
        <meshBasicMaterial color="#09090B" />
      </mesh>
      {angles.map((angle, i) => (
        <group key={i} rotation={[0, 0, angle]}>
          <mesh geometry={tomoeGeometry} position={[0, 0.75, 0]}>
            <meshStandardMaterial color={crimsonColor} emissive={crimsonColor} emissiveIntensity={isDark ? 0.85 : 0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* SUPPRIMÉ: SasukeMangekyo (troisième œil) pour performance */

export default function NocturneScene() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== 'light';
  const bgColor = isDark ? '#09090B' : '#F8FAFC';
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // Réduire les sparkles sur mobile
  const sparklesCount = isMobile ? 35 : 60;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={isMobile ? [1, 1.2] : [1, 1.5]}
        camera={{ position: [0, 0, 6.2] as [number, number, number], fov: 45 }}
        gl={{ antialias: !isMobile, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, 5, 18]} />
        <ambientLight intensity={isDark ? 0.55 : 0.9} />
        <pointLight position={[2.0, 0.4, 1.5]} intensity={1.8} color="#EF4444" />
        <pointLight position={[1.5, 0, -5]} intensity={1.4} color="#EF4444" />

        <CameraRig />
        <AkatsukiClouds isDark={isDark} />
        <ItachiMangekyo isDark={isDark} />
        <ThreeTomoeSharingan isDark={isDark} />

        <Sparkles
          count={sparklesCount}
          scale={[8, 8, 18]}
          size={1.5}
          speed={0.3}
          opacity={isDark ? 0.6 : 0.4}
          color="#EF4444"
        />
      </Canvas>
    </div>
  );
}