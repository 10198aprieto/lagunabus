/** Lee el QR de una foto (de la cámara o de la galería). Solo funciona en el navegador. */
export async function decodeQrFromFile(file: File): Promise<string | null> {
  const { default: jsQR } = await import("jsqr");
  const bitmap = await loadImage(file);
  try {
    // Las fotos del móvil son enormes: se prueba a varios tamaños, de más rápido a más fino.
    for (const maxSide of [1000, 1600, 600, 2400]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(bitmap.source, 0, 0, width, height);
      const pixels = ctx.getImageData(0, 0, width, height);
      const found = jsQR(pixels.data, width, height, { inversionAttempts: "attemptBoth" });
      if (found?.data) return found.data;
      if (scale === 1 && maxSide >= Math.max(bitmap.width, bitmap.height)) continue;
    }
    return null;
  } finally {
    bitmap.close();
  }
}

type Loaded = { source: CanvasImageSource; width: number; height: number; close: () => void };

async function loadImage(file: File): Promise<Loaded> {
  if ("createImageBitmap" in window) {
    try {
      const bitmap = await createImageBitmap(file);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch {
      // Algunos formatos solo los abre <img>.
    }
  }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
}
