"use client";

import { PageTransition } from "@/components/layout/PageTransition";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDevices, useTelemetry } from "@/lib/hooks";
import { useModeBatches } from "@/lib/use-mode-data";
import { cn } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Leaf,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Thermometer,
  WifiOff,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── Metric Card ───

function MetricCard({
  icon: Icon,
  label,
  value,
  unit,
  color,
}: {
  icon: typeof Thermometer;
  label: string;
  value: number | null;
  unit: string;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    emerald: "from-emerald-500 to-emerald-600",
    blue: "from-blue-500 to-blue-600",
    gold: "from-gold-500 to-gold-600",
  };

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div
            className={cn(
              "w-10 h-10 rounded-xl bg-linear-to-br flex items-center justify-center text-white",
              colorMap[color],
            )}
          >
            <Icon className="w-5 h-5" />
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black tabular-nums">
              {value !== null ? value.toFixed(1) : "—"}
            </span>
            {value !== null && (
              <span className="text-sm text-muted-foreground">{unit}</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ dataKey?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg px-3 py-2 shadow-lg border border-border/50 text-xs">
      <p className="font-medium mb-1">
        {new Date(label as string).toLocaleString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "short",
        })}
      </p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground capitalize">{entry.dataKey}:</span>
          <span className="font-semibold">{entry.value?.toFixed(1)}</span>
        </div>
      ))}
    </div>
  );
}

export default function IoTSensorPage() {
  const { data: allBatches } = useModeBatches();
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const batch = allBatches.find((b) => b.batchId === selectedBatchId) || allBatches[0];

  const devicesQuery = useDevices();
  const telemetryQuery = useTelemetry({ batchId: batch?.batchId });

  const devices = devicesQuery.data?.data ?? [];
  const telemetry = useMemo(
    () => (telemetryQuery.data?.data ?? []).slice().reverse(),
    [telemetryQuery.data],
  );

  const latest = telemetry[telemetry.length - 1];
  const invalidCount = telemetry.filter((t) => !t.signatureValid).length;

  const chartData = telemetry.map((t) => ({
    timestamp: t.recordedAt,
    temperature: t.payload.temperature ?? null,
    humidity: t.payload.humidity ?? null,
    soilMoisture: t.payload.soilMoisture ?? null,
  }));

  const formatTime = (ts: string) =>
    new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  return (
    <PageTransition>
      <div className="min-h-screen px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs font-medium">
                  <Activity className="w-3 h-3 text-emerald-500" />
                  PUF-Signed Telemetry
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl font-black">
                IoT{" "}
                <span className="bg-linear-to-r from-emerald-600 to-gold-500 bg-clip-text text-transparent">
                  Sensor Dashboard
                </span>
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Real Ed25519-signed device readings, verified against each device&apos;s
                fuzzy-extractor-derived public key.
              </p>
            </div>
            {allBatches.length > 0 && (
              <select
                value={batch?.batchId || ""}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border bg-background text-sm"
              >
                {allBatches.map((b) => (
                  <option key={b.batchId} value={b.batchId}>
                    {b.batchId} — {b.herbName}
                  </option>
                ))}
              </select>
            )}
          </motion.div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              icon={Thermometer}
              label="Temperature"
              value={latest?.payload.temperature ?? null}
              unit="°C"
              color="emerald"
            />
            <MetricCard
              icon={Droplets}
              label="Humidity"
              value={latest?.payload.humidity ?? null}
              unit="%"
              color="blue"
            />
            <MetricCard
              icon={Leaf}
              label="Soil Moisture"
              value={latest?.payload.soilMoisture ?? null}
              unit="%"
              color="gold"
            />
          </div>

          {/* Signature integrity banner */}
          {telemetry.length > 0 && (
            <div
              className={cn(
                "glass-card p-4 flex items-center gap-3",
                invalidCount > 0 ? "border-destructive/50" : "border-emerald-500/30",
              )}
            >
              {invalidCount > 0 ? (
                <ShieldAlert className="text-destructive shrink-0" size={20} />
              ) : (
                <ShieldCheck className="text-emerald-500 shrink-0" size={20} />
              )}
              <p className="text-sm">
                {invalidCount > 0
                  ? `${invalidCount} of ${telemetry.length} readings failed Ed25519 signature verification — flagged as tamper evidence.`
                  : `All ${telemetry.length} readings verified against their device's enrolled public key.`}
              </p>
            </div>
          )}

          {/* Chart or empty state */}
          {chartData.length > 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-emerald-500" />
                    Signed Telemetry History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis
                        dataKey="timestamp"
                        tickFormatter={formatTime}
                        tick={{ fontSize: 10 }}
                        stroke="rgba(255,255,255,0.2)"
                      />
                      <YAxis tick={{ fontSize: 10 }} stroke="rgba(255,255,255,0.2)" />
                      <Tooltip content={<ChartTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="temperature"
                        stroke="#10b981"
                        strokeWidth={2}
                        fill="url(#tempGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="humidity"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        fill="url(#humGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <div className="glass-card p-10 text-center">
              <WifiOff className="mx-auto mb-4 text-muted-foreground" size={40} />
              <h3 className="text-lg font-bold mb-2">
                No signed telemetry received yet
              </h3>
              <p className="text-sm text-muted-foreground max-w-xl mx-auto mb-4">
                This dashboard only ever shows readings a real device actually
                signed and submitted — nothing here is simulated. Enroll a device
                and submit a real reading using the reference CLI client:
              </p>
              <div className="max-w-md mx-auto text-left bg-black/30 rounded-xl p-4 font-mono text-xs text-emerald-300 space-y-1">
                <p className="flex items-center gap-2">
                  <Terminal size={12} /> npx tsx scripts/device-client.ts enroll --device-id FIELD-01
                </p>
                <p className="flex items-center gap-2">
                  <Terminal size={12} /> npx tsx scripts/device-client.ts submit --device-id FIELD-01 \
                </p>
                <p className="pl-5">
                  --batch {batch?.batchId || "TA-..."} --temperature 24.5 --humidity 60
                </p>
              </div>
            </div>
          )}

          {/* Device registry */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-500" />
                Enrolled Devices
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {devices.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No devices enrolled yet.
                </p>
              )}
              {devices.map((device) => {
                const asOf = devicesQuery.dataUpdatedAt || 0;
                const online =
                  device.lastSeenAt &&
                  asOf - new Date(device.lastSeenAt).getTime() < 5 * 60 * 1000;
                return (
                  <div
                    key={device.id}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-2 h-2 rounded-full",
                          online ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/40",
                        )}
                      />
                      <div>
                        <p className="text-xs font-medium font-mono">{device.deviceId}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {device.lastSeenAt
                            ? `Last seen ${new Date(device.lastSeenAt).toLocaleString("en-IN")}`
                            : "Never reported"}
                        </p>
                      </div>
                    </div>
                    <Badge variant={online ? "success" : "outline"} className="text-[10px]">
                      {online ? (
                        <CheckCircle2 size={10} className="mr-1" />
                      ) : (
                        <AlertTriangle size={10} className="mr-1" />
                      )}
                      {online ? "Online" : "Idle"}
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
