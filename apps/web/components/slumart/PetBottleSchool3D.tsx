'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const CSS_STARS = [
  { x: '6%', y: '12%', s: 12, color: '#FACC15', delay: '0s' },
  { x: '14%', y: '28%', s: 8, color: '#FFFFFF', delay: '0.7s' },
  { x: '9%', y: '68%', s: 14, color: '#F59E0B', delay: '1.3s' },
  { x: '22%', y: '18%', s: 7, color: '#38BDF8', delay: '0.4s' },
  { x: '18%', y: '82%', s: 10, color: '#FACC15', delay: '1.8s' },
  { x: '34%', y: '10%', s: 11, color: '#FFFFFF', delay: '0.9s' },
  { x: '48%', y: '8%', s: 8, color: '#FACC15', delay: '1.5s' },
  { x: '64%', y: '12%', s: 13, color: '#38BDF8', delay: '0.2s' },
  { x: '78%', y: '15%', s: 10, color: '#FACC15', delay: '1.1s' },
  { x: '89%', y: '22%', s: 14, color: '#FFFFFF', delay: '0.6s' },
  { x: '93%', y: '48%', s: 11, color: '#F59E0B', delay: '1.7s' },
  { x: '86%', y: '74%', s: 13, color: '#FACC15', delay: '0.3s' },
  { x: '74%', y: '85%', s: 9, color: '#38BDF8', delay: '1.4s' },
  { x: '52%', y: '88%', s: 11, color: '#FFFFFF', delay: '0.8s' },
  { x: '30%', y: '86%', s: 8, color: '#F59E0B', delay: '1.6s' },
  { x: '4%', y: '46%', s: 9, color: '#38BDF8', delay: '1.2s' },
];

function createStarSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.2)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * Interactive 3D point-cloud showcase of the Slum Art PET-bottle school & yellow
 * moving vehicle cab suspended in a luminous starry night field.
 */
