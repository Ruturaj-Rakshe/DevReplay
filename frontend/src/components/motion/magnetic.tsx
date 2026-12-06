"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";
import { SPRING_MOUSE } from "@/lib/ease";
import { cn } from "@/lib/utils";

export interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

export function Magnetic({ children, strength = 0.35, className }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, SPRING_MOUSE);
  const sy = useSpring(y, SPRING_MOUSE);

  function reset() {
    x.set(0);
    y.set(0);
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType === "touch" || !ref.current) return;

    const bounds = ref.current.getBoundingClientRect();
    x.set((event.clientX - bounds.left - bounds.width / 2) * strength);
    y.set((event.clientY - bounds.top - bounds.height / 2) * strength);
  }

  return (
    <div
      ref={ref}
      onPointerMove={follow}
      onPointerLeave={reset}
      onPointerCancel={reset}
      className={cn("inline-block", className)}
    >
      <motion.div className="block" style={{ x: sx, y: sy }}>
        {children}
      </motion.div>
    </div>
  );
}
