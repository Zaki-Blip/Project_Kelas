"use client";

import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { cn } from "@/lib/cn";
import { formatMediaDuration } from "@/lib/memory/format";
import type { AdminMemoryData } from "@/lib/memory/types";
import { discardMemoryUploadAction } from "@/server/actions/admin-memories";
import styles from "./MemoryVideoUploader.module.css";

const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm"];
const POSTER_WIDTH = 1280;
const POSTER_HEIGHT = 720;
const POSTER_MAX_BYTES = 2.9 * 1024 * 1024;

export type MemoryVideoDraft = {
  mediaUrl: string;
  /** Existing poster URL; empty when a new poster file will be uploaded. */
  posterUrl: string;
  posterFile: File | null;
  width: number;
  height: number;
  durationSeconds: number;
  mimeType: string;
  sizeBytes: number;
  ready: boolean;
  /** Blob uploaded during this form session, for orphan cleanup on cancel. */
  pendingUploadUrl: string | null;
};

type UploadPhase = "idle" | "ready" | "uploading" | "uploaded" | "error";

type MemoryVideoUploaderProps = {
  initial?: AdminMemoryData | null;
  maxSizeMb: number;
  disabled?: boolean;
  onDraftChange: (draft: MemoryVideoDraft) => void;
};

function waitForEvent(target: HTMLVideoElement, eventName: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      target.removeEventListener(eventName, handle);
      target.removeEventListener("error", handleError);
    };
    const handle = () => {
      cleanup();
      resolve();
    };
    const handleError = () => {
      cleanup();
      reject(new Error("Video tidak dapat dibaca."));
    };

    target.addEventListener(eventName, handle, { once: true });
    target.addEventListener("error", handleError, { once: true });
  });
}

async function seekVideo(target: HTMLVideoElement, time: number): Promise<void> {
  const duration = Number.isFinite(target.duration) ? target.duration : 0;
  const targetTime = Math.min(Math.max(0, time), Math.max(0, duration - 0.05));

  if (Math.abs(target.currentTime - targetTime) < 0.01) {
    return;
  }

  const seeked = waitForEvent(target, "seeked");
  target.currentTime = targetTime;
  await seeked;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
}

async function posterFromVideo(
  target: HTMLVideoElement,
  time: number,
): Promise<File> {
  if (target.readyState < 2) {
    await waitForEvent(target, "loadeddata");
  }

  await seekVideo(target, time);

  const canvas = document.createElement("canvas");
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas tidak tersedia.");
  }

  const sourceWidth = target.videoWidth;
  const sourceHeight = target.videoHeight;

  if (sourceWidth <= 0 || sourceHeight <= 0) {
    throw new Error("Ukuran video belum terbaca.");
  }

  const targetAspect = POSTER_WIDTH / POSTER_HEIGHT;
  let cropWidth = sourceWidth;
  let cropHeight = sourceWidth / targetAspect;

  if (cropHeight > sourceHeight) {
    cropHeight = sourceHeight;
    cropWidth = sourceHeight * targetAspect;
  }

  const cropX = (sourceWidth - cropWidth) / 2;
  const cropY = (sourceHeight - cropHeight) / 2;

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    target,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    0,
    0,
    POSTER_WIDTH,
    POSTER_HEIGHT,
  );

  for (const quality of [0.85, 0.72, 0.6]) {
    const webp = await canvasToBlob(canvas, "image/webp", quality);

    if (webp && webp.type === "image/webp" && webp.size <= POSTER_MAX_BYTES) {
      return new File([webp], `poster-${Date.now()}.webp`, {
        type: "image/webp",
      });
    }
  }

  const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.85);

  if (jpeg && jpeg.size <= POSTER_MAX_BYTES) {
    return new File([jpeg], `poster-${Date.now()}.jpg`, {
      type: "image/jpeg",
    });
  }

  throw new Error("Poster terlalu besar. Coba pilih frame lain.");
}

