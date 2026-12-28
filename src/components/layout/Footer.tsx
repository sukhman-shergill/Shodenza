"use client";

import { ShodenzaLogo } from "@/components/brand/ShodenzaLogo";
import { Github, Leaf, Mail, Twitter } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

const socialLinks = [
  { Icon: Github, label: "Shodenza on GitHub", href: "https://github.com/sukhman-shergill/Shodenza" },
  { Icon: Twitter, label: "Shodenza on X", href: "https://x.com" },
  { Icon: Mail, label: "Email Shodenza", href: "mailto:sukhmanshergill2817@gmail.com" },
];

const footerLinks = [
  {
    title: "Platform",
    links: [
      { label: "6-Layer Technology", href: "/technology" },
      { label: "Verify Herb (Demo)", href: "/verify?batch=SHZ-ASH-2026-001" },
      { label: "Ledger Explorer", href: "/explorer" },
      { label: "NIR & Isotope Lab", href: "/dashboard/lab/spectroscopy" },
    ],
  },
  {
    title: "Stakeholders",
    links: [
      { label: "For Farmers", href: "/login" },
      { label: "For Labs", href: "/login" },
      { label: "For Manufacturers", href: "/login" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "#" },
      { label: "Privacy Policy", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border bg-emerald-950/5 dark:bg-emerald-950/40">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <ShodenzaLogo size={36} />
            <p className="text-sm text-muted-foreground max-w-xs">
              The Digital Birth Certificate for Ayurvedic herbs. Ancient wisdom,
              verified by future technology.
            </p>
            <div className="flex items-center gap-3">
              <Leaf size={16} className="text-emerald-500" />
              <span className="text-xs text-muted-foreground">
                Powered by Blockchain & AI
              </span>
            </div>
          </div>

          {/* Link Columns */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="font-semibold text-sm mb-4 text-foreground">
                {group.title}
              </h3>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Shodenza · Filed Patent Prototype by Sumit Goswami, Sukhman Singh, Swagita Parida &amp; Sunpreet Singh (CEC-CGC, Landran).
          </p>
          <div className="flex items-center gap-4">
            {socialLinks.map(({ Icon, label, href }, i) => (
              <motion.a
                key={i}
                href={href}
                aria-label={label}
                whileHover={{ scale: 1.15, y: -2 }}
                className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              >
                <Icon size={16} />
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
