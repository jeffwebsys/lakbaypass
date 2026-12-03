'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface HeroWordMetric {
  text: string;
  x: number; // center X relative to .hero-title-stage left
  y: number; // center Y relative to .hero-title-stage top
  width: number;
  height: number;
  fontSize: number;
  fontWeight: string;
  fontFamily: string;
  letterSpacing: string;
  color: string;
}

export interface HeroTitle3DProps {
  stageWidth: number;
  stageHeight: number;
  words: HeroWordMetric[];
  triggerCount: number;
  onReady: () => void;
  onError: () => void;
}

const BLEED_X = 48;
const BLEED_Y = 56;
const WORD_PAD_X = 10;
const WORD_PAD_Y = 14;
const PARTICLE_COUNT = 96;

const WORD_VERT = /* glsl */ `
  uniform float uWaveAmp;
  uniform float uWavePhase;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float edgeTaper = 0.5 + 0.5 * cos((uv.y - 0.5) * 3.14159265);
    pos.z += sin(uv.x * 6.2831853 + uWavePhase) * uWaveAmp * edgeTaper;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WORD_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform float uGlow;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.01) discard;
    vec3 col = mix(uBaseColor, uAccentColor, clamp(uGlow, 0.0, 0.92));
    gl_FragColor = vec4(col, tex.a);
  }
`;

