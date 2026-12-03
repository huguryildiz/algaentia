// Instagram feed: fetches the latest posts of the Algaentia account once per build and self-hosts their images
import sharp from 'sharp';

// One post as the home page shows it
export interface Post {
  id: string;
  href: string;
  src: string;
  alt: string;
  caption: string;
  date: Date;
  kind: 'image' | 'video' | 'album';
}

// Post as fetched, with its resized image bytes
interface Raw { post: Post; body: Uint8Array }

// Number of posts shown in the grid
const COUNT = 9;
// Graph API host for the system-user token from the Meta app's Unified login
const API = 'https://graph.facebook.com/v27.0';
const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
// Non-expiring token from the Vercel environment; .env files reach import.meta.env in dev
const TOKEN = process.env.INSTAGRAM_TOKEN || import.meta.env.INSTAGRAM_TOKEN;

// GET a Graph API path with the token and return the parsed JSON
async function graph(path: string) {
  const sep = path.includes('?') ? '&' : '?';
  const r = await fetch(`${API}/${path}${sep}access_token=${encodeURIComponent(TOKEN)}`, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${path.split('?')[0]} ${r.status}`);
  return r.json();
}

// Caption without hashtags and extra whitespace, cut at a word boundary
const clean = (s: string, max: number) => {
  const t = s.replace(/#[\p{L}\p{N}_]+/gu, '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return t.slice(0, max).replace(/\s+\S*$/, '') + '…';
};

// Downloads one image and turns it into a 900 px wide WebP
async function shrink(url: string) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`image ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  return new Uint8Array(await sharp(buf).rotate().resize({ width: 900, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer());
}

// Fetches the post list and all images; any failure leaves the feed empty so the build still passes
async function load(): Promise<Raw[]> {
  if (!TOKEN) {
    console.warn('[instagram] INSTAGRAM_TOKEN is not set; the Instagram feed is hidden');
    return [];
  }
  try {
    // The Instagram account assigned to the token's system user
    const { data: accounts = [] } = await graph('me/assigned_instagram_accounts?fields=id');
    const igId = accounts[0]?.id;
    if (!igId) throw new Error('no Instagram account assigned to the token');
    // Latest posts, with a few spare in case some have no usable image
    const { data = [] } = await graph(`${igId}/media?fields=${FIELDS}&limit=${COUNT + 3}`);
    const out: Raw[] = [];
    for (const m of data) {
      if (out.length >= COUNT) break;
      // Videos show their cover frame; albums and images show their first image
      const img = m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url;
      // Posts without an image, link or valid date are skipped
      const date = new Date(m.timestamp);
      if (!img || !m.permalink || Number.isNaN(+date)) continue;
      try {
        const body = await shrink(img);
        const text = m.caption ?? '';
        out.push({
          body,
          post: {
            id: String(m.id),
            href: m.permalink,
            src: `/instagram/${m.id}.webp`,
            alt: clean(text, 120) || 'Instagram post by Algaentia BioTech Labs',
            caption: clean(text, 150),
            date,
            kind: m.media_type === 'VIDEO' ? 'video' : m.media_type === 'CAROUSEL_ALBUM' ? 'album' : 'image',
          },
        });
      } catch (e) {
        // One broken image skips that post only
        console.warn(`[instagram] skipped post ${m.id}: ${(e as Error).message}`);
      }
    }
    return out;
  } catch (e) {
    console.warn(`[instagram] feed hidden: ${(e as Error).message}`);
    return [];
  }
}

// Fetched once and shared by the page and the image endpoint
let cache: Promise<Raw[]> | undefined;
export const feed = () => (cache ??= load());

// Sample posts for local design work when no token is set; never part of a production build
const SAMPLE: Post[] = [
  ['nobel-2026-optogenetics.jpg', 'album', 'Light-controlled signaling: what the 2026 Nobel in optogenetics means for algal communication research.'],
  ['cop31-antalya-poster.jpg', 'image', 'Our poster at COP31 in Antalya on living sensor networks built from microalgae.'],
  ['nanocom-2026-signal-hill.jpg', 'video', 'Behind the scenes at ACM NANOCOM 2026.'],
  ['world-algae-day-2026.jpg', 'image', 'Happy World Algae Day from the lab.'],
  ['cop31-antalya-saygili.jpg', 'image', 'Presenting the Internet of Algae framework to policymakers.'],
  ['nanocom-2026-poster.jpg', 'album', 'New results on quorum-sensing channels.'],
  ['world-algae-day-2026.jpg', 'image', 'Culture check in the photobioreactor.'],
  ['cop31-antalya-poster.jpg', 'video', 'A short tour of the bench.'],
  ['nobel-2026-optogenetics.jpg', 'image', 'Reading group this week: optical channels.'],
].map(([file, kind, caption], i) => ({
  id: `sample-${i}`,
  href: 'https://www.instagram.com/algaentia/',
  src: `/news/${file}`,
  alt: caption,
  caption,
  date: new Date(Date.UTC(2026, 10, 28 - i * 4)),
  kind: kind as Post['kind'],
}));

// Posts for the page: real ones, or the samples in dev when there is no token
export async function posts(): Promise<Post[]> {
  const real = (await feed()).map((r) => r.post);
  if (!real.length && import.meta.env.DEV && !TOKEN) return SAMPLE;
  return real;
}
