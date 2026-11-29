import { useEffect, useRef, useState } from "react";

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

  const recordingStartedAtReference = useRef<number | null>(null);

  function startRecordingTimer() {
    //if an old timer exists, cancel it. One repeating timer is enough..
    if (recordingTimerReference.current !== null) {
      clearInterval(recordingTimerReference.current);
    }

    recordingStartedAtReference.current = Date.now();

    setRecordingSeconds(0);

    recordingTimerReference.current = setInterval(() => {
      const startedAt = recordingStartedAtReference.current;

      if (startedAt == null) return;

      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);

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

      const combinedStream = new MediaStream([
        ...screenStream.getVideoTracks(),
        ...microphoneStream.getAudioTracks(),
      ]);

      combinedStreamReference.current = combinedStream;

      setRecordedBlob(null);

      const chunks: Blob[] = [];
      recordedChunksReference.current = chunks;
      let recordingFailed = false;

      const mediaRecorder = new MediaRecorder(combinedStream);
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

        //if asks “Is the recorder that just reported an 
        // error the one I’m using right now?”
        if (mediaRecorderReference.current === mediaRecorder) {
          setError("Recording failed unexpectedly, please try again..");
          stopScreenCapture();
        }
      });

      mediaRecorder.addEventListener("stop", () => {
        if (
          !isMountedReference.current ||
          finalizingRecorderReference.current !== mediaRecorder
        )
          return;

        finalizingRecorderReference.current = null;

        console.log("MediaRecorder stopped");

        if (recordingFailed) {
          setIsFinalizing(false);
          return;
        }

        console.log("Total chunks:", chunks.length);

        if (chunks.length > 0) {
          const finalVideoBlob = new Blob(chunks, {
            type: mediaRecorder.mimeType,
          });

          setRecordedBlob(finalVideoBlob);
          console.log("Final video size: ", finalVideoBlob.size, "bytes");
        } else {
          setError("No recording data was captured. Please try again.");
        }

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

      const audioTrack = microphoneStream.getAudioTracks()[0];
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

  return {
    isCapturing,
    isFinalizing,
    recordedBlob,
    error,
    startScreenCapture,
    stopScreenCapture,
    recordingSeconds,
  };
}
