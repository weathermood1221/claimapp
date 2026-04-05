"use client";

import { useState, useEffect, useCallback } from "react";
import { getAllClaims, getClaimsByStatus } from "@/lib/db-claims";
import type { Claim, ClaimStatus } from "@/types";

export function useClaims(status: ClaimStatus | "all" = "all") {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data =
        status === "all"
          ? await getAllClaims()
          : await getClaimsByStatus(status);
      setClaims(data);
      setError(null);
    } catch (e) {
      setError("Failed to load claims");
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  return { claims, loading, error, refresh: load };
}
