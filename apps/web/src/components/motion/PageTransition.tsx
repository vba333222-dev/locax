import { ViewTransition, type ReactNode } from "react";

/**
 * Wrap each page's content (not the layout: layouts persist, so enter/exit never fire there).
 * Route navigations are transitions, so leaving a page fades and sinks it while the next one rises in.
 * Only navigations animate (default="none"): Suspense reveals and refreshes swap in place. CSS: .page-in / .page-out.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}
