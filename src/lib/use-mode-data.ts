"use client";

import { useBatch, useBatches } from "@/lib/hooks";
import type { Batch } from "@/lib/types";
import type { BatchFilterInput } from "@/lib/validations";

/**
 * Batch data hooks used across dashboards. There is no demo/mock mode
 * anymore — these always read from the real /api/batches endpoints, which
 * are themselves backed by the real Postgres database.
 */
export function useModeBatches(filters?: Partial<BatchFilterInput>) {
  const apiQuery = useBatches(filters ?? {});

  return {
    data: (apiQuery.data?.data ?? []) as Batch[],
    isLoading: apiQuery.isLoading,
    isError: apiQuery.isError,
    error: apiQuery.error,
  };
}

export function useModeBatch(batchId: string) {
  const apiQuery = useBatch(batchId);

  return {
    data: (apiQuery.data?.data ?? null) as Batch | null,
    isLoading: apiQuery.isLoading,
    isError: apiQuery.isError,
    error: apiQuery.error,
  };
}
