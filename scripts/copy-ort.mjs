// Copies the ONNX runtime files into public/ort so the app serves them itself
// (no CDN needed, which matters behind school web filters).
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// Resolve through transformers.js so we copy the exact runtime version it uses.
const require = createRequire(import.meta.url);
const tjs = dirname(require.resolve('@huggingface/transformers'));
const ortMain = createRequire(join(tjs, 'x.js')).resolve('onnxruntime-web');
let dist = dirname(ortMain);
while (!dist.endsWith('/dist') && dist !== '/') dist = dirname(dist);
mkdirSync('public/ort', { recursive: true });
for (const f of ['ort-wasm-simd-threaded.asyncify.mjs', 'ort-wasm-simd-threaded.asyncify.wasm']) {
  copyFileSync(join(dist, f), join('public/ort', f));
}
console.log('Copied ONNX runtime to public/ort');
