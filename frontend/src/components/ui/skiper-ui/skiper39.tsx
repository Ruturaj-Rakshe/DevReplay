"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";

interface CrowdCanvasProps {
  src: string;
  rows?: number;
  cols?: number;
  className?: string;
}

type Figure = {
  sprite: number;
  x: number;
  depth: number;
  direction: number;
  speed: number;
  phase: number;
};

export function CrowdCanvas({ src, rows = 15, cols = 7, className }: CrowdCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const image = new Image();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let figures: Figure[] = [];
    let width = 0;
    let height = 0;
    let visible = false;

    function draw(delta: number) {
      if (!canvas || !context || !image.naturalWidth) return;

      const spriteWidth = image.naturalWidth / rows;
      const spriteHeight = image.naturalHeight / cols;
      const size = Math.min(height * 1.05, Math.max(144, Math.min(width * 0.21, 252)));
      context.clearRect(0, 0, width, height);

      for (const figure of figures) {
        const figureHeight = size * (1 - figure.depth * 0.26);
        const figureWidth = figureHeight * (spriteWidth / spriteHeight);
        figure.x += figure.direction * figure.speed * delta;
        figure.phase += delta * 9;

        if (figure.direction > 0 && figure.x > width + figureWidth) {
          figure.x = -figureWidth;
        } else if (figure.direction < 0 && figure.x < -figureWidth) {
          figure.x = width + figureWidth;
        }

        const bob = motion.matches ? 0 : Math.sin(figure.phase) * 1.5;
        // The sprite sheet has transparent padding below each torso.
        const base = height + figureHeight * 0.15;
        context.save();
        context.translate(figure.x, base - figureHeight + bob);
        context.scale(figure.direction, 1);
        context.globalAlpha = 0.76 + figure.depth * 0.24;
        context.drawImage(
          image,
          (figure.sprite % rows) * spriteWidth,
          Math.floor(figure.sprite / rows) * spriteHeight,
          spriteWidth, spriteHeight,
          -figureWidth / 2, 0, figureWidth, figureHeight,
        );
        context.restore();
      }
    }

    const tick = (_time: number, deltaMs: number) => draw(Math.min(deltaMs, 50) / 1000);
    const updateTicker = () => {
      gsap.ticker.remove(tick);
      if (visible && image.naturalWidth && !motion.matches) gsap.ticker.add(tick);
      else draw(0);
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const perRow = Math.max(4, Math.ceil(width / 98));
      const count = Math.min(rows * cols, perRow * 3);
      figures = Array.from({ length: count }, (_, index) => {
        const row = Math.floor(index / perRow);
        const direction = row === 1 ? -1 : 1;

        return {
          sprite: (index * 17 + 3) % (rows * cols),
          x: ((index % perRow + 0.25 + row * 0.24) / perRow) * width,
          depth: row / 2,
          direction,
          speed: 21 + row * 9,
          phase: Math.random() * Math.PI * 2,
        };
      });
      draw(0);
    };

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateTicker();
    });

    image.onload = () => {
      resize();
      updateTicker();
    };
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    motion.addEventListener("change", updateTicker);
    image.src = src;

    return () => {
      image.onload = null;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      motion.removeEventListener("change", updateTicker);
      gsap.ticker.remove(tick);
    };
  }, [src, rows, cols]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}

export function Skiper39({ className }: { className?: string }) {
  return <CrowdCanvas src="/images/peeps/all-peeps.png" className={className} />;
}
/**
 * Skiper 39 Canvas_Landing_004 — React + Canvas
 * Inspired by and adapted from https://codepen.io/zadvorsky/pen/xxwbBQV
 * illustration by https://www.openpeeps.com/
 * We respect the original creators. This is an inspired rebuild with our own taste and does not claim any ownership.
 * These animations aren’t associated with the codepen.io . They’re independent recreations meant to study interaction design
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 * - No attribution required with Skiper UI Pro.
 *
 * Feedback and contributions are welcome.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.me
 * Twitter: https://x.com/gxuri__
 */
