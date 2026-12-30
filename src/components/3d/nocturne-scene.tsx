'use client';

import * as React from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import { useTheme } from '@/components/providers/theme-provider';
import gsap from 'gsap';

/* ============================================================================
   SHARED GEOMETRIES & MATERIALS (created once, reused everywhere)
   ============================================================================ */

const sharedGeometries = {
  cloudFill: null as THREE.BufferGeometry | null,
  cloudOutline: null as THREE.BufferGeometry | null,
  bladeGeometry: null as THREE.ExtrudeGeometry | null,
  tomoeGeometry: null as THREE.ExtrudeGeometry | null,
  outerRingGeo: null as THREE.TorusGeometry | null,
  innerRingGeo: null as THREE.TorusGeometry | null,
  pupilGeo: null as THREE.CircleGeometry | null,
  irisRingGeo: null as THREE.RingGeometry | null,
  threeTomoeOuterRing: null as THREE.TorusGeometry | null,
  threeTomoeInnerRing: null as THREE.TorusGeometry | null,
  threeTomoePupil: null as THREE.CircleGeometry | null,
  sasukeOuterRing: null as THREE.TorusGeometry | null,
  sasukeBladeRing: null as THREE.TorusGeometry | null,
  sasukePupil: null as THREE.CircleGeometry | null,
};

const sharedMaterialsCache = new Map<string, THREE.Material>();

function getMaterial(key: string, factory: () => THREE.Material): THREE.Material {
  if (!sharedMaterialsCache.has(key)) {
    sharedMaterialsCache.set(key, factory());
  }
  return sharedMaterialsCache.get(key)!;
}

function initSharedAssets() {
  if (sharedGeometries.bladeGeometry) return;

  // Cloud shape
  const cloudShape = new THREE.Shape();
  cloudShape.moveTo(-0.55, -0.18);
  cloudShape.lineTo(0.55, -0.18);
  cloudShape.absarc(0.48, 0.02, 0.2, -Math.PI / 2, Math.PI * 0.65, false);
  cloudShape.absarc(0.05, 0.16, 0.28, 0.15, Math.PI * 0.92, false);
  cloudShape.absarc(-0.42, 0.0, 0.22, Math.PI * 0.35, Math.PI * 1.45, false);
  cloudShape.closePath();

  sharedGeometries.cloudFill = new THREE.ShapeGeometry(cloudShape);
  sharedGeometries.cloudOutline = new THREE.EdgesGeometry(sharedGeometries.cloudFill);

  // Itachi blade
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0.28);
  bladeShape.bezierCurveTo(0.45, 0.65, 0.65, 1.15, 0.12, 1.48);
  bladeShape.bezierCurveTo(0.28, 1.05, 0.12, 0.68, -0.18, 0.35);
  bladeShape.closePath();
  sharedGeometries.bladeGeometry = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });

  // Tomoe (3-tomoe sharingan)
  const tomoeShape = new THREE.Shape();
  tomoeShape.absarc(0, 0, 0.14, 0, Math.PI * 1.4, false);
  tomoeShape.bezierCurveTo(-0.22, -0.15, -0.12, -0.35, 0.04, -0.32);
  tomoeShape.bezierCurveTo(-0.04, -0.22, -0.02, -0.12, 0.14, 0);
  sharedGeometries.tomoeGeometry = new THREE.ExtrudeGeometry(tomoeShape, { depth: 0.04, bevelEnabled: false });

  // Itachi rings
  sharedGeometries.outerRingGeo = new THREE.TorusGeometry(1.65, 0.035, 16, 100);
  sharedGeometries.innerRingGeo = new THREE.TorusGeometry(0.88, 0.045, 16, 80);
  sharedGeometries.pupilGeo = new THREE.CircleGeometry(0.26, 32);
  sharedGeometries.irisRingGeo = new THREE.RingGeometry(0.25, 0.29, 32);

  // 3-tomoe sharingan rings
  sharedGeometries.threeTomoeOuterRing = new THREE.TorusGeometry(1.55, 0.03, 16, 100);
  sharedGeometries.threeTomoeInnerRing = new THREE.TorusGeometry(0.85, 0.015, 12, 80);
  sharedGeometries.threeTomoePupil = new THREE.CircleGeometry(0.24, 32);

  // Sasuke rings
  sharedGeometries.sasukeOuterRing = new THREE.TorusGeometry(1.7, 0.035, 16, 100);
  sharedGeometries.sasukeBladeRing = new THREE.TorusGeometry(1.05, 0.035, 12, 80);
  sharedGeometries.sasukePupil = new THREE.CircleGeometry(0.22, 32);
}

/* ============================================================================
   FRUSTUM CULLING HELPER
   ============================================================================ */

const frustum = new THREE.Frustum();
const projScreenMatrix = new THREE.Matrix4();
const sphere = new THREE.Sphere();

function isInViewport(object: THREE.Object3D | null, camera: THREE.Camera, margin = 2): boolean {
  if (!object) return false;
  projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(projScreenMatrix);
  object.getWorldPosition(sphere.center);
  sphere.radius = margin;
  return frustum.intersectsSphere(sphere);
}

