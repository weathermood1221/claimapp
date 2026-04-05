"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { createClaim, updateClaim } from "@/lib/db-claims";
import { getReceipt, updateReceipt } from "@/lib/db-receipts";
import { toISODate, toISODateTime } from "@/lib/format";
import type { Claim } from "@/types";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import ClaimReceiptPicker from "./ClaimReceiptPicker";

interface ClaimFormProps {
  existingClaim?: Claim;
}

export default function ClaimForm({ existingClaim }: ClaimFormProps) {
  const router = useRouter();
  const now = new Date();
  const defaultTitle = `${format(now, "MMMM yyyy")} Expenses`;

  const [title, setTitle] = useState(existingClaim?.title || defaultTitle);
  const [description, setDescription] = useState(existingClaim?.description || "");
  const [selectedIds, setSelectedIds] = useState<string[]>(
    existingClaim?.receiptIds || []
  );
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = "Please enter a title";
    if (selectedIds.length === 0) errs.receipts = "Please select at least one receipt";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);
      const nowISO = toISODateTime();

      // Calculate total from selected receipts
      let total = 0;
      for (const rid of selectedIds) {
        const r = await getReceipt(rid);
        if (r) total += r.amount;
      }

      if (existingClaim) {
        // Unlink removed receipts
        const removed = existingClaim.receiptIds.filter(
          (rid) => !selectedIds.includes(rid)
        );
        for (const rid of removed) {
          const r = await getReceipt(rid);
          if (r) {
            await updateReceipt({ ...r, claimId: null, updatedAt: nowISO });
          }
        }
        // Link new receipts
        const added = selectedIds.filter(
          (rid) => !existingClaim.receiptIds.includes(rid)
        );
        for (const rid of added) {
          const r = await getReceipt(rid);
          if (r) {
            await updateReceipt({ ...r, claimId: existingClaim.id, updatedAt: nowISO });
          }
        }

        await updateClaim({
          ...existingClaim,
          title: title.trim(),
          description: description.trim(),
          receiptIds: selectedIds,
          totalAmount: total,
          updatedAt: nowISO,
        });
        router.push(`/claims/${existingClaim.id}`);
      } else {
        const claim: Claim = {
          id: uuidv4(),
          title: title.trim(),
          description: description.trim(),
          status: "draft",
          receiptIds: selectedIds,
          totalAmount: total,
          claimDate: toISODate(),
          submittedDate: null,
          createdAt: nowISO,
          updatedAt: nowISO,
        };
        await createClaim(claim);
        router.push(`/claims/${claim.id}`);
      }
    } catch (e) {
      console.error("Failed to save claim:", e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 p-4">
      <Input
        label="Claim Title"
        placeholder="e.g. March 2026 Travel Expenses"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={errors.title}
      />

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-warm-700">
          Description (optional)
        </label>
        <textarea
          placeholder="Notes for HR..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm text-warm-900 placeholder:text-warm-700/40 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition-colors resize-none"
        />
      </div>

      <div>
        <ClaimReceiptPicker
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          existingClaimId={existingClaim?.id}
        />
        {errors.receipts && (
          <p className="text-xs text-red-500 mt-1">{errors.receipts}</p>
        )}
      </div>

      <Button type="submit" loading={saving} className="w-full" size="lg">
        {existingClaim ? "Save Changes" : "Create Claim"}
      </Button>
    </form>
  );
}
