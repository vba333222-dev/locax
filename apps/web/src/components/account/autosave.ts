"use client";

import { useEffect, useRef, useState } from "react";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

/** Debounced saving where the latest value wins and saves never overlap. Framework-free so it can be tested on its own. */
export function createAutosaver<T>(save: (v: T) => Promise<void>, onStatus: (s: SaveStatus) => void, delayMs = 800, initial?: T) {
  // what the server holds now (by value): setting it again sends nothing
  let saved = initial === undefined ? undefined : JSON.stringify(initial);
  let pending: { v: T } | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let inflight: Promise<void> | null = null;

  async function run(): Promise<void> {
    clearTimeout(timer);
    if (inflight) {
      await inflight;
      return run();
    }
    if (!pending) return;
    const { v } = pending;
    pending = null;
    onStatus("saving");
    inflight = save(v).then(
      () => {
        saved = JSON.stringify(v);
        if (!pending) onStatus("saved");
      },
      () => onStatus("error"),
    );
    await inflight;
    inflight = null;
  }

  return {
    set(v: T) {
      if (!inflight && JSON.stringify(v) === saved) {
        pending = null;
        clearTimeout(timer);
        return;
      }
      pending = { v };
      clearTimeout(timer);
      timer = setTimeout(() => void run(), delayMs);
    },
    flush: run,
    dispose: () => clearTimeout(timer),
  };
}

/** One autosaver per field; whatever is still waiting is saved when the page is hidden or the field goes away. */
export function useAutosave<T>(save: (v: T) => Promise<void>, delayMs = 800, initial?: T) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const saveRef = useRef(save);
  saveRef.current = save;
  const [saver] = useState(() => createAutosaver<T>((v) => saveRef.current(v), setStatus, delayMs, initial));
  useEffect(() => {
    const flush = () => void saver.flush();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
      saver.dispose();
    };
  }, [saver]);
  return { set: saver.set, flush: saver.flush, status };
}
