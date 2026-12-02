"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CameraStatus = "idle" | "starting" | "live" | "denied" | "unavailable" | "busy";

const ERROR_STATUS: Record<string, CameraStatus> = {
  NotAllowedError: "denied",
  SecurityError: "denied",
  NotFoundError: "unavailable",
  OverconstrainedError: "unavailable",
  NotReadableError: "busy",
  AbortError: "busy",
};

function attach(video: HTMLVideoElement, stream: MediaStream) {
  video.srcObject = stream;
  video.play().catch(() => {
    // Autoplay can be refused until the next user gesture; the muted inline video still renders frames.
  });
}

export function useCamera() {
  const [status, setStatus] = useState<CameraStatus>("idle");
  const streamRef = useRef<MediaStream | null>(null);
  const videoElement = useRef<HTMLVideoElement | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoElement.current) videoElement.current.srcObject = null;
    setStatus("idle");
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unavailable");
      return;
    }
    setStatus("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      streamRef.current = stream;
      if (videoElement.current) attach(videoElement.current, stream);
      setStatus("live");
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      setStatus(ERROR_STATUS[name] ?? "unavailable");
    }
  }, []);

  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    videoElement.current = video;
    if (video && streamRef.current) attach(video, streamRef.current);
  }, []);

  const capture = useCallback(async (): Promise<File | null> => {
    const video = videoElement.current;
    if (!video || !streamRef.current) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    return blob ? new File([blob], "selfie.jpg", { type: "image/jpeg" }) : null;
  }, []);

  useEffect(() => () => streamRef.current?.getTracks().forEach((track) => track.stop()), []);

  return { status, start, stop, capture, attachVideo };
}
