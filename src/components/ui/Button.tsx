import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "coral"
  | "outline"
  | "outline-light"
  | "ghost"
  | "obsidian";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-navy text-alabaster hover:bg-navy-soft border border-navy",
  obsidian:
    "bg-obsidian text-alabaster hover:bg-navy border border-obsidian",
  coral:
    "bg-coral text-alabaster hover:bg-coral-hover border border-coral",
  outline:
    "bg-transparent text-ink border border-ink/25 hover:border-ink hover:bg-ink/5",
  "outline-light":
    "bg-transparent text-alabaster border border-alabaster/30 hover:border-alabaster hover:bg-alabaster/10",
  ghost:
    "bg-transparent text-ink hover:bg-sand border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[10px] tracking-[0.2em]",
  md: "h-11 px-6 text-[11px] tracking-[0.2em]",
  lg: "h-13 px-8 text-[11px] tracking-[0.22em]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2.5 font-mono uppercase font-medium transition-all duration-200 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap active:scale-[0.99]",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
