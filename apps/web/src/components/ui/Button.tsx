import clsx from "clsx";
import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Variants:
 *  - primary   ember pill: ONE per view, the main action. Night label, bold. Never use the small size for primary.
 *  - secondary sign-green fill
 *  - ghost     outline on the light ground
 */
type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 font-semibold transition-[transform,background-color,box-shadow] duration-200 motion-safe:hover:-translate-y-0.5 active:translate-y-px active:scale-[0.99] disabled:hover:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 min-h-12";

const variants: Record<Variant, string> = {
  primary: "rounded-full bg-ember-500 text-night-950 font-bold hover:bg-ember-600 hover:shadow-[0_12px_32px_-12px_var(--color-ember-500)]",
  secondary: "rounded-[var(--radius-control)] bg-cypress-900 text-almond-200 hover:bg-cypress-800",
  ghost: "rounded-[var(--radius-control)] border-2 border-cypress-900 text-cypress-900 hover:bg-almond-300/60",
};

// primary text is at least 1.175rem bold on purpose (contrast rule for the small size)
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
