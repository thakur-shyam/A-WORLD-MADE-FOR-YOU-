export type LocationId =
  | 'entrance'
  | 'courtyard'
  | 'love-house'
  | 'gallery'
  | 'stage'
  | 'park'
  | 'overlook';

export interface WorldLocation {
  id: LocationId;
  name: string;
  shortName: string;
  emoji: string;
  position: [number, number, number];
  interactionRadius: number;
  promptLabel: string;
  promptSubtext: string;
  cameraOffset: [number, number, number];
  color: string;
}

export const WORLD_RADIUS = 44;

export const WORLD_LOCATIONS: WorldLocation[] = [
  {
    id: 'entrance',
    name: 'Romantic Entrance',
    shortName: 'Entrance',
    emoji: '💖',
    position: [0, 0, 27],
    interactionRadius: 6.5,
    promptLabel: 'Enter Our World 💖',
    promptSubtext: 'Walk together to the fountain',
    cameraOffset: [0, 5, 11],
    color: '#ff6b9d',
  },
  {
    id: 'courtyard',
    name: 'Wishing Fountain',
    shortName: 'Fountain',
    emoji: '✨',
    position: [0, 0, 0],
    interactionRadius: 6,
    promptLabel: 'Make a Wish',
    promptSubtext: 'May every dream come true together',
    cameraOffset: [7, 5, 9],
    color: '#ffd384',
  },
  {
    id: 'love-house',
    name: 'Our Love House',
    shortName: 'Love House',
    emoji: '💌',
    position: [-19, 0, 3],
    interactionRadius: 7.5,
    promptLabel: 'Open My Heart ❤️',
    promptSubtext: 'Shyam left a letter for you',
    cameraOffset: [9, 5.5, 9.5],
    color: '#ff5d8f',
  },
  {
    id: 'gallery',
    name: 'Memory Gallery',
    shortName: 'Gallery',
    emoji: '📸',
    position: [19, 0, 3],
    interactionRadius: 7.5,
    promptLabel: 'View Our Memories',
    promptSubtext: 'Moments kept safe forever',
    cameraOffset: [-9, 5.5, 9.5],
    color: '#e0aaff',
  },
  {
    id: 'stage',
    name: 'Starlit Music Stage',
    shortName: 'Concert',
    emoji: '🎶',
    position: [-13, 0, -18],
    interactionRadius: 8.5,
    promptLabel: 'Dance Together',
    promptSubtext: 'Step into the spotlight with Shyam',
    cameraOffset: [9, 6, 11],
    color: '#ff8fab',
  },
  {
    id: 'park',
    name: 'Amusement Park',
    shortName: 'Ferris Wheel',
    emoji: '🎡',
    position: [13, 0, -18],
    interactionRadius: 8.5,
    promptLabel: 'Ride Ferris Wheel 🎡',
    promptSubtext: 'Take a romantic ride in the sky',
    cameraOffset: [-11, 7.5, 13],
    color: '#ffd166',
  },
  {
    id: 'overlook',
    name: 'Moonlight Overlook',
    shortName: 'Moonlight',
    emoji: '🌙',
    position: [0, 0, -32],
    interactionRadius: 7.5,
    promptLabel: 'A Final Surprise',
    promptSubtext: 'Shyam has one last thing to ask...',
    cameraOffset: [0, 4.8, 11],
    color: '#ff4d7d',
  },
];

export const INITIAL_SPAWN: [number, number, number] = [0, 0, 31];

export const OBSTACLES: Array<{ x: number; z: number; r: number }> = [
  // Fountain base
  { x: 0, z: 0, r: 3.6 },
  // Love house body (door is on +X/+Z side)
  { x: -23.5, z: 3, r: 4.5 },
  // Gallery back pillars
  { x: 24.5, z: 3, r: 2.2 },
  // Ferris wheel base
  { x: 16.5, z: -22, r: 3.4 },
  // Speaker towers
  { x: -18.5, z: -21.5, r: 1.8 },
  { x: -7.5, z: -21.5, r: 1.8 },
];

export function clampToIsland(x: number, z: number): { x: number; z: number } {
  // Allow walking on the south entrance bridge
  if (z > 24 && z <= 37.5 && Math.abs(x) < 2.8) {
    return { x, z };
  }
  const dist = Math.hypot(x, z);
  const maxR = WORLD_RADIUS - 3.5;
  if (dist > maxR) {
    const scale = maxR / dist;
    return { x: x * scale, z: z * scale };
  }
  return { x, z };
}
