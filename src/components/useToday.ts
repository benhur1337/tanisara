"use client";

import { useSyncExternalStore } from "react";
import { bangkokToday } from "@/lib/booking";

const subscribe = () => () => {};

/**
 * Today's date in Thailand (YYYY-MM-DD), read in the browser only.
 * Returns "" during prerendering, so the static page never bakes in a build-time date.
 */
export function useToday(): string {
  return useSyncExternalStore(
    subscribe,
    () => bangkokToday(new Date()),
    () => "",
  );
}
