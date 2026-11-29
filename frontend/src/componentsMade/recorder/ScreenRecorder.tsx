
"use client";
import RecordingPreview from "./RecordingPreview";
import { useScreenRecorder } from "@/hooks/useScreenRecorder";

export default function ScreenRecorder() {
    const {
        isCapturing,
        error,
        startScreenCapture,
        stopScreenCapture,
        isFinalizing,
        recordedBlob,
        recordingSeconds
    } = useScreenRecorder();

    const minutes = Math.floor(recordingSeconds / 60);
    const seconds = recordingSeconds % 60;

    const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    let recordingStatus = "Ready to record";

if (isCapturing) {
    recordingStatus = "Recording in progress";
} else if (isFinalizing) {
    recordingStatus = "Preparing your video";
} else if (recordedBlob) {
    recordingStatus = "Recording ready";
}

    return (
        <section className="space-y-4 rounded-lg border p-6">
            <h2 className="text-xl font-semibold">
                Screen Recorder
            </h2>

           <p className="text-sm text-gray-600">
    Status: <span className="font-semibold">{recordingStatus}</span>
</p>

            {isCapturing && (
                <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full bg-red-500" />

                    <span className="font-medium text-red-600">
                        Recording
                    </span>

                    <span className="font-mono text-lg">
                        {formattedTime}
                    </span>
                </div>
            )}

            {!isCapturing ? (
                <button
                    type="button"
                    onClick={startScreenCapture}
                    disabled={isFinalizing}
                    className="rounded bg-indigo-600 px-4 py-2 text-white"
                >
                    {isFinalizing ? "Preparing video..." : "Start Recording"}
                </button>
            ) : (
                <button
                    type="button"
                    onClick={stopScreenCapture}
                    className="rounded bg-red-600 px-4 py-2 text-white"
                >
                    Stop Recording
                </button>
            )}

            {error && (
                <p role="alert" className="text-red-600">
                    {error}
                </p>
            )}

            {recordedBlob && !isCapturing && !isFinalizing && (
                <RecordingPreview recordedBlob={recordedBlob} />
            )}
        </section>
    );
}
