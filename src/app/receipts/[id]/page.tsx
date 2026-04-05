"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { useReceipt } from "@/hooks/useReceipt";
import { deleteReceipt } from "@/lib/db-receipts";
import { getCategoryInfo } from "@/lib/categories";
import { formatDateMY } from "@/lib/format";
import PageHeader from "@/components/layout/PageHeader";
import AmountDisplay from "@/components/ui/AmountDisplay";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function ReceiptDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { receipt, thumbnailUrl, imageUrl, loading, loadImage } = useReceipt(id);
  const [showDelete, setShowDelete] = useState(false);
  const [showFullImage, setShowFullImage] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadImage();
  }, [loadImage]);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteReceipt(id);
      router.push("/receipts");
    } catch (e) {
      console.error(e);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!receipt) return <div className="p-4 text-center text-warm-700">Receipt not found</div>;

  const category = getCategoryInfo(receipt.category);
  const displayUrl = imageUrl || thumbnailUrl;

  return (
    <>
      <PageHeader
        title="Receipt"
        showBack
        rightAction={
          <button
            onClick={() => router.push(`/receipts/${id}/edit`)}
            className="p-1.5 rounded-lg hover:bg-pink-50 transition-colors"
          >
            <Pencil size={18} className="text-pink-400" />
          </button>
        }
      />

      <div className="p-4 space-y-4">
        {displayUrl && (
          <div className="relative">
            <img
              src={displayUrl}
              alt="Receipt"
              onClick={() => setShowFullImage(true)}
              className="w-full rounded-2xl border border-pink-200 cursor-pointer"
            />
          </div>
        )}

        <div className="bg-white rounded-2xl border border-pink-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <AmountDisplay amount={receipt.amount} size="lg" />
            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${category.color}`}>
              {category.label.split(" (")[0]}
            </span>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-warm-700/70">Date</span>
              <span className="text-warm-900 font-medium">{formatDateMY(receipt.date)}</span>
            </div>
            {receipt.merchant && (
              <div className="flex justify-between">
                <span className="text-warm-700/70">Merchant</span>
                <span className="text-warm-900 font-medium">{receipt.merchant}</span>
              </div>
            )}
            {receipt.description && (
              <div className="flex justify-between">
                <span className="text-warm-700/70">Description</span>
                <span className="text-warm-900 font-medium text-right max-w-[60%]">
                  {receipt.description}
                </span>
              </div>
            )}
            {receipt.claimId && (
              <div className="flex justify-between">
                <span className="text-warm-700/70">Status</span>
                <span className="text-green-600 font-medium">Attached to claim</span>
              </div>
            )}
          </div>
        </div>

        <Button
          variant="danger"
          className="w-full"
          onClick={() => setShowDelete(true)}
        >
          <Trash2 size={16} />
          Delete Receipt
        </Button>
      </div>

      {/* Full Image Overlay */}
      {showFullImage && displayUrl && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          <button
            onClick={() => setShowFullImage(false)}
            className="absolute top-4 right-4 p-2 bg-white/20 rounded-full z-10"
          >
            <X size={24} className="text-white" />
          </button>
          <img
            src={displayUrl}
            alt="Receipt full"
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Receipt"
        message="Are you sure you want to delete this receipt? This cannot be undone."
        confirmText="Delete"
        variant="danger"
        loading={deleting}
      />
    </>
  );
}
