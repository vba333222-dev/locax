import clsx from "clsx";
import type { HTMLAttributes } from "react";

/** surface: light card on almond (default). panel: cypress block with inverse text (use for the calculator). */
export function Card({
  tone = "surface",
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { tone?: "surface" | "panel" }) {
  return (
    <div
      data-surface={tone === "panel" ? "dark" : undefined}
      className={clsx(
        "rounded-[var(--radius-card)] p-6 sm:p-8",
        tone === "surface" && "bg-almond-50 border border-almond-300 shadow-[var(--shadow-card)]",
        tone === "panel" && "bg-cypress-900 text-almond-200",
        className,
      )}
      {...rest}
    />
  );
}
