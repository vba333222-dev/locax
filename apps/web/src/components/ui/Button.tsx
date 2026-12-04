import clsx from "clsx";
import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Variants:
 *  - primary   amber fill: ONE per view, the main action. Label is asphalt and bold, like the
 *              black-on-amber of a road sign. Never use the small size for primary.
 *  - secondary sign-green fill
 *  - ghost     outline on the light ground
 */
type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold transition-[transform,background-color,box-shadow] duration-150 motion-safe:hover:-translate-y-0.5 active:translate-y-px disabled:hover:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 min-h-12";

const variants: Record<Variant, string> = {
  primary:
    "bg-orange-500 text-cypress-950 font-bold hover:bg-orange-600",
  secondary: "bg-cypress-900 text-almond-200 hover:bg-cypress-800",
  ghost: "border-2 border-cypress-900 text-cypress-900 hover:bg-almond-300/60",
};

// primary text is fixed at 1.175rem (18.8px) bold on purpose, see note above
const sizes: Record<Size, string> = {
  sm: "px-4 text-sm",
  md: "px-6 text-[1.175rem]",
  lg: "px-8 text-[1.25rem] min-h-14",
};

function classes(variant: Variant, size: Size, extra?: string) {
  // Guard: the small size is not allowed for the orange primary button (contrast rule).
  const s = variant === "primary" && size === "sm" ? "md" : size;
  return clsx(base, variants[variant], sizes[s], extra);
}

type CommonProps = { variant?: Variant; size?: Size; children: ReactNode; className?: string };

export function Button({
  variant = "secondary",
  size = "md",
  className,
  children,
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={classes(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "secondary",
  size = "md",
  className,
  children,
  href,
  ...rest
}: CommonProps & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={classes(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
