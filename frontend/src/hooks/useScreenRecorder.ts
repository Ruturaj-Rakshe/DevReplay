import { fixWebmDuration } from "@fix-webm-duration/fix";
import { useCallback, useEffect, useRef, useState } from "react";

export function useScreenRecorder() {
  const screenStreamReference = useRef<MediaStream | null>(null);
  const microphoneStreamReference = useRef<MediaStream | null>(null);
  const combinedStreamReference = useRef<MediaStream | null>(null);
  const mediaRecorderReference = useRef<MediaRecorder | null>(null);
  const finalizingRecorderReference = useRef<MediaRecorder | null>(null);
  const recordedChunksReference = useRef<Blob[]>([]);

  const isStartingReference = useRef(false);

  const captureAttemptReference = useRef(0);

  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isFinalizing, setIsFinalizing] = useState(false);

  const [isCapturing, setIsCapturing] = useState(false);

  const isMountedReference = useRef(false);

  const [error, setError] = useState("");

  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const recordingTimerReference = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );

  const recordingDurationReference = useRef(0);
  const recordingStartedAtReference = useRef<number | null>(null);

  function startRecordingTimer() {
    //if an old timer exists, cancel it. One repeating timer is enough..
    if (recordingTimerReference.current !== null) {
      clearInterval(recordingTimerReference.current);
    }

    recordingDurationReference.current = 0;
    recordingStartedAtReference.current = performance.now();

    setRecordingSeconds(0);

    recordingTimerReference.current = setInterval(() => {
      const startedAt = recordingStartedAtReference.current;

      if (startedAt == null) return;

      const elapsedSeconds = Math.floor((performance.now() - startedAt) / 1000);

      setRecordingSeconds(elapsedSeconds);
    }, 250);
  }

  function stopRecordingTimer() {
    if (recordingTimerReference.current !== null) {
      clearInterval(recordingTimerReference.current);
      recordingTimerReference.current = null;
    }

    recordingStartedAtReference.current = null;
  }

  async function startScreenCapture() {
    if (
      isStartingReference.current ||
      screenStreamReference.current ||
      finalizingRecorderReference.current ||
      isFinalizing
    ) {
      console.log("A recording is already starting or active or finalizing.");
      return;
    }

    isStartingReference.current = true;

    const attemptId = ++captureAttemptReference.current;

    setError("");

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });

      if (attemptId !== captureAttemptReference.current) {
        screenStream.getTracks().forEach((track) => track.stop());
        return;
      }

      screenStreamReference.current = screenStream;

      const videoTrack = screenStream.getVideoTracks()[0];

      videoTrack.addEventListener("ended", () => {
        console.log("Chrome stopped screen sharing");

        stopScreenCapture();
      });

      const microphoneStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      if (attemptId !== captureAttemptReference.current) {
        microphoneStream.getTracks().forEach((track) => track.stop());
        return;
      }

      microphoneStreamReference.current = microphoneStream;

      const audioTrack = microphoneStream.getAudioTracks()[0];
      if (!audioTrack || audioTrack.readyState !== "live" || !audioTrack.enabled) {
        throw new Error("No active microphone was found. Check your browser microphone settings.");
      }
      const audioContext = new AudioContext();

const source = audioContext.createMediaStreamSource(microphoneStream);
const analyser = audioContext.createAnalyser();

analyser.fftSize = 2048;
source.connect(analyser);

const samples = new Float32Array(analyser.fftSize);

const audioCheckInterval = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);

    let sum = 0;

    for (const sample of samples) {
        sum += sample * sample;
    }

    const rms = Math.sqrt(sum / samples.length);

    console.log("Microphone audio level:", rms.toFixed(4));
}, 1000);

