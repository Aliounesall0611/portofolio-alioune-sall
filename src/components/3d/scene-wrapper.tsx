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

  React.useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        setCanRender3D(true);
      }
    } catch {
      setCanRender3D(false);
    }
  }, []);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { rootMargin: '100px' }
    );

    const heroSection = document.querySelector('section:has(.relative.z-10.flex.min-h-\\[calc\\(100vh-4rem\\)\\])') ||
                         document.querySelector('main > section:first-child');

    if (heroSection) {
      observer.observe(heroSection);
    }

    return () => observer.disconnect();
  }, []);

  if (!canRender3D) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(to_right,#27272a26_1px,transparent_1px),linear-gradient(to_bottom,#27272a26_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_70%,transparent_100%)]"
        aria-hidden="true"
      />
    );
  }

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(to_right,#27272a26_1px,transparent_1px),linear-gradient(to_bottom,#27272a26_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_70%,transparent_100%)]"
        aria-hidden="true"
      />
      {isVisible && <NocturneScene />}
    </>
  );
}