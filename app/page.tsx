'use client';

import dynamic from 'next/dynamic';

const WorldExperience = dynamic(
  () => import('@/components/3d/WorldExperience').then((mod) => mod.WorldExperience),
  { ssr: false }
);

export default function HomePage() {
  return <WorldExperience />;
}
