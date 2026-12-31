'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createHeartShape(scale = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5 * scale);
  s.bezierCurveTo(0.8 * scale, 0.05 * scale, 0.9 * scale, 0.85 * scale, 0.35 * scale, 0.95 * scale);
  s.bezierCurveTo(0.12 * scale, 1.0 * scale, 0.02 * scale, 0.78 * scale, 0, 0.65 * scale);
  s.bezierCurveTo(-0.02 * scale, 0.78 * scale, -0.12 * scale, 1.0 * scale, -0.35 * scale, 0.95 * scale);
  s.bezierCurveTo(-0.9 * scale, 0.85 * scale, -0.8 * scale, 0.05 * scale, 0, -0.5 * scale);
  return s;
}

function LampPost({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.24, 0.24, 8]} />
        <meshStandardMaterial color="#2c2e48" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 2.9, 8]} />
        <meshStandardMaterial color="#22243c" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <sphereGeometry args={[0.26, 14, 14]} />
        <meshStandardMaterial
          color="#fff1cc"
          emissive="#ffca6b"
          emissiveIntensity={2.1}
          roughness={0.2}
        />
      </mesh>
      <pointLight color="#ffd384" intensity={6.5} distance={10} decay={2} position={[0, 3.0, 0]} />
    </group>
  );
}

function RomanticTree({
  position,
  scale = 1,
  pink = true,
}: {
  position: [number, number, number];
  scale?: number;
  pink?: boolean;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.34, 2.3, 8]} />
        <meshStandardMaterial color="#4b3233" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.9, 0]} castShadow>
        <dodecahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial
          color={pink ? '#ff9ebb' : '#2d6a5a'}
          emissive={pink ? '#5c1f38' : '#0f2b24'}
          emissiveIntensity={0.3}
          roughness={0.85}
        />
      </mesh>
      <mesh position={[0.75, 2.4, 0.45]} castShadow>
        <dodecahedronGeometry args={[0.92, 1]} />
        <meshStandardMaterial
          color={pink ? '#ffc2d6' : '#3a846c'}
          emissive={pink ? '#47182c' : '#0c241d'}
          emissiveIntensity={0.25}
          roughness={0.85}
        />
      </mesh>
      <mesh position={[-0.7, 2.55, -0.35]} castShadow>
        <dodecahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial
          color={pink ? '#ff84a8' : '#255a4c'}
          roughness={0.88}
        />
      </mesh>
    </group>
  );
}

