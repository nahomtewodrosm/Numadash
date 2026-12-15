import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Habesha Iron Fitness — Gym Equipment Manufacture",
    short_name: "HABESHA IRON",
    description:
      "Commercial-grade gym equipment manufactured in Addis Ababa — dumbbells, racks, cable stations and cardio.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#050505",
    theme_color: "#050505",
    lang: "en-US",
    categories: ["shopping", "fitness"],
    prefer_related_applications: false,
    icons: [
      {
        src: "/icon.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
