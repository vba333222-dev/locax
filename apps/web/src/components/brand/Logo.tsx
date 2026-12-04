/* eslint-disable @next/next/no-img-element */
import clsx from "clsx";

/** LocaX logo. "dark" is for indigo backgrounds. The mark is in /public/brand, the name is set in the site font. */
export function Logo({
  surface = "light",
  variant = "full",
  className,
}: {
  surface?: "light" | "dark";
  variant?: "full" | "icon";
  className?: string;
}) {
  const src = `/brand/icon${surface === "dark" ? "-dark" : ""}.svg`;
  if (variant === "icon") return <img src={src} alt="LocaX" width={40} height={40} className={clsx("h-10 w-auto", className)} />;
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <img src={src} alt="" width={36} height={36} className="size-9" />
      <span className={clsx("text-2xl font-extrabold tracking-tight", surface === "dark" ? "text-almond-50" : "text-ink")}>LocaX</span>
    </span>
  );
}
