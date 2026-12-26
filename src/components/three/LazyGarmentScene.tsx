"use client";

import dynamic from "next/dynamic";
import type { GarmentSceneProps } from "@/components/three/GarmentScene";

const DynamicGarmentScene = dynamic(
  () =>
    import("@/components/three/GarmentScene").then((mod) => ({
      default: mod.GarmentScene,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-obsidian flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border border-alabaster/20 border-t-coral rounded-full animate-spin" />
          <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-alabaster/55">
            Loading 3D Stage
          </span>
        </div>
      </div>
    ),
  }
);

export function LazyGarmentScene(props: GarmentSceneProps) {
  return <DynamicGarmentScene {...props} />;
}
