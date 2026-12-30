'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const NocturneScene = dynamic(() => import('./nocturne-scene').then((mod) => mod.default), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="font-mono text-xs">Chargement 3D…</span>
      </div>
    </div>
  ),
});

export function SceneWrapper() {
  const [canRender3D, setCanRender3D] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(false);
  const [hasHydrated, setHasHydrated] = React.useState(false);

  // Hydration check - run once on client
  React.useEffect(() => {
    setHasHydrated(true);
  }, []);

  // WebGL capability check
  React.useEffect(() => {
    if (!hasHydrated) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl && 'getExtension' in gl) {
        // Test basic WebGL2 features
        const webgl = gl as WebGLRenderingContext;
        const ext = webgl.getExtension('OES_texture_float') || webgl.getExtension('WEBGL_color_buffer_float');
        setCanRender3D(true);
      }
    } catch {
      setCanRender3D(false);
    }
  }, [hasHydrated]);

  // IntersectionObserver for lazy mount when hero is near viewport
  React.useEffect(() => {
    if (!canRender3D || !hasHydrated) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { rootMargin: '200px', threshold: 0.05 }
    );

    const heroSection = document.getElementById('hero-section');
    if (heroSection) {
      observer.observe(heroSection);
    }

    return () => observer.disconnect();
  }, [canRender3D, hasHydrated]);

  // Fallback gradient (CSS-only, no JS paint cost)
  const fallbackGradient = (
    <div
      className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(to_right,#27272a26_1px,transparent_1px),linear-gradient(to_bottom,#27272a26_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_70%,transparent_100%)]"
      aria-hidden="true"
    />
  );

  if (!hasHydrated) {
    // During SSR/hydration: show fallback immediately to prevent CLS
    return fallbackGradient;
  }

  if (!canRender3D) {
    return fallbackGradient;
  }

  return (
    <>
      {fallbackGradient}
      {isVisible && <NocturneScene />}
    </>
  );
}