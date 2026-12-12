"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, BookOpen, Video } from "lucide-react";
import { TransitionLink } from "@/components/ui/page-transition";
import { Skiper48 } from "@/components/ui/skiper-ui/skiper48";
import { requestRecordingPlaybackUrl } from "@/libImade/recordings";


export type SessionCard = {
  id: number;
  type: "recording" | "blog";
  title: string;
  description: string;
  dateTime: string;
  dateLabel: string;
  completed: boolean;
  hasRecording: boolean;
  match?: {
    index: number;
    href: string;
  };
};


type PlaybackCache = Map<number, { url: string; expires: number }>;

const paperTones = ["mist", "sand", "slate", "lilac"] as const;

function RecordingPreview({ id, cache }: { id: number; cache: PlaybackCache }) {
  const [url, setUrl] = useState("");
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [failure, setFailure] = useState("");
  const failedAttempt = useRef(false);
  const element = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!element.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element.current);
    return () => observer.disconnect();
  }, []);

  const retryOrReport = useCallback((message: string) => {
    if (failedAttempt.current) return;
    failedAttempt.current = true;
    cache.delete(id);
    setReady(false);
    setUrl("");
    if (attempt === 0) setAttempt(1);
    else setFailure(message);
  }, [attempt, cache, id]);

  useEffect(() => {
    if (!visible || failure) return;
    failedAttempt.current = false;
    setReady(false);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      retryOrReport("Preview timed out. Open recording to try again.");
    }, 10_000);
    const start = window.setTimeout(async () => {
      const cached = cache.get(id);
      try {
        if (cached && cached.expires > Date.now()) {
          setUrl(cached.url);
          return;
        }
        const { playbackUrl } = await requestRecordingPlaybackUrl(id, controller.signal);
        if (controller.signal.aborted) return;
        if (!playbackUrl) throw new Error("Missing playback URL");
        cache.set(id, { url: playbackUrl, expires: Date.now() + 4 * 60_000 });
        setUrl(playbackUrl);
      } catch {
        if (!controller.signal.aborted) retryOrReport("Preview unavailable. Open recording to try again.");
      } finally {
        window.clearTimeout(timeout);
      }
    }, attempt === 0 ? 220 : 400);

    return () => {
      controller.abort();
      window.clearTimeout(start);
      window.clearTimeout(timeout);
    };
  }, [attempt, cache, failure, id, retryOrReport, visible]);

  useEffect(() => {
    if (!visible || !url || ready) return;
    const timeout = window.setTimeout(() => {
      retryOrReport("Preview timed out. Open recording to try again.");
    }, 10_000);
    return () => window.clearTimeout(timeout);
  }, [ready, retryOrReport, url, visible]);

  return (
    <div ref={element} className="session-preview-video">
      {failure && <span className="session-preview-message">{failure}</span>}
      {visible && url && (
        <video
          src={url}
          aria-hidden="true"
          autoPlay={!reducedMotion}
          muted
          playsInline
          preload="auto"
          className={ready ? "is-ready" : ""}
          onLoadedData={() => setReady(true)}
          onCanPlay={() => setReady(true)}
          onError={(event) => {
            const code = event.currentTarget.error?.code;
            retryOrReport(code === 3
              ? "This recording could not be decoded."
              : "Preview unavailable. Open recording to try again.");
          }}
          onTimeUpdate={(event) => {
            if (event.currentTarget.currentTime >= 10) event.currentTarget.pause();
          }}
        />
      )}
    </div>
  );
}


export function SessionCardDeck({
  cards,
}: {
  cards: SessionCard[];
}) {
  const cache = useRef<PlaybackCache>(new Map());

  return (
    <Skiper48
      items={cards}
      getKey={(card) => `${card.type}-${card.id}-${card.match?.index ?? "library"}`}
      renderCard={(card, active) => (
        <TransitionLink
          href={
            card.match?.href ?? (card.type === "blog"
              ? `/blogs/${card.id}`
              : `/sessions/${card.id}`)
          }
          prefetch={false}
          tabIndex={active ? 0 : -1}
          className={`session-deck-card ${
            card.type === "recording"
              ? "session-deck-card-recording"
              : "session-deck-card-blog"
          }`}
          data-paper={
            card.type === "blog"
              ? paperTones[card.id % paperTones.length]
              : undefined
          }
          aria-label={`Open ${card.title}`}
        >
          {card.type === "recording" && card.hasRecording && (
            <div className="session-preview">
              {active && (
                <RecordingPreview
                  id={card.id}
                  cache={cache.current}
                />
              )}
            </div>
          )}

          <div className="session-deck-card-meta">
            <span>
              {card.type === "recording" ? (
                <Video size={16} />
              ) : (
                <BookOpen size={16} />
              )}

              {card.type === "recording"
                ? "Recording"
                : "Blog"}
            </span>

            {card.type === "recording" && (
              <span>
                {card.completed ? "Completed" : "Pending"}
              </span>
            )}
          </div>

          <div className="session-deck-card-copy">
            <h2>{card.title}</h2>
            {card.description && <p>{card.description}</p>}
          </div>

          <div className="session-deck-card-footer">
            <time dateTime={card.dateTime}>
              {card.dateLabel}
            </time>
            <ArrowUpRight size={20} aria-hidden="true" />
          </div>
        </TransitionLink>
      )}
    />
  );
}

