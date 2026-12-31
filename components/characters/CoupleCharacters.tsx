'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function NameTagSprite({ text, isFemale, y }: { text: string; isFemale: boolean; y: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 256, 72);
      ctx.fillStyle = isFemale ? 'rgba(42, 18, 48, 0.85)' : 'rgba(18, 25, 54, 0.85)';
      ctx.strokeStyle = isFemale ? 'rgba(255, 143, 171, 0.78)' : 'rgba(138, 180, 255, 0.7)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(14, 10, 228, 52, 26);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 28px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = isFemale ? '#ffd6e6' : '#dbe8ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isFemale ? `${text} ♥` : text, 128, 37);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [text, isFemale]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite position={[0, y, 0]} scale={[1.45, 0.41, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
}

function KissHeartBurst({ visible }: { visible: boolean }) {
  const heartRef = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.35);
    s.bezierCurveTo(0.55, 0.05, 0.65, 0.62, 0.25, 0.7);
    s.bezierCurveTo(0.08, 0.74, 0.01, 0.56, 0, 0.46);
    s.bezierCurveTo(-0.01, 0.56, -0.08, 0.74, -0.25, 0.7);
    s.bezierCurveTo(-0.65, 0.62, -0.55, 0.05, 0, -0.35);
    const extruded = new THREE.ExtrudeGeometry(s, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    extruded.center();
    return extruded;
  }, []);

  useFrame(({ clock }) => {
    if (!heartRef.current || !visible) return;
    const t = clock.getElapsedTime();
    heartRef.current.position.y = 2.15 + Math.sin(t * 2.8) * 0.14;
    heartRef.current.rotation.y = t * 1.4;
    const s = 0.55 + Math.sin(t * 4.2) * 0.08;
    heartRef.current.scale.set(s, s, s);
  });

  if (!visible) return null;
  return (
    <mesh ref={heartRef} geometry={geo} position={[0, 2.15, 0]}>
      <meshStandardMaterial
        color="#ff5d8f"
        emissive="#ff2a6d"
        emissiveIntensity={2.0}
        roughness={0.2}
      />
    </mesh>
  );
}

export type CharacterAnimState = 'idle' | 'walk' | 'dance' | 'together' | 'kiss' | 'hug';

interface AvatarProps {
  name: 'Shyam' | 'Aachal';
  variant: 'male' | 'female';
  animState: CharacterAnimState;
  phaseOffset?: number;
}

