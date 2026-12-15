import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = site.url.replace(/\/$/, "");
  const routes = ["/", "/shop", "/cart", "/thank-you"];

  return routes.map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === "/" || path === "/shop" ? "daily" : "weekly",
    priority: path === "/" ? 1 : path === "/shop" ? 0.9 : 0.5,
  }));
}
