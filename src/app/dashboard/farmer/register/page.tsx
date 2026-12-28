"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { useCreateBatch, useWeather } from "@/lib/hooks";
import { registerBatchSchema } from "@/lib/validations";
import { useAuthStore } from "@/store/auth-store";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  CloudSun,
  Loader2,
  MapPin,
  Sprout,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const herbOptions = [
  "Ashwagandha",
  "Turmeric",
  "Tulsi",
  "Brahmi",
  "Neem",
  "Amla",
  "Shatavari",
  "Guduchi",
  "Moringa",
  "Triphala",
];

export default function RegisterHarvestPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const createBatch = useCreateBatch();
  const [success, setSuccess] = useState(false);
  const [createdBatchId, setCreatedBatchId] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    herbName: "",
    variety: "",
    quantity: "",
    unit: "kg" as "kg" | "g" | "tonnes",
    soilCondition: "",
    notes: "",
  });
  const [geo, setGeo] = useState<{
    status: "locating" | "found" | "denied";
    lat?: number;
    lng?: number;
  }>(() => ({
    status: typeof navigator !== "undefined" && "geolocation" in navigator ? "locating" : "denied",
  }));

  useEffect(() => {
    if (geo.status !== "locating") return;
    navigator.geolocation.getCurrentPosition(
      (position) =>
        setGeo({
          status: "found",
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }),
      () => setGeo({ status: "denied" }),
      { enableHighAccuracy: true, timeout: 10000 },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data: weather } = useWeather(
    geo.lat ?? 0,
    geo.lng ?? 0,
    geo.status === "found",
  );

  const handleSubmit = async () => {
    // Validate with Zod
    const parsed = registerBatchSchema.safeParse({
      ...form,
      quantity: form.quantity ? Number(form.quantity) : undefined,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]?.toString() || "form";
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});

    createBatch.mutate(
      {
        ...parsed.data,
        farmerName: user?.name || "Unknown Farmer",
        farmerId: user?.id || "unknown",
        geoLocation:
          geo.status === "found" && geo.lat !== undefined && geo.lng !== undefined
            ? { lat: geo.lat, lng: geo.lng, address: "Geo-tagged at harvest" }
            : undefined,
      },
      {
        onSuccess: (response) => {
          setCreatedBatchId(response.data.batchId);
          setSuccess(true);
          setTimeout(() => router.push("/dashboard/farmer"), 2000);
        },
      },
    );
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle2 size={40} className="text-emerald-600" />
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">Harvest Registered! 🌿</h2>
          <p className="text-muted-foreground mb-2">
            Your batch has been recorded on the blockchain.
          </p>
          <Badge variant="default" className="font-mono text-sm">
            Batch: {createdBatchId}
          </Badge>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pt-24 sm:pt-28 lg:pt-32">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Sprout className="text-emerald-500" />
            Register New Harvest
          </h1>
          <p className="text-muted-foreground mt-1">
            Create the Genesis block for your herb batch
          </p>
        </div>

        {/* Step 1: Herb Details */}
        <div className="bento-card mb-6">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <h3 className="text-lg font-bold">Step 1: Herb Details</h3>
            <p className="text-sm text-muted-foreground">
              What did you harvest?
            </p>
          </div>
          <div className="px-6 pb-6 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Herb Name
              </label>
              <div className="flex flex-wrap gap-2">
                {herbOptions.map((herb) => (
                  <button
                    key={herb}
                    onClick={() => {
                      setForm({ ...form, herbName: herb });
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.herbName;
                        return next;
                      });
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      form.herbName === herb
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "bg-muted hover:bg-muted/80"
                    }`}
                  >
                    {herb}
                  </button>
                ))}
              </div>
              {errors.herbName && (
                <p className="text-xs text-destructive mt-1.5 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errors.herbName}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Variety
                </label>
                <Input
                  placeholder="e.g., Nagori, Lakadong"
                  value={form.variety}
                  onChange={(e) =>
                    setForm({ ...form, variety: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">
                  Quantity (kg)
                </label>
                <Input
                  type="number"
                  placeholder="250"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                />
                {errors.quantity && (
                  <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                    <AlertCircle size={12} />
                    {errors.quantity}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Location & Photo */}
        <div className="bento-card mb-6">
          <div className="flex flex-col gap-1.5 p-6 pb-4">
            <h3 className="text-lg font-bold">Step 2: Location & Photo</h3>
            <p className="text-sm text-muted-foreground">
              Geo-tag and document your harvest
            </p>
          </div>
          <div className="px-6 pb-6 space-y-4">
            {/* Real browser geolocation — used as the geo-tag for this batch's genesis event */}
            <div className="flex items-center gap-3 p-4 bg-muted rounded-xl">
              <MapPin size={20} className="text-emerald-500" />
              <div>
                <p className="font-medium text-sm">Harvest Location</p>
                <p className="text-xs text-muted-foreground">
                  {geo.status === "found"
                    ? `${geo.lat!.toFixed(4)}°, ${geo.lng!.toFixed(4)}°`
                    : geo.status === "denied"
                      ? "Location unavailable — enable GPS/location permission to geo-tag this batch"
                      : "Detecting location…"}
                </p>
              </div>
              <Badge
                variant={geo.status === "found" ? "success" : "outline"}
                className="ml-auto"
              >
                {geo.status === "found"
                  ? "GPS Active"
                  : geo.status === "denied"
                    ? "No GPS"
                    : "Locating…"}
              </Badge>
            </div>

            {/* Real live weather at the detected coordinates (Open-Meteo) */}
            {geo.status === "found" && (
              <div className="flex items-center gap-3 p-4 bg-muted rounded-xl">
                <CloudSun size={20} className="text-gold-500" />
                <div>
                  <p className="font-medium text-sm">Current Weather</p>
                  <p className="text-xs text-muted-foreground">
                    {weather
                      ? `${weather.current.temperature}°C | Humidity: ${weather.current.humidity}% | ${weather.current.condition}`
                      : "Fetching live weather..."}
                  </p>
                </div>
                <Badge variant="outline" className="ml-auto text-[10px]">
                  Open-Meteo
                </Badge>
              </div>
            )}

            {/* Photo Upload */}
            <div
              className="border-2 border-dashed border-border rounded-2xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setPhotoName(file.name);
                }}
              />
              <Camera
                size={32}
                className="mx-auto text-muted-foreground mb-3"
              />
              {photoName ? (
                <>
                  <p className="font-medium text-sm mb-1 text-emerald-600">
                    Photo Selected ✓
                  </p>
                  <p className="text-xs text-muted-foreground">{photoName}</p>
                </>
              ) : (
                <>
                  <p className="font-medium text-sm mb-1">Take Harvest Photo</p>
                  <p className="text-xs text-muted-foreground">
                    Tap to capture or upload a photo of the harvested herbs
                  </p>
                </>
              )}
              <Button
                variant="outline"
                size="sm"
                className="mt-3 gap-2"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                <Upload size={14} />
                {photoName ? "Change Photo" : "Upload Photo"}
              </Button>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Soil & Growing Notes
              </label>
              <Textarea
                placeholder="e.g., Organic plot #7, pH 7.2, no pesticides used..."
                value={form.soilCondition}
                onChange={(e) =>
                  setForm({ ...form, soilCondition: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        {/* Mutation Error */}
        {createBatch.isError && (
          <div className="glass-card mb-4 border-destructive/50 bg-destructive/5">
            <div className="p-4 flex items-center gap-3">
              <AlertCircle className="text-destructive" size={20} />
              <p className="text-sm text-destructive">
                Failed to register batch. Please try again.
              </p>
            </div>
          </div>
        )}

        {/* Submit */}
        <Button
          size="xl"
          variant="default"
          className="w-full gap-2"
          disabled={!form.herbName || !form.quantity || createBatch.isPending}
          onClick={handleSubmit}
        >
          {createBatch.isPending ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Writing to Blockchain...
            </>
          ) : (
            <>
              <Sprout size={18} />
              Register Harvest on Chain
            </>
          )}
        </Button>
      </motion.div>
    </div>
  );
}
