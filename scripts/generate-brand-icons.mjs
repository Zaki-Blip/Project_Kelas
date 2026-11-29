/**
 * Generates the XII RPL 1 raster icons and favicon from the same geometry as
 * `src/app/icon.svg`. Run with `node scripts/generate-brand-icons.mjs`.
 *
 * Text is rendered through the local system font (Segoe UI on Windows) by
 * librsvg; no network font is downloaded during the build.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = path.resolve("public", "icons");
const ROOT = path.resolve("public");
const FONT = "Segoe UI, Arial, sans-serif";
const YELLOW = "#FFD83D";
const INK = "#111111";
const BG = "#FAF7F0";

function badgeSvg(size, { shadow = true } = {}) {
  if (size <= 32) {
    // At favicon sizes the rounded badge wastes too many pixels, so the mark
    // becomes a full-bleed yellow tile with larger, tighter two-line text.
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="${YELLOW}"/>
  <text x="32" y="36" text-anchor="middle" font-family="${FONT}" font-size="31" font-weight="900" letter-spacing="-1" fill="${INK}">XII</text>
  <text x="32" y="56" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="900" letter-spacing="0" fill="${INK}">RPL 1</text>
</svg>`;
  }

  const small = size <= 48;
  const titleSize = small ? 26 : 22;
  const titleY = small ? 34 : 32;
  const subSize = small ? 14 : 12.5;
  const subY = small ? 53 : 49;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="${BG}"/>
  ${shadow ? `<rect x="8" y="8" width="53" height="53" rx="11" fill="${INK}"/>` : ""}
  <rect x="3" y="3" width="58" height="58" rx="12" fill="${YELLOW}" stroke="${INK}" stroke-width="3.5"/>
  <text x="32" y="${titleY}" text-anchor="middle" font-family="${FONT}" font-size="${titleSize}" font-weight="900" letter-spacing="-0.8" fill="${INK}">XII</text>
  <text x="32" y="${subY}" text-anchor="middle" font-family="${FONT}" font-size="${subSize}" font-weight="900" letter-spacing="0.2" fill="${INK}">RPL 1</text>
</svg>`;
}

function maskableSvg(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="${YELLOW}"/>
  <rect x="2" y="2" width="60" height="60" fill="none" stroke="${INK}" stroke-width="2"/>
  <text x="32" y="35" text-anchor="middle" font-family="${FONT}" font-size="20" font-weight="900" letter-spacing="-0.6" fill="${INK}">XII</text>
  <text x="32" y="49" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="900" letter-spacing="0.2" fill="${INK}">RPL 1</text>
</svg>`;
}

async function render(svg, size, file) {
  await sharp(Buffer.from(svg), { density: 384 })
    .resize(size, size, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toFile(file);
  console.log(`wrote ${path.relative(process.cwd(), file)} (${size}px)`);
}

function buildIco(pngBuffers) {
  const count = pngBuffers.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const entries = [];
  let offset = 6 + count * 16;

  for (const { size, buffer } of pngBuffers) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buffer.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += buffer.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers.map((item) => item.buffer)]);
}

await mkdir(OUT, { recursive: true });

const targets = [
  { size: 16, file: path.join(OUT, "icon-16.png") },
  { size: 32, file: path.join(OUT, "icon-32.png") },
  { size: 48, file: path.join(OUT, "icon-48.png") },
  { size: 180, file: path.join(OUT, "apple-touch-icon.png") },
  { size: 192, file: path.join(OUT, "icon-192.png") },
  { size: 512, file: path.join(OUT, "icon-512.png") },
];

for (const { size, file } of targets) {
  await render(badgeSvg(size, { shadow: size >= 64 }), size, file);
}

await render(maskableSvg(192), 192, path.join(OUT, "icon-maskable-192.png"));
await render(maskableSvg(512), 512, path.join(OUT, "icon-maskable-512.png"));

const icoEntries = [];

for (const size of [16, 32, 48]) {
  const buffer = await sharp(Buffer.from(badgeSvg(size, { shadow: false })), {
    density: 384,
  })
    .resize(size, size, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toBuffer();
  icoEntries.push({ size, buffer });
}

await writeFile(path.join(ROOT, "favicon.ico"), buildIco(icoEntries));
console.log("wrote public/favicon.ico (16/32/48)");
