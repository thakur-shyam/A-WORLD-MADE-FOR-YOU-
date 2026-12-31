'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function NewYearBannerSprite({ text, subtext, y, z, scale }: { text: string; subtext: string; y: number; z: number; scale: [number, number, number] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 1024, 256);

      // Soft translucent romantic midnight glow pill
      const grad = ctx.createLinearGradient(0, 0, 1024, 256);
      grad.addColorStop(0, 'rgba(20, 12, 42, 0.72)');
      grad.addColorStop(0.5, 'rgba(65, 22, 60, 0.78)');
      grad.addColorStop(1, 'rgba(20, 12, 42, 0.72)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = 'rgba(255, 211, 132, 0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(36, 28, 952, 200, 44);
      ctx.fill();
      ctx.stroke();

      // Glowing golden New Year headline
      ctx.shadowColor = 'rgba(255, 195, 95, 0.85)';
      ctx.shadowBlur = 24;
      ctx.font = '700 68px Georgia, serif';
      ctx.fillStyle = '#ffe6a3';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 512, 102);

      // Romantic subtitle
      ctx.shadowColor = 'rgba(255, 107, 157, 0.75)';
      ctx.shadowBlur = 14;
      ctx.font = 'italic 36px Georgia, serif';
      ctx.fillStyle = '#ffd6e6';
      ctx.fillText(subtext, 512, 174);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [text, subtext]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite position={[0, y, z]} scale={scale}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

export function EntranceArch() {
  const heartTubeRef = useRef<THREE.Mesh>(null);

  // TRUE upper heart arch curving symmetrically OVER both pillars (completely open walkway!)
  const heartTubeGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      // -0.62*PI (left pillar top) -> 0 (center heart dip/top lobes) -> +0.62*PI (right pillar top)
      const t = -Math.PI * 0.62 + (i / steps) * (Math.PI * 1.24);
      const x = 16 * Math.pow(Math.sin(t), 3) * 0.22;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.2 + 5.1;
      pts.push(new THREE.Vector3(x, y, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false);
    return new THREE.TubeGeometry(curve, 84, 0.2, 14, false);
  }, []);

  const bulbPositions = useMemo(() => {
    const bulbs: Array<[number, number, number]> = [];
    const count = 18;
    for (let i = 0; i <= count; i++) {
      const t = -Math.PI * 0.62 + (i / count) * (Math.PI * 1.24);
      const x = 16 * Math.pow(Math.sin(t), 3) * 0.22;
      const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.2 + 5.1;
      bulbs.push([x, y, 0.22]);
    }
    return bulbs;
  }, []);

  useFrame(({ clock }) => {
    if (heartTubeRef.current) {
      const mat = heartTubeRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.15 + Math.sin(clock.getElapsedTime() * 2.0) * 0.35;
    }
  });

  return (
    <group>
      {/* Romantic wooden entrance bridge (extra wide so both walk freely!) */}
      <group position={[0, 0, 31.5]}>
        {/* Bridge deck */}
        <mesh position={[0, 0.02, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.8, 0.26, 13]} />
          <meshStandardMaterial color="#5c3d38" roughness={0.85} />
        </mesh>
        {/* Decorative wooden planks */}
        {Array.from({ length: 13 }).map((_, idx) => (
          <mesh key={idx} position={[0, 0.17, -6 + idx]} receiveShadow>
            <boxGeometry args={[5.5, 0.04, 0.72]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#6e4a44' : '#64433d'} roughness={0.88} />
          </mesh>
        ))}
        {/* Side railings & lantern posts */}
        {[-2.75, 2.75].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.95, 0]} castShadow>
              <boxGeometry args={[0.14, 0.12, 13]} />
              <meshStandardMaterial color="#422a27" roughness={0.75} />
            </mesh>
            {[-6, -3, 0, 3, 6].map((z) => (
              <group key={z} position={[x, 0, z]}>
                <mesh position={[0, 0.75, 0]} castShadow>
                  <boxGeometry args={[0.18, 1.5, 0.18]} />
                  <meshStandardMaterial color="#3c2624" roughness={0.78} />
                </mesh>
                <mesh position={[0, 1.58, 0]}>
                  <sphereGeometry args={[0.18, 10, 10]} />
                  <meshStandardMaterial
                    color="#fff0cc"
                    emissive="#ffd166"
                    emissiveIntensity={1.9}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>

      {/* Grand Glowing Heart-Shaped Entrance Arch */}
      <group position={[0, 0, 23.8]}>
        {/* Supporting side pillars */}
        {[-3.05, 3.05].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 0.35, 0]} castShadow>
              <boxGeometry args={[0.9, 0.7, 0.9]} />
              <meshStandardMaterial color="#e8dff0" roughness={0.55} />
            </mesh>
            <mesh position={[0, 2.1, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.28, 3.2, 12]} />
              <meshStandardMaterial color="#f5edf8" roughness={0.48} />
            </mesh>
          </group>
        ))}

        {/* Glowing heart tube arch */}
        <mesh ref={heartTubeRef} geometry={heartTubeGeo} castShadow>
          <meshStandardMaterial
            color="#ff9ebb"
            emissive="#ff4275"
            emissiveIntensity={1.35}
            roughness={0.25}
          />
        </mesh>

        {/* Warm fairy light bulbs along the heart */}
        {bulbPositions.map(([bx, by, bz], idx) => (
          <mesh key={idx} position={[bx, by, bz]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial
              color="#fff5d6"
              emissive={idx % 2 === 0 ? '#ffd384' : '#ff8fab'}
              emissiveIntensity={2.2}
            />
          </mesh>
        ))}

        {/* Glowing 3D Happy New Year 2027 banner right above the entrance arch */}
        <NewYearBannerSprite
          text="✨ Happy New Year 2027 ✨"
          subtext="Welcome to Our Little World, Aachal ❤"
          y={10.1}
          z={0.3}
          scale={[10.8, 2.7, 1]}
        />

        <pointLight color="#ff7aa8" intensity={18} distance={18} decay={2} position={[0, 5.2, 1.5]} />
      </group>
    </group>
  );
}
