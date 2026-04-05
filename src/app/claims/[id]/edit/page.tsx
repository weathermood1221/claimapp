"use client";

import { useParams } from "next/navigation";
import { useClaim } from "@/hooks/useClaim";
import PageHeader from "@/components/layout/PageHeader";
import ClaimForm from "@/components/claims/ClaimForm";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export default function EditClaimPage() {
  const { id } = useParams<{ id: string }>();
  const { claim, loading } = useClaim(id);

  if (loading) return <LoadingSpinner />;
  if (!claim) return <div className="p-4 text-center text-warm-700">Claim not found</div>;

  return (
    <>
      <PageHeader title="Edit Claim" showBack />
      <ClaimForm existingClaim={claim} />
    </>
  );
}
