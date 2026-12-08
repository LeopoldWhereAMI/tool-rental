import type { Area } from "react-easy-crop";

export const CROP_ASPECT = 4 / 3;
const WIDTH = 1200;
const HEIGHT = 900;

// Рисует источник в новый canvas по принципу object-fit: cover
function scaleCover(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  width: number,
  height: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const w = sourceWidth * scale;
  const h = sourceHeight * scale;
  canvas
    .getContext("2d")
    ?.drawImage(source, (width - w) / 2, (height - h) / 2, w, h);
  return canvas;
}

export async function cropImage(
  src: string,
  area: Area,
  fileName: string,
): Promise<File> {
  const img = new window.Image();
  img.src = src;
  await img.decode();

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas недоступен");

  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Размытая подложка: сильно уменьшаем фото, затем растягиваем обратно.
  // Так работает и там, где нет ctx.filter.
  const small = scaleCover(img, img.naturalWidth, img.naturalHeight, 32, 24);
  const medium = scaleCover(small, 32, 24, 160, 120);
  ctx.globalAlpha = 0.5;
  ctx.drawImage(
    medium,
    -WIDTH * 0.075,
    -HEIGHT * 0.075,
    WIDTH * 1.15,
    HEIGHT * 1.15,
  );
  ctx.globalAlpha = 1;

  // Область может выходить за края фото, поэтому смещаем всё изображение
  const scale = WIDTH / area.width;
  ctx.drawImage(
    img,
    -area.x * scale,
    -area.y * scale,
    img.naturalWidth * scale,
    img.naturalHeight * scale,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.88),
  );
  if (!blob) throw new Error("Не удалось обработать изображение");

  const baseName = fileName.replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
}
