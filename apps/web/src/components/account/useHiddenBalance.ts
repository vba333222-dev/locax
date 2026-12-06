"use client";

import { useEffect, useState } from "react";

const KEY = "locax.hideBalance";

/** Banking-app style privacy for the balance, remembered on this device. Starts shown so server and client render alike. */
export function useHiddenBalance(): [boolean, () => void] {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try {
      setHidden(localStorage.getItem(KEY) === "1");
    } catch {
      // storage blocked (private mode): the toggle still works for this visit
    }
  }, []);
  const toggle = () =>
    setHidden((h) => {
      try {
        localStorage.setItem(KEY, h ? "0" : "1");
      } catch {}
      return !h;
    });
  return [hidden, toggle];
}