function FlowerCluster({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      {[
        [0, 0, 0],
        [0.32, 0.04, 0.22],
        [-0.28, 0.02, 0.18],
        [0.14, 0.03, -0.26],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.32, 5]} />
            <meshStandardMaterial color="#2f6f4e" />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.11, 8, 8]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.55}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StonePath({
  start,
  end,
  width = 2.6,
  color = '#3a3456',
}: {
  start: [number, number];
  end: [number, number];
  width?: number;
  color?: string;
}) {
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const mx = (start[0] + end[0]) / 2;
  const mz = (start[1] + end[1]) / 2;

  return (
    <group position={[mx, 0.03, mz]} rotation={[0, angle, 0]}>
      <mesh receiveShadow>
        <boxGeometry args={[width, 0.06, len]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh position={[width / 2 - 0.08, 0.02, 0]}>
        <boxGeometry args={[0.08, 0.05, len]} />
        <meshStandardMaterial color="#ff9ebb" emissive="#ff6b9d" emissiveIntensity={0.55} />
      </mesh>
      <mesh position={[-width / 2 + 0.08, 0.02, 0]}>
        <boxGeometry args={[0.08, 0.05, len]} />
        <meshStandardMaterial color="#ff9ebb" emissive="#ff6b9d" emissiveIntensity={0.55} />
      </mesh>
    </group>
  );
}

function WishingFountain() {
  const heartRef = useRef<THREE.Mesh>(null);
  const sprayRef = useRef<THREE.Points>(null);

  const heartGeo = useMemo(() => {
    const shape = createHeartShape(0.85);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.1,
      bevelSegments: 4,
    });
    geo.center();
    return geo;
  }, []);

  const sprayPositions = useMemo(() => {
    const count = 60;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = 0.2 + Math.random() * 1.4;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 0.9 + Math.random() * 1.4;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (heartRef.current) {
      heartRef.current.rotation.y = t * 0.85;
      heartRef.current.position.y = 2.6 + Math.sin(t * 1.8) * 0.16;
    }
    if (sprayRef.current) {
      const arr = sprayRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < arr.length / 3; i++) {
        arr[i * 3 + 1] -= 0.025;
        if (arr[i * 3 + 1] < 0.75) {
          arr[i * 3 + 1] = 2.2 + Math.random() * 0.35;
        }
      }
      sprayRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Outer stone rim */}
      <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.4, 3.65, 0.7, 32]} />
        <meshStandardMaterial color="#d8cfe6" roughness={0.6} />
      </mesh>
      {/* Glowing water pool */}
      <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.05, 32]} />
        <meshStandardMaterial
          color="#5ec8ff"
          emissive="#256fa8"
          emissiveIntensity={0.65}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>
      {/* Inner pedestal */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <cylinderGeometry args={[0.72, 1.05, 1.2, 16]} />
        <meshStandardMaterial color="#efe8f7" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.78, 0]} castShadow>
        <cylinderGeometry args={[1.35, 0.55, 0.32, 20]} />
        <meshStandardMaterial color="#efe8f7" roughness={0.45} />
      </mesh>
      {/* Floating glowing crystal heart */}
      <mesh ref={heartRef} geometry={heartGeo} position={[0, 2.6, 0]}>
        <meshStandardMaterial
          color="#ff6b9d"
          emissive="#ff2a6d"
          emissiveIntensity={1.6}
          roughness={0.15}
          metalness={0.25}
        />
      </mesh>
      <pointLight color="#ff7aa8" intensity={12} distance={14} decay={2} position={[0, 2.8, 0]} />

      {/* Sparkling water spray */}
      <points ref={sprayRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sprayPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#b8eaff"
          size={0.11}
          transparent
          opacity={0.75}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export function RomanticIsland() {
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.position.y = -1.2 + Math.sin(clock.getElapsedTime() * 0.8) * 0.06;
    }
  });

  const trees: Array<{ pos: [number, number, number]; scale: number; pink: boolean }> = [
    { pos: [-11, 0, 18], scale: 1.05, pink: true },
    { pos: [11, 0, 18], scale: 1.0, pink: true },
    { pos: [-28, 0, 14], scale: 1.25, pink: false },
    { pos: [-29, 0, -9], scale: 1.2, pink: true },
    { pos: [28, 0, 14], scale: 1.2, pink: true },
    { pos: [29, 0, -9], scale: 1.25, pink: false },
    { pos: [-26, 0, -25], scale: 1.15, pink: true },
    { pos: [26, 0, -25], scale: 1.1, pink: true },
    { pos: [-10, 0, -34], scale: 1.05, pink: true },
    { pos: [10, 0, -34], scale: 1.05, pink: true },
    { pos: [-16, 0, 26], scale: 1.1, pink: false },
    { pos: [16, 0, 26], scale: 1.1, pink: false },
    { pos: [-6.5, 0, 11], scale: 0.82, pink: true },
    { pos: [6.5, 0, 11], scale: 0.82, pink: true },
  ];

  const lamps: Array<[number, number, number]> = [
    [-2.5, 0, 16],
    [2.5, 0, 16],
    [-2.5, 0, 8],
    [2.5, 0, 8],
    [-11, 0, 1.5],
    [11, 0, 1.5],
    [-8.5, 0, -10.5],
    [8.5, 0, -10.5],
    [-2.6, 0, -14],
    [2.6, 0, -14],
    [-3.2, 0, -26],
    [3.2, 0, -26],
  ];

  const flowers: Array<{ pos: [number, number, number]; color: string }> = [
    { pos: [-4.2, 0, 19], color: '#ff6b9d' },
    { pos: [4.2, 0, 19], color: '#ffd384' },
    { pos: [-5.5, 0, 4.5], color: '#ff8fab' },
    { pos: [5.5, 0, 4.5], color: '#e0aaff' },
    { pos: [-14, 0, 6.5], color: '#ff5d8f' },
    { pos: [-14, 0, -1.5], color: '#ffc2d6' },
    { pos: [14, 0, 6.5], color: '#e0aaff' },
    { pos: [14, 0, -1.5], color: '#ffd384' },
    { pos: [-4.5, 0, -29], color: '#ff6b9d' },
    { pos: [4.5, 0, -29], color: '#ff9ebb' },
  ];

  return (
    <group>
      {/* Main island surface */}
      <mesh position={[0, -0.6, 0]} receiveShadow>
        <cylinderGeometry args={[44, 41, 1.2, 64]} />
        <meshStandardMaterial color="#1f4742" roughness={0.92} />
      </mesh>
      {/* Subtle rocky cliff underside */}
      <mesh position={[0, -3.5, 0]}>
        <cylinderGeometry args={[41, 24, 5, 48]} />
        <meshStandardMaterial color="#20223b" roughness={0.96} />
      </mesh>

      {/* Calm shimmering midnight water */}
      <mesh ref={waterRef} position={[0, -1.2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[165, 64]} />
        <meshStandardMaterial
          color="#0e1f3d"
          emissive="#091328"
          emissiveIntensity={0.6}
          roughness={0.18}
          metalness={0.65}
        />
      </mesh>

      {/* Central circular stone plaza */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[7.4, 7.6, 0.06, 48]} />
        <meshStandardMaterial color="#373154" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.15, 7.4, 48]} />
        <meshStandardMaterial color="#ffc2d6" emissive="#ff6b9d" emissiveIntensity={0.6} />
      </mesh>

      {/* Connecting romantic glowing pathways */}
      <StonePath start={[0, 24]} end={[0, 7]} width={3.2} />
      <StonePath start={[-7, 0]} end={[-15.5, 3]} width={2.6} />
      <StonePath start={[7, 0]} end={[15.5, 3]} width={2.6} />
      <StonePath start={[-4.5, -5.5]} end={[-12, -16]} width={2.4} />
      <StonePath start={[4.5, -5.5]} end={[12, -16]} width={2.4} />
      <StonePath start={[0, -7]} end={[0, -30]} width={2.8} />

      {/* Wishing Fountain centerpiece */}
      <WishingFountain />

      {/* Stylized romantic trees */}
      {trees.map((t, i) => (
        <RomanticTree key={i} position={t.pos} scale={t.scale} pink={t.pink} />
      ))}

      {/* Warm golden fairy lampposts */}
      {lamps.map((p, i) => (
        <LampPost key={i} position={p} />
      ))}

      {/* Glowing flower beds */}
      {flowers.map((f, i) => (
        <FlowerCluster key={i} position={f.pos} color={f.color} />
      ))}

      {/* Glowing lotus pads on the southern water */}
      {[
        [-5.2, -1.08, 30],
        [5.5, -1.08, 29.5],
        [-6.8, -1.08, 34.5],
        [6.2, -1.08, 35.2],
        [-4.8, -1.08, 37.5],
        [4.9, -1.08, 38.0],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.75, 16]} />
            <meshStandardMaterial color="#1f5e48" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial
              color="#ffb3cc"
              emissive="#ff6b9d"
              emissiveIntensity={1.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
