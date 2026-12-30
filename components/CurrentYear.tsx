"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * The year on the copyright line. Most pages are built once and served as
 * they are, so a year written at build time goes stale every January and
 * stays stale until the next deploy. The server sends the year it knows
 * (`fallback`) and the visitor's browser corrects it.
 */
export function CurrentYear({ fallback }: { fallback: string }) {
  return useSyncExternalStore(
    subscribe,
    () => String(new Date().getFullYear()),
    () => fallback,
  );
}
