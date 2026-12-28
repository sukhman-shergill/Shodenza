"use client";

import { Badge } from "@/components/ui/badge";
import type { BatchEvent } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Factory,
  FileCheck,
  FlaskConical,
  Package,
  QrCode,
  Sprout,
  Truck,
} from "lucide-react";

const eventIcons: Record<string, React.ReactNode> = {
  genesis: <Sprout size={18} />,
  handover: <Truck size={18} />,
  lab_received: <FlaskConical size={18} />,
  lab_tested: <FlaskConical size={18} />,
  lab_certified: <FileCheck size={18} />,
  manufactured: <Factory size={18} />,
  qr_generated: <QrCode size={18} />,
  dispatched: <Package size={18} />,
};

const eventColors: Record<string, string> = {
  genesis: "bg-emerald-500 text-white",
  handover: "bg-gold-500 text-white",
  lab_received: "bg-blue-400 text-white",
  lab_tested: "bg-blue-500 text-white",
  lab_certified: "bg-blue-600 text-white",
  manufactured: "bg-purple-500 text-white",
  qr_generated: "bg-purple-600 text-white",
  dispatched: "bg-green-600 text-white",
};

const eventLabels: Record<string, string> = {
  genesis: "Genesis — Harvest Registered",
  handover: "Custody Handover",
  lab_received: "Lab Received Samples",
  lab_tested: "Lab Testing Complete",
  lab_certified: "Lab Certified ✓",
  manufactured: "Manufacturing Complete",
  qr_generated: "QR Codes Generated",
  dispatched: "Dispatched to Market",
};

export function SupplyChainTimeline({ events }: { events: BatchEvent[] }) {
  return (
    <div className="relative">
      {/* Vertical Line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-linear-to-b from-emerald-400 via-gold-400 to-purple-400 opacity-30" />

      <div className="space-y-8">
        {events.map((event, i) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15, type: "spring", stiffness: 200 }}
            className="relative flex gap-4"
          >
            {/* Icon Circle */}
            <div
              className={cn(
                "shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg z-10",
                eventColors[event.eventType] || "bg-gray-500 text-white",
              )}
            >
              {eventIcons[event.eventType] || <CheckCircle2 size={18} />}
            </div>

            {/* Content Card */}
            <div className="flex-1 glass-card rounded-2xl p-5 hover:shadow-lg transition-all duration-300">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h4 className="font-bold text-sm">
                  {eventLabels[event.eventType] || event.eventType}
                </h4>
                <Badge
                  variant={
                    event.actorRole === "farmer"
                      ? "farmer"
                      : event.actorRole === "lab"
                      ? "lab"
                      : event.actorRole === "manufacturer"
                      ? "manufacturer"
                      : event.actorRole === "fpo"
                      ? "fpo"
                      : "outline"
                  }
                >
                  {event.actorRole}
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                {event.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span>📍 {event.location}</span>
                <span>🕐 {formatDate(event.timestamp)}</span>
                <span
                  className="font-mono text-[10px] bg-muted px-2 py-0.5 rounded-md cursor-help"
                  title={event.txHash}
                >
                  tx: {event.txHash.slice(0, 10)}...
                </span>
                <span className="text-[10px] bg-muted px-2 py-0.5 rounded-md">
                  Block #{event.blockNumber.toLocaleString()}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
