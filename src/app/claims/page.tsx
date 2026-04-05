"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, FileText } from "lucide-react";
import { useClaims } from "@/hooks/useClaims";
import type { ClaimStatus } from "@/types";
import PageHeader from "@/components/layout/PageHeader";
import ClaimCard from "@/components/claims/ClaimCard";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import Button from "@/components/ui/Button";

const tabs: { label: string; value: ClaimStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Submitted", value: "submitted" },
];

export default function ClaimsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ClaimStatus | "all">("all");
  const { claims, loading } = useClaims(activeTab);

  return (
    <>
      <PageHeader
        title="Claims"
        rightAction={
          <button
            onClick={() => router.push("/claims/new")}
            className="p-1.5 rounded-lg hover:bg-pink-50 transition-colors"
          >
            <Plus size={22} className="text-pink-400" />
          </button>
        }
      />

      {/* Tabs */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex bg-white rounded-xl border border-pink-200 p-1">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors ${
                activeTab === tab.value
                  ? "bg-pink-400 text-white"
                  : "text-warm-700 hover:bg-pink-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 space-y-3 pb-4">
        {loading ? (
          <LoadingSpinner />
        ) : claims.length === 0 ? (
          <EmptyState
            icon={
              <img
                src="/images/miffy-sparkler.jpg"
                alt="Miffy with sparkler"
                className="w-32 h-32 rounded-2xl object-cover border-2 border-pink-200 shadow-sm"
              />
            }
            title={
              activeTab === "all"
                ? "No claims yet"
                : `No ${activeTab} claims`
            }
            description={
              activeTab === "all"
                ? "Group your receipts into claims to send to HR!"
                : undefined
            }
            action={
              activeTab === "all" ? (
                <Button onClick={() => router.push("/claims/new")}>
                  <Plus size={16} />
                  New Claim
                </Button>
              ) : undefined
            }
          />
        ) : (
          claims.map((claim) => (
            <ClaimCard key={claim.id} claim={claim} />
          ))
        )}
      </div>
    </>
  );
}
