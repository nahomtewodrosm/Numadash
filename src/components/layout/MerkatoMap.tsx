"use client";

import dynamic from "next/dynamic";

const LeafletMap = dynamic(
  () => import("@/components/layout/MerkatoMapClient").then((mod) => mod.MerkatoMapClient),
  { ssr: false },
);

export function MerkatoMap() {
  return <LeafletMap />;
}
