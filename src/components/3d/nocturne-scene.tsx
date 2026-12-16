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

    // La caméra regarde droit devant pour garder l'œil parfaitement vertical et face à l'utilisateur
    camera.lookAt(
      THREE.MathUtils.lerp(0, focusX, diveFactor),
      THREE.MathUtils.lerp(0, focusY, diveFactor),
      targetZ - 6
    );
  });

  return null;
}

/* NUAGES ROUGES AKATSUKI FLOTTANTS EN PROFONDEUR */
function AkatsukiClouds({ isDark }: { isDark: boolean }) {
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#DC2626' : '#B91C1C';
  const outlineColor = isDark ? '#F8FAFC' : '#0F172A';

  // Création vectorielle de la silhouette du nuage Akatsuki (base plate + 3 volutes)
  const { cloudFill, cloudOutline } = React.useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.55, -0.18);
    shape.lineTo(0.55, -0.18);
    // Volute droite
    shape.absarc(0.48, 0.02, 0.2, -Math.PI / 2, Math.PI * 0.65, false);
    // Sommet central
    shape.absarc(0.05, 0.16, 0.28, 0.15, Math.PI * 0.92, false);
    // Volute gauche
    shape.absarc(-0.42, 0.0, 0.22, Math.PI * 0.35, Math.PI * 1.45, false);
    shape.closePath();

    const fillGeo = new THREE.ShapeGeometry(shape);
    const edgesGeo = new THREE.EdgesGeometry(fillGeo);

    return { cloudFill: fillGeo, cloudOutline: edgesGeo };
  }, []);

  // 9 petits nuages répartis tout au long du tunnel de défilement (Z de +2.5 à -11)
  const clouds = React.useMemo(
    () => [
      { pos: [-2.8, 1.8, 2.2] as [number, number, number], scale: 0.55, speed: 0.32, offset: 0 },
      { pos: [3.6, -1.6, 1.5] as [number, number, number], scale: 0.48, speed: 0.28, offset: 1.5 },
      { pos: [-3.4, -1.2, -1.2] as [number, number, number], scale: 0.65, speed: 0.35, offset: 3.1 },
      { pos: [3.8, 1.9, -2.5] as [number, number, number], scale: 0.52, speed: 0.25, offset: 4.2 },
      { pos: [-2.2, 2.1, -4.8] as [number, number, number], scale: 0.6, speed: 0.3, offset: 2.0 },
      { pos: [3.2, -1.8, -6.0] as [number, number, number], scale: 0.58, speed: 0.34, offset: 5.1 },
      { pos: [-3.0, -1.5, -7.8] as [number, number, number], scale: 0.68, speed: 0.26, offset: 1.1 },
      { pos: [3.5, 1.6, -9.2] as [number, number, number], scale: 0.5, speed: 0.31, offset: 3.8 },
      { pos: [-1.8, 1.9, -11.0] as [number, number, number], scale: 0.62, speed: 0.29, offset: 2.7 },
    ],
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;

    groupRef.current.children.forEach((child, idx) => {
      const cfg = clouds[idx];
      if (!cfg) return;
      // Dérive horizontale lente et ondulation verticale douce
      child.position.x = cfg.pos[0] + Math.sin(t * cfg.speed + cfg.offset) * 0.75;
      child.position.y = cfg.pos[1] + Math.cos(t * cfg.speed * 0.8 + cfg.offset) * 0.22;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={[c.scale, c.scale, c.scale]}>
          <mesh geometry={cloudFill}>
            <meshBasicMaterial
              color={crimsonColor}
              transparent
              opacity={isDark ? 0.78 : 0.65}
              side={THREE.DoubleSide}
            />
          </mesh>
          <lineSegments geometry={cloudOutline} position={[0, 0, 0.005]}>
            <lineBasicMaterial
              color={outlineColor}
              transparent
              opacity={isDark ? 0.85 : 0.7}
            />
          </lineSegments>
        </group>
      ))}
    </group>
  );
}

/* 1. MANGEKYŌ SHARINGAN D'ITACHI (Bien droit, équilibré à droite) */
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
      // Inclinaison très légère au survol pour qu'il reste bien droit par défaut
      containerRef.current.rotation.y = THREE.MathUtils.lerp(
        containerRef.current.rotation.y,
        state.pointer.x * 0.15,
        0.05
      );
      containerRef.current.rotation.x = THREE.MathUtils.lerp(
        containerRef.current.rotation.x,
        -state.pointer.y * 0.12,
        0.05
      );
    }
  });

  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.2}>
      <group
        ref={containerRef}
        position={[posX, posY, 0.4]}
        scale={[eyeScale, eyeScale, eyeScale]}
      >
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

/* 2. SHARINGAN 3 TOMOES (Milieu) */
function ThreeTomoeSharingan({ isDark }: { isDark: boolean }) {
  const { viewport } = useThree();
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#EF4444' : '#DC2626';
  const isMobile = viewport.width < 5.5;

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
    <group
      ref={groupRef}
      position={[isMobile ? 0.4 : 1.2, isMobile ? 0.8 : -0.1, -4.5]}
      scale={isMobile ? 0.7 : 1}
    >
      <mesh>
        <torusGeometry args={[1.55, 0.03, 16, 100]} />
        <meshStandardMaterial
          color={crimsonColor}
          emissive={crimsonColor}
          emissiveIntensity={isDark ? 0.85 : 0.4}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[0.85, 0.015, 12, 80]} />
                <meshBasicMaterial color={crimsonColor} transparent opacity={0.6} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.24, 32]} />
        <meshBasicMaterial color="#09090B" />
      </mesh>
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

/* 3. MANGEKYŌ ÉTERNEL DE SASUKE (Fond) */
function SasukeMangekyo({ isDark }: { isDark: boolean }) {
  const { viewport } = useThree();
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#EF4444' : '#DC2626';
  const isMobile = viewport.width < 5.5;
  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <group
      ref={groupRef}
      position={[isMobile ? 0.65 : 2.4, isMobile ? 0.9 : -0.3, -9.8]}
      scale={isMobile ? 0.7 : 1}
    >
      <mesh>
        <torusGeometry args={[1.7, 0.035, 16, 100]} />
        <meshStandardMaterial
          color={crimsonColor}
          emissive={crimsonColor}
          emissiveIntensity={isDark ? 0.9 : 0.4}
        />
      </mesh>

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
        <AkatsukiClouds isDark={isDark} />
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

