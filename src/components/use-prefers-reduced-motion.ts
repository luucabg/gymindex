"use client";

import { useSyncExternalStore } from "react";

const reducedQuery = "(prefers-reduced-motion: reduce)";
const compactQuery = "(max-width: 800px), (pointer: coarse)";
const conservative = () => true;

const subscribeTo = (query: string) => (onChange: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

const subscribeReduced = subscribeTo(reducedQuery);
const subscribeCompact = subscribeTo(compactQuery);

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, conservative);
}

export function useCompactMotion() {
  return useSyncExternalStore(subscribeCompact, () => window.matchMedia(compactQuery).matches, conservative);
}
