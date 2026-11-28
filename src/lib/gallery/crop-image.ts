export const GALLERY_OUTPUT_WIDTH = 1600;
export const GALLERY_OUTPUT_HEIGHT = 1200;
export const GALLERY_OUTPUT_ASPECT = GALLERY_OUTPUT_WIDTH / GALLERY_OUTPUT_HEIGHT;
/** Kept below the 3 MB server limit and Vercel's ~4.5 MB request limit. */
export const GALLERY_OUTPUT_MAX_BYTES = 2.9 * 1024 * 1024;

const OUTPUT_QUALITIES = [0.82, 0.72, 0.62, 0.52];

type CropArea = {
  x: number;
  y: number;
  width: number;
  height: number;
};

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gambar tidak bisa dibaca."));
    image.src = source;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Crops the selected area in the browser and returns a 4:3 file ready to upload.
 * The original file never leaves the device: only this cropped result is sent
 * to the server action.
 */
export async function cropImageToFile(
  source: string,
  area: CropArea,
  width = GALLERY_OUTPUT_WIDTH,
  height = GALLERY_OUTPUT_HEIGHT,
): Promise<File> {
  const image = await loadImage(source);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas tidak tersedia di browser ini.");
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    width,
    height,
  );

  let webpSupported = true;

  for (const quality of OUTPUT_QUALITIES) {
    if (webpSupported) {
      const webp = await canvasToBlob(canvas, "image/webp", quality);

      if (webp && webp.type === "image/webp") {
        if (webp.size <= GALLERY_OUTPUT_MAX_BYTES) {
          return new File([webp], `galeri-${Date.now()}.webp`, {
            type: "image/webp",
          });
        }

        continue;
      }

      // Browsers without WebP encoding fall back to PNG, so use JPEG instead.
      webpSupported = false;
    }

    const jpeg = await canvasToBlob(canvas, "image/jpeg", quality);

    if (jpeg && jpeg.size <= GALLERY_OUTPUT_MAX_BYTES) {
      return new File([jpeg], `galeri-${Date.now()}.jpg`, {
        type: "image/jpeg",
      });
    }
  }

  throw new Error(
    "Hasil crop terlalu besar. Coba pilih foto lain atau kecilkan area crop.",
  );
}
