import { useSyncExternalStore } from "react";

/** Abaixo do breakpoint "md": telas de celular. */
const QUERY = "(max-width: 767px)";

const media = () => (typeof window.matchMedia === "function" ? window.matchMedia(QUERY) : null);

function subscribe(onChange: () => void) {
  const list = media();
  list?.addEventListener("change", onChange);
  return () => list?.removeEventListener("change", onChange);
}

export function useIsCompact(): boolean {
  return useSyncExternalStore(subscribe, () => media()?.matches ?? false);
}
