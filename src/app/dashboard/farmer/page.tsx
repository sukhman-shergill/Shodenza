"use client";

import {
  PremiumLeafIcon,
  PremiumPackageIcon,
  PremiumSproutIcon,
  PremiumWeatherIcon,
} from "@/components/icons/PremiumIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClientOnly } from "@/components/ui/ClientOnly";
import { EmptyState } from "@/components/ui/empty-state";
import { useBlockchainStats, useWeather, weatherCodeToEmoji } from "@/lib/hooks";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Thermometer,
  TrendingUp,
  Truck,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { toast } from "sonner";

const statusConfig: Record<
  string,
  {
    variant: "success" | "warning" | "default" | "secondary" | "destructive";
    icon: React.ReactNode;
  }
> = {
  harvested: { variant: "success", icon: <PremiumLeafIcon size={10} /> },
  in_transit: { variant: "warning", icon: <Truck size={10} /> },
  at_lab: { variant: "default", icon: <FlaskConical size={10} /> },
  tested: { variant: "default", icon: <FlaskConical size={10} /> },
  certified: { variant: "success", icon: <CheckCircle2 size={10} /> },
  manufactured: {
    variant: "secondary",
    icon: <PremiumPackageIcon size={10} />,
  },
  dispatched: { variant: "success", icon: <Truck size={10} /> },
};

