"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createContext, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useTransition,
  type ComponentProps, type ReactNode,
} from "react";

type NavigationOptions = { replace?: boolean; scroll?: boolean; transitionTypes?: string[] };
const Navigation = createContext<((href: string, options?: NavigationOptions) => boolean) | null>(null);
const glyphs = ".:-=+*#%@01";
const shades = ["#287046", "#49d478", "#aeffba"];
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
      cell = Math.max(11, Math.ceil(Math.sqrt(width * height / 8500)));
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
    const fullyCovered = revealing ? progress === 0 : progress === 1;
    context.fillStyle = "#04100a";
    if (fullyCovered) context.fillRect(0, 0, width, height);

    for (const tile of tiles) {
      const arrival = revealing ? 1 - tile.arrival : tile.arrival;
      const distance = clamp((front - arrival) / 0.42);
      const eased = distance * distance * (3 - 2 * distance);
      const coverage = revealing ? 1 - eased : eased;
      if (coverage === 0) continue;
      if (!fullyCovered) {
        context.globalAlpha = coverage;
        context.fillRect(tile.x - cell / 2, tile.y - cell / 2, cell, cell);
      }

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
      context.globalAlpha = coverage * clamp(0.24 + current * 0.12 + crest * 0.62 + ripple * 0.32);
      context.drawImage(atlas, tile.glyph * cell, tile.depth * cell, cell, cell, x - size / 2, y - size / 2, size, size);
    }
  };
}

function currentPage() {
  return window.location.pathname + window.location.search;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function RouteCommit({ onCommit }: { onCommit: () => void }) {
  const pathname = usePathname();
  const search = useSearchParams();
  useLayoutEffect(onCommit, [onCommit, pathname, search]);
  return null;
}

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const pointer = useRef<Pointer | null>(null);
  const active = useRef(false);
  const committedPage = useRef<string | null>(null);
  const historyPage = useRef<string | null>(null);
  const historyTimeout = useRef(0);
  const reveal = useRef<(() => void) | null>(null);
  const [routing, setRouting] = useState(false);
  const [pending, startTransition] = useTransition();

  const play = useCallback((navigateWhenCovered?: () => void) => {
    const overlay = canvas.current;
    if (!overlay || prefersReducedMotion()) return false;

    cancelAnimationFrame(frame.current);
    overlay.hidden = false;
    const draw = createWipe(overlay, pointer);
    if (!draw) {
      overlay.hidden = true;
      active.current = false;
      reveal.current = null;
      return false;
    }

    active.current = true;
    const start = performance.now();
    let revealStart: number | null = null;
    let covering = !!navigateWhenCovered;

    reveal.current = () => {
      reveal.current = null;
      revealStart = performance.now();
    };

    const tick = (time: number) => {
      if (revealStart !== null) {
        const progress = clamp((time - revealStart) / 620);
        draw(progress, true);
        if (progress === 1) {
          overlay.hidden = true;
          active.current = false;
          return;
        }
      } else {
        const progress = covering ? clamp((time - start) / 520) : 1;
        draw(progress, false);
        if (covering && progress === 1) {
          covering = false;
          navigateWhenCovered?.();
        }
      }
      frame.current = requestAnimationFrame(tick);
    };

    tick(start);
    return true;
  }, []);

  const finishHistory = useCallback(() => {
    window.clearTimeout(historyTimeout.current);
    historyTimeout.current = 0;
    historyPage.current = null;
    reveal.current?.();
  }, []);

  const onCommit = useCallback(() => {
    committedPage.current = currentPage();
    if (historyPage.current === committedPage.current) finishHistory();
  }, [finishHistory]);

  useLayoutEffect(() => {
    if (routing && !pending) {
      setRouting(false);
      if (!historyPage.current) reveal.current?.();
    }
  }, [pending, routing]);

  useLayoutEffect(() => {
    committedPage.current ??= currentPage();

    const playArrival = () => {
      if (play()) requestAnimationFrame(() => reveal.current?.());
    };

    if (document.documentElement.hasAttribute("data-ascii-arrival")) {
      playArrival();
      document.documentElement.removeAttribute("data-ascii-arrival");
    }

    const onHistory = () => {
      const destination = currentPage();
      if (destination === committedPage.current && !active.current) return;

      window.clearTimeout(historyTimeout.current);
      if (!play()) return;
      historyPage.current = destination;
      if (destination === committedPage.current) {
        finishHistory();
      } else {
        historyTimeout.current = window.setTimeout(finishHistory, 8000);
      }
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) playArrival();
    };

    const trackPointer = ({ clientX, clientY }: PointerEvent) => {
      pointer.current = { x: clientX, y: clientY };
    };

    window.addEventListener("popstate", onHistory, true);
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("pointermove", trackPointer, { passive: true });
    window.addEventListener("pointerdown", trackPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame.current);
      window.clearTimeout(historyTimeout.current);
      window.removeEventListener("popstate", onHistory, true);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("pointermove", trackPointer);
      window.removeEventListener("pointerdown", trackPointer);
    };
  }, [finishHistory, play]);

  const navigate = useCallback((href: string, options?: NavigationOptions) => {
    const destination = new URL(href, window.location.href);
    const page = destination.pathname + destination.search;
    if (destination.origin !== window.location.origin || page === currentPage() || prefersReducedMotion()) return false;
    if (active.current) return true;

    return play(() => {
      const path = page + destination.hash;
      const { replace, ...routerOptions } = options ?? {};
      setRouting(true);
      startTransition(() => {
        if (replace) router.replace(path, routerOptions);
        else router.push(path, routerOptions);
      });
    });
  }, [play, router]);

  return (
    <Navigation.Provider value={navigate}>
      <Suspense fallback={null}>
        <RouteCommit onCommit={onCommit} />
      </Suspense>
      {children}
      <canvas
        ref={canvas}
        hidden
        aria-hidden="true"
        className="fixed inset-0 z-[1000] h-full w-full"
      />
    </Navigation.Provider>
  );
}

export function useAnimatedNavigation() {
  const router = useRouter();
  const navigate = useContext(Navigation);
  return (href: string, options?: NavigationOptions) => {
    if (navigate?.(href, options)) return;
    const { replace, ...routerOptions } = options ?? {};
    if (replace) router.replace(href, routerOptions);
    else router.push(href, routerOptions);
  };
}

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function TransitionLink({ href, onNavigate, replace, scroll, transitionTypes, ...props }: TransitionLinkProps) {
  const navigate = useContext(Navigation);
  return (
    <Link
      {...props}
      href={href}
      replace={replace}
      scroll={scroll}
      transitionTypes={transitionTypes}
      onNavigate={(event) => {
        let prevented = false;
        onNavigate?.({ preventDefault: () => { prevented = true; event.preventDefault(); } });
        if (!prevented && navigate?.(href, { replace, scroll, transitionTypes })) {
          event.preventDefault();
        }
      }}
    />
  );
}
