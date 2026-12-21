// Copies the photo-to-text (Tesseract OCR) files into public/ocr so the app
// serves them itself. No CDN, and the photo never leaves the device.
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const pkg = (name) => dirname(require.resolve(`${name}/package.json`));
const out = 'public/ocr';
mkdirSync(out, { recursive: true });
copyFileSync(join(pkg('tesseract.js'), 'dist/worker.min.js'), join(out, 'worker.min.js'));
const core = pkg('tesseract.js-core');
for (const f of readdirSync(core)) if (/lstm\.wasm\.js$/.test(f)) copyFileSync(join(core, f), join(out, f));
copyFileSync(join(pkg('@tesseract.js-data/eng'), '4.0.0_best_int/eng.traineddata.gz'), join(out, 'eng.traineddata.gz'));
console.log('Copied OCR files to public/ocr');
