"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";
import { createReceipt, updateReceipt, saveImage, saveThumbnail } from "@/lib/db-receipts";
import { EXPENSE_CATEGORIES } from "@/lib/categories";
import { toISODate, toISODateTime } from "@/lib/format";
import type { Receipt, ExpenseCategory } from "@/types";
import ReceiptImageCapture from "./ReceiptImageCapture";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";

interface ReceiptFormProps {
  existingReceipt?: Receipt;
  existingPreview?: string | null;
}

export default function ReceiptForm({ existingReceipt, existingPreview }: ReceiptFormProps) {
  const router = useRouter();
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [thumbBlob, setThumbBlob] = useState<Blob | null>(null);
  const [amount, setAmount] = useState(existingReceipt?.amount?.toString() || "");
  const [date, setDate] = useState(existingReceipt?.date || toISODate());
  const [category, setCategory] = useState<ExpenseCategory>(
    existingReceipt?.category || "meals"
  );
  const [merchant, setMerchant] = useState(existingReceipt?.merchant || "");
  const [description, setDescription] = useState(existingReceipt?.description || "");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!existingReceipt && !imageBlob) errs.image = "Please capture a receipt image";
    if (!amount || parseFloat(amount) <= 0) errs.amount = "Please enter a valid amount";
    if (!date) errs.date = "Please select a date";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSaving(true);
      const now = toISODateTime();

      if (existingReceipt) {
        const updated: Receipt = {
          ...existingReceipt,
          amount: parseFloat(amount),
          date,
          category,
          merchant,
          description,
          updatedAt: now,
        };

        if (imageBlob && thumbBlob) {
          const imageId = uuidv4();
          const thumbnailId = uuidv4();
          await saveImage({ id: imageId, data: imageBlob, mimeType: "image/jpeg", size: imageBlob.size, createdAt: now });
          await saveThumbnail({ id: thumbnailId, data: thumbBlob, mimeType: "image/jpeg", createdAt: now });
          updated.imageId = imageId;
          updated.thumbnailId = thumbnailId;
        }

        await updateReceipt(updated);
      } else {
        const imageId = uuidv4();
        const thumbnailId = uuidv4();
        await saveImage({ id: imageId, data: imageBlob!, mimeType: "image/jpeg", size: imageBlob!.size, createdAt: now });
        await saveThumbnail({ id: thumbnailId, data: thumbBlob!, mimeType: "image/jpeg", createdAt: now });

        const receipt: Receipt = {
          id: uuidv4(),
          imageId,
          thumbnailId,
          amount: parseFloat(amount),
          date,
          category,
          merchant,
          description,
          claimId: null,
          createdAt: now,
          updatedAt: now,
        };
        await createReceipt(receipt);
      }

      router.push("/receipts");
    } catch (e) {
      console.error("Failed to save receipt:", e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 p-4">
      <div>
        <ReceiptImageCapture
          onCapture={(img, thumb) => {
            setImageBlob(img);
            setThumbBlob(thumb);
            setErrors((prev) => ({ ...prev, image: "" }));
          }}
          initialPreview={existingPreview}
        />
        {errors.image && <p className="text-xs text-red-500 mt-1">{errors.image}</p>}
      </div>

      <Input
        label="Amount"
        prefix="RM"
        type="number"
        step="0.01"
        min="0.01"
        placeholder="0.00"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        error={errors.amount}
      />

      <Input
        label="Date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        error={errors.date}
      />

      <Select
        label="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
        options={EXPENSE_CATEGORIES.map((c) => ({
          value: c.value,
          label: c.label,
        }))}
      />

      <Input
        label="Merchant"
        placeholder="e.g. Grab, Shell, McDonalds"
        value={merchant}
        onChange={(e) => setMerchant(e.target.value)}
      />

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-warm-700">
          Description (optional)
        </label>
        <textarea
          placeholder="e.g. Grab to KLCC for client meeting"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2.5 text-sm text-warm-900 placeholder:text-warm-700/40 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition-colors resize-none"
        />
      </div>

      <Button type="submit" loading={saving} className="w-full" size="lg">
        {existingReceipt ? "Save Changes" : "Add Receipt"}
      </Button>
    </form>
  );
}
