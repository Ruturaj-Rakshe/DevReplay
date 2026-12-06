"use client";

import { useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function useHydratedReducedMotion() {
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return Boolean(useReducedMotion()) && hydrated;
}
