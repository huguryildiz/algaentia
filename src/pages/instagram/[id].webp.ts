// Self-hosted copies of the Instagram images, written to /instagram/<id>.webp at build time
import type { APIRoute, GetStaticPaths } from 'astro';
import { feed } from '../../lib/instagram';

// One file per fetched post
export const getStaticPaths = (async () =>
  (await feed()).map((r) => ({ params: { id: r.post.id }, props: { body: r.body } }))) satisfies GetStaticPaths;

// Serves the resized WebP bytes
export const GET: APIRoute = ({ props }) =>
  new Response(props.body as Uint8Array, { headers: { 'Content-Type': 'image/webp' } });
