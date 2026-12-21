// Converts project screenshots in public/projects/ to WebP and deletes the originals.
//   <name>.png|jpg|jpeg -> <name>.webp           (max 1600px wide, used by the project gallery)
//   thumbnail.*         -> also thumbnail-sm.webp (max 640px wide, used by the map's ProjectCard)
// Run after dropping new screenshots in: `npm run images`. Then point lib/projects.ts and
// public/map/projects.geojson at the .webp paths.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(import.meta.dirname, "..", "public", "projects");
const SOURCE = /\.(png|jpe?g)$/i;

let before = 0;
let after = 0;

for (const dir of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const folder = path.join(ROOT, dir.name);

  for (const file of fs.readdirSync(folder)) {
    if (!SOURCE.test(file)) continue;
    const src = path.join(folder, file);
    const name = file.replace(SOURCE, "");
    const input = fs.readFileSync(src);
    before += input.length;

    const outputs = [[`${name}.webp`, 1600, 80]];
    if (name === "thumbnail") outputs.push(["thumbnail-sm.webp", 640, 75]);

    for (const [outName, width, quality] of outputs) {
      const out = path.join(folder, outName);
      await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality }).toFile(out);
      after += fs.statSync(out).size;
      console.log(`${dir.name}/${file} -> ${outName}`);
    }
    fs.unlinkSync(src);
  }
}

const mb = (n) => (n / 1048576).toFixed(1);
console.log(`\n${mb(before)} MB -> ${mb(after)} MB`);
