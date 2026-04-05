"use client";

import { useState, useEffect, useCallback } from "react";
import { getClaim } from "@/lib/db-claims";
import { getReceipt } from "@/lib/db-receipts";
import type { Claim, Receipt } from "@/types";

export function useClaim(id: string) {
  const [claim, setClaim] = useState<Claim | null>(null);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const c = await getClaim(id);
      if (!c) {
        setError("Claim not found");
        return;
      }
      setClaim(c);
      const receiptList = await Promise.all(
        c.receiptIds.map((rid) => getReceipt(rid))
      );
      setReceipts(receiptList.filter(Boolean) as Receipt[]);
      setError(null);
    } catch (e) {
      setError("Failed to load claim");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return { claim, receipts, loading, error, refresh: load };
}
