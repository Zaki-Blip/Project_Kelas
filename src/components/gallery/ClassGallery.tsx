"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import type { GalleryPhotoData } from "@/lib/gallery/types";
import styles from "./ClassGallery.module.css";

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const DIALOG_ID = "class-gallery-dialog";
const TITLE_ID = "class-gallery-title";
const DESCRIPTION_ID = "class-gallery-description";

function formatDate(value: string): string {
  return dateFormatter.format(new Date(`${value}T00:00:00.000Z`));
}

type ClassGalleryProps = {
  photos: GalleryPhotoData[];
};

export function ClassGallery({ photos }: ClassGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const active = selectedIndex === null ? null : (photos[selectedIndex] ?? null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (active) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [active]);

  function openPhoto(index: number, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    setSelectedIndex(index);
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleClose() {
    setSelectedIndex(null);

    if (triggerRef.current?.isConnected) {
      triggerRef.current.focus();
    }
  }

  function move(step: number) {
    setSelectedIndex((current) => {
      if (current === null) {
        return current;
      }

      return (current + step + photos.length) % photos.length;
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      setSelectedIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setSelectedIndex(photos.length - 1);
    }
  }

  return (
    <>
      <ul className={styles.grid}>
        {photos.map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              className={styles.card}
              onClick={(event) => openPhoto(index, event.currentTarget)}
              aria-haspopup="dialog"
              aria-controls={DIALOG_ID}
              aria-label={`Lihat foto: ${photo.description}`}
            >
              <span className={styles.media}>
                <Image
                  src={photo.imagePath}
                  alt={photo.description}
                  width={1600}
                  height={1200}
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className={styles.image}
                />
                <span className={styles.dateBadge}>
                  <time dateTime={photo.activityDate}>{formatDate(photo.activityDate)}</time>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        id={DIALOG_ID}
        className={styles.dialog}
        aria-modal="true"
        aria-labelledby={TITLE_ID}
        aria-describedby={active ? DESCRIPTION_ID : undefined}
        onClose={handleClose}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDialog();
          }
        }}
        onKeyDown={handleKeyDown}
      >
        {active && selectedIndex !== null ? (
          <div className={styles.dialogCard}>
            <h2 id={TITLE_ID} className="visuallyHidden">
              Foto kegiatan kelas
            </h2>

            <button
              type="button"
              className={styles.closeButton}
              onClick={closeDialog}
              aria-label="Tutup foto"
            >
              ×
            </button>

            <div className={styles.dialogMedia}>
              <Image
                src={active.imagePath}
                alt={active.description}
                width={1600}
                height={1200}
                sizes="(max-width: 1023px) 100vw, 960px"
                loading="eager"
                className={styles.dialogImage}
              />
            </div>

            <div className={styles.dialogBody}>
              <p className={styles.counter}>
                {selectedIndex + 1} / {photos.length}
              </p>
              <p id={DESCRIPTION_ID} className={styles.description}>
                {active.description}
              </p>
              <p className={styles.date}>
                <time dateTime={active.activityDate}>{formatDate(active.activityDate)}</time>
              </p>
            </div>

            {photos.length > 1 ? (
              <div className={styles.dialogNav}>
                <button
                  type="button"
                  className={styles.navButton}
                  onClick={() => move(-1)}
                  aria-label="Foto sebelumnya"
                >
                  ← Sebelumnya
                </button>
                <button
                  type="button"
                  className={styles.navButton}
                  onClick={() => move(1)}
                  aria-label="Foto berikutnya"
                >
                  Berikutnya →
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
