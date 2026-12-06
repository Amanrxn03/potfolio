import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getQualityProfile, type QualityProfile } from '../../lib/webgl';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

interface StageProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  quality: QualityProfile;
}

const backdropVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const backdropFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p *= 2.04;
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv;
    vec2 mouseOffset = (uMouse * 0.5 + 0.5);
    float distToMouse = distance(uv, mouseOffset);

    float n1 = fbm(uv * 2.4 + vec2(uTime * 0.035, -uScroll * 0.45));
    float n2 = fbm(uv * 4.1 - vec2(uTime * 0.02, n1 * 0.8));

    vec3 obsidian = vec3(0.020, 0.022, 0.030);
    vec3 slate = vec3(0.055, 0.068, 0.095);
    vec3 cyanTint = vec3(0.06, 0.42, 0.62);

    float glow = smoothstep(0.65, 0.0, distToMouse) * 0.35;
    float ribbon = smoothstep(0.45, 0.82, n2) * 0.25;

    vec3 color = mix(obsidian, slate, n1 * 0.65);
    color += cyanTint * (glow + ribbon * 0.55);

    // Subtle vignette
    float vig = smoothstep(0.95, 0.22, distance(uv, vec2(0.5)));
    color *= mix(0.65, 1.0, vig);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function ShaderBackdrop({
  scrollProgressRef,
  mouseRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { viewport } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uMouse.value.lerp(
      new THREE.Vector2(mouseRef.current.x, mouseRef.current.y),
      0.06
    );
    matRef.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uScroll.value,
      scrollProgressRef.current,
      0.08
    );
  });

  return (
    <mesh position={[0, 0, -14]} scale={[viewport.width * 6, viewport.height * 6, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={backdropVertexShader}
        fragmentShader={backdropFragmentShader}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

function InstancedLightMotes({
  count,
  scrollProgressRef,
  mouseRef,
}: {
  count: number;
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((i * 7331 + 19283) % 233280) / 233280;
      const r3 = ((i * 3571 + 81799) % 233280) / 233280;
      return {
        x: (r1 - 0.5) * 26,
        y: (r2 - 0.5) * 18,
        z: (r3 - 0.5) * 14 - 3,
        speed: 0.15 + r1 * 0.45,
        phase: r2 * Math.PI * 2,
        scale: 0.007 + r3 * 0.020,
      };
    });
  }, [count]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const mx = mouseRef.current.x * 7;
    const my = mouseRef.current.y * 4.5;
    const scrollProgress = scrollProgressRef.current;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const depthParallax = scrollProgress * (1.2 + (p.z + 10) * 0.08);
      const baseX = p.x + Math.sin(t * p.speed + p.phase) * 0.45;
      const baseY = p.y + Math.cos(t * p.speed * 0.8 + p.phase) * 0.45 + depthParallax;

      const dx = baseX - mx;
      const dy = baseY - my;
      const distSq = dx * dx + dy * dy + 0.35;
      const force = Math.min(1.1, 2.0 / distSq);

      dummy.position.set(baseX + dx * force * 0.22, baseY + dy * force * 0.22, p.z);
      const pulse = 0.75 + 0.35 * Math.sin(t * 1.4 + p.phase);
      dummy.scale.setScalar(p.scale * pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (count <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial color="#bae6fd" transparent opacity={0.36} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  );
}

function CameraRig({
  scrollProgressRef,
  mouseRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    const targetX = mouseRef.current.x * 0.65;
    const targetY = mouseRef.current.y * 0.4 - scrollProgressRef.current * 1.1;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.04);
    state.camera.lookAt(0, targetY * 0.25, -4);

    if (lightRef.current) {
      lightRef.current.position.x = THREE.MathUtils.lerp(lightRef.current.position.x, mouseRef.current.x * 6, 0.08);
      lightRef.current.position.y = THREE.MathUtils.lerp(lightRef.current.position.y, mouseRef.current.y * 4, 0.08);
    }
  });

  return (
    <>
      <ambientLight intensity={0.25} />
      <pointLight ref={lightRef} position={[0, 0, 4]} intensity={2.5} color="#38bdf8" distance={18} />
    </>
  );
}

function Scene({ scrollProgressRef, mouseRef, quality }: StageProps) {
  return (
    <>
      <CameraRig scrollProgressRef={scrollProgressRef} mouseRef={mouseRef} />
      {quality.enableShaders && <ShaderBackdrop scrollProgressRef={scrollProgressRef} mouseRef={mouseRef} />}
      <InstancedLightMotes
        count={quality.particleCount}
        scrollProgressRef={scrollProgressRef}
        mouseRef={mouseRef}
      />
    </>
  );
}

export function AmbientStageCanvas({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const [quality, setQuality] = useState<QualityProfile>(() => getQualityProfile());
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const updateQuality = () => setQuality(getQualityProfile());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener('change', updateQuality);
    window.addEventListener('resize', updateQuality);

    const onPointerMove = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      mq.removeEventListener('change', updateQuality);
      window.removeEventListener('resize', updateQuality);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const fallbackBg = (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(15,23,42,0.5),#050507_70%)]"
    />
  );

  if (!quality.webglSupported || quality.reducedMotion) {
    return fallbackBg;
  }

  return (
    <WebGLErrorBoundary fallback={fallbackBg}>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <Canvas
          dpr={quality.dpr}
          camera={{ position: [0, 0, 7], fov: 50 }}
          gl={{ antialias: quality.tier === 'high', powerPreference: 'high-performance', alpha: false }}
        >
          <color attach="background" args={['#050507']} />
          <Scene scrollProgressRef={scrollProgressRef} mouseRef={mouseRef} quality={quality} />
        </Canvas>
        <div className="film-grain pointer-events-none fixed inset-0 opacity-25 mix-blend-overlay" />
      </div>
    </WebGLErrorBoundary>
  );
}
