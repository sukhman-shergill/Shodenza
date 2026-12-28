"use client";

import { ShodenzaLogo } from "@/components/brand/ShodenzaLogo";
import {
    PremiumBotIcon,
    PremiumChartIcon,
    PremiumFlaskIcon,
    PremiumHomeIcon,
    PremiumLeafIcon,
    PremiumPackageIcon,
    PremiumQrCodeIcon,
    PremiumScanLineIcon,
    PremiumShieldIcon,
    PremiumSproutIcon,
    PremiumUserIcon,
    PremiumWeatherIcon,
} from "@/components/icons/PremiumIcons";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn, roleLabels } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import {
    ChevronDown,
    Eye,
    FileCheck,
    LogIn,
    Menu,
    Settings,
    User,
    Warehouse,
    X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const navConfig: Record<string, NavItem[]> = {
  public: [
    { label: "Home", href: "/", icon: <PremiumHomeIcon size={18} /> },
    { label: "About", href: "/about", icon: <PremiumLeafIcon size={18} /> },
    {
      label: "Technology",
      href: "/technology",
      icon: <PremiumShieldIcon size={18} />,
    },
    { label: "Verify", href: "/verify", icon: <PremiumQrCodeIcon size={18} /> },
    {
      label: "AI Quality",
      href: "/ai-quality",
      icon: <PremiumScanLineIcon size={18} />,
    },
    {
      label: "Explorer",
      href: "/explorer",
      icon: <PremiumChartIcon size={18} />,
    },
  ],
  farmer: [
    {
      label: "Dashboard",
      href: "/dashboard/farmer",
      icon: <PremiumHomeIcon size={18} />,
    },
    {
      label: "Register",
      href: "/dashboard/farmer/register",
      icon: <PremiumSproutIcon size={18} />,
    },
    {
      label: "Batches",
      href: "/dashboard/farmer/batches",
      icon: <PremiumPackageIcon size={18} />,
    },
    {
      label: "Weather",
      href: "/dashboard/farmer/weather",
      icon: <PremiumWeatherIcon size={18} />,
    },
    {
      label: "Profile",
      href: "/dashboard/farmer/profile",
      icon: <PremiumUserIcon size={18} />,
    },
    { label: "Ask AI", href: "/chat", icon: <PremiumBotIcon size={18} /> },
  ],
  lab: [
    {
      label: "Dashboard",
      href: "/dashboard/lab",
      icon: <PremiumHomeIcon size={18} />,
    },
    {
      label: "Pending",
      href: "/dashboard/lab/pending",
      icon: <PremiumFlaskIcon size={18} />,
    },
    {
      label: "DNA Barcode",
      href: "/dashboard/lab/dna",
      icon: <PremiumScanLineIcon size={18} />,
    },
    {
      label: "Spectroscopy",
      href: "/dashboard/lab/spectroscopy",
      icon: <PremiumFlaskIcon size={18} />,
    },
    {
      label: "Certificate",
      href: "/dashboard/lab/certificate",
      icon: <FileCheck size={16} />,
    },
    {
      label: "Reports",
      href: "/dashboard/lab/reports",
      icon: <PremiumChartIcon size={18} />,
    },
    { label: "Ask AI", href: "/chat", icon: <PremiumBotIcon size={18} /> },
  ],
  manufacturer: [
    {
      label: "Dashboard",
      href: "/dashboard/manufacturer",
      icon: <PremiumHomeIcon size={18} />,
    },
    {
      label: "Supply Chain",
      href: "/dashboard/manufacturer/supply-chain",
      icon: <Eye size={16} />,
    },
    {
      label: "QR Codes",
      href: "/dashboard/manufacturer/qr",
      icon: <PremiumQrCodeIcon size={18} />,
    },
    {
      label: "Inventory",
      href: "/dashboard/manufacturer/inventory",
      icon: <Warehouse size={16} />,
    },
    { label: "Ask AI", href: "/chat", icon: <PremiumBotIcon size={18} /> },
  ],
  fpo: [
    {
      label: "Dashboard",
      href: "/dashboard/fpo",
      icon: <PremiumHomeIcon size={18} />,
    },
    {
      label: "Logistics",
      href: "/dashboard/fpo/logistics",
      icon: <PremiumPackageIcon size={18} />,
    },
    { label: "Ask AI", href: "/chat", icon: <PremiumBotIcon size={18} /> },
  ],
  consumer: [
    {
      label: "Dashboard",
      href: "/dashboard/consumer",
      icon: <PremiumHomeIcon size={18} />,
    },
    { label: "Verify", href: "/verify", icon: <PremiumQrCodeIcon size={18} /> },
    {
      label: "AI Quality",
      href: "/ai-quality",
      icon: <PremiumScanLineIcon size={18} />,
    },
    { label: "Ask AI", href: "/chat", icon: <PremiumBotIcon size={18} /> },
  ],
  admin: [
    {
      label: "Dashboard",
      href: "/dashboard/admin",
      icon: <Settings size={16} />,
    },
    { label: "Verify", href: "/verify", icon: <PremiumQrCodeIcon size={18} /> },
    {
      label: "AI Quality",
      href: "/ai-quality",
      icon: <PremiumScanLineIcon size={18} />,
    },
    { label: "Ask AI", href: "/chat", icon: <PremiumBotIcon size={18} /> },
  ],
};

export function PillNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const currentRole: string = user?.role || "public";
  const items = navConfig[currentRole] || navConfig.public;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close role menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setRoleMenuOpen(false);
    if (roleMenuOpen) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [roleMenuOpen]);

  return (
    <>
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-6xl flex items-center justify-center gap-3">
        {/* ─── Apple-style Floating Liquid Glass Navbar Pill ─── */}
        <motion.nav
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 30,
            delay: 0.1,
          }}
          className="flex-1 min-w-0"
          role="navigation"
          aria-label="Main navigation"
        >
          <div
            className={cn(
              "liquid-glass-nav px-4 py-2.5 flex items-center justify-between relative",
              scrolled && "scrolled",
            )}
            style={{
              backdropFilter:
                "blur(var(--glass-blur)) saturate(var(--glass-saturation))",
              WebkitBackdropFilter:
                "blur(var(--glass-blur)) saturate(var(--glass-saturation))",
            }}
          >
            {/* Logo with Text */}
            <Link href="/" className="relative z-10 shrink-0">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                <ShodenzaLogo size={32} showText={true} animated={true} />
              </motion.div>
            </Link>

            {/* Desktop Navigation - Flexible sizing */}
            <nav
              className="hidden md:flex items-center gap-0.5 mx-4 flex-1 justify-center z-10"
              role="menubar"
            >
              {items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    aria-current={isActive ? "page" : undefined}
                  >
                    <motion.div
                      className={cn(
                        "relative flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium transition-colors duration-200 whitespace-nowrap",
                        isActive
                          ? "text-primary-foreground"
                          : "text-foreground/70 hover:text-foreground hover:bg-foreground/5",
                      )}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 25,
                      }}
                    >
                      {/* Active pill background */}
                      {isActive && (
                        <motion.div
                          layoutId="nav-active-pill"
                          className="absolute inset-0 bg-primary/95 rounded-full backdrop-blur-sm shadow-[0_8px_30px_rgba(2,6,23,0.55)]"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30,
                          }}
                          style={{ zIndex: -1 }}
                        />
                      )}
                      <span className="relative flex items-center gap-1.5">
                        {item.icon}
                        <span className="font-semibold">{item.label}</span>
                      </span>
                    </motion.div>
                  </Link>
                );
              })}
            </nav>

            {/* Right Side Actions (Theme + Auth, NO mode toggle) */}
            <div className="hidden md:flex items-center gap-2 relative z-10 shrink-0">
              <ThemeToggle />

              {isAuthenticated && user ? (
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRoleMenuOpen(!roleMenuOpen)}
                    className="gap-2 rounded-full px-3"
                    aria-expanded={roleMenuOpen}
                    aria-haspopup="true"
                  >
                    <User size={16} />
                    <span className="text-xs font-semibold">
                      {roleLabels[user.role]}
                    </span>
                    <motion.div
                      animate={{ rotate: roleMenuOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown size={14} />
                    </motion.div>
                  </Button>

                  <AnimatePresence>
                    {roleMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{
                          duration: 0.2,
                          ease: [0.4, 0, 0.2, 1],
                        }}
                        className="absolute right-0 top-12 p-2 min-w-45 z-50 transform-gpu rounded-2xl border border-(--glass-border) shadow-(--glass-shadow)"
                        style={{
                          background: "var(--popover)",
                          backdropFilter: "blur(40px) saturate(180%)",
                          WebkitBackdropFilter: "blur(40px) saturate(180%)",
                        }}
                        role="menu"
                      >
                        <div className="px-3 py-2 text-xs text-muted-foreground">
                          Signed in as{" "}
                          <span className="font-semibold text-foreground">
                            {user.name}
                          </span>
                        </div>
                        <div className="h-px bg-border my-1.5" />
                        <button
                          onClick={() => {
                            logout();
                            setRoleMenuOpen(false);
                            router.push("/login");
                          }}
                          role="menuitem"
                          className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-destructive hover:bg-destructive/10 transition-colors font-semibold"
                        >
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link href="/login">
                  <Button size="sm" className="rounded-full px-5 font-semibold">
                    <LogIn size={16} className="mr-1.5" />
                    Login
                  </Button>
                </Link>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <motion.button
              className="md:hidden p-2 rounded-full hover:bg-foreground/5 transition-colors relative z-10"
              onClick={() => setMobileOpen(!mobileOpen)}
              whileTap={{ scale: 0.9 }}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              <AnimatePresence mode="wait">
                {mobileOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <X size={24} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Menu size={24} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Mobile Menu Dropdown */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -16, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -8, height: 0 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                className="mt-3 p-3 rounded-2xl border border-(--glass-border) shadow-(--glass-shadow)"
                style={{
                  background: "var(--popover)",
                  backdropFilter: "blur(40px) saturate(180%)",
                  WebkitBackdropFilter: "blur(40px) saturate(180%)",
                  overflow: "hidden",
                }}
                role="menu"
              >
                <div className="space-y-1">
                  {items.map((item, index) => (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        role="menuitem"
                      >
                        <div
                          className={cn(
                            "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors",
                            pathname === item.href
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted",
                          )}
                        >
                          {item.icon}
                          {item.label}
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>

                <div className="border-t border-border mt-3 pt-3 space-y-3">
                  <div className="flex items-center justify-between px-4">
                    <span className="text-sm font-medium text-muted-foreground">
                      Theme
                    </span>
                    <ThemeToggle />
                  </div>

                  {!isAuthenticated ? (
                    <div className="px-4">
                      <Link href="/login" onClick={() => setMobileOpen(false)}>
                        <Button className="w-full rounded-xl py-5 font-semibold">
                          <LogIn size={18} className="mr-2" />
                          Login
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="px-4">
                      <Button
                        variant="destructive"
                        className="w-full rounded-xl"
                        onClick={() => {
                          logout();
                          setMobileOpen(false);
                          router.push("/login");
                        }}
                      >
                        Sign Out
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.nav>
      </div>
    </>
  );
}
