"use client";

import clsx from "clsx";
import dynamic from "next/dynamic";

// The WebGL code never reaches the server bundle or blocks first paint: the CSS gradient (.shader-fallback) paints first.
const ShaderCanvas = dynamic(() => import("./ShaderCanvas"), { ssr: false });

/** Decorative dusk-flow background. Position it inside a `relative` parent; content goes on top with its own z-index. */
export function Shader({ className }: { className?: string }) {
  return (
    <div aria-hidden className={clsx("shader-fallback pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <ShaderCanvas />
    </div>
  );
}
