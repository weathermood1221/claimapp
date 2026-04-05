"use client";

import { useState, useEffect, useCallback } from "react";
import { getReceipt, getThumbnail, getImage } from "@/lib/db-receipts";
import { blobToObjectURL } from "@/lib/image-utils";
import type { Receipt } from "@/types";

export function useReceipt(id: string) {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const r = await getReceipt(id);
      if (!r) {
        setError("Receipt not found");
        return;
      }
      setReceipt(r);
      const thumb = await getThumbnail(r.thumbnailId);
      if (thumb) {
        setThumbnailUrl(blobToObjectURL(thumb.data));
      }
      setError(null);
    } catch (e) {
      setError("Failed to load receipt");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadImage = useCallback(async () => {
    if (!receipt) return;
    try {
      const img = await getImage(receipt.imageId);
      if (img) {
        setImageUrl(blobToObjectURL(img.data));
      }
    } catch (e) {
      console.error(e);
    }
  }, [receipt]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    return () => {
      if (thumbnailUrl) URL.revokeObjectURL(thumbnailUrl);
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [thumbnailUrl, imageUrl]);

  return { receipt, thumbnailUrl, imageUrl, loading, error, loadImage, refresh: load };
}
