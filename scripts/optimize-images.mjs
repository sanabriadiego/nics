// Genera las fotos que publica el sitio a partir de los originales de `images-src/`.
//
// Por cada original `images-src/<carpeta>/<nombre>.<png|jpg|jpeg|webp>` escribe en
// `public/assets/images/<carpeta>/`:
//   - `<nombre>.jpg`    → hasta 1200 px de ancho, para la foto grande y para compartir.
//   - `<nombre>-sm.jpg` → hasta 480 px de ancho, para tarjetas y miniaturas.
// Se limita el ancho (no el lado mayor) porque el sitio anuncia esos anchos al navegador en `srcset`.
// En los JSON se escribe siempre la ruta de `<nombre>.jpg`.
//
// Solo regenera lo que cambió y borra los `.jpg` generados cuyo original ya no existe.
// Uso: `npm run images` (también corre solo antes de `npm start` y `npm run build`).
// `npm run images -- --force` regenera todo, por ejemplo tras cambiar tamaños o calidad.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE_DIR = 'images-src';
const OUTPUT_DIR = 'public/assets/images';
const SOURCE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const VARIANTS = [
  { suffix: '', width: 1200, quality: 80 },
  { suffix: '-sm', width: 480, quality: 78 }
];
const FORCE = process.argv.includes('--force');

const sources = fs.readdirSync(SOURCE_DIR, { recursive: true })
  .map(file => path.join(SOURCE_DIR, file))
  .filter(file => fs.statSync(file).isFile() && SOURCE_EXTENSIONS.has(path.extname(file).toLowerCase()));

const expected = new Map();
for (const source of sources) {
  const relative = path.relative(SOURCE_DIR, source);
  const base = path.join(OUTPUT_DIR, path.dirname(relative), path.parse(relative).name);
  for (const variant of VARIANTS) {
    const output = `${base}${variant.suffix}.jpg`;
    if (expected.has(output)) {
      throw new Error(`«${source}» y «${expected.get(output).source}» generarían el mismo archivo ${output}. Cambia el nombre de uno.`);
    }
    expected.set(output, { source, ...variant });
  }
}

let written = 0;
for (const [output, { source, width, quality }] of expected) {
  if (!FORCE && fs.existsSync(output) && fs.statSync(output).mtimeMs >= fs.statSync(source).mtimeMs) continue;
  fs.mkdirSync(path.dirname(output), { recursive: true });
  await sharp(source)
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality, mozjpeg: true })
    .toFile(output);
  written++;
}

// Borra lo generado que ya no tiene original (solo `.jpg` de las carpetas gestionadas).
let removed = 0;
for (const folder of fs.readdirSync(SOURCE_DIR)) {
  const dir = path.join(OUTPUT_DIR, folder);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) continue;
  for (const file of fs.readdirSync(dir, { recursive: true })) {
    const output = path.join(dir, file);
    if (output.endsWith('.jpg') && !expected.has(output)) {
      fs.rmSync(output);
      removed++;
    }
  }
}

console.log(`Imágenes: ${sources.length} originales, ${written} generadas, ${removed} borradas.`);
