"use client";

import { useActionState, useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { FormEvent, ReactNode } from "react";

import { MemoryCropper, type MemoryCropperHandle } from "@/components/admin/MemoryCropper";
import {
  MemoryVideoUploader,
  type MemoryVideoDraft,
} from "@/components/admin/MemoryVideoUploader";
import { Button } from "@/components/ui/Button";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { cn } from "@/lib/cn";
import type { AdminMemoryData } from "@/lib/memory/types";
import {
  discardMemoryUploadAction,
  saveMemoryAction,
} from "@/server/actions/admin-memories";
import styles from "./ProfileForm.module.css";

type MemoryFormProps = {
  memory?: AdminMemoryData | null;
  returnTo: string;
  maxVideoMb: number;
};

function todayValue(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

function fieldA11y(id: string, hasHint: boolean, error?: string[]) {
  const describedBy = [
    hasHint ? `${id}-hint` : null,
    error?.[0] ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    "aria-describedby": describedBy || undefined,
    "aria-invalid": error?.[0] ? true : undefined,
  } as const;
}

function Field({
  id,
  label,
  hint,
  error,
  children,
  className,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string[];
  children: ReactNode;
  className?: string;
}) {
  const errorMessage = error?.[0];

  return (
    <div className={cn(styles.field, className)}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {errorMessage ? (
        <p id={`${id}-error`} className={styles.error} role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

export function MemoryForm({ memory, returnTo, maxVideoMb }: MemoryFormProps) {
  const router = useRouter();
  const [state, formAction, actionPending] = useActionState(
    saveMemoryAction,
    undefined,
  );
  const [isSubmitting, startTransition] = useTransition();
  const cropperRef = useRef<MemoryCropperHandle>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const errorSummaryId = useId();

  const isEdit = Boolean(memory);
  const [type, setType] = useState<"IMAGE" | "VIDEO">(memory?.type ?? "IMAGE");
  const [title, setTitle] = useState(memory?.title ?? "");
  const [caption, setCaption] = useState(memory?.caption ?? "");
  const [takenAt, setTakenAt] = useState(memory?.takenAt ?? todayValue());
  const [isPublished, setIsPublished] = useState(memory?.isPublished ?? true);
  const [sortOrder, setSortOrder] = useState(String(memory?.sortOrder ?? 0));
  const [hasImageSource, setHasImageSource] = useState(false);
  const [videoDraft, setVideoDraft] = useState<MemoryVideoDraft | null>(null);
  const [processing, setProcessing] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const errors = state?.fieldErrors;
  const pending = actionPending || isSubmitting || processing;
  const errorMessages = Array.from(
    new Set(
      [clientError, state?.formError, ...Object.values(errors ?? {}).flat()].filter(
        (message): message is string => Boolean(message),
      ),
    ),
  );
  const hasExistingImage = memory?.type === "IMAGE" && Boolean(memory.mediaUrl);
  const mediaReady =
    type === "IMAGE"
      ? hasImageSource || hasExistingImage
      : Boolean(videoDraft?.ready);

  useEffect(() => {
    if (state?.formError || state?.fieldErrors || clientError) {
      summaryRef.current?.focus();
    }
  }, [state, clientError]);

  function handleCancel() {
    if (videoDraft?.pendingUploadUrl) {
      void discardMemoryUploadAction([videoDraft.pendingUploadUrl]);
    }

    router.push(returnTo);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError(null);

    if (!mediaReady) {
      setClientError(
        type === "IMAGE"
          ? "Pilih dan crop foto terlebih dahulu."
          : "Unggah video dan pastikan posternya sudah dibuat.",
      );
      return;
    }

    const form = event.currentTarget;
    let mediaFile: File | null = null;

    if (type === "IMAGE" && hasImageSource) {
      setProcessing(true);

      try {
        mediaFile = (await cropperRef.current?.exportFile()) ?? null;
      } catch (error) {
        setClientError(
          error instanceof Error
            ? error.message
            : "Gagal memproses foto. Coba pilih ulang.",
        );
        setProcessing(false);
        return;
      }

      if (!mediaFile) {
        setClientError("Area crop belum siap. Geser atau zoom foto lalu coba lagi.");
        setProcessing(false);
        return;
      }
    }

    const formData = new FormData(form);
    formData.set("type", type);
    formData.set("isPublished", isPublished ? "on" : "");

    if (type === "IMAGE") {
      formData.set(
        "mediaUrl",
        memory?.type === "IMAGE" ? memory.mediaUrl : "",
      );
      formData.set("posterUrl", "");
      formData.set("durationSeconds", "");
      formData.set("mimeType", memory?.type === "IMAGE" ? memory.mimeType : "");

      if (mediaFile) {
        formData.set("mediaFile", mediaFile);
      }
    } else if (videoDraft) {
      formData.set("mediaUrl", videoDraft.mediaUrl);
      formData.set(
        "posterUrl",
        videoDraft.posterFile ? "" : videoDraft.posterUrl,
      );
      formData.set("width", String(videoDraft.width));
      formData.set("height", String(videoDraft.height));
      formData.set("durationSeconds", String(videoDraft.durationSeconds));
      formData.set("mimeType", videoDraft.mimeType);

      if (videoDraft.posterFile) {
        formData.set("posterFile", videoDraft.posterFile);
      }
    }

    setProcessing(false);
    startTransition(() => formAction(formData));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={styles.form}
      aria-busy={pending}
      aria-label={isEdit ? "Form edit memory" : "Form tambah memory"}
    >
      {memory ? <input type="hidden" name="memoryId" value={memory.id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />

      {errorMessages.length > 0 ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          className={styles.errorSummary}
          role="alert"
          aria-labelledby={`${errorSummaryId}-title`}
        >
          <h2 id={`${errorSummaryId}-title`} className={styles.errorSummaryTitle}>
            Periksa kembali form
          </h2>
          <ul className={styles.errorList}>
            {errorMessages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <fieldset className={styles.section}>
        <legend className={styles.legend}>Detail memory</legend>

        <div className={styles.grid}>
          <Field
            id="memory-type"
            label="Jenis memory"
            hint="Foto memakai cropper 4:3. Video diunggah langsung ke Vercel Blob."
            error={errors?.type}
          >
            <select
              id="memory-type"
              name="type"
              className={styles.control}
              value={type}
              onChange={(event) => {
                const nextType =
                  event.target.value === "VIDEO" ? "VIDEO" : "IMAGE";

                if (nextType !== "VIDEO" && videoDraft?.pendingUploadUrl) {
                  void discardMemoryUploadAction([videoDraft.pendingUploadUrl]);
                  setVideoDraft(null);
                }

                setType(nextType);
                setClientError(null);
              }}
              disabled={pending}
            >
              <option value="IMAGE">Foto</option>
              <option value="VIDEO">Video</option>
            </select>
          </Field>

          <Field
            id="memory-title"
            label={
              <>
                Judul <span className={styles.required}>*</span>
              </>
            }
            hint={`3–160 karakter. ${title.length}/160.`}
            error={errors?.title}
          >
            <input
              id="memory-title"
              name="title"
              type="text"
              className={styles.control}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              minLength={3}
              maxLength={160}
              {...fieldA11y("memory-title", true, errors?.title)}
            />
          </Field>

          <Field
            id="memory-taken-at"
            label={
              <>
                Tanggal kenangan <span className={styles.required}>*</span>
              </>
            }
            hint="Memory terbaru tampil lebih dulu."
            error={errors?.takenAt}
          >
            <input
              id="memory-taken-at"
              name="takenAt"
              type="date"
              className={styles.control}
              value={takenAt}
              onChange={(event) => setTakenAt(event.target.value)}
              required
              {...fieldA11y("memory-taken-at", true, errors?.takenAt)}
            />
          </Field>

          <Field
            id="memory-caption"
            label="Keterangan"
            hint={`Opsional. ${caption.length}/280.`}
            error={errors?.caption}
            className={styles.fullWidth}
          >
            <textarea
              id="memory-caption"
              name="caption"
              className={cn(styles.control, styles.textareaSmall)}
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={280}
              rows={3}
              {...fieldA11y("memory-caption", true, errors?.caption)}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className={styles.section}>
        <legend className={styles.legend}>
          {type === "IMAGE" ? "Foto memory" : "Video memory"}
        </legend>

        <div className={styles.mediaBlock}>
          <h2 className={styles.subheading}>
            {type === "IMAGE" ? "Foto" : "Video"} <span className={styles.required}>*</span>
          </h2>

          {type === "IMAGE" ? (
            <MemoryCropper
              ref={cropperRef}
              existingImageUrl={memory?.type === "IMAGE" ? memory.mediaUrl : undefined}
              error={errors?.mediaUrl}
              disabled={pending}
              onSourceChange={setHasImageSource}
            />
          ) : (
            <MemoryVideoUploader
              initial={memory?.type === "VIDEO" ? memory : null}
              maxSizeMb={maxVideoMb}
              disabled={pending}
              onDraftChange={setVideoDraft}
            />
          )}
        </div>
      </fieldset>

      <fieldset className={styles.section}>
        <legend className={styles.legend}>Pengaturan tampilan</legend>

        <div className={styles.grid}>
          <Field
            id="memory-sort-order"
            label="Urutan tampil"
            hint="Angka kecil tampil lebih dulu pada tanggal yang sama. 0–999."
            error={errors?.sortOrder}
          >
            <input
              id="memory-sort-order"
              name="sortOrder"
              type="number"
              className={styles.control}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              min={0}
              max={999}
              step={1}
              {...fieldA11y("memory-sort-order", true, errors?.sortOrder)}
            />
          </Field>

          <fieldset className={styles.fieldset}>
            <legend className={styles.label}>Visibilitas</legend>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="isPublished"
                checked={isPublished}
                onChange={(event) => setIsPublished(event.target.checked)}
              />
              <span>
                <strong>Tampilkan di halaman Memory</strong>
                <small>
                  Jika dimatikan, memory tetap tersimpan tetapi tidak tampil untuk
                  pengunjung.
                </small>
              </span>
            </label>
            <p className={styles.hint}>
              Kamu bisa menyembunyikan memory tanpa menghapus datanya.
            </p>
          </fieldset>
        </div>
      </fieldset>

      <div className={styles.actionBar}>
        <p className={styles.actionHint}>
          {type === "VIDEO"
            ? "Video diunggah langsung dari browser; poster dan videonya baru tercatat setelah form disimpan."
            : "Hanya hasil crop 4:3 yang diunggah. Foto asli tidak dikirim ke server."}
        </p>
        <div className={styles.actionButtons}>
          <Button type="button" variant="outline" onClick={handleCancel} disabled={pending}>
            Batal
          </Button>
          <SubmitButton
            pendingLabel={processing ? "Memproses media…" : "Menyimpan…"}
            disabled={pending || !mediaReady}
          >
            {isEdit ? "Simpan Perubahan" : "Tambah Memory"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
