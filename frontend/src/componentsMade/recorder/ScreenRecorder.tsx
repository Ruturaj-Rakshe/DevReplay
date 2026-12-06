"use client";

import { DistortionWave } from "distortion-waves";
import { Square, Video } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BookCallButton } from "@/components/ui/book-call-button";
import { Skiper37ElapsedTimer } from "@/components/ui/skiper-ui/skiper37";
import { useScreenRecorder } from "@/hooks/useScreenRecorder";
import { EASE_OUT } from "@/lib/ease";
import { useHydratedReducedMotion } from "@/lib/hooks/use-hydrated-reduced-motion";
import RecordingPreview from "./RecordingPreview";
import { createSession } from "@/libImade/sessions";
import { completeRecordingUpload, requestRecordingUploadUrl } from "@/libImade/recordings";

export default function ScreenRecorder({ prompt }: { prompt: ReactNode }) {
    const {
        isCapturing,
        error,
        startScreenCapture,
        stopScreenCapture,
        isFinalizing,
        recordedBlob,
        discardRecording,
        recordingSeconds,
    } = useScreenRecorder();
    const reduced = useHydratedReducedMotion();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const preview = useRef<HTMLDivElement>(null);
    const saveButton = useRef<HTMLButtonElement>(null);
    const [saveError, setSaveError] = useState("");
    const [isSaved, setIsSaved] = useState(false);
    const [createdSessionId, setCreatedSessionId] = useState<number | null>(null);
    const [uploadedObjectKey, setUploadedObjectKey] = useState<string | null>(null);
    const [waveFinished, setWaveFinished] = useState(false);
    const showTimer = isCapturing || isFinalizing;
    const swap = { duration: reduced ? 0 : 0.26, ease: EASE_OUT };
    const position = (y: number, scale = 1) => ({ opacity: 0, y: reduced ? 0 : y, scale: reduced ? 1 : scale });

    useEffect(() => {
        if (recordedBlob && isSaved && waveFinished) discardRecording();
    }, [recordedBlob, isSaved, waveFinished, discardRecording]);

    async function handleSaveRecording() {
        if (isSaving || isSaved) return;
        setSaveError("");

        if (!recordedBlob) {
            setSaveError("No recording available");
            return;
        }

        if (!title.trim() || !description.trim()) {
            setSaveError("Title and description are required");
            return;
        }

        preview.current?.querySelector("video")?.pause();
        setWaveFinished(false);
        setIsSaving(true);

        try {
            // Step 1: Create a session
            let sessionId = createdSessionId;

            if (sessionId == null) {
                const newSession = await createSession(title, description);

                sessionId = newSession.id;

                setCreatedSessionId(sessionId);

            }

            if (sessionId === null) {
                throw new Error("Session ID was not created");
            }


            // Step 2: Check whether the recording is already uploaded
            let objectKey = uploadedObjectKey;

            if (objectKey === null) {
                const uploadDetails = await requestRecordingUploadUrl(sessionId);
                const uploadResponse = await fetch(uploadDetails.uploadUrl, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "video/webm",
                    },
                    body: recordedBlob,
                });

                if (!uploadResponse.ok) {
                    throw new Error("Failed to upload recording to S3");
                }

                objectKey = uploadDetails.objectKey;
                setUploadedObjectKey(objectKey);
            }

            // Retry the completion request without uploading the video again.
            const updatedSession = await completeRecordingUpload(sessionId, objectKey);
            console.log("Recording linked successfully:", updatedSession);

            setIsSaved(true);

        } catch (error) {
            setSaveError("Failed to prepare recording upload.");
        } finally {
            setIsSaving(false);
        }
    }

    function handleStartNewRecording() {
        if (isSaving) return;
        setCreatedSessionId(null);
        setTitle("");
        setDescription("");
        setSaveError("");
        setIsSaved(false);
        setUploadedObjectKey(null);
        startScreenCapture();
    }

    return (
        <section aria-label="Screen recorder" className="grid w-full max-w-3xl justify-items-center gap-4 text-center">
            <div className="w-full">
                <AnimatePresence initial={false} mode="wait">
                    {showTimer ? (
                        <motion.div
                            key="timer"
                            className="grid justify-items-center gap-[clamp(1rem,4svh,3rem)]"
                            initial={position(8, 0.92)}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={position(8, 0.96)}
                            transition={swap}
                        >
                            <div className="grid w-full justify-items-center gap-3">
                                <p className="flex items-center gap-2 text-sm font-medium text-emerald-100" role="status">
                                    <span className={isFinalizing ? "size-2 rounded-full bg-amber-300" : "size-2 rounded-full bg-red-400"} aria-hidden="true" />
                                    {isFinalizing ? "Preparing video..." : "Recording"}
                                </p>
                                <Skiper37ElapsedTimer elapsedSeconds={recordingSeconds} />
                            </div>
                            <BookCallButton
                                onClick={stopScreenCapture}
                                disabled={isFinalizing}
                                className="h-[clamp(3.5rem,13dvh,6rem)] w-[min(22rem,100%)] [--book-call-accent:#ff5555] [--book-call-surface:#301c1c] [--book-call-outline:#ac5959] disabled:opacity-55"
                                hoverIcon={<Square size={28} fill="currentColor" aria-hidden="true" />}
                            >
                                Stop Recording
                            </BookCallButton>
                        </motion.div>
                    ) : recordedBlob ? (
                        <motion.div
                            key="review"
                            initial={position(8, 0.96)}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={position(-8, 0.96)}
                            transition={swap}
                        >
                            <DistortionWave
                                revealed={isSaving || isSaved}
                                source={saveButton}
                                onFinish={setWaveFinished}
                                palette="green"
                                resolution={1}
                                live={false}
                                className="overflow-hidden rounded-2xl border border-emerald-100/20 bg-[#0b1e14] text-left"
                                revealedContent={
                                    <div className="grid h-full place-items-center px-4 py-6 text-center" role="status">
                                        <span className="font-semibold text-emerald-100">
                                            {isSaved ? "Recording saved" : "Saving recording..."}
                                        </span>
                                    </div>
                                }
                                overlay={
                                    <div className="pointer-events-none absolute inset-x-4 bottom-4 grid grid-cols-2 gap-2">
                                        <button
                                            ref={saveButton}
                                            type="button"
                                            onClick={handleSaveRecording}
                                            disabled={isSaving || isSaved}
                                            className={`pointer-events-auto rounded-xl bg-emerald-600 px-2 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 ${isSaving || isSaved ? "invisible" : ""}`}
                                        >
                                            Save Recording
                                        </button>
                                        <button
                                            type="button"
                                            onClick={discardRecording}
                                            disabled={isSaving || isSaved}
                                            className={`pointer-events-auto rounded-xl border border-red-400/40 px-2 py-2.5 text-sm font-medium text-red-100 transition-colors hover:bg-red-950 ${isSaving || isSaved ? "invisible" : ""}`}
                                        >
                                            Delete Recording
                                        </button>
                                    </div>
                                }
                            >
                                <div className="grid items-start gap-3 p-4 pb-[4.5rem] sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
                                    <div ref={preview} className="[&_video]:max-h-[clamp(6rem,30dvh,18rem)]">
                                        <RecordingPreview recordedBlob={recordedBlob} />
                                    </div>
                                    <div className="grid gap-2">
                                        <div>
                                            <label
                                                htmlFor="recording-title"
                                                className="mb-1.5 block text-sm font-medium text-white"
                                            >
                                                Recording Title
                                            </label>

                                            <input
                                                id="recording-title"
                                                type="text"
                                                value={title}
                                                onChange={(e) => setTitle(e.target.value)}
                                                placeholder="e.g. Debugging JWT Authentication"
                                                className="w-full rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-white"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="recording-description"
                                                className="mb-1.5 block text-sm font-medium text-white"
                                            >
                                                Description
                                            </label>

                                            <textarea
                                                id="recording-description"
                                                value={description}
                                                onChange={(e) => setDescription(e.target.value)}
                                                placeholder="What did you work on?"
                                                rows={2}
                                                className="w-full rounded-lg border border-white/20 bg-black/20 px-3 py-2 text-white"
                                            />
                                        </div>
                                        {saveError && (
                                            <p role="alert" className="mt-3 text-sm text-red-400">
                                                {saveError}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </DistortionWave>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="start"
                            className="grid justify-items-center gap-7"
                            initial={position(8, 0.95)}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={position(6, 0.92)}
                            transition={swap}
                        >
                            {prompt}
                            <BookCallButton
                                onClick={handleStartNewRecording}
                                disabled={isSaving}
                                className="w-[min(22rem,100%)] [--book-call-surface:#292d2b] [--book-call-outline:#59635c] [--book-call-label-shadow:0_1px_#89978e,0_3px_4px_#080d0a]"
                                hoverIcon={<Video size={42} aria-hidden="true" />}
                            >
                                Start Recording
                            </BookCallButton>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {error && (
                <p role="alert" className="max-w-md rounded-xl bg-red-950/90 px-4 py-2 text-sm text-red-100">
                    {error}
                </p>
            )}
        </section>
    );
}
