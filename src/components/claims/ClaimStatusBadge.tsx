"use client";

import { Pencil, Check } from "lucide-react";
import type { ClaimStatus } from "@/types";

const statusConfig: Record<ClaimStatus, { bg: string; text: string; icon: typeof Pencil; label: string }> = {
  draft: { bg: "bg-amber-50", text: "text-amber-700", icon: Pencil, label: "Draft" },
  submitted: { bg: "bg-green-50", text: "text-green-700", icon: Check, label: "Submitted" },
};

export default function ClaimStatusBadge({ status }: { status: ClaimStatus }) {
  const config = statusConfig[status];
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium ${config.bg} ${config.text}`}>
      <Icon size={12} />
      {config.label}
    </span>
  );
}
