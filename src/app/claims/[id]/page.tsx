"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Trash2, Download, CheckCircle, RotateCcw } from "lucide-react";
import { useClaim } from "@/hooks/useClaim";
import { deleteClaim, markAsSubmitted, revertToDraft } from "@/lib/db-claims";
import { formatDateMY } from "@/lib/format";
import { generateClaimPDF } from "@/lib/pdf-generator";
import PageHeader from "@/components/layout/PageHeader";
import AmountDisplay from "@/components/ui/AmountDisplay";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ClaimStatusBadge from "@/components/claims/ClaimStatusBadge";
import ReceiptCard from "@/components/receipts/ReceiptCard";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function ClaimDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { claim, receipts, loading, refresh } = useClaim(id);
  const [showDelete, setShowDelete] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);

  const handleDelete = async () => {
    try {
      setActionLoading(true);
      await deleteClaim(id);
      router.push("/claims");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      setActionLoading(true);
      await markAsSubmitted(id);
      setShowSubmit(false);
      refresh();
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevert = async () => {
    try {
      setActionLoading(true);
      await revertToDraft(id);
      refresh();
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!claim) return;
    try {
      setPdfProgress("Preparing PDF...");
      await generateClaimPDF(claim, receipts, (current, total) => {
        setPdfProgress(`Processing receipt ${current}/${total}...`);
      });
      setPdfProgress(null);
    } catch (e) {
      console.error("PDF export failed:", e);
      setPdfProgress(null);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!claim) return <div className="p-4 text-center text-warm-700">Claim not found</div>;

  return (
    <>
      <PageHeader
        title={claim.title}
        showBack
        rightAction={
          claim.status === "draft" ? (
            <button
              onClick={() => router.push(`/claims/${id}/edit`)}
              className="p-1.5 rounded-lg hover:bg-pink-50 transition-colors"
            >
              <Pencil size={18} className="text-pink-400" />
            </button>
          ) : undefined
        }
      />

      <div className="p-4 space-y-4">
        {/* Summary card */}
        <div className="bg-white rounded-2xl border border-pink-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <AmountDisplay amount={claim.totalAmount} size="lg" />
            <ClaimStatusBadge status={claim.status} />
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-warm-700/70">Date</span>
              <span className="text-warm-900 font-medium">{formatDateMY(claim.claimDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-warm-700/70">Receipts</span>
              <span className="text-warm-900 font-medium">{receipts.length}</span>
            </div>
            {claim.description && (
              <div className="flex justify-between">
                <span className="text-warm-700/70">Notes</span>
                <span className="text-warm-900 font-medium text-right max-w-[60%]">{claim.description}</span>
              </div>
            )}
            {claim.submittedDate && (
              <div className="flex justify-between">
                <span className="text-warm-700/70">Submitted</span>
                <span className="text-warm-900 font-medium">{formatDateMY(claim.submittedDate)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2">
          <Button
            onClick={handleExportPDF}
            className="flex-1"
            loading={!!pdfProgress}
          >
            <Download size={16} />
            {pdfProgress || "Export PDF"}
          </Button>
          {claim.status === "draft" ? (
            <Button
              variant="secondary"
              onClick={() => setShowSubmit(true)}
              className="flex-1"
            >
              <CheckCircle size={16} />
              Mark Submitted
            </Button>
          ) : (
            <Button
              variant="secondary"
              onClick={handleRevert}
              loading={actionLoading}
              className="flex-1"
            >
              <RotateCcw size={16} />
              Revert to Draft
            </Button>
          )}
        </div>

        {/* Receipts list */}
        <div>
          <h3 className="text-sm font-semibold text-warm-900 mb-2">
            Attached Receipts ({receipts.length})
          </h3>
          <div className="space-y-2">
            {receipts.map((receipt) => (
              <ReceiptCard key={receipt.id} receipt={receipt} />
            ))}
          </div>
        </div>

        {/* Delete button */}
        <Button
          variant="danger"
          className="w-full"
          onClick={() => setShowDelete(true)}
        >
          <Trash2 size={16} />
          Delete Claim
        </Button>
      </div>

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Claim"
        message="This will delete the claim and unlink all attached receipts. The receipts themselves won't be deleted."
        confirmText="Delete"
        variant="danger"
        loading={actionLoading}
      />

      <ConfirmDialog
        isOpen={showSubmit}
        onClose={() => setShowSubmit(false)}
        onConfirm={handleSubmit}
        title="Mark as Submitted"
        message="This marks the claim as submitted to HR. You can still revert it later."
        confirmText="Submit"
        variant="primary"
        loading={actionLoading}
      />
    </>
  );
}
