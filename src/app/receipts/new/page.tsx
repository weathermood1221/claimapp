"use client";

import PageHeader from "@/components/layout/PageHeader";
import ReceiptForm from "@/components/receipts/ReceiptForm";

export default function NewReceiptPage() {
  return (
    <>
      <PageHeader title="Add Receipt" showBack />
      <ReceiptForm />
    </>
  );
}
