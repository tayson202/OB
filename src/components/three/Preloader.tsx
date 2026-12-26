"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useUIStore } from "@/lib/store/ui";
import { prefersReducedMotion } from "@/lib/animation/gsap";

export function Preloader() {
  const { hasSeenIntro, markIntroSeen } = useUIStore();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (hasSeenIntro || prefersReducedMotion()) {
      markIntroSeen();
      return;
    }

    const startTimer = setTimeout(() => setVisible(true), 0);
    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 18) + 14;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          setVisible(false);
          markIntroSeen();
        }, 280);
      } else {
        setProgress(current);
      }
    }, 95);

    return () => {
      clearTimeout(startTimer);
      clearInterval(interval);
    };
  }, [hasSeenIntro, markIntroSeen]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: "-4%" }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[200] bg-navy text-alabaster flex flex-col items-center justify-center px-6"
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-6">
            <motion.svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.path
                d="M4 3V21M20 3L9 12L20 21"
                stroke="#FAF7F2"
                strokeWidth="1.2"
                strokeLinecap="square"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
              />
              <motion.circle
                cx="4"
                cy="12"
                r="1.6"
                fill="#D95543"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.45, duration: 0.35 }}
              />
            </motion.svg>

            <motion.p
              initial={{ opacity: 0, letterSpacing: "0.6em" }}
              animate={{ opacity: 1, letterSpacing: "0.42em" }}
              transition={{ duration: 0.7 }}
              className="font-mono text-sm uppercase"
            >
              KHORA
            </motion.p>

            <div className="w-56 space-y-2.5">
              <div className="h-px w-full bg-alabaster/15 overflow-hidden">
                <div
                  className="h-full bg-coral transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-alabaster/55">
                <span>Initializing 3D Atelier</span>
                <span>{String(progress).padStart(3, "0")}%</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
