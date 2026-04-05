"use client";

import { useState, useEffect, useCallback } from "react";
import { getAllReceipts, getUnattachedReceipts } from "@/lib/db-receipts";
import type { Receipt } from "@/types";

export function useReceipts(filter: "all" | "unattached" = "all") {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data =
        filter === "unattached"
          ? await getUnattachedReceipts()
          : await getAllReceipts();
      setReceipts(data);
      setError(null);
    } catch (e) {
      setError("Failed to load receipts");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  return { receipts, loading, error, refresh: load };
}
