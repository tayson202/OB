import { cn } from "@/lib/utils";

interface KhoraLogoProps {
  tone?: "dark" | "light";
  className?: string;
  showMark?: boolean;
}

export function KhoraLogo({
  tone = "dark",
  className,
  showMark = true,
}: KhoraLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        tone === "light" ? "text-alabaster" : "text-ink",
        className
      )}
    >
      {showMark && (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M4 3V21M20 3L9 12L20 21"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="square"
          />
          <circle cx="4" cy="12" r="1.5" fill="#D95543" />
        </svg>
      )}
      <span className="font-mono text-[13px] font-semibold tracking-[0.34em] uppercase leading-none">
        KHORA
      </span>
    </span>
  );
}
