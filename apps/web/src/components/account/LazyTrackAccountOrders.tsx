"use client";

import dynamic from "next/dynamic";

// loaded only when accounts are on (build-time flag), so the track page never ships Clerk otherwise
export const LazyTrackAccountOrders = process.env.NEXT_PUBLIC_ACCOUNTS === "1" ? dynamic(() => import("./TrackAccountOrders").then((x) => x.TrackAccountOrders), { ssr: false }) : () => null;
