/*
  The hero's night sky, laid out to match the design: x is a share of the width, y and size are px.
  Three twinkle rhythms are mixed so the sky never pulses in unison.
*/
export interface Star {
  x: string;
  y: number;
  size: number;
  duration: string;
  delay: string;
}

const placements: [x: string, y: number, size: number][] = [
  ['6.667%', 150, 3],
  ['16.667%', 96, 2],
  ['26.944%', 210, 2],
  ['36.111%', 120, 3],
  ['46.389%', 172, 2],
  ['51.528%', 74, 2],
  ['57.361%', 236, 3],
  ['63.194%', 132, 2],
  ['69.722%', 84, 3],
  ['79.861%', 128, 2],
  ['87.639%', 150, 2],
  ['93.889%', 96, 3],
  ['96.667%', 300, 2],
  ['45.556%', 520, 2],
  ['12.222%', 196, 2],
  ['90.972%', 420, 2],
];

const rhythms = [
  { duration: '5.1s', delay: '-3.4s' },
  { duration: '4.6s', delay: '0s' },
  { duration: '6.2s', delay: '-2.1s' },
] as const;

export const heroStars: Star[] = placements.map(([x, y, size], index) => ({
  x,
  y,
  size,
  ...(rhythms[index % rhythms.length] ?? rhythms[1]),
}));
