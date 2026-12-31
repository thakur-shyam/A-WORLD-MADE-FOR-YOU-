'use client';

import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { NightSkyAndAtmosphere } from './NightSkyAndAtmosphere';
import { RomanticIsland } from './RomanticIsland';
import { EntranceArch } from './EntranceArch';
import { CoupleCharacters, CharacterAnimState } from '@/components/characters/CoupleCharacters';
import { LoveHouse } from '@/components/world/LoveHouse';
import { PhotoGallery3D } from '@/components/world/PhotoGallery3D';
import { MusicConcertStage } from '@/components/world/MusicConcertStage';
import { AmusementPark } from '@/components/world/AmusementPark';
import { MoonlightOverlook } from '@/components/world/MoonlightOverlook';
import {
  INITIAL_SPAWN,
  LocationId,
  OBSTACLES,
  WORLD_LOCATIONS,
  WorldLocation,
  clampToIsland,
} from '@/lib/worldConfig';

export interface SceneControllerProps {
  joystickRef: React.MutableRefObject<{ x: number; y: number }>;
  targetLocation: LocationId | null;
  onTargetArrived: () => void;
  onNearLocationChange: (loc: WorldLocation | null) => void;
  nearLocationId: LocationId | null;
  onOpenLetter: () => void;
  onOpenGallery: (idx?: number) => void;
  isDancing: boolean;
  isRidingWheel: boolean;
  isMusicPlaying: boolean;
  celebrating: boolean;
  isLowEnd: boolean;
  paused: boolean;
}

const STAGE_CENTER = new THREE.Vector3(-13, 0.56, -18);

function resolveSlidingCollision(x: number, z: number): { x: number; z: number } {
  let rx = x;
  let rz = z;
  // Smoothly push outside obstacles instead of stopping dead (never gets stuck!)
  for (let pass = 0; pass < 2; pass++) {
    for (const obs of OBSTACLES) {
      const dx = rx - obs.x;
      const dz = rz - obs.z;
      const dist = Math.hypot(dx, dz);
      if (dist < obs.r) {
        const nx = dist > 0.001 ? dx / dist : 1;
        const nz = dist > 0.001 ? dz / dist : 0;
        rx = obs.x + nx * (obs.r + 0.02);
        rz = obs.z + nz * (obs.r + 0.02);
      }
    }
  }
  return clampToIsland(rx, rz);
}

