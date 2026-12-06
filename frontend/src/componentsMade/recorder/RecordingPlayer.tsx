"use client";

import { useEffect, useState } from "react";
import { requestRecordingPlaybackUrl } from "@/libImade/recordings";

export default function RecordingPlayer({
    sessionId,
}: {
    sessionId: number;
}) {
    const [playbackUrl, setPlaybackUrl] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [subtitleUrl, setSubtitleUrl] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function loadRecording() {
            setIsLoading(true);
            setError("");
            setPlaybackUrl("");

            try {
                const result =
                    await requestRecordingPlaybackUrl(sessionId);

                if (!cancelled) {
                    setPlaybackUrl(result.playbackUrl);
                }
            } catch (error) {
                if (!cancelled) {
                    setError("Failed to load recording");
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadRecording();

        return () => {
            cancelled = true;
        };
    }, [sessionId]);

    useEffect(() => {
        let cancelled = false;
        let objectUrl: string | null = null;
        let retryTimer: ReturnType<typeof setTimeout> | null = null;

        setSubtitleUrl(null);

        async function loadSubtitles() {
            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/sessions/${sessionId}/transcription/subtitles`,
                    {
                        credentials: "include",
                    }
                );

                if (cancelled) return;

                if (response.status === 204) return;

                // Transcription is still processing
                if (response.status === 202) {
                    const data = await response.json();

                    if (cancelled) return;

                    if (
                        data.status === "IN_PROGRESS" ||
                        data.status === "QUEUED"
                    ) {
                        retryTimer = setTimeout(loadSubtitles, 5000);
                    }

                    return;
                }

                if (!response.ok) {
                    throw new Error("Subtitle request failed (HTTP " + response.status + ")");
                }

                // Subtitles are ready
                const vttText = await response.text();

                if (cancelled) return;

                const blob = new Blob([vttText], {
                    type: "text/vtt",
                });

                objectUrl = URL.createObjectURL(blob);

                setSubtitleUrl(objectUrl);

            } catch (error) {
                if (!cancelled) {
                    console.error("Subtitle loading failed:", error);
                }
            }
        }

        loadSubtitles();

        return () => {
            cancelled = true;

            if (retryTimer !== null) {
                clearTimeout(retryTimer);
            }

            if (objectUrl !== null) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [sessionId]);

    if (isLoading) {
        return <p>Loading recording...</p>;
    }

    if (error) {
        return <p role="alert">{error}</p>;
    }

    return (
        <video
            src={playbackUrl}
            controls
            preload="metadata"
        >
            {subtitleUrl && (
                <track
                    key={subtitleUrl}
                    kind="subtitles"
                    src={subtitleUrl}
                    srcLang="en"
                    label="English"
                    default
                />
            )}
        </video>
    );
}