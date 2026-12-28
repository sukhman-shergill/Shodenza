import type { Batch } from "@/lib/types";
import type { BatchFilterInput, RegisterBatchInput } from "@/lib/validations";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ─── Query Keys ───
export const queryKeys = {
  batches: {
    all: ["batches"] as const,
    list: (filters?: Partial<BatchFilterInput>) =>
      ["batches", "list", filters] as const,
    detail: (batchId: string) => ["batches", "detail", batchId] as const,
  },
  blockchain: {
    stats: ["blockchain", "stats"] as const,
    tx: (txHash: string) => ["blockchain", "tx", txHash] as const,
    batchTxs: (batchId: string) =>
      ["blockchain", "batch-txs", batchId] as const,
  },
  weather: {
    current: (lat: number, lng: number) => ["weather", lat, lng] as const,
  },
} as const;

// ─── API Response Types ───
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ─── Fetch Helpers ───
async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `API Error: ${res.status}`);
  }

  return res.json();
}

// ─────────────────────────────
// BATCH HOOKS
// ─────────────────────────────

// Fetch all batches with optional filters
export function useBatches(filters?: Partial<BatchFilterInput>) {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.herbName) params.set("herbName", filters.herbName);
  if (filters?.farmerId) params.set("farmerId", filters.farmerId);
  if (filters?.page) params.set("page", String(filters.page));
  if (filters?.limit) params.set("limit", String(filters.limit));

  const queryString = params.toString();
  const url = `/api/batches${queryString ? `?${queryString}` : ""}`;

  return useQuery({
    queryKey: queryKeys.batches.list(filters),
    queryFn: () => apiFetch<ApiResponse<Batch[]>>(url),
    staleTime: 30 * 1000, // 30 seconds
  });
}

// Fetch a single batch by ID
export function useBatch(batchId: string) {
  return useQuery({
    queryKey: queryKeys.batches.detail(batchId),
    queryFn: () => apiFetch<ApiResponse<Batch>>(`/api/batches/${batchId}`),
    enabled: !!batchId,
  });
}

// Create a new batch
export function useCreateBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      data: RegisterBatchInput & { farmerName?: string; farmerId?: string },
    ) =>
      apiFetch<ApiResponse<Batch>>("/api/batches", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.batches.all });
    },
  });
}

// Update batch status or add event
export function useUpdateBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      batchId,
      ...data
    }: {
      batchId: string;
      status?: string;
      event?: {
        eventType: string;
        description: string;
        location: string;
        actorName?: string;
        actorRole?: string;
      };
    }) =>
      apiFetch<ApiResponse<Batch>>(`/api/batches/${batchId}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.batches.detail(variables.batchId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.batches.all });
    },
  });
}

// ─────────────────────────────
// BLOCKCHAIN HOOKS
// ─────────────────────────────

// Get blockchain network stats
export function useBlockchainStats() {
  return useQuery({
    queryKey: queryKeys.blockchain.stats,
    queryFn: () =>
      apiFetch<ApiResponse<Record<string, unknown>>>("/api/blockchain"),
    staleTime: 60 * 1000,
  });
}

// Get blockchain records for a batch
export function useBatchBlockchain(batchId: string) {
  return useQuery({
    queryKey: queryKeys.blockchain.batchTxs(batchId),
    queryFn: () =>
      apiFetch<ApiResponse<Record<string, unknown>[]>>(
        `/api/blockchain?batchId=${batchId}`,
      ),
    enabled: !!batchId,
  });
}

// Submit a real transaction to HerbChain.sol via /api/blockchain
export function useBlockchainTransaction() {
  return useMutation({
    mutationFn: (data: {
      method: string;
      args?: Record<string, unknown>;
      from?: string;
    }) =>
      apiFetch<ApiResponse<Record<string, unknown>>>("/api/blockchain", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  });
}

// ─────────────────────────────
// PUF DEVICE / TELEMETRY HOOKS
// ─────────────────────────────

export interface DeviceRecord {
  id: string;
  deviceId: string;
  publicKeyHex: string;
  batchId: string | null;
  enrolledAt: string;
  lastSeenAt: string | null;
}

export interface TelemetryRecord {
  id: string;
  deviceId: string;
  batchId: string | null;
  payload: Record<string, number | undefined>;
  signatureHex: string;
  signatureValid: boolean;
  geoLat: number | null;
  geoLng: number | null;
  recordedAt: string;
}

export function useDevices() {
  return useQuery({
    queryKey: ["devices"],
    queryFn: () => apiFetch<ApiResponse<DeviceRecord[]>>("/api/devices"),
    staleTime: 30 * 1000,
    refetchInterval: 15 * 1000,
  });
}

export function useTelemetry(params: { batchId?: string; deviceId?: string }) {
  const search = new URLSearchParams();
  if (params.batchId) search.set("batchId", params.batchId);
  if (params.deviceId) search.set("deviceId", params.deviceId);

  return useQuery({
    queryKey: ["telemetry", params],
    queryFn: () =>
      apiFetch<ApiResponse<TelemetryRecord[]>>(`/api/telemetry?${search.toString()}`),
    staleTime: 10 * 1000,
    refetchInterval: 10 * 1000,
    enabled: Boolean(params.batchId || params.deviceId),
  });
}

// ─────────────────────────────
// WEATHER HOOKS (Open-Meteo)
// ─────────────────────────────

interface WeatherData {
  current: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    weatherCode: number;
    condition: string;
  };
  daily: Array<{
    date: string;
    day: string;
    maxTemp: number;
    minTemp: number;
    precipitationProbability: number;
    weatherCode: number;
    condition: string;
  }>;
}

function weatherCodeToCondition(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain Showers";
  if (code <= 86) return "Snow Showers";
  if (code >= 95) return "Thunderstorm";
  return "Unknown";
}

function weatherCodeToEmoji(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 57) return "🌦️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "🌨️";
  if (code <= 82) return "🌧️";
  if (code <= 86) return "🌨️";
  if (code >= 95) return "⛈️";
  return "🌤️";
}

export { weatherCodeToEmoji };

// Fetch real weather from Open-Meteo (free, no API key required)
export function useWeather(lat: number, lng: number, enabled: boolean = true) {
  return useQuery({
    queryKey: queryKeys.weather.current(lat, lng),
    enabled,
    queryFn: async (): Promise<WeatherData> => {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather API request failed");
      const data = await res.json();

      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

      return {
        current: {
          temperature: Math.round(data.current.temperature_2m),
          humidity: Math.round(data.current.relative_humidity_2m),
          windSpeed: Math.round(data.current.wind_speed_10m),
          weatherCode: data.current.weather_code,
          condition: weatherCodeToCondition(data.current.weather_code),
        },
        daily: data.daily.time.map((date: string, i: number) => ({
          date,
          day:
            i === 0
              ? "Today"
              : i === 1
              ? "Tomorrow"
              : dayNames[new Date(date).getDay()],
          maxTemp: Math.round(data.daily.temperature_2m_max[i]),
          minTemp: Math.round(data.daily.temperature_2m_min[i]),
          precipitationProbability: data.daily.precipitation_probability_max[i],
          weatherCode: data.daily.weather_code[i],
          condition: `${weatherCodeToEmoji(
            data.daily.weather_code[i],
          )} ${weatherCodeToCondition(data.daily.weather_code[i])}`,
        })),
      };
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });
}
