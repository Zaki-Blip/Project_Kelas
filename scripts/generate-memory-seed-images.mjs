/**
 * Generates placeholder photos for the demo Memory Kelas seed. These are local
 * repository assets under public/seed/memories/, not Vercel Blob uploads.
 * Run with `node scripts/generate-memory-seed-images.mjs`.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = path.resolve("public", "seed", "memories");
const FONT = "Segoe UI, Arial, sans-serif";

const palettes = [
  { bg: "#F3E7CF", accent: "#FFD83D", ink: "#111111", shape: "#2F5BFF" },
  { bg: "#E7EEF9", accent: "#2F5BFF", ink: "#111111", shape: "#FFD83D" },
  { bg: "#F7E9E6", accent: "#F2A79C", ink: "#111111", shape: "#111111" },
  { bg: "#E8F2E9", accent: "#9AD1A3", ink: "#111111", shape: "#2F5BFF" },
  { bg: "#F0E8F7", accent: "#C9A7EB", ink: "#111111", shape: "#FFD83D" },
  { bg: "#FBF0DA", accent: "#FFB84D", ink: "#111111", shape: "#111111" },
];

const photos = [
  { slug: "class-meeting", label: "Class Meeting", note: "Kebersamaan di lapangan" },
  { slug: "belajar-bersama", label: "Belajar Bersama", note: "Diskusi kelompok di kelas" },
  { slug: "foto-kelas", label: "Foto Kelas", note: "Satu frame untuk XII RPL 1" },
  { slug: "kegiatan-pramuka", label: "Kegiatan Pramuka", note: "Baris rapi, semangat baru" },
  { slug: "pentas-seni", label: "Pentas Seni", note: "Tampil percaya diri di panggung" },
  { slug: "perpisahan", label: "Perpisahan", note: "Cerita yang akan kami ingat" },
];

await mkdir(OUT, { recursive: true });

for (const [index, photo] of photos.entries()) {
  const palette = palettes[index % palettes.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" viewBox="0 0 1600 1200">
  <rect width="1600" height="1200" fill="${palette.bg}"/>
  <circle cx="${260 + index * 70}" cy="${220 + index * 40}" r="250" fill="${palette.accent}" opacity="0.9"/>
  <rect x="${1020 - index * 30}" y="${130 + index * 30}" width="380" height="380" rx="36" fill="${palette.shape}" opacity="0.9" transform="rotate(${index * 7 - 10} 1200 320)"/>
  <rect x="90" y="760" width="1420" height="360" rx="36" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="10"/>
  <text x="140" y="890" font-family="${FONT}" font-size="92" font-weight="900" letter-spacing="-3" fill="${palette.ink}">${photo.label}</text>
  <text x="144" y="985" font-family="${FONT}" font-size="42" font-weight="600" fill="#525252">${photo.note}</text>
  <text x="144" y="1070" font-family="${FONT}" font-size="30" font-weight="800" fill="#2F5BFF">XII RPL 1 · MEMORY KELAS</text>
  <rect x="30" y="30" width="1540" height="1140" rx="28" fill="none" stroke="${palette.ink}" stroke-width="12"/>
</svg>`;

  const file = path.join(OUT, `${photo.slug}.webp`);

  await sharp(Buffer.from(svg), { density: 144 })
    .resize(1600, 1200)
    .webp({ quality: 82 })
    .toFile(file);

  console.log(`wrote ${path.relative(process.cwd(), file)}`);
}
