"use client";

import { useParams } from "next/navigation";
import { useReceipt } from "@/hooks/useReceipt";
import PageHeader from "@/components/layout/PageHeader";
import ReceiptForm from "@/components/receipts/ReceiptForm";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function EditReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const { receipt, thumbnailUrl, loading } = useReceipt(id);

  if (loading) return <LoadingSpinner />;
  if (!receipt) return <div className="p-4 text-center text-warm-700">Receipt not found</div>;

  return (
    <>
      <PageHeader title="Edit Receipt" showBack />
      <ReceiptForm existingReceipt={receipt} existingPreview={thumbnailUrl} />
    </>
  );
}
