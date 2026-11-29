"use client";

import { useEffect, useState } from "react";

interface RecordingPreviewProps {
    recordedBlob: Blob;
}

export default function RecordingPreview({
    recordedBlob
}: RecordingPreviewProps) {
    const [videoUrl, setVideoUrl] = useState<string | null>(null);

    useEffect(() => {
        const url = URL.createObjectURL(recordedBlob);

        setVideoUrl(url);

        return () => {
            URL.revokeObjectURL(url);
        };
    }, [recordedBlob]);

    if (!videoUrl) {
        return <p>Preparing video preview...</p>;
    }

    return (
        <div className="space-y-3">
            <h2 className="text-xl font-semibold">
                Your Recording
            </h2>

            <video
                src={videoUrl}
                controls
                playsInline
                className="w-full rounded-lg bg-black"
            />

            <p className="text-sm text-gray-500">
                This recording is stored temporarily in your browser.
            </p>
        </div>
    );
}
