// Card-sized copies of each post's hero image, made at build time. The files
// in public/ can't go through astro:assets, and cards shouldn't download a
// full-size screenshot each.

import { join } from 'node:path';
import sharp from 'sharp';
import { getPosts, THUMB } from '../../posts';

export function getStaticPaths() {
  return getPosts()
    .filter((post) => post.image)
    .map((post) => ({ params: { slug: post.slug }, props: { image: post.image } }));
}

export async function GET({ props }: { props: { image: string } }) {
  const source = sharp(join(process.cwd(), 'public', props.image));
  const { width = 1, height = 1 } = await source.metadata();

  const buffer = await source
    // Tall images are mostly screenshots, where the top is the part that reads.
    .resize({ ...THUMB, fit: 'cover', position: height > width ? 'top' : 'centre' })
    .webp({ quality: 74 })
    .toBuffer();

  return new Response(new Uint8Array(buffer), { headers: { 'Content-Type': 'image/webp' } });
}