/* ============================================================================
   COMPONENTS
   ============================================================================ */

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
    if (!isInViewport(state.camera, state.camera)) return; // always true for camera, but keeps pattern

    const p = scrollProgress.current;
    const isMobile = viewport.width < 5.5;
    const focusX = isMobile ? 0.55 : 2.15;
    const focusY = isMobile ? 1.35 : 0.0;

    const diveFactor = Math.min(p * 2.5, 1);
    const targetX = THREE.MathUtils.lerp(0, focusX, diveFactor) + state.pointer.x * 0.18;
    const targetY = THREE.MathUtils.lerp(0, focusY, diveFactor) + state.pointer.y * 0.15;
    const targetZ = 6.5 - p * 14.5;

    camera.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.06);

    camera.lookAt(
      THREE.MathUtils.lerp(0, focusX, diveFactor),
      THREE.MathUtils.lerp(0, focusY, diveFactor),
      targetZ - 6
    );
  });

  return null;
}

function AkatsukiClouds({ isDark }: { isDark: boolean }) {
  initSharedAssets();
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#DC2626' : '#B91C1C';
  const outlineColor = isDark ? '#F8FAFC' : '#0F172A';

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
    if (!isInViewport(groupRef.current!, state.camera, 3)) return;
    const t = state.clock.elapsedTime;

    groupRef.current?.children.forEach((child, idx) => {
      const cfg = clouds[idx];
      if (!cfg) return;
      child.position.x = cfg.pos[0] + Math.sin(t * cfg.speed + cfg.offset) * 0.75;
      child.position.y = cfg.pos[1] + Math.cos(t * cfg.speed * 0.8 + cfg.offset) * 0.22;
    });
  });

  const cloudFill = sharedGeometries.cloudFill!;
  const cloudOutline = sharedGeometries.cloudOutline!;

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

function ItachiMangekyo({ isDark }: { isDark: boolean }) {
  initSharedAssets();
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

  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  useFrame((state, delta) => {
    if (!isInViewport(containerRef.current!, state.camera, 3)) return;

    if (bladesGroupRef.current) {
      bladesGroupRef.current.rotation.z -= delta * 0.65;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.2;
    }
    if (containerRef.current) {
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

        <mesh ref={outerRingRef} geometry={sharedGeometries.outerRingGeo!}>
          <meshStandardMaterial
            color={crimsonColor}
            emissive={crimsonColor}
            emissiveIntensity={isDark ? 0.9 : 0.4}
          />
        </mesh>

        <group ref={bladesGroupRef}>
          <mesh geometry={sharedGeometries.innerRingGeo!}>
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
              <mesh geometry={sharedGeometries.bladeGeometry!} position={[0, 0, -0.02]}>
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

function ThreeTomoeSharingan({ isDark }: { isDark: boolean }) {
  initSharedAssets();
  const { viewport } = useThree();
  const groupRef = React.useRef<THREE.Group>(null);
  const crimsonColor = isDark ? '#EF4444' : '#DC2626';
  const isMobile = viewport.width < 5.5;

  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  useFrame((state, delta) => {
    if (!isInViewport(groupRef.current!, state.camera, 3)) return;
    if (groupRef.current) {
      groupRef.current.rotation.z += delta * 0.8;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[isMobile ? 0.4 : 1.2, isMobile ? 0.8 : -0.1, -4.5]}
      scale={isMobile ? 0.7 : 1}
    >
      <mesh geometry={sharedGeometries.threeTomoeOuterRing!}>
        <meshStandardMaterial
          color={crimsonColor}
          emissive={crimsonColor}
          emissiveIntensity={isDark ? 0.85 : 0.4}
        />
      </mesh>
      <mesh geometry={sharedGeometries.threeTomoeInnerRing!}>
        <meshBasicMaterial color={crimsonColor} transparent opacity={0.6} />
      </mesh>
      <mesh geometry={sharedGeometries.threeTomoePupil!}>
        <meshBasicMaterial color="#09090B" />
      </mesh>
      {angles.map((angle, i) => (
        <group key={i} rotation={[0, 0, angle]}>
          <mesh geometry={sharedGeometries.tomoeGeometry!} position={[0, 0.85, 0]}>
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

function SasukeMangekyo({ isDark }: { isDark: boolean }) {
  initSharedAssets();
  const { viewport } = useThree();
  const crimsonColor = isDark ? '#EF4444' : '#DC2626';
  const isMobile = viewport.width < 5.5;
  const angles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <group
      position={[isMobile ? 0.65 : 2.4, isMobile ? 0.9 : -0.3, -9.8]}
      scale={isMobile ? 0.7 : 1}
    >
      <mesh geometry={sharedGeometries.sasukeOuterRing!}>
        <meshStandardMaterial
          color={crimsonColor}
          emissive={crimsonColor}
          emissiveIntensity={isDark ? 0.9 : 0.4}
        />
      </mesh>

      {angles.map((angle, i) => (
        <group key={i} rotation={[0, 0, angle]}>
          <mesh scale={[0.42, 1.45, 1]} geometry={sharedGeometries.sasukeBladeRing!}>
            <meshStandardMaterial
              color={crimsonColor}
              emissive={crimsonColor}
              emissiveIntensity={isDark ? 0.9 : 0.4}
            />
          </mesh>
        </group>
      ))}

      <mesh geometry={sharedGeometries.sasukePupil!}>
        <meshBasicMaterial color="#09090B" />
      </mesh>
    </group>
  );
}

export default function NocturneScene() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== 'light';
  const bgColor = isDark ? '#09090B' : '#F8FAFC';
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // Reduced sparkles count + DPR cap
  const sparklesCount = isMobile ? 20 : 45;
  const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio, 1.25);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 6.2], fov: 45 }}
        gl={{ antialias: !isMobile, powerPreference: 'high-performance', preserveDrawingBuffer: false, alpha: true }}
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
          count={sparklesCount}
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