"use client";

import { useActionState, useEffect, useId, useRef, useState, useTransition } from "react";
import type { FormEvent, ReactNode } from "react";

import { GalleryCropper, type GalleryCropperHandle } from "@/components/admin/GalleryCropper";
import { Button } from "@/components/ui/Button";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { cn } from "@/lib/cn";
import type { AdminGalleryPhotoData } from "@/lib/gallery/types";
import { saveGalleryPhotoAction } from "@/server/actions/admin-gallery";
import styles from "./ProfileForm.module.css";

type GalleryPhotoFormProps = {
  photo?: AdminGalleryPhotoData | null;
  returnTo: string;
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

export function GalleryPhotoForm({ photo, returnTo }: GalleryPhotoFormProps) {
  const [state, formAction, actionPending] = useActionState(
    saveGalleryPhotoAction,
    undefined,
  );
  const [isSubmitting, startTransition] = useTransition();
  const cropperRef = useRef<GalleryCropperHandle>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const errorSummaryId = useId();

  const isEdit = Boolean(photo);
  const [description, setDescription] = useState(photo?.description ?? "");
  const [activityDate, setActivityDate] = useState(photo?.activityDate ?? todayValue());
  const [hasSource, setHasSource] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const errors = state?.fieldErrors;
  const pending = actionPending || isSubmitting || processing;
  const errorMessages = Array.from(
    new Set(
      [
        clientError,
        state?.formError,
        ...Object.values(errors ?? {}).flat(),
      ].filter((message): message is string => Boolean(message)),
    ),
  );

  useEffect(() => {
    if (state?.formError || state?.fieldErrors || clientError) {
      summaryRef.current?.focus();
    }
  }, [state, clientError]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError(null);

    const form = event.currentTarget;

    if (!isEdit && !hasSource) {
      setClientError("Pilih dan crop foto terlebih dahulu.");
      return;
    }

    let file: File | null = null;

    if (hasSource) {
      setProcessing(true);

      try {
        file = await cropperRef.current?.exportFile() ?? null;
      } catch (error) {
        setClientError(
          error instanceof Error
            ? error.message
            : "Gagal memproses foto. Coba pilih ulang.",
        );
        setProcessing(false);
        return;
      }

      if (!file) {
        setClientError("Area crop belum siap. Geser atau zoom foto lalu coba lagi.");
        setProcessing(false);
        return;
      }
    }

    const formData = new FormData(form);

    if (file) {
      formData.set("file", file);
    }

    setProcessing(false);
    startTransition(() => formAction(formData));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={styles.form}
      aria-busy={pending}
      aria-label={isEdit ? "Form edit foto galeri" : "Form tambah foto galeri"}
    >
      {photo ? <input type="hidden" name="photoId" value={photo.id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />
      <input type="hidden" name="imagePath" value={photo?.imagePath ?? ""} />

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
        <legend className={styles.legend}>Foto kegiatan</legend>

        <div className={styles.mediaBlock}>
          <h2 className={styles.subheading}>
            Foto <span className={styles.required}>*</span>
          </h2>
          <GalleryCropper
            ref={cropperRef}
            existingImageUrl={photo?.imagePath}
            error={errors?.imagePath}
            disabled={pending}
            onSourceChange={setHasSource}
          />
        </div>
      </fieldset>

      <fieldset className={styles.section}>
        <legend className={styles.legend}>Detail kegiatan</legend>

        <div className={styles.grid}>
          <Field
            id="gallery-description"
            label={
              <>
                Deskripsi <span className={styles.required}>*</span>
              </>
            }
            hint={`3–280 karakter. ${description.length}/280.`}
            error={errors?.description}
            className={styles.fullWidth}
          >
            <textarea
              id="gallery-description"
              name="description"
              className={cn(styles.control, styles.textareaSmall)}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
              minLength={3}
              maxLength={280}
              rows={3}
              placeholder="Contoh: Kegiatan class meeting XII RPL 1"
              {...fieldA11y("gallery-description", true, errors?.description)}
            />
          </Field>

          <Field
            id="gallery-date"
            label={
              <>
                Tanggal kegiatan <span className={styles.required}>*</span>
              </>
            }
            hint="Foto terbaru tampil lebih dulu di halaman galeri."
            error={errors?.activityDate}
          >
            <input
              id="gallery-date"
              name="activityDate"
              type="date"
              className={styles.control}
              value={activityDate}
              onChange={(event) => setActivityDate(event.target.value)}
              required
              {...fieldA11y("gallery-date", true, errors?.activityDate)}
            />
          </Field>
        </div>
      </fieldset>

      <div className={styles.actionBar}>
        <p className={styles.actionHint}>
          Hanya hasil crop 4:3 yang diunggah. Foto asli tidak dikirim ke server.
        </p>
        <div className={styles.actionButtons}>
          <Button href={returnTo} variant="outline">
            Batal
          </Button>
          <SubmitButton
            pendingLabel={processing ? "Memproses foto…" : "Menyimpan…"}
            disabled={pending || (!isEdit && !hasSource)}
          >
            {isEdit ? "Simpan Perubahan" : "Tambah Foto"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
