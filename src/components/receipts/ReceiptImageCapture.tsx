"use client";

import { useRef, useState } from "react";
import { Camera, ImagePlus, RotateCcw, Loader2 } from "lucide-react";
import { compressImage, createThumbnail, blobToObjectURL } from "@/lib/image-utils";
import Button from "@/components/ui/Button";

interface ReceiptImageCaptureProps {
  onCapture: (image: Blob, thumbnail: Blob) => void;
  initialPreview?: string | null;
}

export default function ReceiptImageCapture({
  onCapture,
  initialPreview,
}: ReceiptImageCaptureProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(initialPreview || null);
  const [processing, setProcessing] = useState(false);

  const handleFile = async (file: File) => {
    try {
      setProcessing(true);
      const [compressed, thumb] = await Promise.all([
        compressImage(file),
        createThumbnail(file),
      ]);
      const url = blobToObjectURL(compressed);
      setPreview(url);
      onCapture(compressed, thumb);
    } catch (e) {
      console.error("Failed to process image:", e);
    } finally {
      setProcessing(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const reset = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  };

  if (processing) {
    return (
      <div className="aspect-[4/3] rounded-2xl bg-pink-50 border-2 border-dashed border-pink-200 flex flex-col items-center justify-center gap-2">
        <Loader2 size={32} className="animate-spin text-pink-400" />
        <p className="text-sm text-warm-700">Processing image...</p>
      </div>
    );
  }

  if (preview) {
    return (
      <div className="relative">
        <img
          src={preview}
          alt="Receipt preview"
          className="w-full aspect-[4/3] object-cover rounded-2xl border border-pink-200"
        />
        <button
          onClick={reset}
          className="absolute top-2 right-2 p-2 bg-white/90 rounded-full shadow-md hover:bg-white transition-colors"
        >
          <RotateCcw size={18} className="text-warm-700" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="aspect-[4/3] rounded-2xl bg-pink-50 border-2 border-dashed border-pink-200 flex flex-col items-center justify-center gap-3 p-6">
        <div className="w-14 h-14 rounded-full bg-pink-100 flex items-center justify-center">
          <Camera size={28} className="text-pink-400" />
        </div>
        <p className="text-sm text-warm-700/70 text-center">
          Take a photo or choose from gallery
        </p>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => cameraRef.current?.click()}>
            <Camera size={16} />
            Take Photo
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => galleryRef.current?.click()}
          >
            <ImagePlus size={16} />
            Gallery
          </Button>
        </div>
      </div>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleChange}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
