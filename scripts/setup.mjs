// One-time setup: save YOUR name, handle and photo so every carousel uses them.
//   node setup.mjs --name "Your Name" --handle "@yourhandle" --photo /path/to/photo.jpg [--verified] [--follow "Follow @you for more AI tools."]
// Writes <skill>/my-brand/brand.json + my-brand/avatar.png (git-ignored, never pushed).
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { skill, loadBrand } from './brand.mjs';

const a = process.argv.slice(2);
const get = k => { const i = a.indexOf(`--${k}`); return i > -1 ? a[i + 1] : undefined; };
const cur = await loadBrand();
if (!a.length) {
  console.log(cur.isMine ? `Current brand: ${cur.name} ${cur.handle}${cur.verified ? ' (verified)' : ''}` : 'No brand set up yet (using placeholders).');
  console.log('usage: node setup.mjs --name "Your Name" --handle "@yourhandle" --photo /path/to/photo.jpg [--verified] [--follow "..."]');
  process.exit(0);
}
const dir = path.join(skill, 'my-brand'); await mkdir(dir, { recursive: true });
const name = get('name') ?? (cur.isMine ? cur.name : undefined);
let handle = get('handle') ?? (cur.isMine ? cur.handle : undefined);
if (!name || !handle) { console.log('Need --name and --handle'); process.exit(1); }
if (!handle.startsWith('@')) handle = '@' + handle;
const brand = {
  name, handle,
  verified: a.includes('--verified') ? true : a.includes('--no-verified') ? false : (cur.isMine ? !!cur.verified : false),
  avatar: 'avatar.png',
  follow: get('follow') ?? (cur.isMine && cur.follow ? cur.follow : `Follow ${handle} for more.`),
};
const photo = get('photo');
if (photo) {
  // square-crop and resize to 320x320 PNG
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.resolve(photo), '-vf',
    "crop='min(iw,ih)':'min(iw,ih)',scale=320:320", '-frames:v', '1', path.join(dir, 'avatar.png')]);
} else if (!cur.isMine) console.log('No --photo given: the grey placeholder avatar will be used until you add one.');
await writeFile(path.join(dir, 'brand.json'), JSON.stringify(brand, null, 2) + '\n');
console.log('Saved brand:', brand.name, brand.handle, brand.verified ? '(verified)' : '', '->', dir);
