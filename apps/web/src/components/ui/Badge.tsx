import clsx from "clsx";
import type { ReactNode } from "react";

type Tone = "neutral" | "success" | "warning" | "error" | "accent";

// Sits on night surfaces (the home page): text colours are the tested Dusk pairs; success/warning/error use a paper chip.
const tones: Record<Tone, string> = {
  neutral: "bg-mist-50/10 text-mist-100",
  success: "bg-mist-50 text-success",
  warning: "bg-mist-50 text-warning",
  error: "bg-mist-50 text-error",
  accent: "bg-ember-500 text-night-950",
};

/** Status text always has a label (never colour alone) and an optional dot. */
export function Badge({ tone = "neutral", dot, children }: { tone?: Tone; dot?: boolean; children: ReactNode }) {
  return (
    <span className={clsx("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium", tones[tone])}>
      {dot && <span aria-hidden className="size-2 rounded-full bg-current" />}
      {children}
    </span>
  );
}
