'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const CSS_STARS = [
  { x: '5%', y: '14%', s: 11, color: '#FACC15', delay: '0s' },
  { x: '12%', y: '34%', s: 8, color: '#FFFFFF', delay: '0.7s' },
  { x: '7%', y: '72%', s: 13, color: '#F59E0B', delay: '1.3s' },
  { x: '20%', y: '14%', s: 7, color: '#38BDF8', delay: '0.4s' },
  { x: '16%', y: '84%', s: 10, color: '#FACC15', delay: '1.8s' },
  { x: '32%', y: '9%', s: 10, color: '#FFFFFF', delay: '0.9s' },
  { x: '66%', y: '10%', s: 12, color: '#38BDF8', delay: '0.2s' },
  { x: '80%', y: '16%', s: 10, color: '#FACC15', delay: '1.1s' },
  { x: '91%', y: '24%', s: 14, color: '#FFFFFF', delay: '0.6s' },
  { x: '94%', y: '52%', s: 11, color: '#F59E0B', delay: '1.7s' },
  { x: '88%', y: '76%', s: 13, color: '#FACC15', delay: '0.3s' },
  { x: '76%', y: '86%', s: 9, color: '#38BDF8', delay: '1.4s' },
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
  return new THREE.CanvasTexture(canvas);
}

/** Rasterizes the "slum art / MENTORSHIP & SUPPORT" logo + waves onto the front bottle facade as 3D points */
function sampleFacadeLogoPoints(pushPt: (x: number, y: number, z: number, hex: number, jitter?: number) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = 220;
  canvas.height = 110;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, 220, 110);

  // Two golden wave swooshes
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.moveTo(56, 26);
  ctx.quadraticCurveTo(98, 42, 138, 22);
  ctx.quadraticCurveTo(106, 48, 56, 26);
  ctx.fill();

  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(92, 18);
  ctx.quadraticCurveTo(132, 6, 174, 24);
  ctx.quadraticCurveTo(136, 18, 92, 18);
  ctx.fill();

  // "slum art" white lettering
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '900 42px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('slum art', 110, 72);

  // "MENTORSHIP & SUPPORT" cyan lettering
  ctx.fillStyle = '#38BDF8';
  ctx.font = '700 13px Arial, Helvetica, sans-serif';
  ctx.fillText('MENTORSHIP & SUPPORT', 110, 94);

  const imgData = ctx.getImageData(0, 0, 220, 110).data;
  for (let py = 0; py < 110; py += 2) {
    for (let px = 0; px < 220; px += 2) {
      const idx = (py * 220 + px) * 4;
      const alpha = imgData[idx + 3] ?? 0;
      if (alpha > 90) {
        const r = imgData[idx] ?? 255;
        const g = imgData[idx + 1] ?? 255;
        const b = imgData[idx + 2] ?? 255;
        const hex = (r << 16) | (g << 8) | b;
        const worldX = 0.85 + (px / 220) * 4.1;
        const worldY = 2.95 - (py / 110) * 2.05;
        pushPt(worldX, worldY, 3.26, hex, 0.008);
      }
    }
  }
}

