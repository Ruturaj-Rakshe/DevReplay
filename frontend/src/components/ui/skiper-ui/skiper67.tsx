"use client";

import { AnimatePresence, motion, useReducedMotion, useSpring } from "framer-motion";
import { Play, X } from "lucide-react";
import {
  MediaCaptionsButton,
  MediaControlBar,
  MediaController,
  MediaMuteButton,
  MediaPlayButton,
  MediaSeekBackwardButton,
  MediaSeekForwardButton,
  MediaTimeDisplay,
  MediaTimeRange,
  MediaVolumeRange,
} from "media-chrome/react";
import type { ComponentProps } from "react";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { useScrollLock } from "@/lib/scroll-lock";

import { Skiper3 } from "./skiper3";
import { cn } from "@/lib/utils";

export type VideoPlayerProps = ComponentProps<typeof MediaController>;

export const VideoPlayer = ({ style, ...props }: VideoPlayerProps) => (
  <MediaController
    style={{
      ...style,
    }}
    {...props}
  />
);

export type VideoPlayerControlBarProps = ComponentProps<typeof MediaControlBar>;

export const VideoPlayerControlBar = (props: VideoPlayerControlBarProps) => (
  <MediaControlBar {...props} />
);

export type VideoPlayerTimeRangeProps = ComponentProps<typeof MediaTimeRange>;

export const VideoPlayerTimeRange = ({
  className,
  ...props
}: VideoPlayerTimeRangeProps) => (
  <MediaTimeRange
    className={cn(
      "[--media-range-thumb-opacity:0] [--media-range-track-height:2px]",
      className,
    )}
    {...props}
  />
);

export type VideoPlayerTimeDisplayProps = ComponentProps<
  typeof MediaTimeDisplay
>;

export const VideoPlayerTimeDisplay = ({
  className,
  ...props
}: VideoPlayerTimeDisplayProps) => (
  <MediaTimeDisplay className={cn("p-2.5", className)} {...props} />
);

export type VideoPlayerVolumeRangeProps = ComponentProps<
  typeof MediaVolumeRange
>;

export const VideoPlayerVolumeRange = ({
  className,
  ...props
}: VideoPlayerVolumeRangeProps) => (
  <MediaVolumeRange className={cn("p-2.5", className)} {...props} />
);

export type VideoPlayerPlayButtonProps = ComponentProps<typeof MediaPlayButton>;

export const VideoPlayerPlayButton = ({
  className,
  ...props
}: VideoPlayerPlayButtonProps) => (
  <MediaPlayButton className={cn("", className)} {...props} />
);

export type VideoPlayerSeekBackwardButtonProps = ComponentProps<
  typeof MediaSeekBackwardButton
>;

export const VideoPlayerSeekBackwardButton = ({
  className,
  ...props
}: VideoPlayerSeekBackwardButtonProps) => (
  <MediaSeekBackwardButton className={cn("p-2.5", className)} {...props} />
);

export type VideoPlayerSeekForwardButtonProps = ComponentProps<
  typeof MediaSeekForwardButton
>;

export const VideoPlayerSeekForwardButton = ({
  className,
  ...props
}: VideoPlayerSeekForwardButtonProps) => (
  <MediaSeekForwardButton className={cn("p-2.5", className)} {...props} />
);

export type VideoPlayerMuteButtonProps = ComponentProps<typeof MediaMuteButton>;

export const VideoPlayerMuteButton = ({
  className,
  ...props
}: VideoPlayerMuteButtonProps) => (
  <MediaMuteButton className={cn("", className)} {...props} />
);

export type VideoPlayerContentProps = ComponentProps<"video">;

export const VideoPlayerContent = ({
  className,
  ...props
}: VideoPlayerContentProps) => (
  <video className={cn("mb-0 mt-0", className)} {...props} />
);

type Skiper67Props = {
  src: string;
  subtitleUrl?: string | null;
  startTime?: number;
};

function seek(video: HTMLVideoElement, time: number) {
  if (video.readyState >= 1) video.currentTime = Math.min(time, video.duration || time);
}

function previewClip(button: HTMLButtonElement) {
  const rect = button.getBoundingClientRect();
  return `inset(${Math.max(0, rect.top)}px ${Math.max(0, window.innerWidth - rect.right)}px ${Math.max(0, window.innerHeight - rect.bottom)}px ${Math.max(0, rect.left)}px round 12px)`;
}