microphoneStream.getAudioTracks()[0].addEventListener(
    "ended",
    () => {
        clearInterval(audioCheckInterval);
        source.disconnect();
        void audioContext.close();
    },
    { once: true }
);

      console.log("Microphone details:", {
    label: audioTrack.label,
    enabled: audioTrack.enabled,
    muted: audioTrack.muted,
    readyState: audioTrack.readyState,
    settings: audioTrack.getSettings(),
});

      const combinedStream = new MediaStream([...screenStream.getVideoTracks(), audioTrack]);

      combinedStreamReference.current = combinedStream;

      setRecordedBlob(null);

      const chunks: Blob[] = [];
      recordedChunksReference.current = chunks;
      let recordingFailed = false;

      const mimeType = ["video/webm;codecs=vp8,opus", "video/webm"]
        .find((type) => MediaRecorder.isTypeSupported(type));
      if (!mimeType) throw new Error("This browser does not support WebM recording.");

      const mediaRecorder = new MediaRecorder(combinedStream, { mimeType });
      mediaRecorderReference.current = mediaRecorder;

      mediaRecorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);

          console.log("Received a recording chunk:", event.data.size, "bytes");
        }
      });

      mediaRecorder.addEventListener("error", (event) => {
        recordingFailed = true;

        console.log("MediaRecorder error: ", event);

        // Only stop capture if the error came from the current recorder.
        if (mediaRecorderReference.current === mediaRecorder) {
          setError("Recording failed unexpectedly, please try again..");
          stopScreenCapture();
        }
      });

      mediaRecorder.addEventListener("stop", async () => {
        if (
          !isMountedReference.current ||
          finalizingRecorderReference.current !== mediaRecorder
        )
          return;

        if (!recordingFailed && chunks.length > 0) {
          const original = new Blob(chunks, { type: mediaRecorder.mimeType });
          let recording = original;
          const duration = recordingDurationReference.current;
          if (duration > 0) {
            try {
              recording = await fixWebmDuration(original, duration, { logger: false });
            } catch {
              // A metadata repair failure should never discard the recording.
            }
          }

          if (!isMountedReference.current || finalizingRecorderReference.current !== mediaRecorder) return;
          setRecordedBlob(recording);
        } else if (!recordingFailed) {
          setError("No recording data was captured. Please try again.");
        }

        finalizingRecorderReference.current = null;
        setIsFinalizing(false);
      });

      mediaRecorder.start(1000);

      startRecordingTimer();

      console.log("Recorder state:", mediaRecorder.state);

      // NEW: Verify the combined stream
      console.log(
        "Combined video tracks:",
        combinedStream.getVideoTracks().length,
      );

      console.log(
        "Combined audio tracks:",
        combinedStream.getAudioTracks().length,
      );

      console.log("Microphone used: ", audioTrack?.label);

      setIsCapturing(true);
      isStartingReference.current = false;
      console.log("Screen stream:", screenStream);
      console.log("Video track:", videoTrack);
      console.log("Microphone stream:", microphoneStream);
      console.log("Audio track:", audioTrack);
    } catch (error) {
      if (attemptId !== captureAttemptReference.current) {
        return;
      }
      isStartingReference.current = false;
      stopScreenCapture();
      console.error("Screen capture failed:", error);

      setError(
        error instanceof Error ? error.message : "Could not capture screen",
      );
    }
  }

  function stopScreenCapture() {
    captureAttemptReference.current++;
    isStartingReference.current = false;
    const startedAt = recordingStartedAtReference.current;
    if (startedAt !== null) recordingDurationReference.current = performance.now() - startedAt;
    stopRecordingTimer();
    const screenStream = screenStreamReference.current;
    const microphoneStream = microphoneStreamReference.current;
    const mediaRecorder = mediaRecorderReference.current;
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      finalizingRecorderReference.current = mediaRecorder;

      setIsFinalizing(true);
      mediaRecorder.stop();
    }

    if (screenStream) {
      screenStream.getTracks().forEach((track) => {
        track.stop();
        console.log("Screen track after stopping:", track.readyState);
      });
    }

    if (microphoneStream) {
      microphoneStream.getTracks().forEach((track) => {
        track.stop();

        console.log("Microphone track state after stopping:", track.readyState);
      });
    }
    screenStreamReference.current = null;
    microphoneStreamReference.current = null;
    combinedStreamReference.current = null;
    mediaRecorderReference.current = null;
    setIsCapturing(false);
  }

  useEffect(() => {
    isMountedReference.current = true;
    return () => {
      isMountedReference.current = false;
      captureAttemptReference.current++;
      stopRecordingTimer();
      const mediaRecorder = mediaRecorderReference.current;

      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
      }

      screenStreamReference.current
        ?.getTracks()
        .forEach((track) => track.stop());

      microphoneStreamReference.current?.getTracks().forEach((track) => {
        track.stop();
      });

      screenStreamReference.current = null;
      microphoneStreamReference.current = null;
      combinedStreamReference.current = null;
      mediaRecorderReference.current = null;
      finalizingRecorderReference.current = null;
    };
  }, []);

  const discardRecording = useCallback(() => setRecordedBlob(null), []);

  return {
    isCapturing,
    isFinalizing,
    recordedBlob,
    discardRecording,
    error,
    startScreenCapture,
    stopScreenCapture,
    recordingSeconds,
  };
}
