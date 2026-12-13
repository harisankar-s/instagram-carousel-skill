// Render a carousel folder.
//   node render.mjs <folder> snap  [slides] [times]   -> <folder>/snaps/sXX_tY.png + contact sheet  (CHECK FIRST)
//   node render.mjs <folder> motion [slides]          -> <folder>/export/slide-XX.mp4 + .png        (MOTION style; alias: video)
//   node render.mjs <folder> plain  [slides]          -> <folder>/export-plain/slide-XX.png          (PLAIN style; alias: still)
//        Plain = same layout, no terminal box, "Comment KEYWORD" line at the bottom of each item slide, no motion.
//        Each item shows its screenshot at the FIRST cam framing (the wide view). Override with
//        `still: [scale, x, y]` on that item (same units as a `cam` key; [.65,0,0] = whole 1440px page).
// slides: comma list of 0-based slide indexes (default all). times: seconds (default 1,3,7.9).
// Each slide is a fixed-length MP4 (duration from content.js), 30 fps, 1080x1440, H.264 + silent AAC.
import puppeteer from 'puppeteer-core';
import { mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromePath } from './chrome.mjs';

const [dirArg, modeArg = 'snap', slidesArg, timesArg] = process.argv.slice(2);
const mode = { video: 'motion', still: 'plain' }[modeArg] || modeArg;
if (!dirArg) { console.log('usage: node render.mjs <folder> snap|motion|plain [slides] [times]'); process.exit(1); }
const PLAINQ = mode === 'plain' || (mode === 'snap' && process.env.PLAIN) ? '&plain=1' : '';
const root = path.resolve(dirArg);
const html = pathToFileURL(path.join(root, 'index.html')).href;
const FPS = 30, W = 1080, H = 1440;
const pad = n => String(n).padStart(2, '0');

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('PAGEERROR', e.message));
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });

async function load(s) {
  await page.goto(`${html}?s=${s}&clean=1${PLAINQ}`, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForFunction('window.OPENER && window.OPENER.ready && window.OPENER.imgsReady', { timeout: 60000 });
}
async function seek(t) {
  await page.evaluate(async (time) => {
    window.OPENER.seek(time);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    window.OPENER.seek(time);
  }, t);
}
const clip = { x: 0, y: 0, width: W, height: H };

await load(0);
const TOTAL = await page.evaluate(() => window.OPENER.TOTAL);
const DUR = await page.evaluate(() => window.OPENER.DURATION);
const slides = slidesArg ? slidesArg.split(',').map(Number) : [...Array(TOTAL).keys()];

if (mode === 'snap') {
  const times = (timesArg || `1,3,${DUR - 0.1}`).split(',').map(Number);
  const out = path.join(root, 'snaps'); await mkdir(out, { recursive: true });
  const finals = [];
  for (const s of slides) {
    await load(s);
    for (const t of times) {
      const f = path.join(out, `s${pad(s)}_t${t}.png`);
      await seek(Math.min(t, DUR - 0.001));
      await page.screenshot({ path: f, clip });
      if (t === times[times.length - 1]) finals.push(f);
    }
    console.log('snapped', s);
  }
  // contact sheet of the last time of each slide, 6 per row
  try {
    for (let r = 0; r * 6 < finals.length; r++) {
      const row = finals.slice(r * 6, r * 6 + 6);
      const ins = row.flatMap(f => ['-i', f]);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...ins, '-filter_complex', `${row.length > 1 ? `hstack=${row.length},` : ''}scale=${row.length * 540}:-1`, path.join(out, `sheet-${r + 1}.png`)]);
    }
    console.log('contact sheets in', out);
  } catch { console.log('(ffmpeg missing: no contact sheet)'); }
} else if (mode === 'plain') {
  const out = path.join(root, 'export-plain'); await mkdir(out, { recursive: true });
  for (const s of slides) {
    await load(s);
    await seek(DUR - 0.001);           // final frame: text, badge number, ring, chips all fully shown
    const framed = await page.evaluate((i) => {
      const c = window.CAROUSEL || {}, items = c.items || [];
      const spec = i >= 1 && i <= items.length ? items[i - 1] : null;
      const cam = document.querySelector('.cam');
      if (!spec || !spec.shot || !cam) return null;
      const f = Array.isArray(spec.still) ? spec.still : (spec.shot.cam ? spec.shot.cam[0].slice(1) : [.65, 0, 0]);
      cam.style.transform = `scale(${f[0]}) translate(${-f[1]}px,${-f[2]}px)`;
      return f;
    }, s);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: path.join(out, `slide-${pad(s + 1)}.png`), clip });
    console.log(`plain slide ${s + 1}/${TOTAL}${framed ? ` framed [${framed}]` : ''}`);
  }
} else if (mode === 'motion') {
  const out = path.join(root, 'export'); await mkdir(out, { recursive: true });
  for (const s of slides) {
    await load(s);
    const fdir = path.join(root, '.frames', pad(s));
    await rm(fdir, { recursive: true, force: true }); await mkdir(fdir, { recursive: true });
    const total = Math.round(DUR * FPS);
    for (let i = 0; i < total; i++) {
      await seek(Math.min(i / FPS, DUR - 0.001));
      await page.screenshot({ path: path.join(fdir, `f${String(i).padStart(4, '0')}.png`), clip, optimizeForSpeed: true });
    }
    await seek(DUR - 0.001);
    await page.screenshot({ path: path.join(out, `slide-${pad(s + 1)}.png`), clip });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(fdir, 'f%04d.png'),
      '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k',
      '-movflags', '+faststart', path.join(out, `slide-${pad(s + 1)}.mp4`)]);
    await rm(fdir, { recursive: true, force: true });
    console.log(`rendered slide ${s + 1}/${TOTAL}`);
  }
  await rm(path.join(root, '.frames'), { recursive: true, force: true });
} else {
  console.log(`unknown mode "${modeArg}": use snap, plain or motion`);
}
await browser.close();
