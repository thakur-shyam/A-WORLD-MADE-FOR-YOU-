'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function FerrisNewYearBanner({ visible }: { visible: boolean }) {
  const matRef = useRef<THREE.SpriteMaterial>(null);

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 1024, 240);
      ctx.shadowColor = 'rgba(255, 200, 90, 0.95)';
      ctx.shadowBlur = 32;
      ctx.font = '700 84px Georgia, serif';
      ctx.fillStyle = '#fff0b8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✨ Happy New Year 2027 ✨', 512, 92);

      ctx.shadowColor = 'rgba(255, 93, 143, 0.9)';
      ctx.shadowBlur = 20;
      ctx.font = 'italic 44px Georgia, serif';
      ctx.fillStyle = '#ffd1e1';
      ctx.fillText('Here’s to us, Aachal ❤', 512, 174);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useFrame((_, rawDelta) => {
    if (!matRef.current) return;
    const target = visible ? 1 : 0;
    matRef.current.opacity = THREE.MathUtils.lerp(matRef.current.opacity, target, Math.min(rawDelta, 0.05) * 2.2);
  });

  return (
    <sprite position={[2.2, 18.2, -10.5]} scale={[16, 3.8, 1]}>
      <spriteMaterial ref={matRef} map={texture} transparent opacity={0} depthWrite={false} />
    </sprite>
  );
}

export function AmusementPark({
  wheelAngleRef,
  isRidingWheel = false,
}: {
  wheelAngleRef: React.MutableRefObject<number>;
  isRidingWheel?: boolean;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const carouselRef = useRef<THREE.Group>(null);
  const fireworksRef = useRef<THREE.Group>(null);

  const wheelBursts = useMemo(
    () => [
      { pos: new THREE.Vector3(-8, 16, -9), color: '#ffd384', phase: 0, speed: 0.78 },
      { pos: new THREE.Vector3(10, 17.5, -11), color: '#ff6b9d', phase: 1.3, speed: 0.7 },
      { pos: new THREE.Vector3(2, 20, -13), color: '#e0aaff', phase: 2.5, speed: 0.85 },
      { pos: new THREE.Vector3(-4, 14, -12), color: '#72efdd', phase: 3.7, speed: 0.74 },
      { pos: new THREE.Vector3(12, 14.5, -8), color: '#ff8fab', phase: 4.8, speed: 0.8 },
    ],
    []
  );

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
    if (fireworksRef.current) {
      fireworksRef.current.children.forEach((child, idx) => {
        const b = wheelBursts[idx];
        const cycle = ((t * b.speed + b.phase) % 2.1) / 2.1;
        const scale = isRidingWheel ? 0.5 + cycle * 4.5 : 0.2;
        child.scale.set(scale, scale, scale);
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = isRidingWheel ? Math.max(0, 1 - cycle) * 0.95 : 0;
      });
    }
  });

  return (
    <group position={[14, 0, -19]} rotation={[0, -0.45, 0]}>
      {/* Warm paved park plaza */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[9.2, 9.5, 0.1, 40]} />
        <meshStandardMaterial color="#302849" roughness={0.8} />
      </mesh>

      {/* Glowing sky fireworks & Happy New Year 2027 banner while riding the Ferris Wheel! */}
      <FerrisNewYearBanner visible={isRidingWheel} />
      <group ref={fireworksRef}>
        {wheelBursts.map((b, idx) => (
          <mesh key={idx} position={b.pos}>
            <icosahedronGeometry args={[1, 1]} />
            <meshBasicMaterial
              color={b.color}
              wireframe
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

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