/**
 * Ultra-dense architectural 3D point cloud of the Slum Art PET-bottle school & yellow bus cab,
 * with corrugated roof, facade logo sign, barred window, interior desks, sunburst wheel & starry sky.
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
    const distScale = aspect < 0.85 ? 1.52 : aspect < 1.15 ? 1.22 : 1;
    camera.position.set(9.4 * distScale, 3.65 * distScale, 11.4 * distScale);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.target.set(0.25, 2.25, 0.35);

    const syncTouchPolicy = () => {
      const isNarrow = window.innerWidth < 768;
      controls.enabled = !isNarrow || mobileOrbit;
      renderer.domElement.style.touchAction = !isNarrow || mobileOrbit ? 'none' : 'pan-y';
    };
    syncTouchPolicy();

    const positions: number[] = [];
    const colors: number[] = [];
    const c = new THREE.Color();

    const pushPt = (x: number, y: number, z: number, hex: number, jitter = 0.018) => {
      positions.push(
        x + (Math.random() - 0.5) * jitter,
        y + (Math.random() - 0.5) * jitter,
        z + (Math.random() - 0.5) * jitter,
      );
      c.setHex(hex);
      colors.push(c.r, c.g, c.b);
    };

    // 1. Dense wooden deck platform + edge skirting + vertical stilts
    for (let x = -6.3; x <= 6.5; x += 0.14) {
      for (let z = -4.2; z <= 4.7; z += 0.14) {
        const plankShade = Math.floor(z * 3.5) % 2 === 0 ? 0x9c662d : 0x7c4f20;
        pushPt(x, 0, z, plankShade, 0.012);
        if (Math.abs(x) > 6.12 || Math.abs(z) > 4.02) {
          pushPt(x, -0.18, z, 0x5c3814, 0.01);
          pushPt(x, -0.36, z, 0x4b2d0f, 0.01);
        }
      }
    }
    for (const [px, pz] of [[2.8, 4.4], [5.8, 4.4], [6.1, -3.7], [-5.8, 4.4]] as const) {
      for (let y = -1.8; y <= -0.35; y += 0.12) {
        pushPt(px, y, pz, 0x6b4423, 0.02);
      }
    }

    // 2. Front steel-blue PET-bottle wall (dense courses + structural columns + open doorway)
    for (let x = -5.2; x <= 5.2; x += 0.11) {
      for (let y = 0.12; y <= 4.35; y += 0.11) {
        const inDoor = x > -2.0 && x < 0.65 && y < 3.45;
        if (inDoor) {
          // Thin translucent vertical steel security mullions inside opening
          if (Math.abs(x + 0.7) < 0.05) pushPt(x, y, 3.18, 0x64748b, 0.008);
          continue;
        }
        const isPost = Math.abs(x + 5.15) < 0.1 || Math.abs(x + 2.05) < 0.09 || Math.abs(x - 0.68) < 0.09 || Math.abs(x - 5.15) < 0.1;
        const isBeam = Math.abs(y - 3.48) < 0.09 || Math.abs(y - 4.3) < 0.09;
        const bottleBand = Math.floor(y * 3.6) % 2 === 0;
        const hex = isPost || isBeam ? 0x94a3b8 : bottleBand ? 0x648aa6 : 0x3b5972;
        pushPt(x, y, 3.2, hex, 0.022);
      }
    }

    // "slum art / MENTORSHIP & SUPPORT" point-cloud wall sign
    sampleFacadeLogoPoints(pushPt);

    // 3. Right side warm amber/gold PET-bottle wall + barred window
    for (let z = -3.2; z <= 3.2; z += 0.11) {
      for (let y = 0.12; y <= 4.35; y += 0.11) {
        const inWindow = z > -1.75 && z < 1.85 && y > 1.25 && y < 3.15;
        if (inWindow) {
          const vBar = Math.abs((z + 1.75) % 0.45) < 0.045;
          const hBar = Math.abs(y - 2.2) < 0.045 || Math.abs(y - 1.28) < 0.045 || Math.abs(y - 3.12) < 0.045;
          if (vBar || hBar) pushPt(5.2, y, z, 0x64748b, 0.008);
          continue;
        }
        const isPost = Math.abs(z + 3.15) < 0.09 || Math.abs(z - 3.15) < 0.09 || Math.abs(z - 0.0) < 0.08;
        const stripePhase = Math.floor(y * 3.8) % 3;
        const hex = isPost
          ? 0x785630
          : stripePhase === 0
            ? 0xfbb016
            : stripePhase === 1
              ? 0xd97706
              : 0xb45309;
        pushPt(5.2, y, z, hex, 0.022);
      }
    }

    // 4. Back & left walls
    for (let x = -5.2; x <= 5.2; x += 0.16) {
      for (let y = 0.15; y <= 4.5; y += 0.16) {
        const inBackWin = x > -2.5 && x < 2.2 && y > 1.4 && y < 3.1;
        if (inBackWin) {
          if (Math.abs(x % 0.55) < 0.05) pushPt(x, y, -3.2, 0x475569, 0.01);
          continue;
        }
        pushPt(x, y, -3.2, Math.floor(y * 3) % 2 === 0 ? 0xd97706 : 0x9a480a, 0.025);
      }
    }
    for (let z = -3.2; z <= 3.2; z += 0.18) {
      for (let y = 0.15; y <= 4.35; y += 0.18) {
        pushPt(-5.2, y, z, 0x47647d, 0.025);
      }
    }

    // 5. Dense sloped corrugated silver metal roof
    for (let x = -6.1; x <= 6.1; x += 0.1) {
      for (let z = -4.0; z <= 4.0; z += 0.1) {
        const slopeY = 4.45 + ((z + 4.0) / 8.0) * 1.15;
        const rib = Math.sin(x * 11) * 0.055;
        const roofHex = rib > 0.02 ? 0xf1f5f9 : rib < -0.02 ? 0x94a3b8 : 0xcbd5e1;
        pushPt(x, slopeY + rib, z, roofHex, 0.01);
      }
    }

    // 6. Protruding Yellow PET-Bottle Bus Cab on front-left (matching stripes, headlights & sunburst wheel)
    for (let x = -6.0; x <= -2.75; x += 0.1) {
      for (let y = 0.45; y <= 3.18; y += 0.1) {
        for (const z of [3.22, 5.02]) {
          const isFrontFace = z > 4.5;
          const isWindshield = isFrontFace && y > 1.58 && y < 2.75 && x > -5.65 && x < -3.1;
          const isWhiteStripe = isFrontFace && y >= 1.34 && y <= 1.48;
          const isBlackStripe = isFrontFace && y >= 1.08 && y < 1.34;
          const isLeftLight = isFrontFace && Math.hypot(x + 5.25, y - 0.88) < 0.22;
          const isRightLight = isFrontFace && Math.hypot(x + 3.45, y - 0.88) < 0.22;
          const hex =
            isLeftLight || isRightLight
              ? 0xffffff
              : isWindshield
                ? 0x3b82f6
                : isWhiteStripe
                  ? 0xf8fafc
                  : isBlackStripe
                    ? 0x18181b
                    : 0xfacc15;
          pushPt(x, y, z, hex, 0.014);
        }
      }
    }
    // Bus cab side walls + side blue window + stripes + sunburst wheel emblem
    for (let z = 3.22; z <= 5.02; z += 0.1) {
      for (let y = 0.45; y <= 3.18; y += 0.1) {
        // Right side of cab (x = -2.75) visible to camera
        const isSideWin = z > 3.45 && z < 4.72 && y > 1.62 && y < 2.72;
        const isWhiteBand = y >= 1.34 && y <= 1.48;
        const isBlackBand = y >= 1.08 && y < 1.34;
        const wheelDist = Math.hypot(z - 4.18, y - 0.78);
        const isWheelOuter = wheelDist >= 0.26 && wheelDist <= 0.36;
        const isWheelInner = wheelDist < 0.16;
        const sideHex = isSideWin
          ? 0x3b82f6
          : isWheelOuter || isWheelInner
            ? 0xfef08a
            : isWhiteBand
              ? 0xf8fafc
              : isBlackBand
                ? 0x18181b
                : 0xfacc15;
        pushPt(-2.75, y, z, sideHex, 0.012);
        pushPt(-6.0, y, z, 0xeab308, 0.015);
      }
      for (let x = -6.0; x <= -2.75; x += 0.1) {
        pushPt(x, 3.18, z, 0xfde047, 0.014);
      }
    }

    // 7. Interior school desks + notebooks inside doorway/window
    for (let dx = -1.6; dx <= 2.4; dx += 1.45) {
      for (let x = dx; x <= dx + 0.95; x += 0.12) {
        for (let z = -0.9; z <= 0.5; z += 0.12) {
          const isPaper = x > dx + 0.22 && x < dx + 0.72 && z > -0.45 && z < 0.05;
          pushPt(x, 1.06, z, isPaper ? 0xffffff : 0xd4a373, 0.008);
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      sizeAttenuation: true,
    });

    const cloud = new THREE.Points(geometry, material);
    scene.add(cloud);

    // 8. Luminous Night-Sky Starfield Layers surrounding the school
    const starTex = createStarSpriteTexture();
    const starPos: number[] = [];
    const starColors: number[] = [];
    const starColorChoices = [0xffffff, 0xfef08a, 0xf59e0b, 0x38bdf8, 0xe0f2fe];
    for (let i = 0; i < 950; i++) {
      const r = 9.0 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.85;
      starPos.push(
        Math.cos(theta) * Math.cos(phi) * r,
        Math.sin(phi) * r + 2.3,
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
      size: 0.66,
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
      const nextScale = nextAspect < 0.85 ? 1.52 : nextAspect < 1.15 ? 1.22 : 1;
      camera.aspect = nextAspect;
      camera.position.set(9.4 * nextScale, 3.65 * nextScale, 11.4 * nextScale);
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
        cloud.rotation.y = -0.18 + Math.sin(t) * 0.18;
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
    <section className="relative h-[400px] w-full overflow-hidden bg-[#090B12] sm:h-[560px] lg:h-[680px]">
      <style jsx global>{`
        @keyframes sa-star-twinkle {
          0%, 100% { transform: scale(0.75); opacity: 0.45; }
          50% { transform: scale(1.2); opacity: 1; }
        }
        .sa-star-spark {
          animation: sa-star-twinkle 3.2s ease-in-out infinite;
        }
      `}</style>

      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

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
