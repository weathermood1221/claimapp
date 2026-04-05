import imageCompression from "browser-image-compression";

export async function compressImage(file: File): Promise<Blob> {
  return imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: "image/jpeg",
  });
}

export async function createThumbnail(file: File): Promise<Blob> {
  return imageCompression(file, {
    maxSizeMB: 0.05,
    maxWidthOrHeight: 300,
    useWebWorker: true,
    fileType: "image/jpeg",
  });
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function blobToObjectURL(blob: Blob): string {
  return URL.createObjectURL(blob);
}
