"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createContext, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useRef,
  type ComponentProps, type ReactNode,
} from "react";

type NavigationOptions = { replace?: boolean; scroll?: boolean; transitionTypes?: string[] };
const DepartureContext = createContext<((href: string) => void) | null>(null);
const glyphs = "01.:=+*#%@";
const shades = ["#248e4c", "#39ff70", "#c2ffce"];
const clamp = (value: number) => Math.max(0, Math.min(1, value));

type Pointer = { x: number; y: number };
type Tile = {
  x: number;
  y: number;
  arrival: number;
  driftX: number;
  driftY: number;
  glyph: number;
  depth: number;
};

function makeGlyphAtlas(cell: number) {
  const atlas = document.createElement("canvas");
  atlas.width = cell * glyphs.length;
  atlas.height = cell * shades.length;
  const context = atlas.getContext("2d");
  if (!context) return atlas;

  context.textAlign = "center";
  context.textBaseline = "middle";
  shades.forEach((shade, depth) => {
    context.font = `600 ${Math.round(cell * (0.64 + depth * 0.13))}px monospace`;
    const y = (depth + 0.5) * cell;
    for (let i = 0; i < glyphs.length; i++) {
      const x = (i + 0.5) * cell;
      context.fillStyle = "#003316";
      context.fillText(glyphs[i], x + 1, y + 1.5);
      context.fillStyle = shade;
      context.fillText(glyphs[i], x, y);
    }
  });
  return atlas;
}

function createWipe(canvas: HTMLCanvasElement, pointer: { current: Pointer | null }) {
  const context = canvas.getContext("2d");
  if (!context) return null;

  let width = 0;
  let height = 0;
  let cell = 0;
  let tiles: Tile[] = [];
  let atlas: HTMLCanvasElement;
  let cursor = pointer.current;
  let lastFrame = performance.now();

  return (progress: number, revealing: boolean) => {
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
      width = canvas.width = canvas.clientWidth;
      height = canvas.height = canvas.clientHeight;
      cell = Math.max(11, Math.ceil(Math.sqrt(width * height / 3500)));
      atlas = makeGlyphAtlas(cell);
      const columns = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      tiles = Array.from({ length: columns * rows }, (_, index) => {
        const column = index % columns;
        const row = Math.floor(index / columns);
        const x = (column + 0.5) * cell;
        const y = (row + 0.5) * cell;
        const u = x / width * 2 - 1;
        const v = y / height * 2 - 1;
        const edge = clamp(Math.max(Math.abs(u), Math.abs(v)));
        const random = Math.imul(index + 1, 0x9e3779b1) >>> 0;
        const depth = (random >>> 23) % shades.length;
        const curl = Math.sin(u * 6 + v * 5) * 0.4;
        const travel = cell * (2 + depth * 1.7);
        return {
          x, y, depth,
          arrival: clamp((1 - edge) * 0.84 + 0.08 * Math.sin(u * 5 - v * 4) + (random % 11) * 0.009),
          driftX: (u - v * curl) * travel,
          driftY: (v + u * curl) * travel,
          glyph: (random >>> 12) % glyphs.length,
        };
      });
    }

    const now = performance.now();
    if (pointer.current) {
      cursor ??= { ...pointer.current };
      const follow = 1 - Math.exp(-(now - lastFrame) / 75);
      cursor = {
        x: cursor.x + (pointer.current.x - cursor.x) * follow,
        y: cursor.y + (pointer.current.y - cursor.y) * follow,
      };
    }
    lastFrame = now;

    context.globalAlpha = 1;
    context.clearRect(0, 0, width, height);
    const front = progress * 1.42;
    const flow = now * 0.009;
    const radius = Math.min(230, Math.min(width, height) * 0.32);
    context.fillStyle = "#020604";

    for (const tile of tiles) {
      const arrival = revealing ? 1 - tile.arrival : tile.arrival;
      const distance = clamp((front - arrival) / 0.42);
      const eased = distance * distance * (3 - 2 * distance);
      const coverage = revealing ? 1 - eased : eased;
      if (coverage === 0) continue;
      context.globalAlpha = coverage * 0.94;
      context.fillRect(tile.x - cell / 2, tile.y - cell / 2, cell, cell);

      const crest = 4 * eased * (1 - eased);
      const current = Math.sin(flow - tile.arrival * 9 + tile.depth);
      let x = tile.x + tile.driftX * (1 - coverage) + current * (tile.depth + 1);
      let y = tile.y + tile.driftY * (1 - coverage) - current * (tile.depth + 1);
      let ripple = 0;
      if (cursor) {
        const dx = x - cursor.x;
        const dy = y - cursor.y;
        ripple = clamp(1 - (dx * dx + dy * dy) / (radius * radius)) ** 2 * (0.35 + crest * 0.65);
        const bend = ripple * (0.13 + tile.depth * 0.11);
        x += (dx - dy * 0.5) * bend;
        y += (dy + dx * 0.5) * bend;
      }

      const size = cell * (0.88 + crest * (0.08 + tile.depth * 0.12) + ripple * 0.25);
      context.globalAlpha = coverage * clamp(0.46 + current * 0.17 + crest * 0.44 + ripple * 0.32);
      context.drawImage(atlas, tile.glyph * cell, tile.depth * cell, cell, cell, x - size / 2, y - size / 2, size, size);
    }
  };
}