export function MemoryVideoUploader({
  initial = null,
  maxSizeMb,
  disabled = false,
  onDraftChange,
}: MemoryVideoUploaderProps) {
  const inputId = useId();
  const captureRef = useRef<HTMLVideoElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const posterTimerRef = useRef<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const [posterTime, setPosterTime] = useState(0);
  const [duration, setDuration] = useState(initial?.durationSeconds ?? 0);
  const [dimensions, setDimensions] = useState({
    width: initial?.width ?? 0,
    height: initial?.height ?? 0,
  });
  const [phase, setPhase] = useState<UploadPhase>(
    initial?.mediaUrl ? "uploaded" : "idle",
  );
  const [progress, setProgress] = useState(0);
  const [uploadedUrl, setUploadedUrl] = useState<string>(initial?.mediaUrl ?? "");
  const [uploadedMime, setUploadedMime] = useState(initial?.mimeType ?? "");
  const [uploadedSize, setUploadedSize] = useState(initial?.sizeBytes ?? 0);
  const [posterBusyState, setPosterBusyState] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const usingNewVideo = Boolean(file);
  const showExisting = Boolean(initial?.mediaUrl && initial?.posterUrl) && !usingNewVideo;
  const maxBytes = maxSizeMb * 1024 * 1024;

  useEffect(() => {
    return () => {
      abortRef.current?.abort();

      if (posterTimerRef.current !== null) {
        window.clearTimeout(posterTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (localUrl) {
        URL.revokeObjectURL(localUrl);
      }
    };
  }, [localUrl]);

  useEffect(() => {
    return () => {
      if (posterPreview) {
        URL.revokeObjectURL(posterPreview);
      }
    };
  }, [posterPreview]);

  useEffect(() => {
    const mediaUrl = usingNewVideo ? uploadedUrl : initial?.mediaUrl ?? "";
    const posterUrl =
      usingNewVideo || posterFile ? "" : initial?.posterUrl ?? "";
    const ready =
      phase !== "uploading" &&
      phase !== "error" &&
      Boolean(mediaUrl) &&
      Boolean(posterFile || posterUrl) &&
      duration > 0 &&
      dimensions.width > 0 &&
      dimensions.height > 0;

    onDraftChange({
      mediaUrl,
      posterUrl,
      posterFile,
      width: usingNewVideo ? dimensions.width : initial?.width ?? dimensions.width,
      height: usingNewVideo
        ? dimensions.height
        : initial?.height ?? dimensions.height,
      durationSeconds: usingNewVideo ? duration : initial?.durationSeconds ?? duration,
      mimeType: usingNewVideo ? uploadedMime : initial?.mimeType ?? uploadedMime,
      sizeBytes: usingNewVideo ? uploadedSize : initial?.sizeBytes ?? uploadedSize,
      ready,
      pendingUploadUrl: usingNewVideo ? uploadedUrl || null : null,
    });
  }, [
    dimensions.height,
    dimensions.width,
    duration,
    initial?.durationSeconds,
    initial?.height,
    initial?.mediaUrl,
    initial?.mimeType,
    initial?.posterUrl,
    initial?.sizeBytes,
    initial?.width,
    onDraftChange,
    phase,
    posterFile,
    uploadedMime,
    uploadedSize,
    uploadedUrl,
    usingNewVideo,
  ]);

  async function handleVideoMetadata() {
    const element = captureRef.current;

    if (!element) {
      return;
    }

    const nextDuration = Number.isFinite(element.duration) ? element.duration : 0;
    setDuration(nextDuration);
    setDimensions({
      width: element.videoWidth,
      height: element.videoHeight,
    });

    const time = nextDuration > 0 ? Math.min(1, nextDuration * 0.1) : 0;
    setPosterTime(time);
    queuePoster(time);
  }

  async function generatePoster(time: number) {
    const element = captureRef.current;

    if (!element || !localUrl) {
      return;
    }

    setPosterBusyState(true);
    setError(null);

    try {
      const nextPoster = await posterFromVideo(element, time);
      setPosterFile(nextPoster);
      setPosterPreview(URL.createObjectURL(nextPoster));
    } catch (posterError) {
      setError(
        posterError instanceof Error
          ? posterError.message
          : "Gagal membuat poster video.",
      );
    } finally {
      setPosterBusyState(false);
    }
  }

  function queuePoster(time: number) {
    if (posterTimerRef.current !== null) {
      window.clearTimeout(posterTimerRef.current);
    }

    posterTimerRef.current = window.setTimeout(() => {
      posterTimerRef.current = null;
      void generatePoster(time);
    }, 160);
  }

  function handleFile(fileNext: File) {
    if (!ALLOWED_VIDEO_TYPES.includes(fileNext.type)) {
      setError("Gunakan video MP4 atau WebM.");
      return;
    }

    if (fileNext.size <= 0 || fileNext.size > maxBytes) {
      setError(`Ukuran video maksimal ${maxSizeMb} MB.`);
      return;
    }

    // Replacing an unsaved upload would orphan it; remove it best-effort.
    if (uploadedUrl) {
      void discardMemoryUploadAction([uploadedUrl]);
    }

    setError(null);
    setFile(fileNext);
    setLocalUrl(URL.createObjectURL(fileNext));
    setUploadedUrl("");
    setUploadedMime("");
    setUploadedSize(0);
    setPosterFile(null);
    setPosterPreview(null);
    setPhase("ready");
    setProgress(0);
  }

  function resetNewVideo() {
    abortRef.current?.abort();

    if (uploadedUrl) {
      void discardMemoryUploadAction([uploadedUrl]);
    }

    setFile(null);
    setLocalUrl(null);
    setPosterFile(null);
    setPosterPreview(null);
    setUploadedUrl("");
    setUploadedMime("");
    setUploadedSize(0);
    setDuration(initial?.durationSeconds ?? 0);
    setDimensions({
      width: initial?.width ?? 0,
      height: initial?.height ?? 0,
    });
    setPhase(initial?.mediaUrl ? "uploaded" : "idle");
    setProgress(0);
    setError(null);
  }

  async function startUpload() {
    if (!file || !posterFile || phase === "uploading") {
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("uploading");
    setProgress(0);
    setError(null);

    try {
      const extension = file.type === "video/webm" ? "webm" : "mp4";
      const result = await upload(
        `memories/videos/${crypto.randomUUID()}.${extension}`,
        file,
        {
          access: "public",
          handleUploadUrl: "/api/memories/upload",
          contentType: file.type,
          multipart: true,
          abortSignal: controller.signal,
          onUploadProgress: (event) => {
            setProgress(Math.round(event.percentage));
          },
        },
      );

      setUploadedUrl(result.url);
      setUploadedMime(result.contentType || file.type);
      setUploadedSize(file.size);
      setPhase("uploaded");
    } catch (uploadError) {
      if (controller.signal.aborted) {
        setPhase("ready");
        setProgress(0);
      } else {
        setError(
          uploadError instanceof Error
            ? uploadError.message
            : "Gagal mengunggah video. Coba lagi.",
        );
        setPhase("error");
      }
    } finally {
      abortRef.current = null;
    }
  }

  function cancelUpload() {
    abortRef.current?.abort();
    setPhase("ready");
    setProgress(0);
  }

  const posterSrc = posterPreview ?? (showExisting ? initial?.posterUrl ?? null : null);

  return (
    <div className={styles.uploader}>
      <div className={styles.controls}>
        <label
          className={cn(styles.fileButton, disabled && styles.fileButtonDisabled)}
        >
          {usingNewVideo ? "Pilih video lain" : "Pilih video"}
          <input
            id={inputId}
            type="file"
            accept="video/mp4,video/webm"
            className={styles.fileInput}
            disabled={disabled || phase === "uploading"}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              const input = event.currentTarget;
              const nextFile = input.files?.[0];
              input.value = "";

              if (nextFile) {
                handleFile(nextFile);
              }
            }}
          />
        </label>

        {usingNewVideo ? (
          <button
            type="button"
            className={styles.clearButton}
            onClick={resetNewVideo}
            disabled={disabled || phase === "uploading"}
          >
            Batalkan pilihan
          </button>
        ) : null}

        {file ? <span className={styles.fileName}>{file.name}</span> : null}
      </div>

      <p className={styles.hint}>
        MP4 atau WebM, maksimal {maxSizeMb} MB. Video diunggah langsung dari
        browser ke Vercel Blob; tidak melewati Server Action. Setelah unggah,
        simpan form untuk mencatatnya ke database.
      </p>

      {showExisting ? (
        <div className={styles.existing}>
          <Image
            src={initial?.posterUrl ?? ""}
            alt="Poster video saat ini"
            width={1280}
            height={720}
            sizes="(max-width: 768px) 100vw, 480px"
            className={styles.posterImage}
          />
          <p className={styles.hint}>
            Video saat ini dipakai kembali tanpa unggah ulang. Pilih video baru
            hanya jika ingin menggantinya.
          </p>
        </div>
      ) : null}

      {file ? (
        <>
          <video
            ref={captureRef}
            src={localUrl ?? undefined}
            className={styles.captureVideo}
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={() => void handleVideoMetadata()}
            onError={() => {
              setError("Video tidak dapat dibaca. Pilih video MP4 atau WebM lain.");
              setPhase("error");
            }}
          />

          <div className={styles.posterBlock}>
            <div className={styles.posterPreview}>
              {posterSrc ? (
                <Image
                  src={posterSrc}
                  alt="Pratinjau poster video"
                  width={1280}
                  height={720}
                  unoptimized
                  className={styles.posterImage}
                />
              ) : (
                <span className={styles.posterPlaceholder}>
                  {posterBusyState ? "Membuat poster…" : "Poster belum dibuat"}
                </span>
              )}
            </div>

            <div className={styles.posterControls}>
              <label className={styles.sliderLabel} htmlFor={`${inputId}-frame`}>
                Pilih frame poster
                <span className={styles.frameTime}>
                  {formatMediaDuration(posterTime)} / {formatMediaDuration(duration)}
                </span>
              </label>
              <input
                id={`${inputId}-frame`}
                type="range"
                min={0}
                max={Math.max(0.1, duration - 0.1)}
                step={0.1}
                value={posterTime}
                className={styles.slider}
                disabled={disabled || posterBusyState}
                onChange={(event) => {
                  const time = Number(event.target.value);
                  setPosterTime(time);
                  void generatePoster(time);
                }}
              />
              <p className={styles.hint}>
                Poster 1280×720 dibuat dari frame yang dipilih, lalu diunggah
                lewat pipeline gambar server.
              </p>
            </div>
          </div>

          {phase === "uploading" ? (
            <div className={styles.progressBlock}>
              <div
                className={styles.progressTrack}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                aria-label="Progres unggah video"
              >
                <span style={{ width: `${progress}%` }} />
              </div>
              <div className={styles.progressRow}>
                <span>{progress}% terunggah</span>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={cancelUpload}
                >
                  Batalkan unggahan
                </button>
              </div>
            </div>
          ) : phase === "uploaded" ? (
            <p className={styles.success} role="status">
              Video berhasil diunggah. Simpan form untuk menyelesaikan.
            </p>
          ) : phase === "error" ? (
            <p className={styles.error} role="alert">
              {error ?? "Gagal mengunggah video."}{" "}
              <button type="button" className={styles.retryLink} onClick={() => void startUpload()}>
                Coba lagi
              </button>
            </p>
          ) : (
            <div className={styles.uploadRow}>
              <button
                type="button"
                className={styles.uploadButton}
                onClick={() => void startUpload()}
                disabled={disabled || posterBusyState || !posterFile}
              >
                Unggah video
              </button>
              {!posterFile ? (
                <span className={styles.hint}>Tunggu poster selesai dibuat.</span>
              ) : null}
            </div>
          )}
        </>
      ) : null}

      {error && phase !== "error" ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