export function Skiper67({ src, subtitleUrl, startTime }: Skiper67Props) {
  const initialTime = typeof startTime === "number" && Number.isFinite(startTime) && startTime >= 0 ? startTime : 0;
  const position = useRef(initialTime);
  const trigger = useRef<HTMLButtonElement>(null);
  const preview = useRef<HTMLVideoElement>(null);
  const playback = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [clip, setClip] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);
  const reduced = useReducedMotion();
  const x = useSpring(0, { stiffness: 400, damping: 34 });
  const y = useSpring(0, { stiffness: 400, damping: 34 });

  useScrollLock(clip !== null);

  useEffect(() => {
    position.current = initialTime;
    if (preview.current) seek(preview.current, initialTime);
    if (playback.current) seek(playback.current, initialTime);
  }, [initialTime]);

  useLayoutEffect(() => {
    if (clip && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [clip]);

  function followPointer(event: PointerEvent<HTMLButtonElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(Math.max(8, Math.min(bounds.width - 82, event.clientX - bounds.left + 14)));
    y.set(Math.max(8, Math.min(bounds.height - 38, event.clientY - bounds.top + 14)));
  }

  function showPlayer() {
    if (!trigger.current || clip) return;
    const origin = previewClip(trigger.current);
    // Mount the media within the click so browsers can authorize playback with sound.
    flushSync(() => {
      setPlaybackError(false);
      setClip(origin);
      setOpen(true);
    });
    void playback.current?.play().catch(() => {
      // The play control remains available if autoplay is blocked.
    });
  }

  function closePlayer() {
    const video = playback.current;
    if (video) {
      if (video.readyState >= 1) position.current = video.currentTime;
      video.pause();
    }
    if (preview.current) seek(preview.current, position.current);
    setOpen(false);
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Play session recording"
        aria-haspopup="dialog"
        onPointerMove={followPointer}
        onClick={showPlayer}
        className="group relative block aspect-video w-full cursor-pointer touch-manipulation overflow-hidden rounded-xl! bg-black! p-0! text-white"
      >
        <video
          ref={preview}
          src={src}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadedMetadata={(event) => seek(event.currentTarget, position.current)}
          className="pointer-events-none size-full object-contain"
        />
        <span className={cn("pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/75 px-3 py-1.5 text-sm", !reduced && "pointer-fine:group-hover:opacity-0")}>
          <Play size={15} fill="currentColor" /> Play
        </span>
        {!reduced && (
          <motion.span
            aria-hidden="true"
            style={{ x, y }}
            className="pointer-events-none absolute top-0 left-0 hidden items-center gap-2 rounded-full bg-black/75 px-3 py-1.5 text-sm opacity-0 transition-opacity group-hover:opacity-100 pointer-fine:flex"
          >
            <Play size={15} fill="currentColor" /> Play
          </motion.span>
        )}
      </button>

      {clip && (
        <dialog
          ref={dialog}
          aria-label="Session recording"
          onCancel={(event) => { event.preventDefault(); closePlayer(); }}
          className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden overscroll-none border-0 bg-transparent p-0 text-white backdrop:bg-transparent"
        >
          <AnimatePresence onExitComplete={() => {
            dialog.current?.close();
            setClip(null);
            trigger.current?.focus({ preventScroll: true });
          }}>
            {open && (
              <motion.div
                key="recording"
                initial={reduced ? false : { clipPath: clip }}
                animate={{ clipPath: "inset(0px 0px 0px 0px round 0px)" }}
                exit={{ clipPath: clip }}
                transition={{ duration: reduced ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 bg-black"
              >
                <VideoPlayer className="block size-full bg-black">
                  <VideoPlayerContent
                    ref={playback}
                    src={src}
                    slot="media"
                    playsInline
                    preload="auto"
                    onLoadedMetadata={(event) => seek(event.currentTarget, position.current)}
                    onError={() => setPlaybackError(true)}
                    className="size-full object-contain"
                  >
                    {subtitleUrl && (
                      <track key={subtitleUrl} kind="subtitles" src={subtitleUrl} srcLang="en" label="English" default />
                    )}
                  </VideoPlayerContent>
                  <button
                    type="button"
                    autoFocus
                    aria-label="Close recording"
                    onClick={closePlayer}
                    className="absolute top-4 right-4 z-10 grid size-11 cursor-pointer place-items-center rounded-full! bg-black/75! p-0! text-white hover:bg-white/25!"
                  >
                    <X size={22} />
                  </button>
                  {playbackError && (
                    <p role="alert" className="pointer-events-none absolute inset-0 grid place-items-center">Could not play this recording.</p>
                  )}
                  <VideoPlayerControlBar className="absolute inset-x-0 bottom-0 flex w-full items-center gap-1 bg-black/75 px-3 py-2 sm:px-6">
                    <Skiper3 videoRef={playback} />
                    {subtitleUrl && <MediaCaptionsButton />}
                    <VideoPlayerMuteButton />
                    <VideoPlayerVolumeRange className="hidden w-20 sm:block" />
                  </VideoPlayerControlBar>
                </VideoPlayer>
              </motion.div>
            )}
          </AnimatePresence>
        </dialog>
      )}
    </>
  );
}
