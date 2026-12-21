/**
 * Reads the text out of a photo of a page, inside the browser (Tesseract).
 * The OCR files are served by this site from /ocr, so nothing is uploaded.
 */
export async function readTextFromImage(file: File, onProgress?: (pct: number, label: string) => void): Promise<string> {
  const { createWorker, OEM } = await import('tesseract.js');
  const base = new URL(`${import.meta.env.BASE_URL}ocr/`, window.location.href).href;
  const worker = await createWorker('eng', OEM.LSTM_ONLY, {
    workerPath: `${base}worker.min.js`,
    corePath: base,
    langPath: base,
    cacheMethod: 'none',
    logger: (m: { status: string; progress: number }) => {
      const label = m.status === 'recognizing text' ? 'Reading the page' : 'Getting ready';
      onProgress?.(Math.round(m.progress * 100), label);
    },
  });
  try {
    const { data } = await worker.recognize(await downscale(file));
    return data.text;
  } finally {
    await worker.terminate();
  }
}

/** Phone photos can be 12+ megapixels; about 2000px wide reads just as well and much faster. */
async function downscale(file: File): Promise<Blob | File> {
  try {
    const bmp = await createImageBitmap(file);
    const max = 2200;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('resize failed'))), 'image/png'));
  } catch {
    return file;
  }
}
