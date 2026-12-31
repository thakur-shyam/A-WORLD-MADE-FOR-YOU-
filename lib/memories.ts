export interface MemoryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  dateLabel: string;
}

/**
 * Shyam & Aachal's real memories ❤️
 * Located in public/images/memory-1.jpg .. memory-6.jpg
 */
export const MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    id: 'memory-1',
    src: '/images/memory-1.jpg',
    title: 'Shy & Sweet Together',
    caption: 'Tumhari ye cute sharmili smile mera poora din bana deti hai.',
    dateLabel: 'Memory 01',
  },
  {
    id: 'memory-2',
    src: '/images/memory-2.jpg',
    title: 'Funny Smiles With You',
    caption: 'Masti, laughter aur humara pagalpan — meri favourite memory.',
    dateLabel: 'Memory 02',
  },
  {
    id: 'memory-3',
    src: '/images/memory-3.jpg',
    title: 'Crazy Us Forever',
    caption: 'Chahe filter kaisa bhi ho, tumhare saath har pal perfect lagta hai.',
    dateLabel: 'Memory 03',
  },
  {
    id: 'memory-4',
    src: '/images/memory-4.jpg',
    title: 'My Favourite Person',
    caption: 'Simple si photo, par dil ke sabse kareeb.',
    dateLabel: 'Memory 04',
  },
  {
    id: 'memory-5',
    src: '/images/memory-5.jpg',
    title: 'Pure & Timeless',
    caption: 'Khamoshi mein bhi tumhari presence bahut sukoon deti hai.',
    dateLabel: 'Memory 05',
  },
  {
    id: 'memory-6',
    src: '/images/memory-6.jpg',
    title: 'My Pyaari Aachal',
    caption: '2027 aur aane wale har saal, main bas tumhe hi choose karunga. ❤️',
    dateLabel: 'Memory 06',
  },
];
