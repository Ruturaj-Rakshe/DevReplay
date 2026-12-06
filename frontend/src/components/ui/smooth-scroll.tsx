"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

const options = {
  autoRaf: true,
  autoToggle: true,
  allowNestedScroll: "smooth",
  stopInertiaOnNavigate: true,
  respectReducedMotion: true,
} as const;

function ResetScrollInertia() {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    lenis?.reset();
  }, [lenis, pathname]);

  return null;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis root options={options}>
      <ResetScrollInertia />
      {children}
    </ReactLenis>
  );
}