export function PetBottleSchool3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mobileOrbit, setMobileOrbit] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090B12');

    const aspect = mount.clientWidth / Math.max(mount.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 200);
    const distScale = aspect < 0.85 ? 1.55 : aspect < 1.15 ? 1.25 : 1;
    camera.position.set(11.5 * distScale, 5.2 * distScale, 13.5 * distScale);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.target.set(0, 1.5, 0);

    // Keep mobile vertical page scrolling fluid unless user taps Rotate 3D
    const syncTouchPolicy = () => {
      const isNarrow = window.innerWidth < 768;
      controls.enabled = !isNarrow || mobileOrbit;
      renderer.domElement.style.touchAction = !isNarrow || mobileOrbit ? 'none' : 'pan-y';
    };
    syncTouchPolicy();

    const positions: number[] = [];
    const colors: number[] = [];
    const c = new THREE.Color();

    const pushPt = (x: number, y: number, z: number, hex: number, jitter = 0.03) => {
      positions.push(
        x + (Math.random() - 0.5) * jitter,
        y + (Math.random() - 0.5) * jitter,
        z + (Math.random() - 0.5) * jitter,
      );
      c.setHex(hex);
      colors.push(c.r, c.g, c.b);
    };

    // 1. Wooden deck platform
    for (let x = -6.2; x <= 6.2; x += 0.22) {
      for (let z = -4.2; z <= 4.6; z += 0.22) {
        pushPt(x, 0, z, 0x9a642c, 0.02);
        if (Math.abs(x) > 5.95 || Math.abs(z) > 4.0) {
          pushPt(x, -0.25, z, 0x6d441b, 0.02);
        }
      }
    }

    // 2. Front wall (cool steel-blue PET bottles)
    for (let x = -5.2; x <= 5.2; x += 0.18) {
      for (let y = 0.15; y <= 4.3; y += 0.18) {
        const inDoor = x > -2.2 && x < 0.8 && y < 3.45;
        if (inDoor) continue;
        const isStripe = Math.floor(y * 2.2) % 2 === 0;
        pushPt(x, y, 3.2, isStripe ? 0x6287a4 : 0x3b5870, 0.04);
      }
    }

    // 3. Right side wall (glowing amber/gold PET bottles with window cutout)
    for (let z = -3.2; z <= 3.2; z += 0.18) {
      for (let y = 0.15; y <= 4.3; y += 0.18) {
        const inWindow = z > -1.8 && z < 1.8 && y > 1.3 && y < 3.1;
        if (inWindow) {
          if (Math.abs(z % 0.6) < 0.06) pushPt(5.2, y, z, 0x4b5563, 0.01);
          continue;
        }
        const band = Math.floor(y * 3.0) % 2 === 0;
        pushPt(5.2, y, z, band ? 0xf59e0b : 0xb45309, 0.04);
      }
    }

    // 4. Back & left walls
    for (let x = -5.2; x <= 5.2; x += 0.24) {
      for (let y = 0.2; y <= 4.3; y += 0.24) {
        pushPt(x, y, -3.2, 0xc26d15, 0.04);
      }
    }
    for (let z = -3.2; z <= 3.2; z += 0.24) {
      for (let y = 0.2; y <= 4.3; y += 0.24) {
        pushPt(-5.2, y, z, 0x48647c, 0.04);
      }
    }

    // 5. Sloped corrugated silver roof
    for (let x = -5.8; x <= 5.8; x += 0.17) {
      for (let z = -3.8; z <= 3.8; z += 0.17) {
        const slopeY = 4.45 + ((z + 3.8) / 7.6) * 1.15;
        const rib = Math.sin(x * 8) * 0.06;
        pushPt(x, slopeY + rib, z, 0xd8dee9, 0.02);
      }
    }

    // 6. Signature Yellow PET-Bottle Vehicle Cab protruding on front-left
    for (let x = -5.9; x <= -2.9; x += 0.14) {
      for (let y = 0.45; y <= 3.15; y += 0.14) {
        for (const z of [3.25, 4.95]) {
          const isWindshield = z > 4.5 && y > 1.55 && y < 2.75 && x > -5.55 && x < -3.25;
          const isBumper = y < 1.15 && y > 0.95 && z > 4.5;
          const isHeadlight = z > 4.5 && y > 0.65 && y < 0.95 && (Math.abs(x + 5.3) < 0.22 || Math.abs(x + 3.5) < 0.22);
          const color = isHeadlight
            ? 0xffffff
            : isWindshield
              ? 0x3b82f6
              : isBumper
                ? 0x18181b
                : 0xfacc15;
          pushPt(x, y, z, color, 0.02);
        }
      }
    }
    for (let z = 3.25; z <= 4.95; z += 0.15) {
      for (let y = 0.45; y <= 3.15; y += 0.15) {
        pushPt(-5.9, y, z, 0xeab308, 0.02);
        pushPt(-2.9, y, z, 0xfacc15, 0.02);
      }
      for (let x = -5.9; x <= -2.9; x += 0.15) {
        pushPt(x, 3.15, z, 0xfde047, 0.02);
      }
    }

    // 7. Interior school desks
    for (let dx = -1.6; dx <= 2.4; dx += 1.6) {
      for (let x = dx; x <= dx + 0.9; x += 0.18) {
        for (let z = -0.8; z <= 0.4; z += 0.18) {
          pushPt(x, 1.05, z, 0xd4a373, 0.01);
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      sizeAttenuation: true,
    });

    const cloud = new THREE.Points(geometry, material);
    scene.add(cloud);

    // 8. Luminous Night-Sky Starfield Layers surrounding the point cloud
    const starTex = createStarSpriteTexture();
    const starPos: number[] = [];
    const starColors: number[] = [];
    const starColorChoices = [0xffffff, 0xfef08a, 0xf59e0b, 0x38bdf8, 0xe0f2fe];
    for (let i = 0; i < 900; i++) {
      const r = 8.5 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;
      starPos.push(
        Math.cos(theta) * Math.cos(phi) * r,
        Math.sin(phi) * r + 2.2,
        Math.sin(theta) * Math.cos(phi) * r,
      );
      c.setHex(starColorChoices[i % starColorChoices.length]!);
      starColors.push(c.r, c.g, c.b);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.34,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const starsField = new THREE.Points(starGeo, starMat);
    scene.add(starsField);

    // Bright hero halo stars (larger twinkling stars)
    const brightPos: number[] = [];
    const brightColors: number[] = [];
    for (let i = 0; i < 160; i++) {
      const r = 9.5 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.75;
      brightPos.push(
        Math.cos(theta) * Math.cos(phi) * r,
        Math.sin(phi) * r + 2.4,
        Math.sin(theta) * Math.cos(phi) * r,
      );
      c.setHex(i % 3 === 0 ? 0xfacc15 : i % 3 === 1 ? 0xffffff : 0x7dd3fc);
      brightColors.push(c.r, c.g, c.b);
    }
    const brightGeo = new THREE.BufferGeometry();
    brightGeo.setAttribute('position', new THREE.Float32BufferAttribute(brightPos, 3));
    brightGeo.setAttribute('color', new THREE.Float32BufferAttribute(brightColors, 3));
    const brightMat = new THREE.PointsMaterial({
      size: 0.68,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const brightStars = new THREE.Points(brightGeo, brightMat);
    scene.add(brightStars);

    let interacting = false;
    const onStart = () => { interacting = true; };
    const onEnd = () => { interacting = false; };
    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);

    const onResize = () => {
      const w = Math.max(mount.clientWidth, 280);
      const h = Math.max(mount.clientHeight, 320);
      renderer.setSize(w, h);
      const nextAspect = w / h;
      const nextScale = nextAspect < 0.85 ? 1.55 : nextAspect < 1.15 ? 1.25 : 1;
      camera.aspect = nextAspect;
      camera.position.set(11.5 * nextScale, 5.2 * nextScale, 13.5 * nextScale);
      camera.updateProjectionMatrix();
      syncTouchPolicy();
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let t = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      t += 0.004;
      if (!interacting) {
        cloud.rotation.y = -0.35 + Math.sin(t) * 0.25;
      }
      starsField.rotation.y += 0.00045;
      brightStars.rotation.y -= 0.0006;
      brightMat.opacity = 0.68 + Math.sin(t * 5) * 0.28;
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
      geometry.dispose();
      material.dispose();
      starGeo.dispose();
      starMat.dispose();
      brightGeo.dispose();
      brightMat.dispose();
      starTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [mobileOrbit]);

  return (
    <section className="relative h-[380px] w-full overflow-hidden bg-[#090B12] sm:h-[540px] lg:h-[660px]">
      <style jsx global>{`
        @keyframes sa-star-twinkle {
          0%, 100% { transform: scale(0.75); opacity: 0.45; }
          50% { transform: scale(1.2); opacity: 1; }
        }
        .sa-star-spark {
          animation: sa-star-twinkle 3.2s ease-in-out infinite;
        }
      `}</style>

      {/* WebGL 3D point cloud canvas */}
      <div
        ref={mountRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
      />

      {/* Twinkling 4-point perimeter stars framing the night sky */}
      {CSS_STARS.map((star, idx) => (
        <svg
          key={idx}
          aria-hidden="true"
          width={star.s}
          height={star.s}
          viewBox="0 0 24 24"
          fill={star.color}
          style={{ left: star.x, top: star.y, animationDelay: star.delay }}
          className="sa-star-spark pointer-events-none absolute z-10 drop-shadow-[0_0_8px_rgba(250,204,21,0.75)]"
        >
          <path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z" />
        </svg>
      ))}

      {/* Subtle caption + mobile-friendly 3D interaction toggle */}
      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6 sm:bottom-5">
        <div className="rounded-full border border-amber-400/25 bg-[#090B12]/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-amber-300 backdrop-blur-sm sm:text-[11px]">
          ★ 3D PET-Bottle School Point Cloud
        </div>

        <button
          type="button"
          onClick={() => setMobileOrbit((v) => !v)}
          className="pointer-events-auto rounded-full border border-white/20 bg-[#090B12]/80 px-3.5 py-1.5 text-[11px] font-semibold text-white/85 backdrop-blur-sm md:hidden"
        >
          {mobileOrbit ? '✓ 3D Orbit On (Tap to Scroll Page)' : 'Tap to Rotate 3D Model'}
        </button>

        <div className="hidden rounded-full border border-white/15 bg-[#090B12]/75 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-white/75 backdrop-blur-sm md:block">
          Drag to rotate 3D PET-Bottle School
        </div>
      </div>
    </section>
  );
}
