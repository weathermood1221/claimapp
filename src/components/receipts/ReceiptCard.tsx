"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getThumbnail } from "@/lib/db-receipts";
import { blobToObjectURL } from "@/lib/image-utils";
import { getCategoryInfo } from "@/lib/categories";
import { formatDateMY } from "@/lib/format";
import type { Receipt } from "@/types";
import Card from "@/components/ui/Card";
import AmountDisplay from "@/components/ui/AmountDisplay";

export default function ReceiptCard({ receipt }: { receipt: Receipt }) {
  const router = useRouter();
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const category = getCategoryInfo(receipt.category);

  useEffect(() => {
    let url: string | null = null;
    getThumbnail(receipt.thumbnailId).then((t) => {
      if (t) {
        url = blobToObjectURL(t.data);
        setThumbUrl(url);
      }
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [receipt.thumbnailId]);

  return (
    <Card onClick={() => router.push(`/receipts/${receipt.id}`)} className="p-0 overflow-hidden">
      <div className="flex gap-3">
        <div className="w-20 h-20 shrink-0 bg-pink-50">
          {thumbUrl ? (
            <img
              src={thumbUrl}
              alt="Receipt"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-pink-200">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            </div>
          )}
        </div>
        <div className="flex-1 py-2.5 pr-3 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium text-warm-900 truncate">
                {receipt.merchant || receipt.description || "Receipt"}
              </p>
              <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-medium ${category.color}`}>
                {category.label.split(" (")[0]}
              </span>
            </div>
            <AmountDisplay amount={receipt.amount} size="sm" />
          </div>
          <p className="text-[11px] text-warm-700/50 mt-1">
            {formatDateMY(receipt.date)}
          </p>
        </div>
      </div>
    </Card>
  );
}
