// Shared brand loader. Your own brand lives in <skill>/my-brand/ (git-ignored):
//   my-brand/brand.json  { name, handle, verified, avatar: "avatar.png", follow }
//   my-brand/avatar.png  your profile photo (square)
// Without it, the placeholders in brand.example.json + template/assets/avatar.png are used.
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const skill = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exists = async p => { try { await access(p); return true; } catch { return false; } };

export async function loadBrand() {
  const mine = path.join(skill, 'my-brand', 'brand.json');
  const isMine = await exists(mine);
  const file = isMine ? mine : path.join(skill, 'brand.example.json');
  const b = JSON.parse(await readFile(file, 'utf8'));
  const mineAvatar = path.join(skill, 'my-brand', b.avatar || 'avatar.png');
  const avatarSrc = isMine && await exists(mineAvatar) ? mineAvatar : path.join(skill, 'template/assets/avatar.png');
  return { ...b, isMine, avatarSrc };
}

export const brandLine = b =>
  `brand: { name: ${JSON.stringify(b.name)}, handle: ${JSON.stringify(b.handle)}, avatar: 'assets/avatar.png', verified: ${!!b.verified} },`;
