"use client";

import dynamic from "next/dynamic";

const DynamicWorldCanvas = dynamic(
  () =>
    import("@/engine/GlobalWorldCanvas").then((mod) => ({
      default: mod.GlobalWorldCanvas,
    })),
  { ssr: false }
);

export function LazyGlobalWorldCanvas() {
  return <DynamicWorldCanvas />;
}
