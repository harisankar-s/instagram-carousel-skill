// Start a new carousel folder from the template.
//   node new.mjs <folder> [--example claude-design-skills]
// Copies template/index.html, YOUR avatar (my-brand/, see setup.mjs) and a starter content.js
// (or the named example's content.js + shots.json) with your name/handle filled in.
import { mkdir, copyFile, writeFile, readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { skill, loadBrand, brandLine } from './brand.mjs';

const brand = await loadBrand();
if (!brand.isMine) console.log('NOTE: no brand set up, using placeholders. Run: node setup.mjs --name "..." --handle "@..." --photo photo.jpg');
const args = process.argv.slice(2);
const dir = args[0];
if (!dir) { console.log('usage: node new.mjs <folder> [--example <name>]'); process.exit(1); }
const exIdx = args.indexOf('--example');
const example = exIdx > -1 ? args[exIdx + 1] : null;

const out = path.resolve(dir);
await mkdir(path.join(out, 'assets'), { recursive: true });
await copyFile(path.join(skill, 'template/index.html'), path.join(out, 'index.html'));
await copyFile(path.join(skill, 'template/plain.html'), path.join(out, 'plain.html'));
await copyFile(brand.avatarSrc, path.join(out, 'assets/avatar.png'));

const exists = async p => { try { await access(p); return true; } catch { return false; } };
if (example) {
  const ex = path.join(skill, 'examples', example);
  const src = await readFile(path.join(ex, 'content.js'), 'utf8');
  await writeFile(path.join(out, 'content.js'), src.replace(/brand:\s*\{[^}]*\},/, brandLine(brand)));
  if (await exists(path.join(ex, 'shots.json'))) await copyFile(path.join(ex, 'shots.json'), path.join(out, 'shots.json'));
} else if (!(await exists(path.join(out, 'content.js')))) {
  await writeFile(path.join(out, 'content.js'), `window.CAROUSEL = {
  ${brandLine(brand)}
  duration: 8,
  keyword: 'KEYWORD',
  labels: { item: 'Tool', useFor: 'USE IT FOR', swipeNext: 'Swipe for the next one', swipeLast: 'Swipe to get all', statLabel: 'users', added: 'Added' },
  cover: { l1: 'Black Line One', l2: 'Grey Line Two.', sub: 'One short promise.', swipe: 'Swipe for #1' },
  items: [
    { name: 'Item', by: 'creator', l1: 'Item Name', l2: 'What It Does.', sub: 'One sentence benefit.',
      stat: '10K', icon: 'spark', url: 'example.com', cmd: '', use: 'Who should use it.',
      shot: { src: 'assets/example.png', w: 1440, cam: [[0,.65,0,0],[1.7,.65,0,0],[7.9,.75,100,300]] } },
  ],
  cta: { eyebrow: 'Your Turn', l1: 'Want All Of', l2: 'These Links?', sub: 'Sent free to your DMs.', send: 'Send this to a friend who needs it.' },
};
`);
  await writeFile(path.join(out, 'shots.json'), JSON.stringify({ shots: [], downloads: [], avatars: [] }, null, 2) + '\n');
}
console.log('created', out, '| brand:', brand.name, brand.handle);