export default function FarmerDashboard() {
  const { user } = useAuthStore();
  const [isSyncing, setIsSyncing] = useState(false);
  const [geo, setGeo] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (position) =>
        setGeo({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  const { data: weather } = useWeather(geo?.lat ?? 0, geo?.lng ?? 0, Boolean(geo));

  const { data: farmerBatches } = useModeBatches(
    user?.id ? { farmerId: user.id } : undefined,
  );

  const chainStats = useBlockchainStats();

  const handleSyncBlockchain = async () => {
    setIsSyncing(true);
    const toastId = toast.loading("Reading HerbChain.sol network state...");
    const result = await chainStats.refetch();
    const data = result.data?.data as { mode?: string; network?: string } | undefined;
    if (data?.mode === "real-rpc") {
      toast.success("Blockchain ledger reachable", {
        id: toastId,
        description: `Connected to ${data.network} — live block data confirmed.`,
      });
    } else {
      toast.error("Blockchain node unreachable", {
        id: toastId,
        description: "Could not reach the configured RPC endpoint. Start the local Hardhat node to enable on-chain writes.",
      });
    }
    setIsSyncing(false);
  };

  const totalYield = farmerBatches.reduce((sum, b) => sum + b.quantity, 0);
  const certifiedCount = farmerBatches.filter(
    (b) => b.status === "certified" || b.labReport?.isApproved,
  ).length;

  const statCards = [
    {
      title: "Active Batches",
      value: farmerBatches.length,
      icon: <PremiumPackageIcon size={24} />,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10 dark:bg-emerald-500/20",
    },
    {
      title: "Total Yield",
      value: `${totalYield} kg`,
      icon: <PremiumLeafIcon size={24} />,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10 dark:bg-amber-500/20",
    },
    {
      title: "Certified",
      value: certifiedCount,
      icon: <CheckCircle2 size={24} />,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-500/10 dark:bg-blue-500/20",
    },
    {
      title: "Avg Quality",
      value: (() => {
        const scored = farmerBatches.filter((b) => typeof b.qualityScore === "number");
        return scored.length > 0
          ? `${Math.round(scored.reduce((sum, b) => sum + (b.qualityScore ?? 0), 0) / scored.length)}%`
          : "—";
      })(),
      icon: <TrendingUp size={24} />,
      color: "text-purple-600 dark:text-purple-400",
      bg: "bg-purple-500/10 dark:bg-purple-500/20",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32 relative z-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10"
      >
        <div>
          <h1 className="text-4xl md:text-5xl font-bold mb-2 tracking-tight">
            Namaste,{" "}
            <span className="text-gradient-emerald">
              {user?.name || "Farmer"}
            </span>{" "}
            🌿
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl">
            Manage your harvests, track certifications, and monitor your
            farm&apos;s health in real-time.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={handleSyncBlockchain}
            disabled={isSyncing}
            className="gap-2 glass-card border-transparent hover:border-emerald-500/30 transition-all duration-300"
          >
            {isSyncing ? (
              <Loader2 className="animate-spin h-4 w-4 text-emerald-500" />
            ) : (
              <RefreshCw className="h-4 w-4 text-emerald-500" />
            )}
            {isSyncing ? "Verifying Ledger..." : "Sync Ledger"}
          </Button>
          <Link href="/dashboard/farmer/register">
            <Button
              size="lg"
              className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)] hover:shadow-[0_0_60px_-15px_rgba(16,185,129,0.7)] transition-all duration-300 border border-emerald-400/20"
            >
              <Plus className="mr-2 h-5 w-5" /> Register New Batch
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6 mb-10">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              delay: i * 0.1,
              duration: 0.8,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="glass-card group"
          >
            <div className="flex flex-col gap-4 p-6">
              <div
                className={`p-3 rounded-2xl w-fit ${stat.bg} ${stat.color} ring-1 ring-inset ring-current/10 group-hover:scale-110 transition-transform duration-500 ease-out`}
              >
                {stat.icon}
              </div>
              <div>
                <p className="text-3xl font-bold font-heading tracking-tight">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground font-medium mt-1">
                  {stat.title}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-10">
        {/* Live Weather Widget */}
        <motion.div
          className="lg:col-span-1"
          initial={{ opacity: 0, x: -20, filter: "blur(10px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="bento-card h-full bg-linear-to-br from-blue-50/50 to-indigo-50/50 dark:from-blue-950/10 dark:to-indigo-950/10 border-blue-200/50 dark:border-blue-900/50 p-6">
            <div className="pb-6">
              <h3 className="text-xl font-semibold leading-none tracking-tight flex items-center gap-2">
                <PremiumWeatherIcon size={28} />
                Live Weather (Open-Meteo)
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                {geo ? "At your current location" : "Enable location to see live conditions"}
              </p>
            </div>
            <div>
              {weather ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <span className="text-5xl font-bold text-blue-700 dark:text-blue-300 tracking-tighter">
                        {weather.current.temperature}°C
                      </span>
                      <p className="text-sm font-medium text-blue-600/80 dark:text-blue-400 mt-1">
                        {weatherCodeToEmoji(weather.current.weatherCode)} {weather.current.condition}
                      </p>
                    </div>
                    <div className="text-right space-y-2">
                      <div className="flex items-center justify-end gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-full">
                        <Droplets size={14} /> {weather.current.humidity}% Humidity
                      </div>
                      <div className="flex items-center justify-end gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-full">
                        <Thermometer size={14} /> Wind {weather.current.windSpeed} km/h
                      </div>
                    </div>
                  </div>
                  <div className="h-[140px] w-full -mx-2">
                    <ClientOnly
                      fallback={
                        <div className="h-full w-full animate-pulse bg-blue-500/5 rounded-xl" />
                      }
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={weather.daily.map((d) => ({ day: d.day, temp: d.maxTemp }))}
                          margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient
                              id="colorTemp"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#3b82f6"
                                stopOpacity={0.4}
                              />
                              <stop
                                offset="95%"
                                stopColor="#3b82f6"
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="day"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: "#64748b" }}
                            dy={10}
                          />
                          <Tooltip
                            contentStyle={{
                              borderRadius: "12px",
                              border: "1px solid rgba(255,255,255,0.2)",
                              boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
                              fontSize: "13px",
                              background: "rgba(255,255,255,0.8)",
                              backdropFilter: "blur(12px)",
                              color: "#1e293b",
                              fontWeight: 600,
                            }}
                            itemStyle={{ color: "#3b82f6" }}
                            formatter={(value) => [`${value}°C`, "Max Temp"]}
                            cursor={{
                              stroke: "#3b82f6",
                              strokeWidth: 1,
                              strokeDasharray: "4 4",
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="temp"
                            stroke="#3b82f6"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorTemp)"
                            activeDot={{
                              r: 6,
                              fill: "#3b82f6",
                              stroke: "#fff",
                              strokeWidth: 2,
                            }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </ClientOnly>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground py-8 text-center">
                  {geo ? "Fetching live weather…" : "Waiting for location permission…"}
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Active Batches List */}
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, x: 20, filter: "blur(10px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="bento-card h-full flex flex-col p-6">
            <div className="flex flex-row items-center justify-between pb-6 border-b border-border/50">
              <div>
                <h3 className="text-xl font-semibold leading-none tracking-tight">
                  Recent Harvests
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Batches currently in the supply chain
                </p>
              </div>
              {farmerBatches.length > 0 && (
                <Link href="/dashboard/farmer/batches">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-2 hover:bg-emerald-500/10 hover:text-emerald-600 transition-colors rounded-full px-4"
                  >
                    View All <ArrowRight size={16} />
                  </Button>
                </Link>
              )}
            </div>
            <div className="flex-1 pt-4">
              {farmerBatches.length === 0 ? (
                <EmptyState
                  icon={PremiumSproutIcon}
                  title="No harvests registered yet"
                  description="Your digital ledger is empty. Register your first crop batch to start building trust on the blockchain."
                  actionLabel="Register Harvest"
                  actionLink="/dashboard/farmer/register"
                />
              ) : (
                <div className="space-y-4">
                  {farmerBatches.map((batch, i) => {
                    const cfg = statusConfig[batch.status] || {
                      variant: "default" as const,
                      icon: null,
                    };
                    return (
                      <motion.div
                        key={batch.id}
                        initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ delay: 0.4 + i * 0.1, duration: 0.5 }}
                      >
                        <Link href={`/verify?batch=${batch.batchId}`}>
                          <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 hover:bg-muted/80 transition-all duration-300 group border border-transparent hover:border-border/80 hover:shadow-sm">
                            <div className="flex items-center gap-5">
                              <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-emerald-500/30 group-hover:scale-105 transition-transform duration-300">
                                {batch.herbName.slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <h4 className="font-semibold text-lg group-hover:text-emerald-600 transition-colors">
                                  {batch.herbName}
                                </h4>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                                  <span className="flex items-center gap-1.5 bg-background/50 px-2 py-0.5 rounded-md">
                                    <MapPin
                                      size={12}
                                      className="text-emerald-500"
                                    />
                                    {batch.geoLocation.address.split(",")[0]}
                                  </span>
                                  <span className="flex items-center gap-1.5 bg-background/50 px-2 py-0.5 rounded-md">
                                    <Calendar
                                      size={12}
                                      className="text-blue-500"
                                    />
                                    {formatDate(batch.harvestDate)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="text-right hidden sm:block">
                                <p className="text-base font-bold text-foreground">
                                  {batch.quantity}{" "}
                                  <span className="text-sm font-medium text-muted-foreground">
                                    {batch.unit}
                                  </span>
                                </p>
                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-0.5">
                                  Volume
                                </p>
                              </div>
                              <Badge
                                variant={cfg.variant}
                                className="gap-1.5 px-3 py-1 text-xs font-medium shadow-sm"
                              >
                                {cfg.icon}
                                {batch.status.replace(/_/g, " ")}
                              </Badge>
                              <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors shadow-sm">
                                <ArrowRight
                                  size={16}
                                  className="text-muted-foreground group-hover:text-white transition-colors"
                                />
                              </div>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

    </div>
  );
}