function AvatarRig({ name, variant, animState, phaseOffset = 0 }: AvatarProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const skirtRef = useRef<THREE.Mesh>(null);

  const isFemale = variant === 'female';
  const skinColor = '#ffd5be';
  const hairColor = isFemale ? '#2b1822' : '#1c1824';
  const topColor = isFemale ? '#ff7aa8' : '#2d3b66';
  const accentColor = isFemale ? '#ffd6e6' : '#fff1e6';
  const bottomColor = isFemale ? '#ff9ebb' : '#1e2235';
  const shoeColor = isFemale ? '#ffe6f0' : '#f4f4f8';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() + phaseOffset;

    if (
      !bodyRef.current ||
      !headRef.current ||
      !leftArmRef.current ||
      !rightArmRef.current ||
      !leftLegRef.current ||
      !rightLegRef.current
    ) {
      return;
    }

    if (animState === 'walk') {
      const freq = 9.2;
      const swing = Math.sin(t * freq);
      bodyRef.current.position.y = Math.abs(Math.cos(t * freq)) * 0.085;
      bodyRef.current.rotation.z = swing * 0.04;
      bodyRef.current.rotation.x = 0.05;
      bodyRef.current.rotation.y = 0;
      leftLegRef.current.rotation.x = swing * 0.55;
      rightLegRef.current.rotation.x = -swing * 0.55;
      leftArmRef.current.rotation.x = -swing * 0.45;
      rightArmRef.current.rotation.x = swing * 0.45;
      leftArmRef.current.rotation.z = -0.14;
      rightArmRef.current.rotation.z = 0.14;
      headRef.current.rotation.x = 0.02;
      headRef.current.rotation.z = -swing * 0.03;
      if (skirtRef.current) skirtRef.current.rotation.z = swing * 0.08;
    } else if (animState === 'dance') {
      // Romantic face-to-face couple waltz / slow dance holding hands!
      const beat = t * 4.0;
      const sway = Math.sin(beat * 0.5);
      bodyRef.current.position.y = Math.abs(Math.sin(beat)) * 0.075;
      bodyRef.current.rotation.y = sway * 0.12;
      bodyRef.current.rotation.z = isFemale ? sway * 0.075 : -sway * 0.075;
      bodyRef.current.rotation.x = 0.05;

      // Arms reaching forward gracefully to hold partner's hands
      if (isFemale) {
        leftArmRef.current.rotation.x = -1.25 + sway * 0.08;
        leftArmRef.current.rotation.z = -0.25;
        rightArmRef.current.rotation.x = -1.05 - sway * 0.12;
        rightArmRef.current.rotation.z = 0.35;
      } else {
        leftArmRef.current.rotation.x = -1.05 + sway * 0.12;
        leftArmRef.current.rotation.z = -0.35;
        rightArmRef.current.rotation.x = -1.25 - sway * 0.08;
        rightArmRef.current.rotation.z = 0.25;
      }

      leftLegRef.current.rotation.x = Math.sin(beat) * 0.16;
      rightLegRef.current.rotation.x = -Math.sin(beat) * 0.16;
      headRef.current.rotation.z = isFemale ? -0.1 + sway * 0.06 : 0.08 - sway * 0.06;
      headRef.current.rotation.x = 0.06;
      if (skirtRef.current) skirtRef.current.rotation.z = sway * 0.16;
    } else if (animState === 'hug') {
      // Warm romantic embrace/hug under the rising "I Love U" Moon!
      const breath = Math.sin(t * 1.9);
      bodyRef.current.position.y = breath * 0.02;
      bodyRef.current.rotation.x = 0.2; // Lean warmly into each other's embrace
      bodyRef.current.rotation.y = 0;
      bodyRef.current.rotation.z = isFemale ? -0.06 + breath * 0.02 : 0.06 - breath * 0.02;

      // Arms wrapped gently around partner's shoulders/waist
      leftArmRef.current.rotation.x = -1.25;
      leftArmRef.current.rotation.z = -0.32;
      rightArmRef.current.rotation.x = -1.25;
      rightArmRef.current.rotation.z = 0.32;

      leftLegRef.current.rotation.x = 0;
      rightLegRef.current.rotation.x = 0;

      // Resting heads affectionately close together
      headRef.current.rotation.x = 0.08;
      headRef.current.rotation.z = isFemale ? -0.24 : 0.2;
      if (skirtRef.current) skirtRef.current.rotation.z = breath * 0.03;
    } else if (animState === 'kiss') {
      // Sweet leaning-in romantic kiss pose under the Moon!
      const breath = Math.sin(t * 2.0);
      bodyRef.current.position.y = breath * 0.018;
      bodyRef.current.rotation.x = 0.16; // Lean warmly forward toward each other
      bodyRef.current.rotation.y = 0;
      bodyRef.current.rotation.z = isFemale ? -0.05 : 0.05;

      // Gentle embrace / holding arms
      leftArmRef.current.rotation.x = -0.95;
      leftArmRef.current.rotation.z = -0.28;
      rightArmRef.current.rotation.x = -0.95;
      rightArmRef.current.rotation.z = 0.28;

      leftLegRef.current.rotation.x = 0;
      rightLegRef.current.rotation.x = 0;

      // Slight head tilt so the kiss reads super clearly & sweetly!
      headRef.current.rotation.x = 0.12;
      headRef.current.rotation.z = isFemale ? -0.22 : 0.22;
      if (skirtRef.current) skirtRef.current.rotation.z = breath * 0.03;
    } else if (animState === 'together') {
      const sway = Math.sin(t * 1.6);
      bodyRef.current.position.y = Math.sin(t * 2.2) * 0.025;
      bodyRef.current.rotation.x = 0;
      bodyRef.current.rotation.y = 0;
      bodyRef.current.rotation.z = isFemale ? -0.07 + sway * 0.025 : 0.06 + sway * 0.025;
      leftLegRef.current.rotation.x = 0;
      rightLegRef.current.rotation.x = 0;
      if (isFemale) {
        leftArmRef.current.rotation.z = -0.45;
        leftArmRef.current.rotation.x = -0.15;
        rightArmRef.current.rotation.z = 0.15;
        rightArmRef.current.rotation.x = 0;
      } else {
        rightArmRef.current.rotation.z = 0.45;
        rightArmRef.current.rotation.x = -0.15;
        leftArmRef.current.rotation.z = -0.15;
        leftArmRef.current.rotation.x = 0;
      }
      headRef.current.rotation.z = isFemale ? -0.09 : 0.06;
      headRef.current.rotation.x = -0.08;
    } else {
      // Gentle natural idle breathing
      const breathe = Math.sin(t * 2.1);
      bodyRef.current.position.y = breathe * 0.03;
      bodyRef.current.rotation.x = 0;
      bodyRef.current.rotation.y = 0;
      bodyRef.current.rotation.z = breathe * 0.02;
      leftLegRef.current.rotation.x = 0;
      rightLegRef.current.rotation.x = 0;
      leftArmRef.current.rotation.x = breathe * 0.04;
      rightArmRef.current.rotation.x = -breathe * 0.04;
      leftArmRef.current.rotation.z = -0.14;
      rightArmRef.current.rotation.z = 0.14;
      headRef.current.rotation.z = Math.sin(t * 1.1) * 0.04;
      headRef.current.rotation.x = Math.sin(t * 0.9) * 0.03;
      if (skirtRef.current) skirtRef.current.rotation.z = breathe * 0.03;
    }
  });

  return (
    <group>
      {/* Floating name label above head (native 3D sprite — zero <Html> issues) */}
      <NameTagSprite text={name} isFemale={isFemale} y={isFemale ? 2.18 : 2.32} />

      {/* Soft ground shadow blob */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 18]} />
        <meshBasicMaterial color="#050611" transparent opacity={0.38} />
      </mesh>

      <group ref={bodyRef}>
        {/* Legs */}
        <group ref={leftLegRef} position={[-0.14, 0.62, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.34, 6, 10]} />
            <meshStandardMaterial color={isFemale ? skinColor : bottomColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.53, 0.05]} castShadow>
            <boxGeometry args={[0.19, 0.12, 0.28]} />
            <meshStandardMaterial color={shoeColor} roughness={0.45} />
          </mesh>
        </group>

        <group ref={rightLegRef} position={[0.14, 0.62, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.34, 6, 10]} />
            <meshStandardMaterial color={isFemale ? skinColor : bottomColor} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.53, 0.05]} castShadow>
            <boxGeometry args={[0.19, 0.12, 0.28]} />
            <meshStandardMaterial color={shoeColor} roughness={0.45} />
          </mesh>
        </group>

        {/* Torso / Outfit */}
        {isFemale ? (
          <group>
            <mesh ref={skirtRef} position={[0, 0.72, 0]} castShadow>
              <coneGeometry args={[0.46, 0.62, 18]} />
              <meshStandardMaterial color={bottomColor} roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.96, 0]}>
              <cylinderGeometry args={[0.24, 0.25, 0.08, 16]} />
              <meshStandardMaterial color={accentColor} roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.15, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.24, 0.38, 14]} />
              <meshStandardMaterial color={topColor} roughness={0.5} />
            </mesh>
          </group>
        ) : (
          <group>
            <mesh position={[0, 0.98, 0]} castShadow>
              <capsuleGeometry args={[0.24, 0.38, 8, 12]} />
              <meshStandardMaterial color={topColor} roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.0, 0.22]}>
              <boxGeometry args={[0.17, 0.44, 0.06]} />
              <meshStandardMaterial color={accentColor} roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.28, 0]}>
              <torusGeometry args={[0.15, 0.04, 8, 16]} />
              <meshStandardMaterial color={topColor} roughness={0.55} />
            </mesh>
          </group>
        )}

        {/* Arms */}
        <group ref={leftArmRef} position={[-0.31, 1.22, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.3, 6, 10]} />
            <meshStandardMaterial color={topColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.31, 1.22, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.3, 6, 10]} />
            <meshStandardMaterial color={topColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.44, 0]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>
        </group>

        {/* Head & Stylized Cute Face */}
        <group ref={headRef} position={[0, isFemale ? 1.56 : 1.62, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.29, 20, 20]} />
            <meshStandardMaterial color={skinColor} roughness={0.5} />
          </mesh>

          {/* Eyes (closed sweetly when kissing or hugging!) */}
          {animState === 'kiss' || animState === 'hug' ? (
            <>
              <mesh position={[-0.1, 0.02, 0.265]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.036, 0.008, 6, 10, Math.PI]} />
                <meshBasicMaterial color="#18121f" />
              </mesh>
              <mesh position={[0.1, 0.02, 0.265]} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.036, 0.008, 6, 10, Math.PI]} />
                <meshBasicMaterial color="#18121f" />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[-0.1, 0.02, 0.25]}>
                <sphereGeometry args={[0.036, 10, 10]} />
                <meshStandardMaterial color="#18121f" roughness={0.2} />
              </mesh>
              <mesh position={[0.1, 0.02, 0.25]}>
                <sphereGeometry args={[0.036, 10, 10]} />
                <meshStandardMaterial color="#18121f" roughness={0.2} />
              </mesh>
              <mesh position={[-0.09, 0.032, 0.28]}>
                <sphereGeometry args={[0.011, 6, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0.11, 0.032, 0.28]}>
                <sphereGeometry args={[0.011, 6, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </>
          )}

          {/* Rosier blush cheeks when kissing or hugging! */}
          <mesh position={[-0.16, -0.04, 0.23]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshBasicMaterial color="#ff5d8f" transparent opacity={animState === 'kiss' || animState === 'hug' ? 0.68 : 0.42} />
          </mesh>
          <mesh position={[0.16, -0.04, 0.23]}>
            <sphereGeometry args={[0.048, 8, 8]} />
            <meshBasicMaterial color="#ff5d8f" transparent opacity={animState === 'kiss' || animState === 'hug' ? 0.68 : 0.42} />
          </mesh>

          {/* Gentle smile */}
          <mesh position={[0, -0.08, 0.265]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.055, 0.012, 8, 12, Math.PI]} />
            <meshBasicMaterial color="#c85c6b" />
          </mesh>

          {/* Stylized Hair */}
          <mesh position={[0, 0.08, -0.03]} castShadow>
            <sphereGeometry args={[0.31, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={hairColor} roughness={0.75} />
          </mesh>

          {isFemale ? (
            <group>
              <mesh position={[0, -0.14, -0.17]} castShadow>
                <capsuleGeometry args={[0.24, 0.36, 8, 12]} />
                <meshStandardMaterial color={hairColor} roughness={0.75} />
              </mesh>
              <mesh position={[0.2, 0.2, 0.14]}>
                <sphereGeometry args={[0.065, 10, 10]} />
                <meshStandardMaterial
                  color="#ff5d8f"
                  emissive="#ff4275"
                  emissiveIntensity={0.9}
                />
              </mesh>
            </group>
          ) : (
            <mesh position={[0.06, 0.24, 0.18]} rotation={[0.35, 0.15, -0.22]}>
              <capsuleGeometry args={[0.08, 0.2, 6, 10]} />
              <meshStandardMaterial color={hairColor} roughness={0.7} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

interface CoupleCharactersProps {
  shyamRef: React.RefObject<THREE.Group | null>;
  aachalRef: React.RefObject<THREE.Group | null>;
  animState: CharacterAnimState;
}

export function CoupleCharacters({ shyamRef, aachalRef, animState }: CoupleCharactersProps) {
  return (
    <group>
      <group ref={shyamRef} position={[-0.65, 0, 31]}>
        <AvatarRig name="Shyam" variant="male" animState={animState} phaseOffset={0} />
      </group>
      <group ref={aachalRef} position={[0.65, 0, 31]}>
        <AvatarRig name="Aachal" variant="female" animState={animState} phaseOffset={0.45} />
      </group>
      {/* Glowing floating heart above them when hugging/kissing under the moon */}
      {(animState === 'kiss' || animState === 'hug') && (
        <group position={[0, 0.28, -34.2]}>
          <KissHeartBurst visible />
        </group>
      )}
    </group>
  );
}
