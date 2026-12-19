import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function formatWhatsappHref(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : trimmed;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
