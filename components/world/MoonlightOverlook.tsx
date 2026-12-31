'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function HeartCenterLoveText() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 1024, 384);

      ctx.shadowColor = 'rgba(255, 66, 117, 0.95)';
      ctx.shadowBlur = 32;
      ctx.fillStyle = '#fff0f6';
      ctx.font = 'italic 700 108px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('I Love U', 512, 130);

      ctx.shadowColor = 'rgba(255, 200, 110, 0.95)';
      ctx.shadowBlur = 26;
      ctx.fillStyle = '#ffd98e';
      ctx.font = 'italic 700 116px Georgia, serif';
      ctx.fillText('Aachal ❤', 512, 260);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite position={[0, 4.35, -3.2]} scale={[6.8, 2.55, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

function NewYearSkySign({ visible }: { visible: boolean }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 1024, 240);
      ctx.shadowColor = 'rgba(255, 200, 100, 0.9)';
      ctx.shadowBlur = 28;
      ctx.font = '700 72px Georgia, serif';
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✨ Happy New Year 2027 ✨', 512, 92);

      ctx.shadowColor = 'rgba(255, 93, 143, 0.85)';
      ctx.shadowBlur = 18;
      ctx.font = 'italic 42px Georgia, serif';
      ctx.fillStyle = '#ffd1e1';
      ctx.fillText('Shyam ❤ Aachal • Forever Together', 512, 168);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  if (!visible) return null;
  return (
    <sprite position={[0, 10.6, -5.5]} scale={[12.5, 2.9, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

interface MoonlightOverlookProps {
  celebrating: boolean;
}

interface Burst {
  center: THREE.Vector3;
  color: string;
  phase: number;
  speed: number;
}

export function MoonlightOverlook({ celebrating }: MoonlightOverlookProps) {
  const heartRef = useRef<THREE.Mesh>(null);
  const floatingHeartsRef = useRef<THREE.Points>(null);
  const fireworksRef = useRef<THREE.Group>(null);

  const heartTubeGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3) * 0.28;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.28 + 4.4;
      pts.push(new THREE.Vector3(x, Math.max(0.25, y), 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.16, 12, true);
  }, []);

  const bursts: Burst[] = useMemo(
    () => [
      { center: new THREE.Vector3(-8, 13, -12), color: '#ff6b9d', phase: 0, speed: 0.7 },
      { center: new THREE.Vector3(8, 14.5, -10), color: '#ffd384', phase: 1.4, speed: 0.65 },
      { center: new THREE.Vector3(0, 16, -15), color: '#e0aaff', phase: 2.8, speed: 0.8 },
      { center: new THREE.Vector3(-12, 11.5, -8), color: '#72efdd', phase: 3.9, speed: 0.72 },
      { center: new THREE.Vector3(11.5, 12, -13), color: '#ff8fab', phase: 5.1, speed: 0.68 },
    ],
    []
  );

  const heartParticles = useMemo(() => {
    const arr = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 1] = 0.5 + Math.random() * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (heartRef.current) {
      const mat = heartRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = celebrating ? 2.1 + Math.sin(t * 4) * 0.5 : 1.15 + Math.sin(t * 1.8) * 0.25;
    }
    if (floatingHeartsRef.current) {
      const arr = floatingHeartsRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < 70; i++) {
        arr[i * 3 + 1] += celebrating ? 0.045 : 0.012;
        if (arr[i * 3 + 1] > 14) arr[i * 3 + 1] = 0.4;
      }
      floatingHeartsRef.current.geometry.attributes.position.needsUpdate = true;
    }
    if (fireworksRef.current) {
      fireworksRef.current.children.forEach((child, idx) => {
        const b = bursts[idx];
        const cycle = ((t * b.speed + b.phase) % 2.4) / 2.4;
        const scale = celebrating ? 0.4 + cycle * 4.2 : 0.25 + cycle * 1.8;
        child.scale.set(scale, scale, scale);
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = celebrating ? Math.max(0, 1 - cycle) * 0.95 : Math.max(0, 1 - cycle) * 0.28;
      });
    }
  });

  return (
    <group position={[0, 0, -34]}>
      {/* Elevated romantic circular terrace */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[7.2, 7.6, 0.28, 36]} />
        <meshStandardMaterial color="#3c2d52" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.29, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[6.8, 7.15, 42]} />
        <meshStandardMaterial color="#ff9ebb" emissive="#ff4275" emissiveIntensity={1.2} />
      </mesh>

      {/* Grand Glowing Heart Arch Framing the Moon */}
      <mesh ref={heartRef} geometry={heartTubeGeo} position={[0, 0, -3.5]}>
        <meshStandardMaterial
          color="#ff9ebb"
          emissive="#ff4275"
          emissiveIntensity={1.25}
          roughness={0.22}
        />
      </mesh>

      {/* Glowing "I Love U Aachal ❤" right inside the center of the Heart Arch! */}
      <HeartCenterLoveText />

      {/* Glowing 3D Happy New Year 2027 Sky Sign (hidden during hug so Moon "I Love U" shines cleanly) */}
      <NewYearSkySign visible={!celebrating} />

      {/* Cute romantic wooden bench */}
      <group position={[0, 0.3, -1.8]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[2.5, 0.14, 0.72]} />
          <meshStandardMaterial color="#704448" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.88, -0.32]} castShadow>
          <boxGeometry args={[2.5, 0.56, 0.12]} />
          <meshStandardMaterial color="#704448" roughness={0.75} />
        </mesh>
        {[-1.05, 1.05].map((x) => (
          <mesh key={x} position={[x, 0.22, 0]}>
            <boxGeometry args={[0.14, 0.44, 0.6]} />
            <meshStandardMaterial color="#2a2438" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Rising glowing hearts / sparkles */}
      <points ref={floatingHeartsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[heartParticles, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ff7aa8"
          size={celebrating ? 0.34 : 0.2}
          transparent
          opacity={celebrating ? 0.95 : 0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Animated Fireworks Bursts */}
      <group ref={fireworksRef}>
        {bursts.map((b, idx) => (
          <mesh key={idx} position={b.center}>
            <icosahedronGeometry args={[1, 1]} />
            <meshBasicMaterial
              color={b.color}
              wireframe
              transparent
              opacity={0.35}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      <pointLight
        color="#ff8fab"
        intensity={celebrating ? 32 : 16}
        distance={22}
        decay={2}
        position={[0, 5.2, -1]}
      />
    </group>
  );
}
