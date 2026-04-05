"use client";

import PageHeader from "@/components/layout/PageHeader";
import ClaimForm from "@/components/claims/ClaimForm";

export default function NewClaimPage() {
  return (
    <>
      <PageHeader title="New Claim" showBack />
      <ClaimForm />
    </>
  );
}
