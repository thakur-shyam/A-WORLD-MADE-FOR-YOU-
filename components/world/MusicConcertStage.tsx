'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MusicConcertStageProps {
  isDancing: boolean;
  isMusicPlaying: boolean;
}

export function MusicConcertStage({ isDancing, isMusicPlaying }: MusicConcertStageProps) {
  const beamLeftRef = useRef<THREE.Mesh>(null);
  const beamRightRef = useRef<THREE.Mesh>(null);
  const tilesGroupRef = useRef<THREE.Group>(null);
  const notesRef = useRef<THREE.Points>(null);

  const active = isDancing || isMusicPlaying;

  const tileColors = useMemo(
    () => ['#ff5d8f', '#ffd384', '#c77dff', '#ff8fab', '#72efdd'],
    []
  );

  const notePositions = useMemo(() => {
    const arr = new Float32Array(56 * 3);
    for (let i = 0; i < 56; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 11;
      arr[i * 3 + 1] = 1 + Math.random() * 6.5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 7.5;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (beamLeftRef.current) {
      beamLeftRef.current.rotation.z = -0.35 + Math.sin(t * (active ? 2.2 : 0.8)) * 0.35;
    }
    if (beamRightRef.current) {
      beamRightRef.current.rotation.z = 0.35 - Math.sin(t * (active ? 2.2 : 0.8)) * 0.35;
    }
    if (tilesGroupRef.current) {
      tilesGroupRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const wave = Math.sin(t * (active ? 5.5 : 1.5) + idx * 0.7);
        mat.emissiveIntensity = active ? 0.55 + Math.max(0, wave) * 1.1 : 0.28 + Math.max(0, wave) * 0.22;
      });
    }
    if (notesRef.current) {
      const arr = notesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < 56; i++) {
        // Gentle falling Snowman snow-sparkles when dancing!
        arr[i * 3 + 1] += isDancing ? -0.022 : active ? 0.018 : 0.008;
        arr[i * 3] += Math.sin(t + i) * 0.004;
        if (arr[i * 3 + 1] < 0.8) arr[i * 3 + 1] = 7.4;
        if (arr[i * 3 + 1] > 7.5) arr[i * 3 + 1] = 1.0;
      }
      notesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group position={[-13, 0, -18]} rotation={[0, 0.38, 0]}>
      {/* Main stage platform */}
      <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
        <boxGeometry args={[12.5, 0.56, 8.8]} />
        <meshStandardMaterial color="#1f1b38" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Glowing stage rim trim */}
      <mesh position={[0, 0.56, 4.42]}>
        <boxGeometry args={[12.5, 0.1, 0.12]} />
        <meshStandardMaterial color="#ff8fab" emissive="#ff4275" emissiveIntensity={active ? 2.1 : 1.0} />
      </mesh>

      {/* Illuminated Dance Floor Grid */}
      <group ref={tilesGroupRef} position={[0, 0.58, 0.9]}>
        {[-3, -1.5, 0, 1.5, 3].map((x, xi) =>
          [-1.5, 0, 1.5].map((z, zi) => {
            const c = tileColors[(xi + zi) % tileColors.length];
            return (
              <mesh key={`${xi}-${zi}`} position={[x, 0, z]}>
                <boxGeometry args={[1.32, 0.04, 1.32]} />
                <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.45} roughness={0.25} />
              </mesh>
            );
          })
        )}
      </group>

      {/* Twin large concert speaker towers */}
      {[-5.3, 5.3].map((x) => (
        <group key={x} position={[x, 2.35, -3.1]}>
          <mesh castShadow>
            <boxGeometry args={[2.1, 3.8, 1.6]} />
            <meshStandardMaterial color="#171626" roughness={0.5} metalness={0.4} />
          </mesh>
          {/* Glowing subwoofer rings */}
          {[0.8, -0.75].map((y) => (
            <group key={y} position={[0, y, 0.82]}>
              <mesh>
                <torusGeometry args={[0.56, 0.07, 10, 24]} />
                <meshStandardMaterial
                  color="#ff8fab"
                  emissive="#ff4275"
                  emissiveIntensity={active ? 1.8 : 0.7}
                />
              </mesh>
              <mesh>
                <circleGeometry args={[0.48, 20]} />
                <meshStandardMaterial color="#252338" roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Overhead Stage Truss Arch */}
      <mesh position={[-5.3, 3.4, -3.1]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 6.2, 8]} />
        <meshStandardMaterial color="#3c3a5c" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[5.3, 3.4, -3.1]} castShadow>
        <cylinderGeometry args={[0.14, 0.14, 6.2, 8]} />
        <meshStandardMaterial color="#3c3a5c" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 6.45, -3.1]}>
        <boxGeometry args={[11.2, 0.28, 0.28]} />
        <meshStandardMaterial color="#3c3a5c" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Glowing backdrop neon sign bar */}
      <mesh position={[0, 4.9, -3.3]}>
        <boxGeometry args={[6.4, 0.2, 0.1]} />
        <meshStandardMaterial color="#ffd384" emissive="#ff9ebb" emissiveIntensity={1.6} />
      </mesh>

      {/* Sweeping colorful spotlight beams */}
      <mesh ref={beamLeftRef} position={[-3.2, 4.0, -2.5]}>
        <coneGeometry args={[2.1, 6.2, 20, 1, true]} />
        <meshBasicMaterial
          color="#ff6b9d"
          transparent
          opacity={active ? 0.18 : 0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={beamRightRef} position={[3.2, 4.0, -2.5]}>
        <coneGeometry args={[2.1, 6.2, 20, 1, true]} />
        <meshBasicMaterial
          color="#c77dff"
          transparent
          opacity={active ? 0.18 : 0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Floating sparkling music / Snowman snowfall particles */}
      <points ref={notesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[notePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={isDancing ? '#f0f7ff' : '#ffd384'}
          size={isDancing ? 0.24 : 0.22}
          transparent
          opacity={active ? 0.92 : 0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <pointLight color="#ff7aa8" intensity={active ? 28 : 14} distance={18} decay={2} position={[0, 5.2, 0.5]} />
      <pointLight color="#c77dff" intensity={active ? 20 : 10} distance={16} decay={2} position={[0, 4.5, -1.5]} />
    </group>
  );
}