const PARTICLE_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = color;
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (600.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float dist = length(c);
    float alpha = (1.0 - smoothstep(0.24, 0.5, dist)) * vAlpha;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

interface WordInstance {
  group: THREE.Group;
  frontMat: THREE.ShaderMaterial;
  frontGeo: THREE.PlaneGeometry;
  backingMats: THREE.MeshBasicMaterial[];
  texture: THREE.CanvasTexture;
  baseX: number;
  baseY: number;
}

interface ParticleSim {
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
  positions: Float32Array;
  velocities: Float32Array;
  alphas: Float32Array;
  sizes: Float32Array;
  active: boolean;
  startTime: number;
}

function createWordTexture(word: HeroWordMetric, dpr: number): THREE.CanvasTexture {
  const w = Math.max(2, Math.ceil(word.width + WORD_PAD_X * 2));
  const h = Math.max(2, Math.ceil(word.height + WORD_PAD_Y * 2));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * dpr);
  canvas.height = Math.ceil(h * dpr);

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    ctx.font = `${word.fontWeight} ${word.fontSize}px ${word.fontFamily}`;
    if ('letterSpacing' in ctx && word.letterSpacing && word.letterSpacing !== 'normal') {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = word.letterSpacing;
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word.text, w / 2, h / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

export function HeroTitle3D({
  stageWidth,
  stageHeight,
  words,
  triggerCount,
  onReady,
  onError,
}: HeroTitle3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<{
    startTime: number;
    mode: number;
    triggerCount: number;
    pendingBurst: boolean;
  }>({
    startTime: performance.now(),
    mode: Math.max(0, triggerCount - 1) % 3,
    triggerCount,
    pendingBurst: true,
  });

  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  // Trigger a fresh animation mode immediately when the mascot is tapped again
  useEffect(() => {
    if (triggerCount <= 0) return;
    animRef.current.startTime = performance.now();
    animRef.current.mode = (triggerCount - 1) % 3;
    animRef.current.triggerCount = triggerCount;
    animRef.current.pendingBurst = true;
  }, [triggerCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || stageWidth <= 0 || stageHeight <= 0 || words.length === 0) return;

    const canvasW = Math.max(1, Math.round(stageWidth + BLEED_X * 2));
    const canvasH = Math.max(1, Math.round(stageHeight + BLEED_Y * 2));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onErrorRef.current();
      return;
    }

    renderer.setPixelRatio(dpr);
    renderer.setSize(canvasW, canvasH, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const fov = 35;
    const camera = new THREE.PerspectiveCamera(fov, canvasW / canvasH, 1, 3000);
    camera.position.z = canvasH / (2 * Math.tan((fov * Math.PI) / 360));

    const wordRootGroup = new THREE.Group();
    scene.add(wordRootGroup);

    const easytripColor = new THREE.Color('#168052');
    const autosweepColor = new THREE.Color('#1677B8');
    const backingPaletteHex = ['#168052', '#2e2e2e', '#9ca3af'];
    const backingOffsets = [-2.4, -4.8, -7.2];

    const wordInstances: WordInstance[] = words.map((word, idx) => {
      const texture = createWordTexture(word, dpr);
      const planeW = Math.max(2, word.width + WORD_PAD_X * 2);
      const planeH = Math.max(2, word.height + WORD_PAD_Y * 2);
      const frontGeo = new THREE.PlaneGeometry(planeW, planeH, 18, 4);

      const accent = idx % 2 === 0 ? easytripColor : autosweepColor;
      const baseColor = new THREE.Color(word.color || '#111111');

      const frontMat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: texture },
          uBaseColor: { value: baseColor },
          uAccentColor: { value: accent },
          uWaveAmp: { value: 0 },
          uWavePhase: { value: 0 },
          uGlow: { value: 0 },
        },
        vertexShader: WORD_VERT,
        fragmentShader: WORD_FRAG,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const group = new THREE.Group();
      const baseX = word.x - stageWidth / 2;
      const baseY = stageHeight / 2 - word.y;
      group.position.set(baseX, baseY, 0);

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      frontMesh.renderOrder = 2;
      group.add(frontMesh);

      const backingMats: THREE.MeshBasicMaterial[] = backingOffsets.map((zOff, layerIdx) => {
        const tintHex =
          layerIdx === 0 ? (idx % 2 === 0 ? '#168052' : '#1677B8') : backingPaletteHex[layerIdx];
        const bMat = new THREE.MeshBasicMaterial({
          map: texture,
          color: new THREE.Color(tintHex),
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const bMesh = new THREE.Mesh(frontGeo, bMat);
        bMesh.position.z = zOff;
        bMesh.renderOrder = 1;
        group.add(bMesh);
        return bMat;
      });

      wordRootGroup.add(group);

      return {
        group,
        frontMat,
        frontGeo,
        backingMats,
        texture,
        baseX,
        baseY,
      };
    });

    // GPU RFID spark particle system
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(PARTICLE_COUNT * 3);
    const pVelocities = new Float32Array(PARTICLE_COUNT * 3);
    const pColors = new Float32Array(PARTICLE_COUNT * 3);
    const pSizes = new Float32Array(PARTICLE_COUNT);
    const pAlphas = new Float32Array(PARTICLE_COUNT);

    const sparkPalette = [
      new THREE.Color('#168052'),
      new THREE.Color('#1677B8'),
      new THREE.Color('#E9A92A'),
    ];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const c = sparkPalette[i % sparkPalette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
      pSizes[i] = 4.5 + (i % 5) * 1.4;
      pAlphas[i] = 0;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
    pGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pAlphas, 1));

    const pMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      vertexColors: true,
    });

    const points = new THREE.Points(pGeo, pMat);
    points.renderOrder = 3;
    scene.add(points);

    const particleSim: ParticleSim = {
      geometry: pGeo,
      material: pMat,
      positions: pPositions,
      velocities: pVelocities,
      alphas: pAlphas,
      sizes: pSizes,
      active: false,
      startTime: 0,
    };

    const spawnBurst = (now: number) => {
      const originY = stageHeight / 2 + 18;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76; // downward fan
        const speed = 130 + Math.random() * 240;
        particleSim.positions[i * 3] = (Math.random() - 0.5) * 38;
        particleSim.positions[i * 3 + 1] = originY + (Math.random() - 0.5) * 10;
        particleSim.positions[i * 3 + 2] = 18 + Math.random() * 26;

        particleSim.velocities[i * 3] = Math.cos(angle) * speed * (stageWidth / 340);
        particleSim.velocities[i * 3 + 1] = Math.sin(angle) * speed * 0.85;
        particleSim.velocities[i * 3 + 2] = (Math.random() - 0.5) * 70;
        particleSim.alphas[i] = 0.95;
      }
      particleSim.active = true;
      particleSim.startTime = now;
      (particleSim.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (particleSim.geometry.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
    };

    let targetRotX = 0;
    let targetRotY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetRotY = nx * 0.08;
      targetRotX = -ny * 0.06;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let prevTime = performance.now();
    let readySignaled = false;

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      if (animRef.current.pendingBurst) {
        animRef.current.pendingBurst = false;
        spawnBurst(now);
      }

      const elapsed = (now - animRef.current.startTime) / 1000;
      const mode = animRef.current.mode;

      wordInstances.forEach((inst, idx) => {
        const delay = idx * 0.065;
        const localT = Math.max(0, elapsed - delay);

        let zOffset = 0;
        let yOffset = 0;
        let rotX = 0;
        let rotY = 0;
        let rotZ = 0;
        let waveAmp = 0;
        let wavePhase = 0;
        let glow = 0;

        if (mode === 0) {
          // Mode 0: RFID Wave & 3D Spring Lift
          const dur = 1.25;
          if (localT > 0 && localT < dur) {
            const p = localT / dur;
            const env = Math.sin(p * Math.PI) * Math.exp(-p * 1.45);
            zOffset = 46 * env;
            yOffset = 10 * Math.sin(p * Math.PI * 1.5) * Math.exp(-p * 2.1);
            rotX = -0.34 * Math.sin(p * Math.PI * 2) * Math.exp(-p * 1.7);
            rotY = (idx % 2 === 0 ? 1 : -1) * 0.24 * env;
            rotZ = (idx % 2 === 0 ? -1 : 1) * 0.04 * env;
            glow = Math.max(0, Math.sin(p * Math.PI)) * 0.9;
          }
        } else if (mode === 1) {
          // Mode 1: GLSL Kinetic Ripple
          const dur = 1.35;
          if (localT > 0 && localT < dur) {
            const p = localT / dur;
            const env = Math.sin(p * Math.PI) * Math.exp(-p * 1.15);
            waveAmp = 18 * env;
            wavePhase = localT * 11.5 - idx * 0.85;
            zOffset = 32 * env;
            rotX = 0.22 * Math.sin(p * Math.PI * 2) * Math.exp(-p * 1.4);
            rotY = 0.16 * Math.cos(p * Math.PI * 2) * env;
            glow = Math.max(0, Math.sin(p * Math.PI)) * 0.85;
          }
        } else {
          // Mode 2: Expressway Gantry Split-Flap Roll
          const dur = 1.45;
          if (localT > 0 && localT < dur) {
            const p = localT / dur;
            // Smooth cubic out with subtle spring settle
            const easeOut = 1 - Math.pow(1 - p, 3);
            const overshoot = Math.sin(p * Math.PI * 3) * 0.12 * (1 - p);
            rotX = -(easeOut * Math.PI * 2 + overshoot);
            zOffset = 34 * Math.sin(p * Math.PI);
            rotY = (idx % 2 === 0 ? 0.12 : -0.12) * Math.sin(p * Math.PI);
            glow = Math.max(0, Math.sin(p * Math.PI)) * 0.88;
          }
        }

        inst.group.position.set(inst.baseX, inst.baseY + yOffset, zOffset);
        inst.group.rotation.set(rotX, rotY, rotZ);

        inst.frontMat.uniforms.uWaveAmp.value = waveAmp;
        inst.frontMat.uniforms.uWavePhase.value = wavePhase;
        inst.frontMat.uniforms.uGlow.value = glow;

        const motionIntensity = Math.min(
          1,
          Math.abs(rotX) * 1.8 + Math.abs(rotY) * 1.8 + Math.abs(zOffset) / 42
        );
        inst.backingMats.forEach((bMat, layerIdx) => {
          bMat.opacity = motionIntensity * (layerIdx === 0 ? 0.55 : layerIdx === 1 ? 0.42 : 0.28);
        });
      });

      // Update RFID spark particles
      if (particleSim.active) {
        const pElapsed = (now - particleSim.startTime) / 1000;
        const pDur = 1.15;
        if (pElapsed >= pDur) {
          particleSim.active = false;
          particleSim.alphas.fill(0);
        } else {
          const fade = Math.pow(1 - pElapsed / pDur, 1.35);
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            particleSim.velocities[i * 3 + 1] -= 260 * dt;
            particleSim.positions[i * 3] += particleSim.velocities[i * 3] * dt;
            particleSim.positions[i * 3 + 1] += particleSim.velocities[i * 3 + 1] * dt;
            particleSim.positions[i * 3 + 2] += particleSim.velocities[i * 3 + 2] * dt;
            particleSim.alphas[i] = fade * 0.92;
          }
          (particleSim.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        }
        (particleSim.geometry.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
      }

      // Smooth cursor parallax
      wordRootGroup.rotation.x += (targetRotX - wordRootGroup.rotation.x) * 0.08;
      wordRootGroup.rotation.y += (targetRotY - wordRootGroup.rotation.y) * 0.08;

      renderer.render(scene, camera);

      if (!readySignaled) {
        readySignaled = true;
        onReadyRef.current();
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      wordInstances.forEach((inst) => {
        inst.frontGeo.dispose();
        inst.frontMat.dispose();
        inst.backingMats.forEach((m) => m.dispose());
        inst.texture.dispose();
      });
      particleSim.geometry.dispose();
      particleSim.material.dispose();
      renderer.dispose();
    };
  }, [stageWidth, stageHeight, words]);

  const canvasW = Math.max(1, Math.round(stageWidth + BLEED_X * 2));
  const canvasH = Math.max(1, Math.round(stageHeight + BLEED_Y * 2));

  return (
    <canvas
      ref={canvasRef}
      className="hero-title-3d-canvas"
      aria-hidden="true"
      style={{
        left: `${-BLEED_X}px`,
        top: `${-BLEED_Y}px`,
        width: `${canvasW}px`,
        height: `${canvasH}px`,
      }}
    />
  );
}
