import clsx from "clsx";

/**
 * The LocaX mark: two strokes crossing, mist (what you send) under ember (what you get). The same drawing as /public/brand.
 * Inline, so the header costs no image request; the strokes are drawn on hover via .logo-mark in globals.css.
 */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={clsx("logo-mark", className)}>
      <rect width="48" height="48" rx="14" fill="var(--color-night-900)" />
      <g className="logo-stroke-a">
        <path d="M15 15 33 33" stroke="var(--color-mist-50)" strokeWidth="5.5" strokeLinecap="round" pathLength={1} />
      </g>
      <g className="logo-stroke-b">
        <path d="M15 33 33 15" stroke="var(--color-night-900)" strokeWidth="10" strokeLinecap="round" />
        <path d="M15 33 33 15" stroke="var(--color-ember-500)" strokeWidth="5.5" strokeLinecap="round" pathLength={1} />
      </g>
    </svg>
  );
}

/** Mark plus the wordmark. The name is never machine-translated. */
export function Logo({ surface = "dark", variant = "full", className }: { surface?: "light" | "dark"; variant?: "full" | "icon"; className?: string }) {
  if (variant === "icon")
    return (
      <span role="img" aria-label="LocaX" translate="no" className={className}>
        <Mark className="size-10" />
      </span>
    );
  return (
    <span translate="no" className={clsx("logo inline-flex items-center gap-2.5", className)}>
      <Mark className="size-9 shrink-0" />
      <span className={clsx("font-dusk-display text-[1.375rem] font-bold tracking-[-0.03em]", surface === "dark" ? "text-mist-50" : "text-night-950")}>
        Loca<span className="text-ember-500">X</span>
      </span>
    </span>
  );
}
