'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function AmusementPark({ wheelAngleRef }: { wheelAngleRef: React.MutableRefObject<number> }) {
  const wheelRef = useRef<THREE.Group>(null);
  const carouselRef = useRef<THREE.Group>(null);

  const gondolaCount = 12;
  const wheelRadius = 6.2;
  const gondolaColors = ['#ff6b9d', '#ffd384', '#e0aaff', '#8ecae6'];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const angle = t * 0.28;
    wheelAngleRef.current = angle;
    if (wheelRef.current) {
      wheelRef.current.rotation.z = angle;
      // Keep gondolas hanging upright as the wheel rotates
      wheelRef.current.children.forEach((child) => {
        if (child.userData.isGondola) {
          child.rotation.z = -angle;
        }
      });
    }
    if (carouselRef.current) {
      carouselRef.current.rotation.y = t * 0.55;
    }
  });

  return (
    <group position={[14, 0, -19]} rotation={[0, -0.45, 0]}>
      {/* Warm paved park plaza */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[9.2, 9.5, 0.1, 40]} />
        <meshStandardMaterial color="#302849" roughness={0.8} />
      </mesh>

      {/* Iconic Romantic Ferris Wheel */}
      <group position={[2.2, 0, -2.5]}>
        {/* A-Frame support legs */}
        {[-1.3, 1.3].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh position={[-2.1, 4.1, 0]} rotation={[0, 0, -0.25]} castShadow>
              <cylinderGeometry args={[0.18, 0.26, 8.8, 10]} />
              <meshStandardMaterial color="#f5e6f0" roughness={0.45} metalness={0.35} />
            </mesh>
            <mesh position={[2.1, 4.1, 0]} rotation={[0, 0, 0.25]} castShadow>
              <cylinderGeometry args={[0.18, 0.26, 8.8, 10]} />
              <meshStandardMaterial color="#f5e6f0" roughness={0.45} metalness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Rotating wheel rim, spokes & gondolas */}
        <group ref={wheelRef} position={[0, 8.1, 0]}>
          {/* Front and back glowing rim rings */}
          {[-0.95, 0.95].map((z) => (
            <mesh key={z} position={[0, 0, z]}>
              <torusGeometry args={[wheelRadius, 0.14, 12, 48]} />
              <meshStandardMaterial
                color="#fff1d6"
                emissive="#ff9ebb"
                emissiveIntensity={1.15}
                metalness={0.4}
                roughness={0.25}
              />
            </mesh>
          ))}
          {/* Glowing center heart hub */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.85, 0.85, 2.3, 16]} />
            <meshStandardMaterial color="#ff5d8f" emissive="#ff3366" emissiveIntensity={1.4} />
          </mesh>

          {/* Spokes & gondolas */}
          {Array.from({ length: gondolaCount }).map((_, idx) => {
            const angle = (idx / gondolaCount) * Math.PI * 2;
            const gx = Math.cos(angle) * wheelRadius;
            const gy = Math.sin(angle) * wheelRadius;
            const color = gondolaColors[idx % gondolaColors.length];
            return (
              <group key={idx}>
                {/* Spoke */}
                <mesh
                  position={[gx * 0.5, gy * 0.5, 0]}
                  rotation={[0, 0, angle - Math.PI / 2]}
                >
                  <cylinderGeometry args={[0.055, 0.055, wheelRadius, 6]} />
                  <meshStandardMaterial color="#ffe4ec" roughness={0.5} />
                </mesh>

                {/* Upright glowing gondola */}
                <group position={[gx, gy, 0]} userData={{ isGondola: true }}>
                  <mesh position={[0, -0.58, 0]}>
                    <boxGeometry args={[1.05, 0.92, 1.05]} />
                    <meshStandardMaterial
                      color={color}
                      emissive={color}
                      emissiveIntensity={0.65}
                      roughness={0.3}
                    />
                  </mesh>
                  <mesh position={[0, -0.05, 0]}>
                    <boxGeometry args={[1.18, 0.14, 1.18]} />
                    <meshStandardMaterial color="#fff3d6" emissive="#ffd384" emissiveIntensity={0.8} />
                  </mesh>
                </group>
              </group>
            );
          })}
        </group>

        <pointLight color="#ffd384" intensity={22} distance={22} decay={2} position={[0, 8.2, 2.2]} />
      </group>

      {/* Cute Mini Rotating Carousel */}
      <group position={[-4.2, 0, 2.6]}>
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[2.5, 2.65, 0.5, 24]} />
          <meshStandardMaterial color="#f5e6ef" roughness={0.5} />
        </mesh>
        <group ref={carouselRef}>
          <mesh position={[0, 1.9, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 3.2, 12]} />
            <meshStandardMaterial color="#ffd384" metalness={0.7} roughness={0.25} />
          </mesh>
          {/* Striped canopy */}
          <mesh position={[0, 3.7, 0]} castShadow>
            <coneGeometry args={[2.8, 1.3, 12]} />
            <meshStandardMaterial color="#ff6b9d" emissive="#6e1e3f" emissiveIntensity={0.35} />
          </mesh>
          {/* Bobbing pastel carousel seats */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            const px = Math.cos(a) * 1.85;
            const pz = Math.sin(a) * 1.85;
            return (
              <group key={i} position={[px, 0, pz]}>
                <mesh position={[0, 1.8, 0]}>
                  <cylinderGeometry args={[0.04, 0.04, 2.9, 6]} />
                  <meshStandardMaterial color="#ffd384" metalness={0.8} roughness={0.2} />
                </mesh>
                <mesh position={[0, 1.15 + (i % 2) * 0.35, 0]}>
                  <boxGeometry args={[0.45, 0.35, 0.65]} />
                  <meshStandardMaterial
                    color={i % 2 === 0 ? '#ffc2d6' : '#e0aaff'}
                    emissive={i % 2 === 0 ? '#ff6b9d' : '#c77dff'}
                    emissiveIntensity={0.35}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
        <pointLight color="#ff9ebb" intensity={12} distance={12} decay={2} position={[0, 3.2, 0]} />
      </group>
    </group>
  );
}
