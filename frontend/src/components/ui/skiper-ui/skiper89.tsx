"use client";

import NumberFlow from "@number-flow/react";
import {
  motion,
  useDragControls,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useState, type ReactNode, type RefObject } from "react";

import { cn } from "@/lib/utils";

type Skiper89Props = {
  container?: RefObject<HTMLDivElement | null>;
  className?: string;
  renderControl?: (ring: ReactNode, armDrag: () => void, moving: boolean) => ReactNode;
  dragBounds?: RefObject<HTMLDivElement | null>;
};

const Skiper89 = ({ container, className, dragBounds, renderControl }: Skiper89Props) => {
  const dragControls = useDragControls();
  const [moving, setMoving] = useState(false);
  const { scrollYProgress } = useScroll({ container, trackContentSize: true });
  const [progressPercent, setProgressPercent] = useState(0);

  const clampedProgress = useTransform(scrollYProgress, (value) =>
    Math.min(Math.max(value, 0), 1),
  );
  const progressAsPercent = useTransform(clampedProgress, (value) =>
    Math.round(value * 100),
  );

  useMotionValueEvent(progressAsPercent, "change", setProgressPercent);

  const ring = (
        <svg className="size-10" viewBox="0 0 48 48" role="progressbar" aria-label="Scroll progress" aria-valuenow={progressPercent}>
          <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="3" opacity="0.22" fill="none" />
          <motion.circle
            cx="24"
            cy="24"
            r="18"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            transform="rotate(-90 24 24)"
            style={{ pathLength: clampedProgress }}
          />
        </svg>
  );

  return (
    <motion.div
      drag
      dragListener={!renderControl}
      dragControls={dragControls}
      onPointerDown={(event) => {
        if (!moving || event.button !== 0) return;
        dragControls.start(event);
      }}
      onDragEnd={() => setMoving(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setMoving(false);
      }}
      dragConstraints={dragBounds}
      dragElastic={0}
      dragMomentum={false}
      tabIndex={renderControl ? undefined : 0}
      className={cn(
        "group fixed right-4 bottom-4 z-10 cursor-grab text-[var(--scroll-progress-ink,currentColor)] select-none active:cursor-grabbing",
        renderControl && !moving && "cursor-default",
        className,
      )}
    >
      <NumberFlow
        value={progressPercent}
        suffix="%"
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-full mb-1 rounded-md bg-[var(--scroll-progress-surface,var(--background))] px-2 py-1 text-xs font-medium tabular-nums opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      />
      {renderControl ? renderControl(ring, () => setMoving(true), moving) : (
        <div className="flex size-12 items-center justify-center rounded-2xl border border-current/20 bg-[var(--scroll-progress-surface,var(--background))]">
          {ring}
        </div>
      )}
    </motion.div>
  );
};

export { Skiper89 };
