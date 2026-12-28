"use client";

import { BackgroundBeams } from "@/components/effects/beams";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    Box,
    CheckCircle2,
    Clock,
    Copy,
    ExternalLink,
    Hash,
    Search,
    ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type Transaction = {
  txHash: string;
  timestamp: string;
  method: string;
  fromAddress?: string;
  toAddress?: string;
  status: string;
  batchId: string;
};

interface ChainStats {
  network: string;
  contractAddress: string;
  deployed: boolean;
  totalTransactions: number | null;
  onChainBatches: number | null;
  latestBlock: number | null;
  gasPrice: string | null;
  mode: "real-rpc" | "unavailable";
}

export default function ExplorerPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [txSource, setTxSource] = useState<string>("db");
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<ChainStats | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [txRes, statsRes] = await Promise.all([
          fetch("/api/blockchain/transactions"),
          fetch("/api/blockchain"),
        ]);
        const txData = await txRes.json();
        if (txData.success) {
          setTransactions(txData.data);
          if (txData.source) setTxSource(txData.source);
        }

        const statsData = await statsRes.json();
        if (statsData.success) setStats(statsData.data);
      } catch (error) {
        console.error("Failed to fetch explorer data", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    setIsSearching(true);
    try {
      const isTxHash = query.startsWith("0x") && query.length > 20;
      const res = await fetch(
        isTxHash
          ? `/api/blockchain?txHash=${encodeURIComponent(query)}`
          : `/api/blockchain?batchId=${encodeURIComponent(query)}`,
      );
      const json = await res.json();
      if (json.success) {
        if (!isTxHash) {
          router.push(`/verify?batch=${encodeURIComponent(query)}`);
          return;
        }
        toast.success("Transaction found", { description: query });
      } else {
        toast.error("Not found", { description: json.error || "No match for that query" });
      }
    } catch {
      toast.error("Search failed — please try again");
    } finally {
      setIsSearching(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/30">
      <BackgroundBeams className="opacity-20" />

      <main className="relative z-10 pt-32 pb-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge
              variant="outline"
              className="mb-6 px-4 py-1.5 border-primary/20 bg-primary/5 text-primary"
            >
              <ShieldCheck size={14} className="mr-2" />
              {stats?.network || "HerbChain.sol"}
              {stats?.mode === "real-rpc"
                ? " — Live RPC"
                : txSource === "prototype-demo"
                  ? " — Interactive Prototype Ledger"
                  : " — Offline"}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Blockchain{" "}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-emerald-400">
                Explorer
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              Verify the immutable history of every Ayurvedic batch. Search by
              Transaction Hash or Batch ID.
            </p>

            <form
              onSubmit={handleSearch}
              className="max-w-2xl mx-auto relative"
            >
              <div className="relative flex items-center">
                <Search
                  className="absolute left-4 text-muted-foreground"
                  size={20}
                />
                <Input
                  type="text"
                  placeholder="Search by Tx Hash or Batch ID..."
                  className="pl-12 pr-32 h-14 text-lg rounded-2xl border-primary/20 bg-background/50 backdrop-blur-sm focus-visible:ring-primary/30"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button
                  type="submit"
                  className="absolute right-2 h-10 rounded-xl px-6"
                  disabled={isSearching}
                >
                  {isSearching ? "Searching..." : "Search"}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Latest Blocks / Stats */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6 border-primary/10 bg-card/50 backdrop-blur-sm">
              <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Box className="text-primary" size={20} />
                Network Stats
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-border/50">
                  <span className="text-muted-foreground">Latest Block</span>
                  <span className="font-mono font-medium">
                    {stats?.latestBlock?.toLocaleString() ?? "—"}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-border/50">
                  <span className="text-muted-foreground">On-Chain Batches</span>
                  <span className="font-mono font-medium">
                    {stats?.onChainBatches ?? "—"}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-border/50">
                  <span className="text-muted-foreground">DB Transactions</span>
                  <span className="font-mono font-medium">
                    {stats?.totalTransactions ?? "—"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Gas Price</span>
                  <span className="font-mono font-medium">
                    {stats?.gasPrice ?? "—"}
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Transactions */}
          <div className="lg:col-span-2">
            <Card className="p-0 border-primary/10 bg-card/50 backdrop-blur-sm overflow-hidden">
              <div className="p-6 border-b border-border/50 flex justify-between items-center">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <Hash className="text-primary" size={20} />
                  Recent Transactions
                </h3>
                <Button variant="ghost" size="sm" className="text-primary">
                  View All <ArrowRight size={16} className="ml-2" />
                </Button>
              </div>

              <div className="divide-y divide-border/50">
                {isLoading ? (
                  <div className="p-8 text-center text-muted-foreground">
                    Loading transactions...
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    No transactions recorded yet.
                  </div>
                ) : (
                  transactions.map((tx, i) => (
                    <motion.div
                      key={tx.txHash}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-6 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            <Hash size={18} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm text-primary truncate max-w-50 sm:max-w-75">
                                {tx.txHash}
                              </span>
                              <button
                                onClick={() => copyToClipboard(tx.txHash)}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                              >
                                <Copy size={14} />
                              </button>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                              <Clock size={12} />
                              {formatDate(tx.timestamp)}
                            </div>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 w-fit"
                        >
                          <CheckCircle2 size={12} className="mr-1" />
                          {tx.status}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 pl-13 bg-muted/20 p-4 rounded-xl">
                        <div>
                          <span className="text-xs text-muted-foreground block mb-1">
                            Method
                          </span>
                          <Badge
                            variant="secondary"
                            className="font-mono text-xs"
                          >
                            {tx.method}
                          </Badge>
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground block mb-1">
                            From
                          </span>
                          <span className="font-mono text-sm truncate block max-w-37.5">
                            {tx.fromAddress || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-muted-foreground block mb-1">
                            Batch ID
                          </span>
                          {tx.batchId ? (
                            <Link
                              href={`/verify?batch=${tx.batchId}`}
                              className="font-mono text-sm text-primary hover:underline flex items-center gap-1"
                            >
                              {tx.batchId}
                              <ExternalLink size={12} />
                            </Link>
                          ) : (
                            <span className="text-sm text-muted-foreground">—</span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
