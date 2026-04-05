"use client";

import { useEffect, useState } from "react";
import { getAllReceipts, getUnattachedReceipts, getThumbnail } from "@/lib/db-receipts";
import { blobToObjectURL } from "@/lib/image-utils";
import { getCategoryInfo } from "@/lib/categories";
import { formatMYR, formatDateMY } from "@/lib/format";
import type { Receipt } from "@/types";
import AmountDisplay from "@/components/ui/AmountDisplay";

interface ClaimReceiptPickerProps {
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  existingClaimId?: string;
}

interface ReceiptWithThumb extends Receipt {
  thumbUrl?: string;
}

export default function ClaimReceiptPicker({
  selectedIds,
  onSelectionChange,
  existingClaimId,
}: ClaimReceiptPickerProps) {
  const [receipts, setReceipts] = useState<ReceiptWithThumb[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      let all: Receipt[];
      if (existingClaimId) {
        // Show unattached + receipts already in this claim
        const allReceipts = await getAllReceipts();
        all = allReceipts.filter(
          (r) => r.claimId === null || r.claimId === existingClaimId
        );
      } else {
        all = await getUnattachedReceipts();
      }

      const withThumbs = await Promise.all(
        all.map(async (r) => {
          const thumb = await getThumbnail(r.thumbnailId);
          return {
            ...r,
            thumbUrl: thumb ? blobToObjectURL(thumb.data) : undefined,
          };
        })
      );
      setReceipts(withThumbs);
      setLoading(false);
    };
    load();

    return () => {
      receipts.forEach((r) => {
        if (r.thumbUrl) URL.revokeObjectURL(r.thumbUrl);
      });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingClaimId]);

  const toggle = (id: string) => {
    onSelectionChange(
      selectedIds.includes(id)
        ? selectedIds.filter((i) => i !== id)
        : [...selectedIds, id]
    );
  };

  const total = receipts
    .filter((r) => selectedIds.includes(r.id))
    .reduce((sum, r) => sum + r.amount, 0);

  if (loading) {
    return <div className="py-8 text-center text-sm text-warm-700/50">Loading receipts...</div>;
  }

  if (receipts.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-warm-700/50">
        No unattached receipts available. Add some receipts first!
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-warm-700">
          Select Receipts
        </label>
        <button
          type="button"
          onClick={() =>
            onSelectionChange(
              selectedIds.length === receipts.length
                ? []
                : receipts.map((r) => r.id)
            )
          }
          className="text-xs text-pink-400 font-medium"
        >
          {selectedIds.length === receipts.length ? "Clear All" : "Select All"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {receipts.map((r) => {
          const isSelected = selectedIds.includes(r.id);
          const cat = getCategoryInfo(r.category);
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => toggle(r.id)}
              className={`relative rounded-xl border-2 overflow-hidden text-left transition-all ${
                isSelected
                  ? "border-pink-400 shadow-md"
                  : "border-pink-100 hover:border-pink-200"
              }`}
            >
              {/* Checkbox */}
              <div className={`absolute top-2 right-2 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 ${
                isSelected
                  ? "bg-pink-400 border-pink-400"
                  : "bg-white/80 border-pink-200"
              }`}>
                {isSelected && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>

              {/* Thumbnail */}
              <div className="h-20 bg-pink-50">
                {r.thumbUrl ? (
                  <img src={r.thumbUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-pink-200">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-2">
                <p className="text-xs font-medium text-warm-900 truncate">
                  {r.merchant || r.description || "Receipt"}
                </p>
                <div className="flex items-center justify-between mt-0.5">
                  <span className={`text-[9px] px-1 py-0.5 rounded ${cat.color}`}>
                    {cat.label.split(" (")[0]}
                  </span>
                  <span className="text-xs font-semibold text-warm-900">
                    {formatMYR(r.amount)}
                  </span>
                </div>
                <p className="text-[10px] text-warm-700/50 mt-0.5">{formatDateMY(r.date)}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sticky total bar */}
      {selectedIds.length > 0 && (
        <div className="sticky bottom-20 bg-white border border-pink-200 rounded-xl p-3 flex items-center justify-between shadow-lg">
          <span className="text-sm text-warm-700">
            {selectedIds.length} receipt{selectedIds.length !== 1 ? "s" : ""} selected
          </span>
          <AmountDisplay amount={total} size="md" />
        </div>
      )}
    </div>
  );
}
