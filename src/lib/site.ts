export const site = {
  name: "Habesha Iron Fitness",
  shortName: "HABESHA IRON",
  tagline: "Fitness manufacture",
  description:
    "Commercial-grade gym equipment, manufactured in Addis Ababa. Dumbbells, racks, cable stations and cardio built for the long haul.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  telegram:
    process.env.NEXT_PUBLIC_TELEGRAM_URL ??
    "https://t.me/habesha_iron_fitness",
  telegramHandle:
    process.env.NEXT_PUBLIC_TELEGRAM_HANDLE ?? "@habesha_iron_fitness",
  tiktok:
    process.env.NEXT_PUBLIC_TIKTOK_URL ??
    "https://www.tiktok.com/@habesha.iron.fite",
  tiktokHandle: "@habesha.iron.fite",
  phone: process.env.NEXT_PUBLIC_PHONE ?? "+251 911 000 000",
  location: process.env.NEXT_PUBLIC_LOCATION ?? "Addis Ababa, Ethiopia",
  address: "Merkato, Addis Ababa, Ethiopia",
  hours: "Mon – Sat · 08:00 – 19:00 (EAT)",
  coordinates: "9.0300° N / 38.7400° E",
} as const;

export const categories = [
  "Strength",
  "Free Weights",
  "Cardio",
  "Storage & Racks",
  "Accessories",
] as const;

export const orderStatuses = [
  "pending",
  "confirmed",
  "delivered",
  "cancelled",
] as const;

export type OrderStatusValue = (typeof orderStatuses)[number];

export const DEFAULT_DELIVERY_FEE = 0;
