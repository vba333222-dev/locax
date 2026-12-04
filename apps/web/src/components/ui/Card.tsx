import clsx from "clsx";
import type { HTMLAttributes } from "react";

/** A panel on the night ground: the order pages' surface. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx("rounded-[2rem] bg-night-900 p-6 ring-1 ring-inset ring-mist-50/10 sm:p-8", className)} {...rest} />;
}
