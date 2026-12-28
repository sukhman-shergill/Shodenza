"use client";

import {
  PremiumLeafIcon,
  PremiumPackageIcon,
  PremiumShieldIcon,
  PremiumUserIcon,
} from "@/components/icons/PremiumIcons";
import { Badge } from "@/components/ui/badge";
import { useModeBatches } from "@/lib/use-mode-data";
import { formatDate, shortenAddress } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import {
  Mail,
  MapPin,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";

export default function FarmerProfilePage() {
  const { user } = useAuthStore();
  const { data: farmerBatches } = useModeBatches(
    user?.id ? { farmerId: user.id } : undefined,
  );

  const totalQuantity = farmerBatches.reduce((sum, b) => sum + b.quantity, 0);
  const certifiedBatches = farmerBatches.filter(
    (b) => b.status === "certified" || b.labReport?.isApproved,
  );
  const avgScore =
    certifiedBatches.length > 0
      ? Math.round(
          certifiedBatches.reduce((sum, b) => sum + (b.qualityScore || 0), 0) /
            certifiedBatches.length,
        )
      : 0;
  const herbsGrown = Array.from(new Set(farmerBatches.map((b) => b.herbName)));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        {/* Profile Header */}
        <div className="bento-card mb-6 overflow-hidden">
          <div className="h-32 bg-linear-to-r from-emerald-500 to-emerald-700" />
          <div className="p-6 -mt-16">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="w-24 h-24 rounded-full bg-white dark:bg-gray-800 border-4 border-white dark:border-gray-800 shadow-lg flex items-center justify-center">
                <PremiumUserIcon size={40} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-2xl font-bold">{user?.name || "Farmer"}</h1>
                  <Badge variant="success" className="gap-1">
                    <PremiumShieldIcon size={12} />
                    Verified Account
                  </Badge>
                </div>
                <p className="text-muted-foreground">Farmer</p>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Mail size={14} />
                    {user?.email || "—"}
                  </span>
                  {user?.walletAddress && (
                    <span className="flex items-center gap-1">
                      <Wallet size={14} />
                      {shortenAddress(user.walletAddress)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats — computed entirely from this farmer's real batches */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {[
            {
              label: "Total Harvests",
              value: farmerBatches.length,
              icon: <PremiumLeafIcon size={20} />,
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
            },
            {
              label: "Total Yield",
              value: `${totalQuantity} kg`,
              icon: <PremiumPackageIcon size={20} />,
              color: "text-blue-500",
              bg: "bg-blue-500/10",
            },
            {
              label: "Avg Quality Score",
              value: avgScore > 0 ? `${avgScore}%` : "—",
              icon: <TrendingUp size={20} />,
              color: "text-purple-500",
              bg: "bg-purple-500/10",
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="glass-card">
                <div className="p-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center`}
                    >
                      {stat.icon}
                    </div>
                    <div>
                      <p className="text-xl font-black">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Herbs Grown — derived from actual registered batches, not a fixed list */}
        <div className="bento-card mb-6">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <MapPin size={18} className="text-primary" />
              Herbs Grown
            </h3>
            <p className="text-sm text-muted-foreground">
              Species this farmer has registered batches for
            </p>
          </div>
          <div className="px-6 pb-6">
            {herbsGrown.length > 0 ? (
              <div className="space-y-3">
                {herbsGrown.map((herb) => (
                  <div
                    key={herb}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
                  >
                    <PremiumLeafIcon size={16} />
                    <span className="font-medium text-sm">{herb}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No batches registered yet.
              </p>
            )}
          </div>
        </div>

        {/* Recent Batches */}
        <div className="bento-card">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <h3 className="text-lg font-bold">Recent Batches</h3>
            <p className="text-sm text-muted-foreground">
              This farmer&apos;s registered herb batches
            </p>
          </div>
          <div className="px-6 pb-6">
            <div className="space-y-3">
              {farmerBatches.map((batch) => (
                <div
                  key={batch.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                      <PremiumLeafIcon size={16} />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{batch.herbName}</p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {batch.batchId}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        batch.status === "certified" ? "success" : "default"
                      }
                      className="text-xs"
                    >
                      {batch.status.replace("_", " ")}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDate(batch.harvestDate)}
                    </p>
                  </div>
                </div>
              ))}
              {farmerBatches.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">
                  No batches registered yet.
                </p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
