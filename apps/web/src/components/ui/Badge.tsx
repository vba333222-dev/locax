import clsx from "clsx";
import type { ReactNode } from "react";

type Tone = "neutral" | "success" | "warning" | "error" | "accent";

const tones: Record<Tone, string> = {
  neutral: "bg-almond-300 text-cypress-950",
  success: "bg-almond-50 text-success",
  warning: "bg-almond-50 text-warning",
  error: "bg-error/12 text-error",
  accent: "bg-orange-100 text-orange-700",
};

/** Status text always has a label (never colour alone) and an optional dot. */
export function Badge({ tone = "neutral", dot, children }: { tone?: Tone; dot?: boolean; children: ReactNode }) {
  return (
    <span className={clsx("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold", tones[tone])}>
      {dot && <span aria-hidden className="size-2 rounded-full bg-current" />}
      {children}
    </span>
  );
}
