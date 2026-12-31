'use client';

import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MEMORY_PHOTOS } from '@/lib/memories';

interface PhotoGallery3DProps {
  onInteract: () => void;
  onSelectPhoto: (index: number) => void;
}

function FramedPhoto({
  src,
  position,
  rotationY,
  fallbackColor,
  onClick,
}: {
  src: string;
  position: [number, number, number];
  rotationY: number;
  fallbackColor: string;
  onClick: () => void;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      src,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        setTexture(tex);
      },
      undefined,
      () => {
        // Gracefully keep fallback tint if an image fails to load
      }
    );
    return () => {
      active = false;
    };
  }, [src]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Outer warm gold frame */}
      <mesh castShadow>
        <boxGeometry args={[1.95, 1.48, 0.14]} />
        <meshStandardMaterial color="#d8a85c" metalness={0.75} roughness={0.28} />
      </mesh>
      {/* Inner photo canvas rendered as a real 3D texture */}
      <mesh position={[0, 0, 0.085]}>
        <planeGeometry args={[1.68, 1.24]} />
        {texture ? (
          <meshStandardMaterial
            map={texture}
            roughness={0.45}
            metalness={0.05}
            emissive="#ffffff"
            emissiveMap={texture}
            emissiveIntensity={0.18}
          />
        ) : (
          <meshStandardMaterial
            color={fallbackColor}
            emissive={fallbackColor}
            emissiveIntensity={0.3}
            roughness={0.5}
          />
        )}
      </mesh>
    </group>
  );
}

export function PhotoGallery3D({ onInteract, onSelectPhoto }: PhotoGallery3DProps) {
  const glowRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (glowRingRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 1.8) * 0.04;
      glowRingRef.current.scale.set(s, s, 1);
    }
  });

  // 5 framed displays arranged in a welcoming U-shape pavilion
  const frameConfigs: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-2.4, 2.35, -3.9], rotY: 0 },
    { pos: [0, 2.35, -4.1], rotY: 0 },
    { pos: [2.4, 2.35, -3.9], rotY: 0 },
    { pos: [-4.2, 2.35, -1.2], rotY: Math.PI / 2.2 },
    { pos: [4.2, 2.35, -1.2], rotY: -Math.PI / 2.2 },
  ];

  return (
    <group position={[22, 0, 3]} rotation={[0, -Math.PI / 2, 0]}>
      {/* Elegant marble gallery floor */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[10.8, 0.16, 10.6]} />
        <meshStandardMaterial color="#342c4c" roughness={0.45} metalness={0.15} />
      </mesh>
      {/* Velvet rose runner carpet */}
      <mesh position={[0, 0.17, 0.5]} receiveShadow>
        <boxGeometry args={[2.6, 0.03, 8.2]} />
        <meshStandardMaterial color="#6e2444" roughness={0.85} />
      </mesh>

      {/* Open-air gallery pavilion walls */}
      <mesh position={[0, 2.4, -4.6]} castShadow receiveShadow>
        <boxGeometry args={[9.4, 4.6, 0.35]} />
        <meshStandardMaterial color="#ebe2f5" roughness={0.55} />
      </mesh>
      <mesh position={[-4.7, 2.4, -1.2]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 4.6, 6.8]} />
        <meshStandardMaterial color="#e4daf0" roughness={0.55} />
      </mesh>
      <mesh position={[4.7, 2.4, -1.2]} castShadow receiveShadow>
        <boxGeometry args={[0.35, 4.6, 6.8]} />
        <meshStandardMaterial color="#e4daf0" roughness={0.55} />
      </mesh>

      {/* Glowing curved overhead beams */}
      {[-3, 0, 3].map((z) => (
        <mesh key={z} position={[0, 4.75, z - 0.5]} castShadow>
          <boxGeometry args={[9.8, 0.25, 0.35]} />
          <meshStandardMaterial color="#f5edf8" emissive="#e0aaff" emissiveIntensity={0.35} />
        </mesh>
      ))}

      {/* Corner glowing pillars */}
      {[
        [-4.55, 2.4, 4.4],
        [4.55, 2.4, 4.4],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.25, 0.3, 4.6, 12]} />
            <meshStandardMaterial color="#f3ecf7" roughness={0.45} />
          </mesh>
          <mesh position={[0, 2.42, 0]}>
            <sphereGeometry args={[0.22, 10, 10]} />
            <meshStandardMaterial color="#ffe8c2" emissive="#ffd384" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}

      {/* Framed 3D Photo Displays (native Three.js textures — zero <Html> issues) */}
      {MEMORY_PHOTOS.slice(0, 5).map((photo, idx) => {
        const cfg = frameConfigs[idx];
        return (
          <FramedPhoto
            key={photo.id}
            src={photo.src}
            position={cfg.pos}
            rotationY={cfg.rotY}
            fallbackColor={idx % 2 === 0 ? '#4d234a' : '#2d2459'}
            onClick={() => onSelectPhoto(idx)}
          />
        );
      })}

      {/* Center glowing podium ring to open full gallery */}
      <group
        position={[0, 0.2, 2.2]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract();
        }}
      >
        <mesh ref={glowRingRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.95, 1.35, 32]} />
          <meshBasicMaterial color="#e0aaff" transparent opacity={0.45} />
        </mesh>
      </group>

      {/* Soft warm gallery lighting */}
      <pointLight color="#f0d6ff" intensity={18} distance={15} decay={2} position={[0, 4.2, -0.5]} />
      <pointLight color="#ffd384" intensity={9} distance={12} decay={2} position={[0, 3.8, 3.5]} />
    </group>
  );
}
