"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useGlobalSceneStore } from "@/engine/GlobalSceneManager";
import { worldStateRef, type RouteZone } from "@/engine/worldState";

function resolveZone(pathname: string): RouteZone {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/collections")) return "collections";
  if (pathname.startsWith("/products/")) return "product";
  if (pathname.startsWith("/atelier")) return "atelier";
  if (pathname.startsWith("/admin")) return "admin";
  return "commerce";
}

export function ScrollAnimationController() {
  const pathname = usePathname();
  const setRouteZone = useGlobalSceneStore((s) => s.setRouteZone);

  useEffect(() => {
    setRouteZone(resolveZone(pathname));
    worldStateRef.targetScroll = 0;
  }, [pathname, setRouteZone]);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      worldStateRef.targetScroll = Math.max(
        0,
        Math.min(1, window.scrollY / maxScroll)
      );
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [pathname]);

  return null;
}
