"use client";

import { useRouter } from "next/navigation";
import { formatDateMY } from "@/lib/format";
import type { Claim } from "@/types";
import Card from "@/components/ui/Card";
import AmountDisplay from "@/components/ui/AmountDisplay";
import ClaimStatusBadge from "./ClaimStatusBadge";

export default function ClaimCard({ claim }: { claim: Claim }) {
  const router = useRouter();

  return (
    <Card onClick={() => router.push(`/claims/${claim.id}`)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-warm-900 truncate">
            {claim.title}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <ClaimStatusBadge status={claim.status} />
            <span className="text-[11px] text-warm-700/50">
              {claim.receiptIds.length} receipt{claim.receiptIds.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div className="text-right shrink-0">
          <AmountDisplay amount={claim.totalAmount} size="sm" />
          <p className="text-[11px] text-warm-700/50 mt-0.5">
            {formatDateMY(claim.claimDate)}
          </p>
        </div>
      </div>
    </Card>
  );
}
