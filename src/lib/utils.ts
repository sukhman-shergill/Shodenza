import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** True if `value` is a well-formed UUID. Postgres validates parameter types eagerly against a typed `uuid` column, so a non-UUID key must never be compared against one — not just excluded via OR — or the query throws before returning any rows. */
export function isUuid(value?: string): boolean {
  if (!value) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export type UserRole =
  | "farmer"
  | "fpo"
  | "lab"
  | "manufacturer"
  | "consumer"
  | "admin"
  | "public";

export const roleColors: Record<UserRole, string> = {
  farmer: "bg-emerald-600",
  fpo: "bg-gold-500",
  lab: "bg-blue-600",
  manufacturer: "bg-purple-600",
  consumer: "bg-earth-500",
  admin: "bg-red-600",
  public: "bg-gray-600",
};

export const roleLabels: Record<UserRole, string> = {
  farmer: "Farmer",
  fpo: "FPO / Logistics",
  lab: "Lab Analyst",
  manufacturer: "Manufacturer",
  consumer: "Consumer",
  admin: "Administrator",
  public: "Public",
};
