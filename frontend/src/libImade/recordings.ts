import { RecordingPlaybackUrlResponse } from "@/types/session.types";

type RecordingUploadUrlResponse = {
  uploadUrl: string;
  objectKey: string;
};

export async function requestRecordingUploadUrl(
  sessionId: number
): Promise<RecordingUploadUrlResponse> {

  const response = await fetch(
    `/api/sessions/${sessionId}/recording/upload-url`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to request recording upload URL");
  }

  const data: RecordingUploadUrlResponse =
    await response.json();

  return data;
}

export async function completeRecordingUpload(
    sessionId: number,
    objectKey: string
) {

    const response = await fetch(
        `/api/sessions/${sessionId}/recording/complete`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                objectKey
            })
        }
    );

    if (!response.ok) {
        throw new Error("Failed to complete recording upload");
    }

    return response.json();
}

export async function requestRecordingPlaybackUrl(
    sessionId: number,
    signal?: AbortSignal
): Promise<RecordingPlaybackUrlResponse> {

    const response = await fetch(
        `/api/sessions/${sessionId}/recording/playback-url`,
        {
            method: "GET",
            credentials: "include",
            signal,
        }
    );

    if (!response.ok) {
        throw new Error("Failed to retrieve recording playback URL");
    }

    return response.json();
}