function SceneInner({
  joystickRef,
  targetLocation,
  onTargetArrived,
  onNearLocationChange,
  nearLocationId,
  onOpenLetter,
  onOpenGallery,
  isDancing,
  isRidingWheel,
  isMusicPlaying,
  celebrating,
  isLowEnd,
  paused,
}: SceneControllerProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const wheelAngleRef = useRef(0);
  const wasRidingRef = useRef(false);
  const shyamRef = useRef<THREE.Group | null>(null);
  const aachalRef = useRef<THREE.Group | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const shyamPosRef = useRef(new THREE.Vector3(INITIAL_SPAWN[0] - 0.65, 0, INITIAL_SPAWN[2]));
  const aachalPosRef = useRef(new THREE.Vector3(INITIAL_SPAWN[0] + 0.65, 0, INITIAL_SPAWN[2]));
  const shyamYawRef = useRef(Math.PI);
  const aachalYawRef = useRef(Math.PI);
  const lastNearIdRef = useRef<LocationId | null>(null);
  const [animState, setAnimState] = useState<CharacterAnimState>('idle');
  const animStateRef = useRef<CharacterAnimState>('idle');
  const walkTargetRef = useRef<THREE.Vector3 | null>(null);

  const commitAnim = (next: CharacterAnimState) => {
    if (animStateRef.current !== next) {
      animStateRef.current = next;
      setAnimState(next);
    }
  };

  // Initialize OrbitControls target ONCE so re-renders never snap the camera back!
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 1.35, 31);
      controlsRef.current.update();
    }
  }, []);
  useEffect(() => {
    if (!targetLocation) return;
    const loc = WORLD_LOCATIONS.find((l) => l.id === targetLocation);
    if (!loc) return;
    walkTargetRef.current = new THREE.Vector3(
      loc.position[0],
      0,
      loc.position[2] + (loc.id === 'overlook' ? 1.8 : 2.6)
    );
  }, [targetLocation]);

  // Move couple face-to-face right beneath the rising "I Love U" Moon for the warm hug!
  useEffect(() => {
    if (celebrating) {
      shyamPosRef.current.set(-0.28, 0.28, -34.2);
      aachalPosRef.current.set(0.28, 0.28, -34.2);
      shyamYawRef.current = Math.PI / 2;
      aachalYawRef.current = -Math.PI / 2;
      walkTargetRef.current = null;
      commitAnim('hug');
    }
  }, [celebrating]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
    };
    const up = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const lastShyamPosRef = useRef(new THREE.Vector3(INITIAL_SPAWN[0] - 0.65, 0, INITIAL_SPAWN[2]));
  const desiredTarget = useRef(new THREE.Vector3());
  const desiredCam = useRef(new THREE.Vector3());
  const forward = useRef(new THREE.Vector3());
  const right = useRef(new THREE.Vector3());
  const moveDir = useRef(new THREE.Vector3());

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    const shyam = shyamRef.current;
    const aachal = aachalRef.current;
    if (!shyam || !aachal) return;

    let moving = false;

    if (celebrating) {
      // Warm romantic hug under the rising "I Love U" Moon & glowing heart arch!
      shyamPosRef.current.set(-0.28, 0.28, -34.2);
      aachalPosRef.current.set(0.28, 0.28, -34.2);
      shyamYawRef.current = Math.PI / 2;
      aachalYawRef.current = -Math.PI / 2;
      commitAnim('hug');
      wasRidingRef.current = false;
    } else if (isRidingWheel) {
      // Place Shyam & Aachal inside Gondola 0 of the rotating Ferris Wheel!
      wasRidingRef.current = true;
      const wheelAngle = wheelAngleRef.current;
      const r = 6.2;
      // Local wheel gondola position inside AmusementPark group
      const gx = Math.cos(wheelAngle) * r;
      const gy = 8.1 + Math.sin(wheelAngle) * r - 0.85;
      // Convert local AmusementPark(pos=[14,0,-19], rotY=-0.45) + wheel(pos=[2.2,0,-2.5]) to world coords
      const localX = 2.2 + gx;
      const localZ = -2.5;
      const cosR = Math.cos(-0.45);
      const sinR = Math.sin(-0.45);
      const worldX = 14 + localX * cosR + localZ * sinR;
      const worldZ = -19 - localX * sinR + localZ * cosR;

      shyamPosRef.current.set(worldX - 0.28, gy, worldZ);
      aachalPosRef.current.set(worldX + 0.28, gy, worldZ);
      shyamYawRef.current = 0.2;
      aachalYawRef.current = -0.2;
      commitAnim('together');
    } else if (isDancing) {
      // Face-to-face romantic couple dance in the center of the concert stage!
      const orbitAngle = t * 0.55;
      const radius = 0.56;
      const sx = STAGE_CENTER.x + Math.cos(orbitAngle) * radius;
      const sz = STAGE_CENTER.z + Math.sin(orbitAngle) * radius;
      const ax = STAGE_CENTER.x - Math.cos(orbitAngle) * radius;
      const az = STAGE_CENTER.z - Math.sin(orbitAngle) * radius;

      shyamPosRef.current.x = THREE.MathUtils.lerp(shyamPosRef.current.x, sx, delta * 5.5);
      shyamPosRef.current.z = THREE.MathUtils.lerp(shyamPosRef.current.z, sz, delta * 5.5);
      shyamPosRef.current.y = THREE.MathUtils.lerp(shyamPosRef.current.y, STAGE_CENTER.y, delta * 6.0);

      aachalPosRef.current.x = THREE.MathUtils.lerp(aachalPosRef.current.x, ax, delta * 5.5);
      aachalPosRef.current.z = THREE.MathUtils.lerp(aachalPosRef.current.z, az, delta * 5.5);
      aachalPosRef.current.y = THREE.MathUtils.lerp(aachalPosRef.current.y, STAGE_CENTER.y, delta * 6.0);

      // Look straight into each other's eyes!
      shyamYawRef.current = Math.atan2(
        aachalPosRef.current.x - shyamPosRef.current.x,
        aachalPosRef.current.z - shyamPosRef.current.z
      );
      aachalYawRef.current = Math.atan2(
        shyamPosRef.current.x - aachalPosRef.current.x,
        shyamPosRef.current.z - aachalPosRef.current.z
      );

      commitAnim('dance');
    } else if (!paused) {
      // When getting off the Ferris Wheel, gently place couple safely on the park plaza ground
      if (wasRidingRef.current) {
        wasRidingRef.current = false;
        shyamPosRef.current.set(12.2, 0, -16.8);
        aachalPosRef.current.set(13.5, 0, -16.8);
      }
      // Camera-relative horizontal movement directions
      camera.getWorldDirection(forward.current);
      forward.current.y = 0;
      if (forward.current.lengthSq() > 0.0001) forward.current.normalize();
      right.current.crossVectors(forward.current, new THREE.Vector3(0, 1, 0)).normalize();

      const k = keysRef.current;
      let inputX = joystickRef.current.x;
      let inputY = -joystickRef.current.y;
      if (k.KeyW || k.ArrowUp) inputY += 1;
      if (k.KeyS || k.ArrowDown) inputY -= 1;
      if (k.KeyD || k.ArrowRight) inputX += 1;
      if (k.KeyA || k.ArrowLeft) inputX -= 1;

      moveDir.current.set(0, 0, 0);

      if (Math.abs(inputX) > 0.08 || Math.abs(inputY) > 0.08) {
        walkTargetRef.current = null;
        moveDir.current.addScaledVector(forward.current, inputY);
        moveDir.current.addScaledVector(right.current, inputX);
        if (moveDir.current.lengthSq() > 1) moveDir.current.normalize();
      } else if (walkTargetRef.current) {
        const toTarget = new THREE.Vector3().subVectors(walkTargetRef.current, shyamPosRef.current);
        toTarget.y = 0;
        const dist = toTarget.length();
        if (dist > 0.95) {
          moveDir.current.copy(toTarget.normalize());
          // Gentle steering around central Wishing Fountain so auto-walk never hesitates
          const fDist = Math.hypot(shyamPosRef.current.x, shyamPosRef.current.z);
          if (fDist < 5.0) {
            const awayX = shyamPosRef.current.x / (fDist || 1);
            const awayZ = shyamPosRef.current.z / (fDist || 1);
            moveDir.current.x += awayX * 0.9;
            moveDir.current.z += awayZ * 0.9;
            moveDir.current.normalize();
          }
        } else {
          walkTargetRef.current = null;
          onTargetArrived();
        }
      }

      if (moveDir.current.lengthSq() > 0.01) {
        moving = true;
        const speed = 7.6;
        const nextX = shyamPosRef.current.x + moveDir.current.x * speed * delta;
        const nextZ = shyamPosRef.current.z + moveDir.current.z * speed * delta;
        const safe = resolveSlidingCollision(nextX, nextZ);

        shyamPosRef.current.x = safe.x;
        shyamPosRef.current.z = safe.z;

        const targetYaw = Math.atan2(moveDir.current.x, moveDir.current.z);
        let diff = targetYaw - shyamYawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        shyamYawRef.current += diff * Math.min(1, delta * 9);
      }

      // Smoothly elevate characters slightly on stage or overlook terrace
      const onStage = Math.hypot(shyamPosRef.current.x - -13, shyamPosRef.current.z - -18) < 5.6;
      const onOverlook = Math.hypot(shyamPosRef.current.x - 0, shyamPosRef.current.z - -34) < 6.5;
      const targetY = onStage ? 0.56 : onOverlook ? 0.28 : 0;
      shyamPosRef.current.y = THREE.MathUtils.lerp(shyamPosRef.current.y, targetY, delta * 8);

      // Aachal smoothly walks close right beside Shyam (never clips into bridge railings!)
      const sideX = Math.cos(shyamYawRef.current) * 1.02;
      const sideZ = -Math.sin(shyamYawRef.current) * 1.02;
      let targetAx = shyamPosRef.current.x + sideX;
      const targetAz = shyamPosRef.current.z + sideZ;
      if (targetAz > 23.5) {
        targetAx = THREE.MathUtils.clamp(targetAx, -1.9, 1.9);
      }
      const followTarget = new THREE.Vector3(targetAx, shyamPosRef.current.y, targetAz);
      const toFollow = new THREE.Vector3().subVectors(followTarget, aachalPosRef.current);
      const followDist = Math.hypot(toFollow.x, toFollow.z);
      if (followDist > 0.14) {
        const ax = THREE.MathUtils.lerp(aachalPosRef.current.x, followTarget.x, delta * 5.6);
        const az = THREE.MathUtils.lerp(aachalPosRef.current.z, followTarget.z, delta * 5.6);
        const safeA = resolveSlidingCollision(ax, az);
        aachalPosRef.current.x = safeA.x;
        aachalPosRef.current.z = safeA.z;
        if (followDist > 0.4) {
          moving = true;
          const aYaw = Math.atan2(toFollow.x, toFollow.z);
          let adiff = aYaw - aachalYawRef.current;
          while (adiff > Math.PI) adiff -= Math.PI * 2;
          while (adiff < -Math.PI) adiff += Math.PI * 2;
          aachalYawRef.current += adiff * Math.min(1, delta * 7);
        } else {
          let adiff = shyamYawRef.current - aachalYawRef.current;
          while (adiff > Math.PI) adiff -= Math.PI * 2;
          while (adiff < -Math.PI) adiff += Math.PI * 2;
          aachalYawRef.current += adiff * Math.min(1, delta * 6);
        }
      }
      aachalPosRef.current.y = THREE.MathUtils.lerp(aachalPosRef.current.y, targetY, delta * 8);

      commitAnim(moving ? 'walk' : 'idle');
    } else {
      commitAnim('idle');
    }

    // Apply transforms directly for silky 60fps performance
    shyam.position.copy(shyamPosRef.current);
    shyam.rotation.y = shyamYawRef.current;
    aachal.position.copy(aachalPosRef.current);
    aachal.rotation.y = aachalYawRef.current;

    // Proximity location detection
    let closest: WorldLocation | null = null;
    let bestDist = Infinity;
    for (const loc of WORLD_LOCATIONS) {
      const d = Math.hypot(
        shyamPosRef.current.x - loc.position[0],
        shyamPosRef.current.z - loc.position[2]
      );
      if (d <= loc.interactionRadius && d < bestDist) {
        closest = loc;
        bestDist = d;
      }
    }
    const nextNearId = closest?.id ?? null;
    if (nextNearId !== lastNearIdRef.current) {
      lastNearIdRef.current = nextNearId;
      onNearLocationChange(closest);
    }

    // Smooth camera follow that NEVER changes the user's chosen angle/height while exploring!
    if (controlsRef.current) {
      if (celebrating) {
        // Perfectly frames: Shyam & Aachal hugging + Heart Arch ("I Love U Aachal ❤") + Rising Moon above!
        desiredTarget.current.set(0, 4.3, -34.5);
        desiredCam.current.set(0, 2.9, -21.2);
        controlsRef.current.target.lerp(desiredTarget.current, delta * 2.2);
        camera.position.lerp(desiredCam.current, delta * 1.8);
      } else if (isRidingWheel) {
        const midX = (shyamPosRef.current.x + aachalPosRef.current.x) * 0.5;
        const midY = shyamPosRef.current.y + 1.1;
        const midZ = (shyamPosRef.current.z + aachalPosRef.current.z) * 0.5;
        // Frame the couple inside the gondola looking out toward the fireworks & Happy New Year sky banner!
        desiredTarget.current.set(midX, midY + 1.5, midZ - 6);
        desiredCam.current.set(midX - 5.2, midY + 0.8, midZ + 9.2);
        controlsRef.current.target.lerp(desiredTarget.current, delta * 3.8);
        camera.position.lerp(desiredCam.current, delta * 2.2);
      } else if (isDancing) {
        desiredTarget.current.set(STAGE_CENTER.x, 1.9, STAGE_CENTER.z);
        desiredCam.current.set(STAGE_CENTER.x + 5.8, 4.4, STAGE_CENTER.z + 7.2);
        controlsRef.current.target.lerp(desiredTarget.current, delta * 3.0);
        camera.position.lerp(desiredCam.current, delta * 1.8);
      } else {
        // Translate both target AND camera by the exact delta Shyam moved -> zero unwanted angle drift!
        const dx = shyamPosRef.current.x - lastShyamPosRef.current.x;
        const dy = shyamPosRef.current.y - lastShyamPosRef.current.y;
        const dz = shyamPosRef.current.z - lastShyamPosRef.current.z;
        if (Math.abs(dx) > 0.0001 || Math.abs(dy) > 0.0001 || Math.abs(dz) > 0.0001) {
          controlsRef.current.target.x += dx;
          controlsRef.current.target.y += dy;
          controlsRef.current.target.z += dz;
          camera.position.x += dx;
          camera.position.y += dy;
          camera.position.z += dz;
        }
      }
      lastShyamPosRef.current.copy(shyamPosRef.current);
      controlsRef.current.update();
    }
  });

  return (
    <>
      <NightSkyAndAtmosphere isLowEnd={isLowEnd} celebrating={celebrating} />
      <RomanticIsland />
      <EntranceArch />
      <LoveHouse onInteract={onOpenLetter} isNear={nearLocationId === 'love-house'} />
      <PhotoGallery3D
        onInteract={() => onOpenGallery(undefined)}
        onSelectPhoto={(idx) => onOpenGallery(idx)}
      />
      <MusicConcertStage isDancing={isDancing} isMusicPlaying={isMusicPlaying} />
      <AmusementPark wheelAngleRef={wheelAngleRef} isRidingWheel={isRidingWheel} />
      <MoonlightOverlook celebrating={celebrating} />
      <CoupleCharacters
        shyamRef={shyamRef}
        aachalRef={aachalRef}
        animState={animState}
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        minDistance={6.5}
        maxDistance={19}
        minPolarAngle={0.95}
        maxPolarAngle={Math.PI / 2 - 0.14}
      />
    </>
  );
}

export function RomanticScene(props: SceneControllerProps) {
  return (
    <Canvas
      shadows={!props.isLowEnd}
      dpr={props.isLowEnd ? [1, 1.25] : [1, 1.85]}
      camera={{ position: [0, 4.4, 41.5], fov: 48, near: 0.2, far: 260 }}
      gl={{ antialias: !props.isLowEnd, powerPreference: 'high-performance' }}
      className="w-full h-full touch-none"
    >
      <SceneInner {...props} />
    </Canvas>
  );
}
