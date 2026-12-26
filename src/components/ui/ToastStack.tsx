"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { useUIStore } from "@/lib/store/ui";

export function ToastStack() {
  const { toasts, dismissToast } = useUIStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 w-[min(360px,calc(100vw-2.5rem))] pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-start gap-3 bg-navy text-alabaster border border-alabaster/15 px-4 py-3.5 shadow-2xl"
          >
            {toast.tone === "error" ? (
              <AlertCircle className="w-4 h-4 text-coral shrink-0 mt-0.5" />
            ) : toast.tone === "accent" ? (
              <Sparkles className="w-4 h-4 text-coral shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-alabaster/80 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-alabaster/70 mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-alabaster/50 hover:text-alabaster transition-colors cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
