// Records a vertical 1080x1920, 30 s scroll reel of the site for Instagram Reels and LinkedIn.
// The page clock is frozen and advanced one frame at a time, so the video is smooth on any machine.
// Needs Google Chrome, ffmpeg and Playwright (installed without touching package.json):
//   npm i --no-save playwright
//   node tools/reel.mjs [url] [output.mp4]
// Defaults: https://algaentia.com/ and docs/reel/algaentia-reel.mp4 (docs/ is gitignored).
import { chromium } from 'playwright';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { execFileSync } from 'node:child_process';

const URL = process.argv[2] || 'https://algaentia.com/';
const MP4 = process.argv[3] || 'docs/reel/algaentia-reel.mp4';
const FPS = 30;
const DT = 1000 / FPS;

// Frames go to a temporary folder that is removed after encoding
const OUT = mkdtempSync(join(tmpdir(), 'reel-'));

const browser = await chromium.launch({ channel: 'chrome' });
// Phone-sized viewport at 2.5x gives a 1080x1920 capture
const ctx = await browser.newContext({
  viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true,
});
// Pre-set the consent choice so the cookie banner never shows
await ctx.addInitScript(() => { try { localStorage.setItem('algaentia-consent', 'denied'); } catch (e) {} });
const page = await ctx.newPage();
// Freeze JS time so every frame advances exactly 1/30 s
await page.clock.install();
await page.goto(URL, { waitUntil: 'load' });

// Show scroll-reveal blocks at once (CSS transitions do not follow the frozen clock)
await page.addStyleTag({ content: `
  .rise, .rise.pre, .line > span { transform: none !important; opacity: 1 !important; transition: none !important; }
  h2.rise, h2.rise.pre { -webkit-mask: none !important; mask: none !important; }
  html { scroll-behavior: auto !important; }
  ::-webkit-scrollbar { display: none; }
  #consent, .consent, [data-consent] { display: none !important; }
`});

// Let hero frames and fonts load: real waits while the page clock ticks
for (let i = 0; i < 40; i++) { await page.clock.runFor(200); await page.waitForTimeout(200); }
await page.evaluate(() => document.fonts.ready);

// Scroll targets in page pixels
const Y = await page.evaluate(() => {
  const top = (s) => { const el = document.querySelector(s); return el ? el.getBoundingClientRect().top + scrollY - 72 : null; };
  const hero = document.querySelector('.sh-stage')?.closest('section');
  const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - innerHeight : 0;
  return { heroEnd, intro: top('.intro .card-lg'), about: top('#about'), research: top('#research'), lab: top('#lab'),
           pubs: top('#publications'), team: top('#team'), contact: top('#contact'), max: document.documentElement.scrollHeight - innerHeight };
});
console.log(Y);

// Shot list: [target y, move seconds, hold seconds]
const shots = [
  [0, 0, 1.0],
  [Y.heroEnd, 5.0, 0.8],
  [Y.intro, 1.2, 1.8],
  [Y.about, 1.0, 1.6],
  [Y.research, 1.0, 2.0],
  [Y.lab, 1.0, 1.8],
  [Y.pubs, 1.0, 2.0],
  [Y.team, 1.0, 1.8],
  [Math.min(Y.contact, Y.max), 1.0, 1.4],
];
const END = 2.6;  // end card seconds

// Per-frame scroll positions with ease-in-out moves (hero scroll stays linear so the dive keeps pace)
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const ys = [];
let y0 = 0;
shots.forEach(([y, mv, hold], i) => {
  const nm = Math.round(mv * FPS);
  for (let f = 1; f <= nm; f++) ys.push(y0 + (y - y0) * (i === 1 ? f / nm : ease(f / nm)));
  for (let f = 0; f < Math.round(hold * FPS); f++) ys.push(y);
  y0 = y;
});
const nEnd = Math.round(END * FPS);
for (let f = 0; f < nEnd; f++) ys.push(y0);

// End card: logo, name, motto and address over a navy fade
await page.evaluate(() => {
  const d = document.createElement('div');
  d.id = 'reel-end';
  d.innerHTML = `<img src="/mark.png" alt=""><b>Algaentia BioTech Labs</b><i>Decoding Nature’s Communication.<br>Engineering a Sustainable Future.</i><span>algaentia.com</span>`;
  d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#0d1b4a;color:#fff;text-align:center;opacity:0;pointer-events:none;font-family:inherit;padding:0 28px';
  d.querySelector('img').style.cssText = 'width:120px;height:auto';
  d.querySelector('b').style.cssText = 'font-size:30px;letter-spacing:-.01em;line-height:1.15';
  d.querySelector('i').style.cssText = 'font-size:19px;line-height:1.45;opacity:.85';
  d.querySelector('span').style.cssText = 'margin-top:14px;font-size:17px;letter-spacing:.06em;color:#9fd86b';
  document.body.appendChild(d);
});

// Render each frame: set scroll, advance clock one frame, screenshot
const nMain = ys.length - nEnd;
for (let i = 0; i < ys.length; i++) {
  const op = i < nMain ? 0 : Math.min(1, (i - nMain) / (0.6 * FPS));
  await page.evaluate(([y, o]) => { window.scrollTo(0, y); document.getElementById('reel-end').style.opacity = o; }, [ys[i], op]);
  await page.clock.runFor(DT);
  await page.screenshot({ path: `${OUT}/f${String(i).padStart(4, '0')}.png` });
  if (i % 60 === 0) console.log(`frame ${i}/${ys.length}`);
}
console.log(`done: ${ys.length} frames (${(ys.length / FPS).toFixed(1)} s)`);
await browser.close();

// Encode the frames as H.264 MP4 that Instagram accepts, then drop the frames
mkdirSync(dirname(MP4), { recursive: true });
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(OUT, 'f%04d.png'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-movflags', '+faststart', MP4], { stdio: 'inherit' });
rmSync(OUT, { recursive: true, force: true });
console.log(`saved ${MP4}`);
