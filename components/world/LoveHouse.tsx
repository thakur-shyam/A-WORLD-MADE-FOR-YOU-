'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface LoveHouseProps {
  onInteract: () => void;
  isNear: boolean;
}

export function LoveHouse({ onInteract, isNear }: LoveHouseProps) {
  const heartRef = useRef<THREE.Mesh>(null);
  const doorGlowRef = useRef<THREE.Mesh>(null);

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.45);
    s.bezierCurveTo(0.75, 0.05, 0.85, 0.78, 0.35, 0.88);
    s.bezierCurveTo(0.1, 0.92, 0.02, 0.72, 0, 0.6);
    s.bezierCurveTo(-0.02, 0.72, -0.1, 0.92, -0.35, 0.88);
    s.bezierCurveTo(-0.85, 0.78, -0.75, 0.05, 0, -0.45);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    geo.center();
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (heartRef.current) {
      const pulse = 1 + Math.sin(t * 2.4) * 0.07;
      heartRef.current.scale.set(pulse, pulse, pulse);
    }
    if (doorGlowRef.current) {
      const mat = doorGlowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = isNear ? 0.32 + Math.sin(t * 4) * 0.1 : 0.12;
    }
  });

  return (
    <group position={[-23, 0, 3]} rotation={[0, Math.PI / 2, 0]}>
      {/* Cobblestone garden terrace */}
      <mesh position={[0, 0.06, 1.4]} receiveShadow>
        <boxGeometry args={[10.5, 0.12, 10.5]} />
        <meshStandardMaterial color="#3c334a" roughness={0.85} />
      </mesh>

      {/* Main cozy cottage body */}
      <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 4.6, 6.2]} />
        <meshStandardMaterial color="#f5e7dc" roughness={0.78} />
      </mesh>

      {/* Lower stone trim */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[7.56, 0.9, 6.36]} />
        <meshStandardMaterial color="#8f7d99" roughness={0.85} />
      </mesh>

      {/* Pitched romantic rose-plum roof */}
      <mesh position={[0, 5.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[6.15, 3.3, 4]} />
        <meshStandardMaterial color="#7d2e53" roughness={0.68} />
      </mesh>

      {/* Cozy chimney */}
      <mesh position={[2.2, 6.6, -1.2]} castShadow>
        <boxGeometry args={[0.9, 2.2, 0.9]} />
        <meshStandardMaterial color="#6e566e" roughness={0.85} />
      </mesh>

      {/* Front porch roof & pillars */}
      <mesh position={[0, 3.35, 3.85]} castShadow>
        <boxGeometry args={[3.9, 0.25, 2.2]} />
        <meshStandardMaterial color="#7d2e53" roughness={0.65} />
      </mesh>
      {[-1.65, 1.65].map((x) => (
        <mesh key={x} position={[x, 1.72, 4.65]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 3.25, 10]} />
          <meshStandardMaterial color="#fff3e8" roughness={0.5} />
        </mesh>
      ))}

      {/* Interactive glowing wooden front door */}
      <group
        position={[0, 1.38, 3.16]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract();
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[1.65, 2.65, 0.18]} />
          <meshStandardMaterial color="#5c2d3f" roughness={0.55} />
        </mesh>
        {/* Glowing door border */}
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[1.78, 2.78, 0.04]} />
          <meshStandardMaterial
            color="#ffd384"
            emissive="#ff8fab"
            emissiveIntensity={isNear ? 1.6 : 0.7}
          />
        </mesh>
        {/* Brass heart knocker */}
        <mesh geometry={heartGeo} position={[0, 0.3, 0.16]} scale={0.34}>
          <meshStandardMaterial color="#ffd384" metalness={0.85} roughness={0.2} emissive="#ffaa44" emissiveIntensity={0.4} />
        </mesh>
        {/* Warm doorknob */}
        <mesh position={[0.52, -0.1, 0.16]}>
          <sphereGeometry args={[0.085, 10, 10]} />
          <meshStandardMaterial color="#ffd384" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Glowing golden heart sign above the porch */}
      <mesh ref={heartRef} geometry={heartGeo} position={[0, 4.35, 3.38]} scale={0.95}>
        <meshStandardMaterial
          color="#ff6b9d"
          emissive="#ff3366"
          emissiveIntensity={1.65}
          roughness={0.25}
        />
      </mesh>

      {/* Soft glowing warm windows */}
      {[-2.35, 2.35].map((x) => (
        <group key={x} position={[x, 2.1, 3.16]}>
          <mesh>
            <boxGeometry args={[1.38, 1.48, 0.14]} />
            <meshStandardMaterial color="#ffe4aa" emissive="#ffb85c" emissiveIntensity={1.7} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[0.1, 1.52, 0.06]} />
            <meshStandardMaterial color="#593545" />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[1.42, 0.1, 0.06]} />
            <meshStandardMaterial color="#593545" />
          </mesh>
        </group>
      ))}

      {/* Side windows */}
      {[-3.74, 3.74].map((x) => (
        <mesh key={x} position={[x, 2.2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[1.6, 1.5, 0.12]} />
          <meshStandardMaterial color="#ffe4aa" emissive="#ffb85c" emissiveIntensity={1.35} />
        </mesh>
      ))}

      {/* Soft interactive floor halo in front of door */}
      <mesh ref={doorGlowRef} position={[0, 0.14, 5.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.65, 32]} />
        <meshBasicMaterial color="#ff6b9d" transparent opacity={0.18} />
      </mesh>

      {/* Front garden roses */}
      {[
        [-3.2, 0.35, 4.9],
        [-2.4, 0.35, 5.3],
        [2.4, 0.35, 5.3],
        [3.2, 0.35, 4.9],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]}>
          <dodecahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#ff5d8f' : '#ff9ebb'}
            emissive="#8a1c44"
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}

      {/* Warm romantic house lighting */}
      <pointLight color="#ffcc80" intensity={16} distance={15} decay={2} position={[0, 3.1, 5.4]} />
    </group>
  );
}
