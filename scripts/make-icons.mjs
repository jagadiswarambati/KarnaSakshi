import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const publicDir = path.resolve(process.cwd(), 'public');
const svg = fs.readFileSync(path.join(publicDir, 'favicon.svg'), 'utf8');

const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
  <rect width="120" height="120" fill="#0C1024"/>
  <g transform="translate(12 12) scale(0.8)">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path stroke="#FF8F1F" stroke-width="7" d="M68 20C44 14 26 32 28 56c1 18 10 24 14 36 3 9 15 10 20 2"/>
      <path stroke="#FF8F1F" stroke-width="6.5" d="M46 58C46 45 59 41 65 50c4 7-5 18-1 22"/>
      <path stroke="#3DD6C0" stroke-width="5.5" d="M64 72h5l4-13 5 26 5-19 4 6h3"/>
    </g>
    <circle cx="100" cy="72" r="5.5" fill="#F5EEDC"/>
  </g>
</svg>`;

await sharp(Buffer.from(svg)).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
await sharp(Buffer.from(svg)).resize(192, 192).png().toFile(path.join(publicDir, 'icon-192.png'));
await sharp(Buffer.from(svg)).resize(512, 512).png().toFile(path.join(publicDir, 'icon-512.png'));
await sharp(Buffer.from(maskableSvg)).resize(512, 512).png().toFile(path.join(publicDir, 'icon-maskable-512.png'));

console.log('Generated PNG icons in public/.');
