'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Interactive 3D point-cloud hero of the Slum Art PET-bottle school & yellow
 * moving vehicle cab suspended in a starry night field.
 * Pure procedural Three.js Points — renders instantaneously at 60fps.
 */
export function PetBottleSchool3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090B12');

    const aspect = mount.clientWidth / Math.max(mount.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 200);
    const distScale = aspect < 0.9 ? 1.45 : aspect < 1.2 ? 1.2 : 1;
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

    // 2. Front wall (cool steel-blue PET bottles, with wide doorway cutout & "slum art" glow)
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
          // Vertical window bars
          if (Math.abs(z % 0.6) < 0.06) pushPt(5.2, y, z, 0x4b5563, 0.01);
          continue;
        }
        const band = Math.floor(y * 3.0) % 2 === 0;
        pushPt(5.2, y, z, band ? 0xf59e0b : 0xb45309, 0.04);
      }
    }

    // 4. Back & left walls (warm amber & slate PET bottles)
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
    // Cab roof & sides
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

    // 8. Starry floating gold & sky-blue background particles
    for (let i = 0; i < 420; i++) {
      const r = 10 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.7;
      pushPt(
        Math.cos(theta) * Math.cos(phi) * r,
        Math.sin(phi) * r + 2.5,
        Math.sin(theta) * Math.cos(phi) * r,
        Math.random() > 0.35 ? 0xf59e0b : 0x38bdf8,
        0,
      );
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      sizeAttenuation: true,
    });

    const cloud = new THREE.Points(geometry, material);
    scene.add(cloud);

    let interacting = false;
    const onStart = () => { interacting = true; };
    const onEnd = () => { interacting = false; };
    controls.addEventListener('start', onStart);
    controls.addEventListener('end', onEnd);

    const onResize = () => {
      const w = Math.max(mount.clientWidth, 300);
      const h = Math.max(mount.clientHeight, 340);
      renderer.setSize(w, h);
      const nextAspect = w / h;
      const nextScale = nextAspect < 0.9 ? 1.45 : nextAspect < 1.2 ? 1.2 : 1;
      camera.aspect = nextAspect;
      camera.position.set(11.5 * nextScale, 5.2 * nextScale, 13.5 * nextScale);
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let t = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (!interacting) {
        t += 0.004;
        cloud.rotation.y = -0.35 + Math.sin(t) * 0.25;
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
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <section className="relative h-[380px] w-full overflow-hidden bg-[#090B12] sm:h-[540px] lg:h-[660px]">
      <div ref={mountRef} className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-4 right-4 rounded-full border border-white/15 bg-[#090B12]/75 px-3 py-1.5 text-[10px] font-medium tracking-wider text-white/70 backdrop-blur-sm sm:bottom-5 sm:right-6 sm:px-3.5 sm:text-[11px]">
        Drag to rotate 3D PET-Bottle School
      </div>
    </section>
  );
}
