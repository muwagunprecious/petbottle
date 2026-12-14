'use client';

import { useEffect, useRef, useState } from 'react';

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface DepthResult {
  depth?: { data?: ArrayLike<number>; width?: number; height?: number; toCanvas?: () => HTMLCanvasElement };
  width?: number;
  height?: number;
  data?: ArrayLike<number>;
}

function resizeCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  canvas.width = width;
  canvas.height = height;
}

export default function PointCloudStudio() {
  const mountRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const depthCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const depthValuesRef = useRef<Uint8ClampedArray | null>(null);
  const depthIntensityRef = useRef(1);
  const pointSizeRef = useRef(2);

  const [depthIntensity, setDepthIntensity] = useState(1);
  const [pointSize, setPointSize] = useState(2);
  const [threshold, setThreshold] = useState(18);
  const [embedded, setEmbedded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('Choose an image or use the campaign vehicle photograph.');
  const [modelProgress, setModelProgress] = useState<number | null>(null);
  const [sourceName, setSourceName] = useState('Campaign vehicle');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') !== '1') return;
    setEmbedded(true);
    if (params.get('auto') === 'vehicle') {
      void generateFromSource('/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.58%20PM.jpeg', 'Campaign vehicle');
    }
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F2EEE4');
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(0, 0, 520);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;
    controlsRef.current = controls;

    const resize = () => {
      const rect = mount.getBoundingClientRect();
      renderer.setSize(Math.max(rect.width, 320), Math.max(rect.height, 420), false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      controls.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => { depthIntensityRef.current = depthIntensity; rebuildPointCloud(); }, [depthIntensity]);
  useEffect(() => { pointSizeRef.current = pointSize; rebuildPointCloud(); }, [pointSize]);
  useEffect(() => { rebuildPointCloud(); }, [threshold]);

  function rebuildPointCloud() {
    const source = sourceCanvasRef.current;
    const depth = depthCanvasRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!source || !depth || !scene || !camera) return;

    if (pointsRef.current) {
      scene.remove(pointsRef.current);
      pointsRef.current.geometry.dispose();
      (pointsRef.current.material as THREE.PointsMaterial).dispose();
    }

    const width = source.width;
    const height = source.height;
    const sourceCtx = source.getContext('2d', { willReadFrequently: true });
    const depthCtx = depth.getContext('2d', { willReadFrequently: true });
    if (!sourceCtx || !depthCtx) return;

    const rgb = sourceCtx.getImageData(0, 0, width, height).data;
    const depthImage = depthCtx.getImageData(0, 0, width, height).data;
    const positions: number[] = [];
    const colors: number[] = [];
    const step = 2;

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const i = (y * width + x) * 4;
        const gray = ((depthImage[i] ?? 0) + (depthImage[i + 1] ?? 0) + (depthImage[i + 2] ?? 0)) / 3;
        if (gray < threshold) continue;

        positions.push(x - width / 2, -(y - height / 2), (gray / 255 - 0.5) * 260 * depthIntensityRef.current);
        colors.push((rgb[i] ?? 0) / 255, (rgb[i + 1] ?? 0) / 255, (rgb[i + 2] ?? 0) / 255);
      }
    }

    if (!positions.length) {
      setStatus('No points passed the threshold. Lower the clean-framing threshold.');
      return;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: pointSizeRef.current,
      vertexColors: true,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.98,
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);
    pointsRef.current = points;

    camera.position.set(0, 0, Math.max(width, height) * 1.15);
    camera.lookAt(0, 0, 0);
    controlsRef.current?.target.set(0, 0, 0);
    controlsRef.current?.update();
    setStatus(`3D point cloud ready · ${(positions.length / 3).toLocaleString()} points`);
  }

  async function generateFromSource(sourceUrl: string, name: string) {
    setLoading(true);
    setStatus('Loading the depth model…');
    setSourceName(name);

    try {
      const image = new Image();
      image.decoding = 'async';
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('The image could not be loaded.'));
        image.src = sourceUrl;
      });

      const longestSide = 420;
      const scale = Math.min(longestSide / Math.max(image.naturalWidth, image.naturalHeight), 1);
      const width = Math.max(160, Math.round(image.naturalWidth * scale));
      const height = Math.max(160, Math.round(image.naturalHeight * scale));

      const sourceCanvas = document.createElement('canvas');
      resizeCanvas(sourceCanvas, width, height);
      sourceCanvas.getContext('2d')?.drawImage(image, 0, 0, width, height);
      sourceCanvasRef.current = sourceCanvas;

      const { pipeline, env } = await import('@huggingface/transformers');
      env.allowLocalModels = false;
      const wasm = env.backends.onnx.wasm;
      if (wasm) {
        wasm.numThreads = 1;
        wasm.proxy = false;
        wasm.simd = true;
      }

      const estimator = await pipeline('depth-estimation', 'Xenova/depth-anything-small-hf', {
        device: 'cpu',
        progress_callback: (progress: unknown) => {
          if (typeof progress === 'object' && progress !== null && 'progress' in progress) {
            const value = (progress as { progress?: unknown }).progress;
            if (typeof value === 'number') setModelProgress(Math.round(value));
          }
        },
      });

      setStatus('Estimating depth in your browser…');
      const output = await estimator(sourceUrl) as unknown as DepthResult[] | DepthResult;
      const result = Array.isArray(output) ? output[0] : output;
      if (!result) throw new Error('The model did not return a depth map.');

      const depthSource = (result.depth ?? result) as {
        data?: ArrayLike<number>;
        width?: number;
        height?: number;
        toCanvas?: () => HTMLCanvasElement;
      };
      const depthCanvas = document.createElement('canvas');
      resizeCanvas(depthCanvas, width, height);
      const depthCtx = depthCanvas.getContext('2d', { willReadFrequently: true });
      if (!depthCtx) throw new Error('Could not create the depth canvas.');

      if (depthSource.toCanvas) {
        const modelCanvas = depthSource.toCanvas();
        depthCtx.drawImage(modelCanvas, 0, 0, width, height);
      } else if (depthSource.data && depthSource.width && depthSource.height) {
        const data = depthSource.data;
        const temp = document.createElement('canvas');
        resizeCanvas(temp, depthSource.width, depthSource.height);
        const tempCtx = temp.getContext('2d');
        if (!tempCtx) throw new Error('Could not process depth data.');
        const imageData = tempCtx.createImageData(depthSource.width, depthSource.height);

        let min = Infinity;
        let max = -Infinity;
        for (let i = 0; i < data.length; i++) {
          const value = Number(data[i]);
          if (value < min) min = value;
          if (value > max) max = value;
        }
        const range = max - min || 1;
        for (let i = 0; i < data.length; i++) {
          const normalized = Math.round(((Number(data[i]) - min) / range) * 255);
          imageData.data[i * 4] = normalized;
          imageData.data[i * 4 + 1] = normalized;
          imageData.data[i * 4 + 2] = normalized;
          imageData.data[i * 4 + 3] = 255;
        }
        tempCtx.putImageData(imageData, 0, 0);
        depthCtx.drawImage(temp, 0, 0, width, height);
      } else {
        throw new Error('Unsupported depth-map result format.');
      }

      depthCanvasRef.current = depthCanvas;
      setModelProgress(null);
      rebuildPointCloud();
    } catch (error) {
      setModelProgress(null);
      setStatus(error instanceof Error ? error.message : 'Depth generation failed.');
    } finally {
      setLoading(false);
    }
  }

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatus('Please choose a JPG, PNG or WebP image.');
      return;
    }
    const url = URL.createObjectURL(file);
    void generateFromSource(url, file.name).finally(() => URL.revokeObjectURL(url));
  }

  return (
    <main className={`${embedded ? 'h-[520px] overflow-hidden' : 'min-h-screen'} bg-[#171717] text-white`}>
      {!embedded && (
      <header className="border-b border-white/10 bg-[#171717]">
        <div className="container flex h-[76px] items-center justify-between">
          <a href="/" className="display text-xl">THE BOTTLE<br /><span className="text-amber">&amp; THE BOOK</span></a>
          <p className="hidden text-xs font-bold uppercase tracking-[0.18em] text-white/55 md:block">Browser 3D Studio</p>
        </div>
      </header>
      )}

      <section className={embedded ? 'h-[520px]' : 'container grid min-h-[calc(100vh-76px)] gap-0 py-6 lg:grid-cols-[320px_minmax(0,1fr)]'}>
        {!embedded && (
        <aside className="border border-white/15 bg-[#201F1C] p-5 md:p-6">
          <p className="eyebrow text-amber">Depth lab</p>
          <h1 className="display mt-3 text-5xl leading-[.9]">IMAGE TO<br />POINT CLOUD.</h1>

          <div className="mt-7">
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
            <button type="button" disabled={loading} onClick={() => fileInputRef.current?.click()} className="btn btn-primary w-full">Upload image</button>
            <button type="button" disabled={loading} onClick={() => void generateFromSource('/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.58%20PM.jpeg', 'Campaign vehicle')} className="mt-3 w-full border border-white/20 px-4 py-3 text-sm font-bold hover:border-amber">Use campaign vehicle</button>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <label className="block text-sm font-bold">Depth intensity <span className="float-right text-amber">{depthIntensity.toFixed(1)}×</span>
              <input type="range" min="0" max="3" step="0.1" value={depthIntensity} onChange={(event) => setDepthIntensity(Number(event.target.value))} className="mt-3 w-full accent-[#F5A000]" />
            </label>
            <label className="mt-6 block text-sm font-bold">Point size <span className="float-right text-amber">{pointSize.toFixed(1)} px</span>
              <input type="range" min="0.5" max="8" step="0.5" value={pointSize} onChange={(event) => setPointSize(Number(event.target.value))} className="mt-3 w-full accent-[#F5A000]" />
            </label>
            <label className="mt-6 block text-sm font-bold">Clean framing threshold <span className="float-right text-amber">{threshold}</span>
              <input type="range" min="0" max="180" step="1" value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} className="mt-3 w-full accent-[#F5A000]" />
            </label>
          </div>

          <div className="mt-7 border-l-2 border-amber pl-4">
            <p className="text-xs uppercase tracking-widest text-white/45">Current source</p>
            <p className="mt-1 truncate text-sm font-bold">{sourceName}</p>
          </div>
        </aside>
        )}

        <div className={embedded ? 'relative h-[520px] border border-white/15' : 'relative min-h-[540px] border border-l-0 border-white/15'}>
          <div ref={mountRef} className="absolute inset-0" />
          {(loading || modelProgress !== null) && (
            <div className="absolute inset-0 grid place-items-center bg-[#171717]/80 backdrop-blur-sm">
              <div className="w-[min(320px,85%)] text-center">
                <div className="mx-auto h-12 w-12 animate-spin border-2 border-white/20 border-t-amber" />
                <p className="mt-5 text-sm font-bold">{modelProgress === null ? 'Preparing model…' : `Downloading model ${modelProgress}%`}</p>
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
            <p className="max-w-md border border-white/10 bg-[#171717]/80 px-3 py-2 text-xs text-white/75">{status}</p>
            <p className="hidden text-xs uppercase tracking-widest text-white/50 sm:block">Drag · Zoom · Pan</p>
          </div>
        </div>
      </section>
    </main>
  );
}
