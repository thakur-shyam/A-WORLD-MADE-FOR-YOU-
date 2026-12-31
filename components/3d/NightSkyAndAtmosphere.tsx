'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

interface NightSkyAndAtmosphereProps {
  isLowEnd: boolean;
}

export function NightSkyAndAtmosphere({ isLowEnd }: NightSkyAndAtmosphereProps) {
  const moonHaloRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#060918') },
        midColor: { value: new THREE.Color('#131b3d') },
        horizonColor: { value: new THREE.Color('#2c1c44') },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = mix(horizonColor, midColor, smoothstep(-0.15, 0.25, h));
          col = mix(col, topColor, smoothstep(0.25, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  const particleCount = isLowEnd ? 110 : 240;

  const { positions, colors, speeds } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);
    const spd = new Float32Array(particleCount);
    const palette = [
      new THREE.Color('#ff8fab'),
      new THREE.Color('#ffd384'),
      new THREE.Color('#ffc2d6'),
      new THREE.Color('#e0aaff'),
    ];
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 5 + Math.random() * 40;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = 1 + Math.random() * 16;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      spd[i] = 0.35 + Math.random() * 0.65;
    }
    return { positions: pos, colors: col, speeds: spd };
  }, [particleCount]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (moonHaloRef.current) {
      const s = 1 + Math.sin(t * 0.6) * 0.045;
      moonHaloRef.current.scale.set(s, s, 1);
    }
    if (particlesRef.current) {
      const arr = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] += 0.008 * speeds[i];
        arr[i * 3] += Math.sin(t * 0.5 + i) * 0.004;
        if (arr[i * 3 + 1] > 18) {
          arr[i * 3 + 1] = 1.0;
        }
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Gradient midnight sky dome */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[170, 32, 20]} />
      </mesh>

      {/* Atmospheric fog for depth & softness */}
      <fog attach="fog" args={['#141533', 48, 138]} />

      {/* Stars */}
      <Stars
        radius={115}
        depth={45}
        count={isLowEnd ? 1200 : 2800}
        factor={3.6}
        saturation={0.25}
        fade
        speed={0.5}
      />

      {/* Giant Romantic Full Moon behind the northern overlook */}
      <group position={[0, 26, -78]}>
        <mesh>
          <sphereGeometry args={[10.5, 36, 36]} />
          <meshStandardMaterial
            color="#fff7e6"
            emissive="#ffe2b0"
            emissiveIntensity={1.35}
            roughness={0.85}
          />
        </mesh>
        {/* Outer soft moon glow halo */}
        <mesh ref={moonHaloRef}>
          <circleGeometry args={[18, 48]} />
          <meshBasicMaterial
            color="#ffd8b5"
            transparent
            opacity={0.14}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh>
          <circleGeometry args={[28, 48]} />
          <meshBasicMaterial
            color="#ff8fab"
            transparent
            opacity={0.055}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <pointLight color="#ffe9cc" intensity={85} distance={140} decay={1.2} />
      </group>

      {/* Soft dreamy ambient & directional moonlight */}
      <ambientLight intensity={0.42} color="#b8c4ff" />
      <hemisphereLight args={['#8aa1e6', '#2a1a35', 0.65]} />
      <directionalLight
        position={[18, 34, -24]}
        intensity={1.15}
        color="#ffe8d4"
        castShadow={!isLowEnd}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-near={5}
        shadow-camera-far={110}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-20, 18, 25]} intensity={0.45} color="#ff9ebb" />

      {/* Floating magical firefly / fairy particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.28}
          vertexColors
          transparent
          opacity={0.82}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
