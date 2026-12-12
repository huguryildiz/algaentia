// Static exports for email clients, home screens and browsers that need a raster icon.
import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';

export const getStaticPaths = (() =>
  ['logo.svg', 'mark.png', 'apple-touch-icon.png', 'favicon-192.png', 'favicon.ico']
    .map((asset) => ({ params: { brandAsset: asset } }))) satisfies GetStaticPaths;

const mark = () => sharp('public/mark.svg', { density: 144 });
const icon = (size: number) =>
  mark().resize(size, size, { fit: 'contain', background: 'transparent' }).png().toBuffer();

// Leave room for the rounded corners of the home screen tile.
const touchIcon = () => mark()
  .resize(152, 152, { fit: 'contain', background: 'white' })
  .extend({ top: 14, bottom: 14, left: 14, right: 14, background: 'white' })
  .flatten({ background: 'white' }).png().toBuffer();

// ICO directory entries point to the three PNG images in the same file.
async function favicon() {
  const sizes = [16, 32, 48];
  const images = await Promise.all(sizes.map((size) => icon(size)));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  images.forEach((image, i) => {
    const entry = 6 + 16 * i;
    header[entry] = header[entry + 1] = sizes[i];
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(image.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  });
  return Buffer.concat([header, ...images]);
}

export const GET: APIRoute = async ({ params }) => {
  const send = (data: Buffer, type: string) =>
    new Response(new Uint8Array(data), { headers: { 'Content-Type': type } });

  switch (params.brandAsset) {
    case 'logo.svg': return send(await readFile('brand-source/logo.svg'), 'image/svg+xml');
    case 'mark.png': return send(await mark().resize(320).png().toBuffer(), 'image/png');
    case 'apple-touch-icon.png': return send(await touchIcon(), 'image/png');
    case 'favicon-192.png': return send(await icon(192), 'image/png');
    case 'favicon.ico': return send(await favicon(), 'image/x-icon');
    default: return new Response(null, { status: 404 });
  }
};
