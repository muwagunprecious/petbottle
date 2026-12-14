'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const VEHICLE_VIEWS = [
  { label: 'Front 3/4 view', src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.58 PM.jpeg' },
  { label: 'Front facade', src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM (2).jpeg' },
  { label: 'Side profile', src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM.jpeg' },
  { label: 'Rear bottle wall', src: '/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM (1).jpeg' },
] as const;

export function VehiclePointCloud() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const pixelCacheRef = useRef<{ width: number; height: number; data: Uint8ClampedArray } | null>(null);
  const interactingRef = useRef(false);

  const [viewIndex, setViewIndex] = useState(0);
  const [depthScale, setDepthScale] = useState(1.25);
  const [pointSize, setPointSize] = useState(2.4);
  const [pointCount, setPointCount] = useState(0);
  const [ready, setReady] = useState(false);

  function buildGeometry(width: number, height: number, data: Uint8ClampedArray, depthMult: number, size: number) {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!scene || !camera) return;

    if (pointsRef.current) {
      scene.remove(pointsRef.current);
      pointsRef.current.geometry.dispose();
      (pointsRef.current.material as THREE.PointsMaterial).dispose();
      pointsRef.current = null;
    }

    const positions: number[] = [];
    const colors: number[] = [];
    const step = 2;

    for (let y = 0; y < height; y += step) {
      const ny = y / height;
      for (let x = 0; x < width; x += step) {
        const nx = x / width;
        const idx = (y * width + x) * 4;
        const r = (data[idx] ?? 0) / 255;
        const g = (data[idx + 1] ?? 0) / 255;
        const b = (data[idx + 2] ?? 0) / 255;

        // Skip bright sky pixels near the very top so the vehicle silhouette floats cleanly in 3D.
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        const isSky = ny < 0.34 && b > 0.52 && luma > 0.58 && (r - b) < 0.14;
        if (isSky) continue;

        // Sculpted depth: foreground center + warm amber PET bottles pop forward, road recedes smoothly.
        const dx = (nx - 0.5) * 2;
        const dy = (ny - 0.52) * 2;
        const centerFocus = Math.max(0, 1 - (dx * dx * 0.65 + dy * dy * 0.55));
        const amberBoost = Math.max(0, (r - b) * 0.55 + (g - b) * 0.25);
        const groundSlope = ny > 0.78 ? (ny - 0.78) * 1.1 : 0;
        const z = (centerFocus * 0.62 + luma * 0.24 + amberBoost * 0.32 - groundSlope - 0.35) * 170 * depthMult;

        positions.push(x - width / 2, -(y - height / 2), z);
        colors.push(r, g, b);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size,
      vertexColors: true,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.96,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);
    pointsRef.current = points;
    setPointCount(positions.length / 3);
    setReady(true);
  }

  // Initialize Three.js scene once.
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#171717');

    const camera = new THREE.PerspectiveCamera(44, mount.clientWidth / Math.max(mount.clientHeight, 1), 1, 2000);
    camera.position.set(0, 10, 440);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.minDistance = 180;
    controls.maxDistance = 760;

    const onStart = () => { interactingRef.current = true; };
    const onEnd = () => { interactingRef.current = false; };
    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);

    sceneRef.current = scene;
    cameraRef.current = camera;
    controlsRef.current = controls;

    const onResize = () => {
      const w = Math.max(mount.clientWidth, 300);
      const h = Math.max(mount.clientHeight, 420);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let t = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (pointsRef.current && !interactingRef.current) {
        t += 0.008;
        pointsRef.current.rotation.y = Math.sin(t) * 0.28;
        pointsRef.current.rotation.x = Math.cos(t * 0.6) * 0.06;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onStart);
      controls.removeEventListener('end', onEnd);
      controls.dispose();
      if (pointsRef.current) {
        pointsRef.current.geometry.dispose();
        (pointsRef.current.material as THREE.PointsMaterial).dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  // Load selected vehicle photograph into the instant point cloud.
  useEffect(() => {
    let cancelled = false;
    const view = VEHICLE_VIEWS[viewIndex] ?? VEHICLE_VIEWS[0];
    const img = new window.Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      const longest = 380;
      const scale = Math.min(longest / Math.max(img.naturalWidth, img.naturalHeight), 1);
      const width = Math.max(160, Math.round(img.naturalWidth * scale));
      const height = Math.max(160, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, width, height);
      const { data } = ctx.getImageData(0, 0, width, height);
      pixelCacheRef.current = { width, height, data };
      buildGeometry(width, height, data, depthScale, pointSize);
      if (cameraRef.current && controlsRef.current) {
        cameraRef.current.position.set(0, 10, Math.max(width, height) * 1.15);
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    };
    img.src = view.src;
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewIndex]);

  // Rebuild instantaneously when depth or point size sliders change.
  useEffect(() => {
    const cached = pixelCacheRef.current;
    if (!cached) return;
    buildGeometry(cached.width, cached.height, cached.data, depthScale, pointSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depthScale, pointSize]);

  return (
    <div className="border-2 border-ink bg-ink text-white">
      <div className="relative h-[520px] w-full md:h-[600px]">
        <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />
        {!ready && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-ink">
            <p className="text-sm font-bold uppercase tracking-widest text-amber">Building 3D vehicle point cloud…</p>
          </div>
        )}
        <div className="pointer-events-none absolute left-4 top-4 border border-white/15 bg-ink/80 px-3 py-2 text-xs font-bold uppercase tracking-widest text-amber backdrop-blur-sm">
          Interactive 3D Point Cloud · {pointCount ? `${pointCount.toLocaleString()} pts` : 'Loading'}
        </div>
        <div className="pointer-events-none absolute bottom-4 right-4 hidden border border-white/15 bg-ink/80 px-3 py-2 text-xs uppercase tracking-widest text-white/75 backdrop-blur-sm sm:block">
          Drag to rotate · Scroll to zoom
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-5 border-t border-white/15 bg-[#1F1E1B] px-5 py-4">
        <div className="flex flex-wrap gap-2">
          {VEHICLE_VIEWS.map((view, idx) => (
            <button
              key={view.label}
              type="button"
              onClick={() => setViewIndex(idx)}
              className={`border px-3 py-2 text-xs font-black uppercase tracking-wider transition-colors ${
                viewIndex === idx
                  ? 'border-amber bg-amber text-ink'
                  : 'border-white/20 bg-transparent text-white/80 hover:border-amber hover:text-white'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-bold uppercase tracking-wider text-white/80">
          <label className="flex items-center gap-3">
            Depth
            <input
              type="range"
              min="0.3"
              max="2.5"
              step="0.1"
              value={depthScale}
              onChange={(e) => setDepthScale(Number(e.target.value))}
              className="w-24 accent-[#F5A000]"
            />
          </label>
          <label className="flex items-center gap-3">
            Point size
            <input
              type="range"
              min="1"
              max="5"
              step="0.2"
              value={pointSize}
              onChange={(e) => setPointSize(Number(e.target.value))}
              className="w-24 accent-[#F5A000]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
