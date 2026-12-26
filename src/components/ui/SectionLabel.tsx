import { cn } from "@/lib/utils";

interface SectionLabelProps {
  index?: string;
  children: React.ReactNode;
  tone?: "light" | "dark";
  className?: string;
}

export function SectionLabel({
  index,
  children,
  tone = "light",
  className,
}: SectionLabelProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.24em]",
        tone === "dark" ? "text-alabaster/65" : "text-ink-muted",
        className
      )}
    >
      <span
        className={cn(
          "inline-block w-1.5 h-1.5 rounded-full",
          tone === "dark" ? "bg-coral" : "bg-coral"
        )}
      />
      {index && <span className="opacity-60">{index}</span>}
      <span>{children}</span>
    </div>
  );
}
