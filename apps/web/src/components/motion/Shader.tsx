"use client";

import clsx from "clsx";
import dynamic from "next/dynamic";

// The WebGL code never reaches the server bundle or blocks first paint: the CSS gradient (.shader-fallback) paints first.
const ShaderCanvas = dynamic(() => import("./ShaderCanvas"), { ssr: false });

/**
 * Decorative dusk-flow background. Default: fills its `relative` parent. `fixed`: stays behind the viewport for a
 * whole page (the home page), inside an `isolate` wrapper so its -z-10 sits under the content and above nothing else.
 */
export function Shader({ fixed, className }: { fixed?: boolean; className?: string }) {
  return (
    <div aria-hidden className={clsx("shader-fallback pointer-events-none inset-0 overflow-hidden", fixed ? "fixed -z-10" : "absolute", className)}>
      <ShaderCanvas />
    </div>
  );
}
