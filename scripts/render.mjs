// Render a carousel folder.
//   node render.mjs <folder> snap  [slides] [times]   -> <folder>/snaps/sXX_tY.png + contact sheet  (CHECK FIRST)
//   node render.mjs <folder> motion [slides]          -> <folder>/export/slide-XX.mp4 + .png        (MOTION style; alias: video)
//   node render.mjs <folder> plain  [slides]          -> <folder>/export-plain/slide-XX.png          (PLAIN style; alias: still)
//        Plain = a simple text post per slide (template/plain.html): name + handle, "1/ Title (By):", one sentence,
//        the screenshot in a black-bordered box, and "Comment KEYWORD to get it in your DM." Same content.js.
// slides: comma list of 0-based slide indexes (default all). times: seconds (default 1,3,7.9).
// Each slide is a fixed-length MP4 (duration from content.js), 30 fps, 1080x1440, H.264 + silent AAC.
import puppeteer from 'puppeteer-core';
import { mkdir, rm, rename } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromePath } from './chrome.mjs';

const argv = process.argv.slice(2);
const KEEP34 = argv.includes('--3x4');            // motion only: keep the original 1080x1440 (3:4) instead of 4:5
const [dirArg, modeArg = 'snap', slidesArg, timesArg] = argv.filter(a => !a.startsWith('--'));
const mode = { video: 'motion', still: 'plain' }[modeArg] || modeArg;
if (!dirArg) { console.log('usage: node render.mjs <folder> snap|motion|plain [slides] [times] [--3x4]'); process.exit(1); }
const root = path.resolve(dirArg);
const PLAIN = mode === 'plain' || (mode === 'snap' && !!process.env.PLAIN);
if (PLAIN) {   // the plain page lives next to index.html; copy it from the skill if the folder predates it
  const { access, copyFile } = await import('node:fs/promises');
  const dst = path.join(root, 'plain.html');
  try { await access(dst); } catch { await copyFile(new URL('../template/plain.html', import.meta.url), dst); }
}
const html = pathToFileURL(path.join(root, PLAIN ? 'plain.html' : 'index.html')).href;
const FPS = 30, W = 1080, H = PLAIN ? 1350 : 1440;
// Instagram: every slide in one post must share one aspect ratio. 4:5 (1080x1350) works everywhere
// (app, web, Meta Business Suite, schedulers). Motion is designed at 1080x1440, so it is scaled to
// 1013x1350 and centred on the page colour; plain is designed at 1080x1350 directly.
const IG = 'scale=1013:1350:flags=lanczos,pad=1080:1350:34:0:color=0xFBF9F7,setsar=1';
const pad = n => String(n).padStart(2, '0');

const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true, args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('PAGEERROR', e.message));
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });

async function load(s) {
  await page.goto(`${html}?s=${s}&clean=1`, { waitUntil: 'networkidle0', timeout: 60000 });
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
if (TOTAL > 20) console.log(`WARNING: ${TOTAL} slides. Instagram allows at most 20 per post: cut to ${20 - 2} items or fewer.`);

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
    await page.screenshot({ path: path.join(out, `slide-${pad(s + 1)}.png`), clip });
    console.log(`plain slide ${s + 1}/${TOTAL}`);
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
    const png = path.join(out, `slide-${pad(s + 1)}.png`);
    await page.screenshot({ path: png, clip });
    if (!KEEP34) {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', IG, png + '.tmp.png']);
      await rename(png + '.tmp.png', png);
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(fdir, 'f%04d.png'),
      '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
      ...(KEEP34 ? [] : ['-vf', IG]), '-r', String(FPS),
      '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k', '-ar', '44100',
      '-movflags', '+faststart', path.join(out, `slide-${pad(s + 1)}.mp4`)]);
    await rm(fdir, { recursive: true, force: true });
    console.log(`rendered slide ${s + 1}/${TOTAL}`);
  }
  await rm(path.join(root, '.frames'), { recursive: true, force: true });
} else {
  console.log(`unknown mode "${modeArg}": use snap, plain or motion`);
}
await browser.close();
