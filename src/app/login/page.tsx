"use client";

import { ShodenzaLogo } from "@/components/brand/ShodenzaLogo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserRole } from "@/lib/utils";
import { loginSchema, registerUserSchema } from "@/lib/validations";
import { useAuthStore } from "@/store/auth-store";
import { motion, AnimatePresence } from "motion/react";
import {
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const REGISTERABLE_ROLES: { value: UserRole; label: string }[] = [
  { value: "farmer", label: "Farmer" },
  { value: "fpo", label: "FPO / Logistics" },
  { value: "lab", label: "Lab Analyst" },
  { value: "manufacturer", label: "Manufacturer" },
  { value: "consumer", label: "Consumer" },
];

export default function LoginPage() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "farmer" as UserRole,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const handleAuth = async () => {
    setAuthError(null);

    const parsed =
      tab === "login"
        ? loginSchema.safeParse({
            email: formData.email,
            password: formData.password,
          })
        : registerUserSchema.safeParse({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: formData.role,
          });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setLoading(true);

    try {
      const body: Record<string, string> =
        tab === "login"
          ? { email: formData.email, password: formData.password }
          : {
              action: "register",
              name: formData.name,
              email: formData.email,
              password: formData.password,
              role: formData.role,
            };

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        setAuthError(
          data.error ||
            (tab === "login"
              ? "Invalid credentials. Please check your email/password."
              : "Registration failed. Please try again."),
        );
        return;
      }

      // Server has set the signed session cookie — now sync Zustand store
      const role = (data.user.role || "farmer") as UserRole;
      login({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role,
        walletAddress: data.user.walletAddress,
      });

      const route =
        role === "consumer" ? "/dashboard/consumer" : `/dashboard/${role}`;
      setLoading(false);
      router.push(route);
    } catch {
      setLoading(false);
      setAuthError("Network error. Please try again.");
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-20 overflow-hidden">
      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[10%] right-[15%] w-150 h-150 rounded-full bg-emerald-500/5 dark:bg-emerald-500/8 blur-[150px]" />
        <div className="absolute bottom-[10%] left-[10%] w-125 h-125 rounded-full bg-amber-500/4 dark:bg-amber-500/6 blur-[120px]" />
        <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-100 h-100 rounded-full bg-purple-500/3 dark:bg-purple-500/5 blur-[130px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, filter: "blur(20px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
            className="flex justify-center mb-6"
          >
            <ShodenzaLogo
              size={52}
              showText={false}
              className="justify-center"
            />
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight">
            Welcome to <span className="text-gradient-emerald">Shodenza</span>
          </h1>
          <p className="text-muted-foreground text-sm">
            Sign in with your credentials to continue
          </p>
        </div>

        <Card className="glass-card border-white/10 dark:border-white/6">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl">
              {tab === "login" ? "Sign In" : "Create Account"}
            </CardTitle>
            <CardDescription>
              {tab === "login"
                ? "Enter your credentials"
                : "Register to start tracing"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Tab toggle */}
            <div className="flex p-1 rounded-xl bg-white/5 dark:bg-white/3 border border-white/10">
              {(["login", "register"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    tab === t
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t === "login" ? "Login" : "Register"}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {tab === "register" && (
                  <>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">
                        Full Name
                      </Label>
                      <div className="relative">
                        <User
                          size={16}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                          placeholder="Dr. Anjali Sharma"
                          className="pl-10 bg-white/5 dark:bg-white/3 border-white/10"
                          value={formData.name}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                        />
                      </div>
                      {formErrors.name && (
                        <p className="text-xs text-destructive">
                          {formErrors.name}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-muted-foreground">
                        Role
                      </Label>
                      <div className="grid grid-cols-2 gap-2">
                        {REGISTERABLE_ROLES.map((r) => (
                          <button
                            key={r.value}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({ ...prev, role: r.value }))
                            }
                            className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                              formData.role === r.value
                                ? "bg-primary/10 text-primary border-primary/30"
                                : "bg-white/5 dark:bg-white/3 border-white/10 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Email
                  </Label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      placeholder="you@shodenza.com"
                      className="pl-10 bg-white/5 dark:bg-white/3 border-white/10"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                    />
                  </div>
                  {formErrors.email && (
                    <p className="text-xs text-destructive">
                      {formErrors.email}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="pl-10 pr-10 bg-white/5 dark:bg-white/3 border-white/10"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>
                  </div>
                  {formErrors.password && (
                    <p className="text-xs text-destructive">
                      {formErrors.password}
                    </p>
                  )}
                </div>
                {authError && (
                  <p className="text-xs text-destructive">{authError}</p>
                )}
                <Button
                  className="w-full btn-glow gap-2 rounded-xl"
                  size="lg"
                  onClick={handleAuth}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Leaf size={16} />
                  )}
                  {loading
                    ? "Signing in..."
                    : tab === "login"
                      ? "Sign In"
                      : "Create Account"}
                </Button>
              </motion.div>
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
