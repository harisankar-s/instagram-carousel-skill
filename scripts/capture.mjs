// Capture website screenshots + icons for a carousel folder.
//   node capture.mjs <carousel-folder>            reads <folder>/shots.json
// shots.json:
//   shots:     [{ name, url, w?=1440, h?=900, maxH?=2600, dark?, find?: ["text", ...] }]
//              -> assets/<name>.png at 2x. Full page up to maxH CSS px.
//              "find" prints page-px rects [x,y,w,h] of the smallest elements whose text
//              starts with each string: use them for camera targets and ring highlights.
//   downloads: [{ name, url }]   -> assets/<name>  (logos, example images)
//   avatars:   ["githubUser"]    -> assets/av_<user>.png
import puppeteer from 'puppeteer-core';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromePath } from './chrome.mjs';

const dir = path.resolve(process.argv[2] || '.');
const cfg = JSON.parse(await readFile(path.join(dir, 'shots.json'), 'utf8'));
const out = path.join(dir, 'assets');
await mkdir(out, { recursive: true });

const fetchTo = async (url, file) => {
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  await writeFile(file, Buffer.from(await r.arrayBuffer()));
};
for (const d of cfg.downloads || []) {
  try { await fetchTo(d.url, path.join(out, d.name)); console.log('downloaded', d.name); }
  catch (e) { console.log('FAILED', d.name, e.message); }
}
for (const u of cfg.avatars || []) {
  try { await fetchTo(`https://github.com/${u}.png?size=160`, path.join(out, `av_${u}.png`)); console.log('avatar', u); }
  catch (e) { console.log('FAILED avatar', u, e.message); }
}

if ((cfg.shots || []).length) {
  const b = await puppeteer.launch({ executablePath: chromePath(), headless: true });
  for (const s of cfg.shots) {
    const w = s.w || 1440, h = s.h || 900;
    const p = await b.newPage();
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
    if (s.dark) await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
    try {
      await p.goto(s.url, { waitUntil: 'networkidle2', timeout: 45000 });
      await new Promise(r => setTimeout(r, s.wait || 2500));
      const ph = await p.evaluate(() => document.documentElement.scrollHeight);
      await p.screenshot({ path: path.join(out, `${s.name}.png`), clip: { x: 0, y: 0, width: w, height: Math.min(ph, s.maxH || 2600) }, captureBeyondViewport: true });
      console.log('shot', s.name, `${w}x${Math.min(ph, s.maxH || 2600)}`);
      for (const f of s.find || []) {
        const rect = await p.evaluate((txt) => {
          const els = [...document.querySelectorAll('body *')].filter(e => (e.textContent || '').trim().toLowerCase().startsWith(txt.toLowerCase()));
          els.sort((a, b) => a.textContent.length - b.textContent.length);
          const e = els[0]; if (!e) return null;
          const r = e.getBoundingClientRect();
          return [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)];
        }, f);
        console.log(`   find "${f}" ->`, JSON.stringify(rect), '  (parent box is often the better ring target)');
      }
    } catch (e) { console.log('FAILED', s.name, e.message.slice(0, 100)); }
    await p.close();
  }
  await b.close();
}
