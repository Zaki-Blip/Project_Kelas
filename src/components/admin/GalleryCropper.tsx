"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useImperativeHandle, useState } from "react";
import type { Ref } from "react";
import Cropper, { type Area } from "react-easy-crop";

import {
  cropImageToFile,
  GALLERY_OUTPUT_ASPECT,
  GALLERY_OUTPUT_HEIGHT,
  GALLERY_OUTPUT_WIDTH,
} from "@/lib/gallery/crop-image";
import { cn } from "@/lib/cn";
import styles from "./GalleryCropper.module.css";

import "react-easy-crop/react-easy-crop.css";

const MAX_SOURCE_BYTES = 15 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export type GalleryCropperHandle = {
  /** Crops the current selection into the final 4:3 upload file. */
  exportFile: () => Promise<File | null>;
};

type GalleryCropperProps = {
  ref?: Ref<GalleryCropperHandle>;
  existingImageUrl?: string;
  error?: string[];
  disabled?: boolean;
  onSourceChange?: (hasSource: boolean) => void;
};

function validateSource(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type)) {
    return "Gunakan foto JPEG, PNG, atau WebP.";
  }

  if (file.size <= 0 || file.size > MAX_SOURCE_BYTES) {
    return "Ukuran foto maksimal 15 MB.";
  }

  return null;
}

export function GalleryCropper({
  ref,
  existingImageUrl,
  error,
  disabled = false,
  onSourceChange,
}: GalleryCropperProps) {
  const inputId = useId();
  const zoomId = useId();
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const errorMessage = localError ?? error?.[0];

  useEffect(() => {
    if (!sourceUrl) {
      return;
    }

    return () => URL.revokeObjectURL(sourceUrl);
  }, [sourceUrl]);

  useEffect(() => {
    if (!previewUrl) {
      return;
    }

    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (!sourceUrl || !croppedAreaPixels) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      void cropImageToFile(sourceUrl, croppedAreaPixels, 480, 360)
        .then((file) => {
          if (!cancelled) {
            setPreviewUrl(URL.createObjectURL(file));
          }
        })
        .catch(() => {
          if (!cancelled) {
            setPreviewUrl(null);
          }
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sourceUrl, croppedAreaPixels]);

  useImperativeHandle(
    ref,
    () => ({
      async exportFile() {
        if (!sourceUrl || !croppedAreaPixels) {
          return null;
        }

        return cropImageToFile(
          sourceUrl,
          croppedAreaPixels,
          GALLERY_OUTPUT_WIDTH,
          GALLERY_OUTPUT_HEIGHT,
        );
      },
    }),
    [sourceUrl, croppedAreaPixels],
  );

  const handleCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels);
  }, []);

  function handleFile(file: File) {
    const validation = validateSource(file);

    if (validation) {
      setLocalError(validation);
      return;
    }

    setLocalError(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setPreviewUrl(null);
    setSourceUrl(URL.createObjectURL(file));
    setFileName(file.name);
    onSourceChange?.(true);
  }

  function clearSource() {
    setSourceUrl(null);
    setFileName(null);
    setCroppedAreaPixels(null);
    setPreviewUrl(null);
    setLocalError(null);
    onSourceChange?.(false);
  }

  function resetCrop() {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.controls}>
        <label className={cn(styles.fileButton, disabled && styles.fileButtonDisabled)}>
          {sourceUrl ? "Pilih foto lain" : "Pilih foto"}
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={styles.fileInput}
            disabled={disabled}
            onChange={(event) => {
              const input = event.currentTarget;
              const file = input.files?.[0];
              input.value = "";

              if (file) {
                handleFile(file);
              }
            }}
            aria-describedby={`${inputId}-hint`}
          />
        </label>

        {sourceUrl ? (
          <button
            type="button"
            className={styles.clearButton}
            onClick={clearSource}
            disabled={disabled}
          >
            Batalkan pilihan
          </button>
        ) : null}

        {fileName ? <span className={styles.fileName}>{fileName}</span> : null}
      </div>

      <p id={`${inputId}-hint`} className={styles.hint}>
        Pilih foto lalu atur area crop 4:3. Grid membantu komposisi. Hasil crop
        1600×1200 (WebP, JPEG jika browser tidak mendukung) yang diunggah.
      </p>

      {errorMessage ? (
        <p className={styles.error} role="alert">
          {errorMessage}
        </p>
      ) : null}

      {sourceUrl ? (
        <div className={styles.editor}>
          <div className={styles.cropArea}>
            <Cropper
              image={sourceUrl}
              crop={crop}
              zoom={zoom}
              aspect={GALLERY_OUTPUT_ASPECT}
              minZoom={1}
              maxZoom={4}
              cropShape="rect"
              objectFit="contain"
              showGrid
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={handleCropComplete}
            />
          </div>

          <div className={styles.zoomRow}>
            <label htmlFor={zoomId} className={styles.zoomLabel}>
              Perbesaran
            </label>
            <input
              id={zoomId}
              type="range"
              min={1}
              max={4}
              step={0.01}
              value={zoom}
              className={styles.zoomRange}
              onChange={(event) => setZoom(Number(event.target.value))}
              disabled={disabled}
            />
            <output className={styles.zoomValue} htmlFor={zoomId}>
              {Math.round(zoom * 100)}%
            </output>
            <button
              type="button"
              className={styles.resetButton}
              onClick={resetCrop}
              disabled={disabled}
            >
              Reset
            </button>
          </div>

          <div className={styles.previewBlock}>
            <p className={styles.previewLabel}>Pratinjau hasil crop</p>
            <div className={styles.previewFrame}>
              {previewUrl ? (
                <Image
                  src={previewUrl}
                  alt="Pratinjau hasil crop foto galeri"
                  width={480}
                  height={360}
                  unoptimized
                  className={styles.previewImage}
                />
              ) : (
                <span className={styles.previewPlaceholder}>
                  Menyiapkan pratinjau…
                </span>
              )}
            </div>
          </div>
        </div>
      ) : existingImageUrl ? (
        <div className={styles.existing}>
          <p className={styles.previewLabel}>Foto saat ini</p>
          <div className={styles.existingFrame}>
            <Image
              src={existingImageUrl}
              alt="Foto galeri saat ini"
              width={480}
              height={360}
              sizes="(max-width: 768px) 100vw, 480px"
              className={styles.existingImage}
            />
          </div>
          <p className={styles.hint}>
            Pilih foto baru untuk mengganti. Tanpa foto baru, foto saat ini tetap
            dipakai.
          </p>
        </div>
      ) : (
        <p className={styles.empty}>Belum ada foto dipilih.</p>
      )}
    </div>
  );
}