function RouteCommit({ onCommit }: { onCommit: () => void }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const route = `${pathname}?${query}`;
  const previousRoute = useRef(route);

  useLayoutEffect(() => {
    if (previousRoute.current === route) return;
    previousRoute.current = route;
    onCommit();
  }, [onCommit, route]);

  return null;
}

export function PageTransition({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const fade = useRef<Animation | null>(null);
  const pointer = useRef<Pointer | null>(null);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    fade.current?.cancel();
    fade.current = null;
    if (canvas.current) canvas.current.hidden = true;
  }, []);

  const play = useCallback((revealing: boolean) => {
    stop();
    const overlay = canvas.current;
    if (!overlay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const draw = createWipe(overlay, pointer);
    if (!draw) return;

    overlay.hidden = false;
    const duration = revealing ? 480 : 380;
    const coverDuration = 190;
    fade.current = overlay.animate(revealing
      ? [{ opacity: 1 }, { opacity: 0.95, offset: 0.42 }, { opacity: 0 }]
      : [{ opacity: 0 }, { opacity: 0.88, offset: coverDuration / duration }, { opacity: 0 }], {
      duration,
      fill: "both",
    });
    fade.current.onfinish = stop;

    const start = performance.now();
    const tick = (time: number) => {
      const elapsed = time - start;
      if (elapsed >= duration) {
        stop();
        return;
      }
      const progress = clamp(elapsed / (revealing ? duration : coverDuration));
      draw(progress, revealing);
      frame.current = requestAnimationFrame(tick);
    };
    tick(start);
  }, [stop]);

  const reveal = useCallback(() => play(true), [play]);

  const depart = useCallback((href: string) => {
    const current = new URL(window.location.href);
    const destination = new URL(href, current);
    if (destination.origin !== current.origin) return;
    if (destination.pathname === current.pathname && destination.search === current.search) return;
    play(false);
  }, [play]);

  useEffect(() => {
    const trackPointer = ({ clientX, clientY }: PointerEvent) => {
      pointer.current = { x: clientX, y: clientY };
    };
    window.addEventListener("pageshow", stop);
    window.addEventListener("pointermove", trackPointer, { passive: true });
    return () => {
      stop();
      window.removeEventListener("pageshow", stop);
      window.removeEventListener("pointermove", trackPointer);
    };
  }, [stop]);

  return (
    <DepartureContext.Provider value={depart}>
      <Suspense fallback={null}>
        <RouteCommit onCommit={reveal} />
      </Suspense>
      {children}
      <canvas
        ref={canvas}
        hidden
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1000] h-full w-full motion-reduce:hidden"
      />
    </DepartureContext.Provider>
  );
}

export function useAnimatedNavigation() {
  const router = useRouter();
  const depart = useContext(DepartureContext);
  return (href: string, options?: NavigationOptions) => {
    depart?.(href);
    const { replace, ...routerOptions } = options ?? {};
    if (replace) router.replace(href, routerOptions);
    else router.push(href, routerOptions);
  };
}

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function TransitionLink({ href, onNavigate, ...props }: TransitionLinkProps) {
  const depart = useContext(DepartureContext);

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        let prevented = false;
        onNavigate?.({
          preventDefault() {
            prevented = true;
            event.preventDefault();
          },
        });
        if (!prevented) depart?.(href);
      }}
    />
  );
}
