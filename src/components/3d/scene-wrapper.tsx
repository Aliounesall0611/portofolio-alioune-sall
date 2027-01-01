'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';

const NocturneScene = dynamic(() => import('./nocturne-scene'), {
  ssr: false,
});

export function SceneWrapper() {
  const [canRender3D, setCanRender3D] = React.useState(false);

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

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full pointer-events-none" aria-hidden="true">
      <div
        className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#27272a26_1px,transparent_1px),linear-gradient(to_bottom,#27272a26_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_70%,transparent_100%)]"
      />
      {canRender3D && (
        <div className="absolute inset-0 z-0">
          <NocturneScene />
        </div>
      )}
    </div>
  );
}
