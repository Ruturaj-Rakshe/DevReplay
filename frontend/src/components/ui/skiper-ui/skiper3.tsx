"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import "./skiper3.css";

function formatTime(time: number) {
  const seconds = Math.floor(time);
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function seekLimit(video: HTMLVideoElement) {
  if (Number.isFinite(video.duration) && video.duration > 0) return video.duration;
  // Legacy MediaRecorder files can lack duration metadata.
  for (const ranges of [video.seekable, video.buffered]) {
    if (!ranges.length) continue;
    const end = ranges.end(ranges.length - 1);
    if (Number.isFinite(end) && end > 0) return end;
  }
  return 0;
}

export function Skiper3({ videoRef }: { videoRef: RefObject<HTMLVideoElement | null> }) {
  const timeline = useRef<HTMLInputElement>(null);
  const dragging = useRef(false);
  const [paused, setPaused] = useState(true);
  const [limit, setLimit] = useState(0);
  const [duration, setDuration] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const reduced = useReducedMotion();

  function paint(input: HTMLInputElement, time: number, end: number) {
    input.style.setProperty("--played", `${end ? Math.min(100, 100 * time / end) : 0}%`);
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let frame = 0;
    let displayedSecond = -1;

    const paintTime = () => {
      const input = timeline.current;
      if (!input || dragging.current) return;
      const time = video.currentTime;
      input.value = String(time);
      paint(input, time, Number(input.max));
      const second = Math.floor(time);
      if (second !== displayedSecond) {
        displayedSecond = second;
        setElapsed(second);
      }
    };

    const updateBounds = () => {
      const end = seekLimit(video);
      const input = timeline.current;
      if (input) input.max = String(end || 1);
      setLimit(end);
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
      paintTime();
    };

    const tick = () => {
      paintTime();
      frame = requestAnimationFrame(tick);
    };

    const playbackChanged = () => {
      cancelAnimationFrame(frame);
      setPaused(video.paused || video.ended);
      paintTime();
      if (!video.paused && !video.ended) frame = requestAnimationFrame(tick);
    };

    const boundsEvents = ["loadedmetadata", "durationchange", "progress", "loadeddata", "emptied"] as const;
    const playbackEvents = ["play", "pause", "ended"] as const;
    boundsEvents.forEach((event) => video.addEventListener(event, updateBounds));
    playbackEvents.forEach((event) => video.addEventListener(event, playbackChanged));
    video.addEventListener("seeked", paintTime);
    video.addEventListener("timeupdate", paintTime);
    updateBounds();
    playbackChanged();
    return () => {
      cancelAnimationFrame(frame);
      boundsEvents.forEach((event) => video.removeEventListener(event, updateBounds));
      playbackEvents.forEach((event) => video.removeEventListener(event, playbackChanged));
      video.removeEventListener("seeked", paintTime);
      video.removeEventListener("timeupdate", paintTime);
    };
  }, [videoRef]);

  function seek(time: number) {
    const video = videoRef.current;
    if (video && limit > 0) video.currentTime = Math.max(0, Math.min(time, limit));
  }

  function scrub(event: PointerEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const { left, width } = input.getBoundingClientRect();
    const fraction = Math.max(0, Math.min(1, (event.clientX - left - 6) / Math.max(1, width - 12)));
    const time = fraction * limit;
    input.value = String(time);
    paint(input, time, limit);
    setElapsed(Math.floor(time));
    return time;
  }

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) void video.play().catch(() => {});
    else video.pause();
  }

  return (
    <div className="skiper3-transport">
      <motion.button
        type="button"
        aria-label={paused ? "Play" : "Pause"}
        onClick={togglePlayback}
        initial={false}
        animate={{ width: paused ? 42 : 104 }}
        whileTap={reduced ? undefined : { scale: 0.94 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 330, damping: 24, mass: 0.65 }}
        className="skiper3-toggle"
      >
        <AnimatePresence initial={false}>
          {!paused && (
            <motion.span
              key="activity"
              aria-hidden="true"
              className="skiper3-toggle-activity"
              initial={reduced ? false : { opacity: 0, scaleX: 0.35 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0, scaleX: 0.35 }}
              transition={{ duration: reduced ? 0 : 0.18 }}
            >
              <i /><i /><i /><i />
            </motion.span>
          )}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          <motion.span
            key={paused ? "play" : "pause"}
            className="skiper3-toggle-icon"
            aria-hidden="true"
            initial={reduced ? false : { opacity: 0, scale: 0.6, filter: "blur(3px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.65, filter: "blur(3px)" }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 27 }}
          >
            {paused ? <Play size={17} fill="currentColor" /> : <Pause size={17} fill="currentColor" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      <div className="skiper3-scrubber">
        <input
          ref={timeline}
          type="range"
          aria-label={duration || !limit ? "Seek recording" : "Seek within loaded video"}
          min={0}
          max={limit || 1}
          step="any"
          defaultValue={0}
          disabled={!limit}
          onPointerDown={(event) => {
            if (event.button !== 0 || !limit) return;
            event.preventDefault();
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            dragging.current = true;
            scrub(event);
          }}
          onPointerMove={(event) => {
            if (dragging.current) scrub(event);
          }}
          onPointerUp={(event) => {
            if (!dragging.current) return;
            dragging.current = false;
            seek(scrub(event));
          }}
          onPointerCancel={(event) => {
            dragging.current = false;
            const time = videoRef.current?.currentTime ?? 0;
            event.currentTarget.value = String(time);
            paint(event.currentTarget, time, limit);
            setElapsed(Math.floor(time));
          }}
          onBlur={() => { dragging.current = false; }}
          onChange={(event) => {
            const input = event.currentTarget;
            paint(input, input.valueAsNumber, limit);
            setElapsed(Math.floor(input.valueAsNumber));
            if (!dragging.current) seek(input.valueAsNumber);
          }}
        />
        <span className="skiper3-time" aria-label="Playback time">
          {formatTime(elapsed)} / {duration ? formatTime(duration) : "?:??"}
        </span>
      </div>
    </div>
  );
}

/**
 * Dynamic Toggle button Component — v1.0.0
 * Built with Motion fo rounded-full React
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper rounded-full UI is required when using the free version.
 * - No attribution required with Skiper rounded-full UI Pro.
 *
 * Feedback and contributions are welcome.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.me
 * Twitter: https://x.com/gxuri__
 */
