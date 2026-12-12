"use client";

import gsap from "gsap";
import { useLenis } from "lenis/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef, useState } from "react";
import { DevReplayFeatureWall } from "./devreplay-feature-wall";
import "./laptop-showcase.css";

const keyboardRows = [
  ["esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "power"],
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "delete"],
  ["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "backslash"],
  ["caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "return"],
  ["shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shift"],
  ["fn", "ctrl", "opt", "cmd", "space", "cmd", "opt", "left", "up", "right"],
];

type WallPlayback = "before" | "laptop" | "zoom" | "after";

export function LaptopShowcaseLink() {
  const lenis = useLenis();

  return (
    <a
      className="devreplay-hero-link"
      href="#laptop-showcase"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = document.getElementById("laptop-showcase");
        if (!target) return;

        event.preventDefault();
        if (window.location.hash !== "#laptop-showcase") {
          window.history.pushState(null, "", "#laptop-showcase");
        }
        target.focus({ preventScroll: true });
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (lenis) lenis.scrollTo(target, { immediate: reducedMotion, duration: 1.35 });
        else target.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
      }}
    >
      See how it works <span aria-hidden="true">↘</span>
    </a>
  );
}

export function LaptopShowcase() {
  useLenis(() => ScrollTrigger.update());
  const [playback, setPlayback] = useState<WallPlayback>("after");
  const sequence = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const featurePanel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const present = section.current;
      const viewport = stage.current;
      const model = scene.current;
      const panel = featurePanel.current;
      if (!present || !viewport || !model || !panel) return;

      const device = ".laptop-showcase-device";
      const lid = ".laptop-showcase-lid";
      const camera = ".laptop-showcase-camera";


      // Cover the viewport with the display aperture, including a small margin for the bezel.
      const cameraScale = () => Math.max(
        viewport.clientWidth / (model.clientWidth * 0.976),
        viewport.clientHeight / (model.clientHeight * 0.96),
      ) * 1.055;
      let activeWall: WallPlayback = "after";
      const updatePlayback = (next: WallPlayback) => {
        if (next === activeWall) return;
        activeWall = next;
        setPlayback(next);
      };
      updatePlayback("before");

      gsap.set(device, { x: "92vw", rotationY: -26 });
      gsap.set(lid, { rotationX: -98 });
      gsap.set(panel, { visibility: "hidden" });

      const reveal = gsap.timeline({
        scrollTrigger: {
          trigger: present,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      reveal
        .to(device, { x: 0, rotationY: -13, duration: 2.7, ease: "sine.inOut" }, 0)
        .to(lid, { rotationX: 11, duration: 2.1, ease: "sine.inOut" }, 2.6)
        .to(device, { rotationY: 0, duration: 1.55, ease: "sine.inOut" }, 5.15)
        .to(lid, { rotationX: 0, duration: 1.55, ease: "sine.inOut" }, 5.15)
        .to(camera, {
          scale: cameraScale,
          y: () => model.clientHeight * 0.14 * cameraScale(),
          duration: 4.35,
          ease: "sine.inOut",
        }, 5.25)

        .set(panel, { visibility: "visible" }, 10)
        .set(viewport, { visibility: "hidden" }, 10);

      const syncPlayback = () => {
        const position = reveal.progress();
        if (position < 0.2) updatePlayback("before");
        else if (position < 0.52) updatePlayback("laptop");
        else if (position < 1) updatePlayback("zoom");
        else updatePlayback("after");
      };
      reveal.eventCallback("onUpdate", syncPlayback);
      syncPlayback();

      return () => setPlayback("after");

    }, sequence);

    return () => media.revert();
  }, []);

  return (
    <div ref={sequence} className="laptop-showcase-sequence" data-playback={playback}>
      <section ref={section} className="laptop-showcase" aria-label="DevReplay feature preview">
        <div id="laptop-showcase" className="laptop-showcase-anchor" tabIndex={-1} aria-label="Opened laptop preview" />
        <div ref={stage} className="laptop-showcase-stage">
          <div className="laptop-showcase-camera">
            <div ref={scene} className="laptop-showcase-scene">
              <div className="laptop-showcase-device">
                <div className="laptop-showcase-hinge">
                  <div className="laptop-showcase-deck" aria-hidden="true">
                    <div className="laptop-showcase-keys">
                      {keyboardRows.map((row, rowIndex) => (
                        <div className="laptop-showcase-key-row" key={rowIndex}>
                          {row.map((key, keyIndex) => (
                            <span data-key={key} key={keyIndex}>{key === "space" || key === "power" ? "" : key}</span>
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="laptop-showcase-trackpad" />
                    <div className="laptop-showcase-speakers" />
                    <div className="laptop-showcase-front-edge" />
                    <div className="laptop-showcase-chassis-left" />
                    <div className="laptop-showcase-chassis-right" />
                    <div className="laptop-showcase-chassis-rear" />
                    <div className="laptop-showcase-underbody" />
                  </div>
                  <div className="laptop-showcase-lid">
                    <div className="laptop-showcase-cover" aria-hidden="true">
                      <svg className="laptop-showcase-apple" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M17.3 12.4c0-2 1.6-3 1.7-3.1a3.7 3.7 0 0 0-2.9-1.6c-1.2-.1-2.5.8-3.1.8-.6 0-1.6-.8-2.7-.7-1.4 0-2.6.8-3.3 2-1.4 2.4-.4 6 1 8 .7 1 1.4 2 2.5 2 1 0 1.4-.6 2.7-.6s1.6.6 2.7.6 1.8-1 2.5-1.9c.8-1.1 1.1-2.2 1.1-2.2-.1 0-2.2-.8-2.2-3.3ZM15.3 6.4c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.7-.9 2.6 1 .1 2-.5 2.7-1.3Z" />
                      </svg>
                    </div>
                    <div className="laptop-showcase-lid-rim" aria-hidden="true" />
                    <div className="laptop-showcase-display">
                      <div className="laptop-showcase-camera-notch" aria-hidden="true">
                        <span className="laptop-showcase-camera-lens" />
                      </div>
                      <div className="laptop-showcase-screen-content" inert aria-hidden="true">
                        <DevReplayFeatureWall playing={playback === "laptop" || playback === "zoom"} />
                      </div>
                    </div>
                  </div>
                  <div className="laptop-showcase-hinge-bar" aria-hidden="true">
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="features" tabIndex={-1} className="laptop-showcase-features" aria-label="Explore DevReplay">
        <div ref={featurePanel} className="laptop-showcase-feature-panel" inert={playback !== "after"}>
          <DevReplayFeatureWall playing={playback === "after"} />
        </div>
      </section>
    </div>
  );
}
