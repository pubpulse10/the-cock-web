// Shrinks the Wix originals in src/assets/photos to web masters (longest edge
// 2000px). Photos become .jpg; logos, QR codes and posters keep their format.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const root = new URL('../src/assets/photos/', import.meta.url);
const keepPng = (rel) => /^(brand|rewards)\//.test(rel) ;
for (const dir of fs.readdirSync(root)) {
  for (const f of fs.readdirSync(new URL(dir + '/', root))) {
    const rel = `${dir}/${f}`;
    const file = new URL(rel, root);
    const buf = fs.readFileSync(file);
    const img = sharp(buf).rotate();
    const meta = await img.metadata();
    const big = Math.max(meta.width, meta.height) > 2000;
    const ext = path.extname(f).toLowerCase();
    const toJpg = !keepPng(rel) && ext !== '.jpg';
    if (!big && !toJpg) { console.log('ok  ', rel, meta.width + 'x' + meta.height); continue; }
    let out = img.resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true });
    let target = file;
    if (toJpg) { out = out.flatten({ background: '#ffffff' }).jpeg({ quality: 88 }); target = new URL(rel.replace(/\.\w+$/, '.jpg'), root); }
    else if (ext === '.jpg') out = out.jpeg({ quality: 88 });
    const data = await out.toBuffer();
    if (toJpg) fs.unlinkSync(file);
    fs.writeFileSync(target, data);
    console.log('made', rel, '->', path.basename(target.pathname), meta.width + 'x' + meta.height);
  }
}
