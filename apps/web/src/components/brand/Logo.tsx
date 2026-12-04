import clsx from "clsx";

/**
 * The LocaX mark: X marks the spot. A straight stroke (the transfer) crossed by a curved one (the route the cash
 * travels), meeting at an ember point (where it arrives). Same drawing as /public/brand and the favicon.
 * On hover (.logo-link in globals.css) the transfer draws, then the route, then the point lands.
 */
export const MARK = {
  straight: "M13 13 35 35",
  route: "M13 35C18 34 21 28 24 24S30 14 35 13",
} as const;

export function Mark({ className, framed }: { className?: string; framed?: boolean }) {
  const halo = framed ? "var(--color-night-900)" : "var(--color-night-950)";
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={clsx("logo-mark", className)}>
      {framed && <rect width="48" height="48" rx="13" fill="var(--color-night-900)" />}
      <path className="logo-straight" d={MARK.straight} stroke="var(--color-mist-50)" strokeWidth="5" strokeLinecap="round" fill="none" pathLength={1} />
      {/* a night halo lifts the route over the straight stroke where they cross */}
      <path d={MARK.route} stroke={halo} strokeWidth="10" strokeLinecap="round" fill="none" />
      <path className="logo-route" d={MARK.route} stroke="var(--color-ember-500)" strokeWidth="5" strokeLinecap="round" fill="none" pathLength={1} />
      <circle className="logo-point" cx="24" cy="24" r="5.6" fill={halo} />
      <circle className="logo-point" cx="24" cy="24" r="3.8" fill="var(--color-ember-300)" />
    </svg>
  );
}

/** Mark plus the wordmark. The name is never machine-translated. */
export function Logo({ surface = "dark", variant = "full", className }: { surface?: "light" | "dark"; variant?: "full" | "icon"; className?: string }) {
  if (variant === "icon")
    return (
      <span role="img" aria-label="LocaX" translate="no" className={className}>
        <Mark framed className="size-10" />
      </span>
    );
  return (
    <span translate="no" className={clsx("logo inline-flex items-center gap-2", className)}>
      <Mark className="size-9 shrink-0" />
      <span className={clsx("font-dusk-display text-[1.375rem] font-semibold tracking-[-0.035em]", surface === "dark" ? "text-mist-50" : "text-night-950")}>LocaX</span>
    </span>
  );
}
