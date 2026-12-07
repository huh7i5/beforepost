import type { DraftImage } from "@/lib/types";

const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.82;
const MAX_SINGLE_FILE_BYTES = 18 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error(`读取图片 ${file.name} 失败`));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("图片解码失败，请确认文件格式有效"));
    img.src = src;
  });
}

function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) return dataUrl.length;
  const base64Length = dataUrl.length - commaIdx - 1;
  return Math.floor((base64Length * 3) / 4);
}

/**
 * Compresses & resizes a browser File on-device via Canvas so:
 * 1) Local IndexedDB remains lightweight,
 * 2) Multimodal LLM token cost stays minimal,
 * 3) Large mobile photos don't hit API payload limits.
 */
export async function compressImageFile(file: File): Promise<DraftImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`「${file.name}」不是有效的图片文件`);
  }
  if (file.size > MAX_SINGLE_FILE_BYTES) {
    throw new Error(`「${file.name}」超过 18MB 限制，请先裁剪或选择较小的照片`);
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  const longestSide = Math.max(targetWidth, targetHeight);
  if (longestSide > MAX_DIMENSION) {
    const ratio = MAX_DIMENSION / longestSide;
    targetWidth = Math.max(1, Math.round(targetWidth * ratio));
    targetHeight = Math.max(1, Math.round(targetHeight * ratio));
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("浏览器 Canvas 上下文不可用，无法压缩图片");
  }

  // Fill white behind transparent PNGs when exporting JPEG
  ctx.fillStyle = "#FAF8F4";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const outputMime = "image/jpeg";
  const compressedDataUrl = canvas.toDataURL(outputMime, JPEG_QUALITY);
  const sizeBytes = estimateDataUrlBytes(compressedDataUrl);

  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    name: file.name || `photo-${Date.now()}.jpg`,
    mimeType: outputMime,
    dataUrl: compressedDataUrl,
    width: targetWidth,
    height: targetHeight,
    sizeBytes,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
