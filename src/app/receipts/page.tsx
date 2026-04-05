"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Receipt } from "lucide-react";
import { useReceipts } from "@/hooks/useReceipts";
import { EXPENSE_CATEGORIES } from "@/lib/categories";
import PageHeader from "@/components/layout/PageHeader";
import ReceiptCard from "@/components/receipts/ReceiptCard";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Button from "@/components/ui/Button";

export default function ReceiptsPage() {
  const router = useRouter();
  const { receipts, loading } = useReceipts();
  const [filter, setFilter] = useState("all");

  const filtered =
    filter === "all"
      ? receipts
      : receipts.filter((r) => r.category === filter);

  return (
    <>
      <PageHeader
        title="Receipts"
        rightAction={
          <button
            onClick={() => router.push("/receipts/new")}
            className="p-1.5 rounded-lg hover:bg-pink-50 transition-colors"
          >
            <Plus size={22} className="text-pink-400" />
          </button>
        }
      />

      <div className="px-4 pt-3 pb-2">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button
            onClick={() => setFilter("all")}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === "all"
                ? "bg-pink-400 text-white"
                : "bg-white text-warm-700 border border-pink-200"
            }`}
          >
            All ({receipts.length})
          </button>
          {EXPENSE_CATEGORIES.map((cat) => {
            const count = receipts.filter((r) => r.category === cat.value).length;
            if (count === 0) return null;
            return (
              <button
                key={cat.value}
                onClick={() => setFilter(cat.value)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === cat.value
                    ? "bg-pink-400 text-white"
                    : "bg-white text-warm-700 border border-pink-200"
                }`}
              >
                {cat.label.split(" (")[0]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-4 space-y-3 pb-4">
        {loading ? (
          <LoadingSpinner />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={
              <img
                src="/images/miffy-cake.jpg"
                alt="Miffy with cake"
                className="w-32 h-32 rounded-2xl object-cover border-2 border-pink-200 shadow-sm"
              />
            }
            title="No receipts yet"
            description="Start by adding your first receipt!"
            action={
              <Button onClick={() => router.push("/receipts/new")}>
                <Plus size={16} />
                Add Receipt
              </Button>
            }
          />
        ) : (
          filtered.map((receipt) => (
            <ReceiptCard key={receipt.id} receipt={receipt} />
          ))
        )}
      </div>
    </>
  );
}
