import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { Collection } from "@/components/home/Collection";
import { Manifesto } from "@/components/home/Manifesto";
import { Categories } from "@/components/home/Categories";
import { Cta } from "@/components/home/Cta";
import { InstallPrompt } from "@/components/site/InstallPrompt";
import { getPublicProducts } from "@/lib/products";
import type { Product } from "@/types/catalog";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gym equipment made in Addis Ababa",
  description:
    "Shop commercial-grade dumbbells, racks, cable stations and cardio equipment manufactured by Habesha Iron Fitness in Addis Ababa.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Habesha Iron Fitness — Built in Addis. Built to last.",
    description:
      "Commercial-grade gym equipment manufactured in Addis Ababa and shipped across Ethiopia.",
    url: site.url,
    type: "website",
  },
};

export const dynamic = "force-dynamic";

export default async function Home() {
  let products: Product[] = [];

  try {
    const featured = await getPublicProducts({ featuredOnly: true, limit: 6 });
    products = featured.length
      ? featured
      : await getPublicProducts({ limit: 6 });
  } catch (error) {
    console.error("Could not load products for the home page", error);
  }

  return (
    <>
      <Hero />
      <Marquee />
      <Collection products={products} />
      <Manifesto />
      <Categories />
      <Cta />
      <InstallPrompt />
    </>
  );
}
