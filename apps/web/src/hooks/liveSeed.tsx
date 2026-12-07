"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { PublicConfig } from "./useConfig";
import type { PublicRate } from "./useRate";

export type LiveSeed = { config: PublicConfig | null; rate: PublicRate | null };

const Seed = createContext<LiveSeed>({ config: null, rate: null });

/** What the server knew when it rendered the page, so the first HTML (what crawlers read) shows the live state. */
export function LiveSeedProvider({ seed, children }: { seed: LiveSeed; children: ReactNode }) {
  return <Seed.Provider value={seed}>{children}</Seed.Provider>;
}

export const useLiveSeed = () => useContext(Seed);
