"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Plus,
  Receipt,
  FileText,
  CheckCircle,
  TrendingUp,
} from "lucide-react";
import { getAllReceipts } from "@/lib/db-receipts";
import { getAllClaims } from "@/lib/db-claims";
import { formatMYRFull } from "@/lib/format";
import type { DashboardSummary } from "@/types";
import Card from "@/components/ui/Card";
import AmountDisplay from "@/components/ui/AmountDisplay";
import ClaimCard from "@/components/claims/ClaimCard";
import ReceiptCard from "@/components/receipts/ReceiptCard";

export default function DashboardPage() {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [receipts, claims] = await Promise.all([
          getAllReceipts(),
          getAllClaims(),
        ]);

        const now = new Date();
        const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

        setSummary({
          totalReceipts: receipts.length,
          unattachedReceipts: receipts.filter((r) => !r.claimId).length,
          totalClaims: claims.length,
          draftClaims: claims.filter((c) => c.status === "draft").length,
          submittedClaims: claims.filter((c) => c.status === "submitted").length,
          totalDraftAmount: claims
            .filter((c) => c.status === "draft")
            .reduce((s, c) => s + c.totalAmount, 0),
          totalSubmittedAmount: claims
            .filter((c) => c.status === "submitted")
            .reduce((s, c) => s + c.totalAmount, 0),
          monthlySpending: receipts
            .filter((r) => r.date.startsWith(thisMonth))
            .reduce((s, r) => s + r.amount, 0),
          recentReceipts: receipts.slice(0, 5),
          recentClaims: claims.slice(0, 5),
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning!";
    if (hour < 17) return "Good afternoon!";
    return "Good evening!";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <img
            src="/images/miffy-train.jpg"
            alt="Miffy on train"
            className="w-32 h-44 rounded-2xl object-cover mx-auto mb-3 border-2 border-pink-200 shadow-md animate-pulse"
          />
          <p className="text-sm text-warm-700/50">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-5">
      {/* Greeting with Miffy */}
      <div className="pt-2 flex items-center gap-3">
        <img
          src="/images/miffy-picnic.jpg"
          alt="Miffy"
          className="w-14 h-14 rounded-full object-cover border-2 border-pink-200 shadow-sm"
        />
        <div>
          <h1 className="text-2xl font-bold text-warm-900">{getGreeting()}</h1>
          <p className="text-sm text-warm-700/70 mt-0.5">
            Manage your receipts & claims
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => router.push("/receipts/new")}
          className="bg-gradient-to-br from-pink-300 to-pink-400 text-white rounded-2xl p-4 text-left shadow-md active:scale-[0.97] transition-transform"
        >
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2">
            <Camera size={22} />
          </div>
          <p className="font-semibold text-sm">Add Receipt</p>
          <p className="text-[11px] opacity-80 mt-0.5">Capture or upload</p>
        </button>

        <button
          onClick={() => router.push("/claims/new")}
          className="bg-white border-2 border-pink-200 text-warm-900 rounded-2xl p-4 text-left hover:border-pink-300 active:scale-[0.97] transition-all"
        >
          <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center mb-2">
            <Plus size={22} className="text-pink-400" />
          </div>
          <p className="font-semibold text-sm">New Claim</p>
          <p className="text-[11px] text-warm-700/60 mt-0.5">Group receipts</p>
        </button>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="space-y-1">
            <div className="flex items-center gap-2">
              <Receipt size={16} className="text-pink-400" />
              <span className="text-xs text-warm-700/70">Unattached</span>
            </div>
            <p className="text-2xl font-bold text-warm-900">
              {summary.unattachedReceipts}
            </p>
            <p className="text-[11px] text-warm-700/50">receipts to claim</p>
          </Card>

          <Card className="space-y-1">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-amber-500" />
              <span className="text-xs text-warm-700/70">Drafts</span>
            </div>
            <p className="text-2xl font-bold text-warm-900">
              {summary.draftClaims}
            </p>
            <p className="text-[11px] text-warm-700/50">
              {formatMYRFull(summary.totalDraftAmount)}
            </p>
          </Card>

          <Card className="space-y-1">
            <div className="flex items-center gap-2">
              <CheckCircle size={16} className="text-green-500" />
              <span className="text-xs text-warm-700/70">Submitted</span>
            </div>
            <p className="text-2xl font-bold text-warm-900">
              {summary.submittedClaims}
            </p>
            <p className="text-[11px] text-warm-700/50">
              {formatMYRFull(summary.totalSubmittedAmount)}
            </p>
          </Card>

          <Card className="space-y-1">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-pink-400" />
              <span className="text-xs text-warm-700/70">This Month</span>
            </div>
            <AmountDisplay amount={summary.monthlySpending} size="md" />
            <p className="text-[11px] text-warm-700/50">total spending</p>
          </Card>
        </div>
      )}

      {/* Recent Receipts */}
      {summary && summary.recentReceipts.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-warm-900">
              Recent Receipts
            </h2>
            <button
              onClick={() => router.push("/receipts")}
              className="text-xs text-pink-400 font-medium"
            >
              View all
            </button>
          </div>
          <div className="space-y-2">
            {summary.recentReceipts.slice(0, 3).map((receipt) => (
              <ReceiptCard key={receipt.id} receipt={receipt} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Claims */}
      {summary && summary.recentClaims.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-warm-900">
              Recent Claims
            </h2>
            <button
              onClick={() => router.push("/claims")}
              className="text-xs text-pink-400 font-medium"
            >
              View all
            </button>
          </div>
          <div className="space-y-2">
            {summary.recentClaims.slice(0, 3).map((claim) => (
              <ClaimCard key={claim.id} claim={claim} />
            ))}
          </div>
        </div>
      )}

      {/* Empty state for first-time users - Miffy in flower field */}
      {summary && summary.totalReceipts === 0 && summary.totalClaims === 0 && (
        <div className="text-center py-4">
          <img
            src="/images/miffy-flowers.jpg"
            alt="Miffy in flower field"
            className="w-48 h-48 rounded-2xl object-cover mx-auto mb-3 border-2 border-pink-200 shadow-md"
          />
          <p className="text-sm text-warm-700/70">
            Start by adding your first receipt!
          </p>
        </div>
      )}
    </div>
  );
}
